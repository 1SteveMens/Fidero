"""Face ID in a browser: a passkey as the approval key (FR-ACC-014, spec 01 v0.31). A software authenticator stands
in for the device: it makes an ES256 key, answers navigator.credentials.create() with "none" attestation, and signs
navigator.credentials.get() exactly as a browser would."""
import base64
import hashlib
import json
import os

import cbor2
import pyotp
import pytest
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec

from accounts.models import ApprovalKey
from accounts.seed import DEV_MFA_SECRET
from audit.models import AuditEvent

ORIGIN = "http://localhost:8081"  # in the default CORS list


def b64url(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


class Authenticator:
    """A platform authenticator with one passkey. `uv` False answers without user verification."""

    def __init__(self, origin=ORIGIN):
        self.origin = origin
        self.rp_id = origin.split("://")[1].split(":")[0]
        self.priv = ec.generate_private_key(ec.SECP256R1())
        self.cred_id = os.urandom(16)
        self.count = 0

    def _client_data(self, kind, challenge):
        return json.dumps({"type": kind, "challenge": b64url(challenge.encode()), "origin": self.origin,
                           "crossOrigin": False}).encode()

    def create(self, challenge, uv=True):
        nums = self.priv.public_key().public_numbers()
        cose = cbor2.dumps({1: 2, 3: -7, -1: 1, -2: nums.x.to_bytes(32, "big"), -3: nums.y.to_bytes(32, "big")})
        flags = 0x01 | (0x04 if uv else 0) | 0x40  # user present, user verified, attested credential data
        auth = (hashlib.sha256(self.rp_id.encode()).digest() + bytes([flags]) + self.count.to_bytes(4, "big")
                + bytes(16) + len(self.cred_id).to_bytes(2, "big") + self.cred_id + cose)
        att = cbor2.dumps({"fmt": "none", "attStmt": {}, "authData": auth})
        return {"id": b64url(self.cred_id), "rawId": b64url(self.cred_id), "type": "public-key",
                "authenticatorAttachment": "platform",
                "response": {"clientDataJSON": b64url(self._client_data("webauthn.create", challenge)),
                             "attestationObject": b64url(att), "transports": ["internal"]},
                "clientExtensionResults": {}}

    def get(self, challenge, uv=True, cred_id=None):
        self.count += 1
        flags = 0x01 | (0x04 if uv else 0)
        auth = hashlib.sha256(self.rp_id.encode()).digest() + bytes([flags]) + self.count.to_bytes(4, "big")
        cd = self._client_data("webauthn.get", challenge)
        sig = self.priv.sign(auth + hashlib.sha256(cd).digest(), ec.ECDSA(hashes.SHA256()))
        cid = cred_id or self.cred_id
        return {"id": b64url(cid), "rawId": b64url(cid), "type": "public-key", "authenticatorAttachment": "platform",
                "response": {"clientDataJSON": b64url(cd), "authenticatorData": b64url(auth), "signature": b64url(sig),
                             "userHandle": None},
                "clientExtensionResults": {}}


def _challenge(c):
    r = c.post("/v1/auth/mfa/challenge")
    assert r.status_code == 201, r.content
    return r.json()["challenge"]


def _enrol(c, person, dev, **kw):
    ch = _challenge(c)
    body = {"platform": "web", "device_name": "iPhone (Safari)", "challenge": ch, "credential": dev.create(ch, **kw),
            "code": pyotp.TOTP(person.mfa_secret).now()}
    return c.post("/v1/auth/approval-keys", body, format="json")


def _step_up(c, key_id, dev, **kw):
    ch = _challenge(c)
    return c.post("/v1/auth/mfa/step-up", {"key_id": key_id, "challenge": ch, "assertion": dev.get(ch, **kw)},
                  format="json")


@pytest.fixture
def ama(people):
    p = people["client"]
    p.mfa_secret, p.mfa_enabled = DEV_MFA_SECRET, True
    p.save(update_fields=["mfa_secret", "mfa_enabled"])
    return p


def test_passkey_enrols_and_steps_up_without_a_code(seeded, api, ama):
    """FR-ACC-014 v0.31: a passkey made in the browser is registered with the code once, then a signed challenge is
    a fresh step-up recorded as device_biometric, with no code."""
    c, dev = api(ama), Authenticator()
    r = _enrol(c, ama, dev)
    assert r.status_code == 201, r.content
    key = ApprovalKey.objects.get(pk=r.json()["id"])
    assert (key.platform, key.key_alg, key.rp_id) == ("web", "COSE", "localhost")
    assert key.credential_id == b64url(dev.cred_id)
    r = _step_up(c, str(key.pk), dev)
    assert r.status_code == 200, r.content
    assert r.json()["mfa_method"] == "device_biometric"
    key.refresh_from_db()
    assert key.sign_count == 1 and key.last_used_at is not None
    assert AuditEvent.objects.filter(action="mfa.stepped_up", entity_id=str(key.pk)).exists()


def test_passkey_needs_user_verification_and_the_right_origin(seeded, api, ama):
    """Without Face ID, a fingerprint or the passcode (user verification) nothing enrols or steps up; a page on
    another site cannot make or use a passkey."""
    c = api(ama)
    assert _enrol(c, ama, Authenticator(), uv=False).json()["code"] == "passkey-invalid"
    assert _enrol(c, ama, Authenticator("https://evil.example")).json()["code"] == "passkey-origin"
    dev = Authenticator()
    key_id = _enrol(c, ama, dev).json()["id"]
    r = _step_up(c, key_id, dev, uv=False)
    assert r.status_code == 422 and r.json()["code"] == "mfa-signature-invalid"
    dev.origin = "https://evil.example"
    assert _step_up(c, key_id, dev).json()["code"] == "passkey-origin"


def test_passkey_challenge_is_single_use_and_bound_to_the_key(seeded, api, ama):
    """A challenge works once; another passkey or a wrong signature is refused; a revoked passkey is refused."""
    c, dev = api(ama), Authenticator()
    key_id = _enrol(c, ama, dev).json()["id"]
    ch = _challenge(c)
    body = {"key_id": key_id, "challenge": ch, "assertion": dev.get(ch)}
    assert c.post("/v1/auth/mfa/step-up", body, format="json").status_code == 200
    r = c.post("/v1/auth/mfa/step-up", body, format="json")
    assert r.status_code == 422 and r.json()["code"] == "mfa-challenge-invalid"
    other = Authenticator()
    assert _step_up(c, key_id, other, cred_id=dev.cred_id).json()["code"] == "mfa-signature-invalid"
    assert _step_up(c, key_id, other).json()["code"] == "passkey-unknown"
    assert c.delete(f"/v1/me/approval-keys/{key_id}").status_code == 204
    assert _step_up(c, key_id, dev).json()["code"] == "approval-key-revoked"


def test_passkey_enrolment_needs_the_code_and_a_fresh_challenge(seeded, api, ama):
    """Registering a passkey needs the code like a phone's key, and the challenge it was made with."""
    c, dev = api(ama), Authenticator()
    ch = _challenge(c)
    body = {"platform": "web", "device_name": "iPhone (Safari)", "challenge": ch, "credential": dev.create(ch)}
    r = c.post("/v1/auth/approval-keys", body, format="json")
    assert r.status_code == 401 and r.json()["code"] == "mfa-required"
    body["code"] = pyotp.TOTP(ama.mfa_secret).now()
    body["challenge"] = "made-up"
    assert c.post("/v1/auth/approval-keys", body, format="json").json()["code"] == "mfa-challenge-invalid"
    assert not ApprovalKey.objects.filter(person=ama).exists()


def test_same_origin_https_host_is_allowed(settings):
    """The test server serves the app from the API's own host over HTTPS; nothing else is allowed by default."""
    from accounts.passkeys import allowed_origin

    settings.WEBAUTHN_ORIGINS = []
    assert allowed_origin("https://tenmina-test.onrender.com", "tenmina-test.onrender.com")
    assert not allowed_origin("http://tenmina-test.onrender.com", "tenmina-test.onrender.com")
    assert not allowed_origin("https://other.onrender.com", "tenmina-test.onrender.com")
    assert allowed_origin("http://localhost:8081", "")
