"""Passkeys as approval keys in a browser (FR-ACC-014, spec 01 v0.31).

The client app on the web has no keychain Tenmina can reach, so Face ID or a
fingerprint there goes through WebAuthn: the browser makes a passkey on this
device (platform authenticator only, user verification required) and Tenmina
keeps its public key, exactly like a phone's approval key. A step-up is the
passkey's signature over the same one-time challenge (2 minutes, single use),
checked here, and counts as `device_biometric`.

Only origins Tenmina serves the app from may make or use a passkey: those in
TENMINA_WEBAUTHN_ORIGINS (default: the CORS list), or the API's own host over
HTTPS when the API serves the app itself (the test server). The passkey is
bound to that host (the relying party id), so a page on another host cannot
use it.
"""

from __future__ import annotations

import base64
import hashlib
import json
from dataclasses import dataclass
from urllib.parse import urlparse

from django.conf import settings

from core.errors import Invalid


def _b64url_decode(text: str) -> bytes:
    text = str(text or "")
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def _b64url(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def configured_origins() -> list[str]:
    raw = getattr(settings, "WEBAUTHN_ORIGINS", None) or getattr(settings, "CORS_ALLOWED_ORIGINS", [])
    return [o.strip().rstrip("/") for o in raw if o and o.strip()]


def allowed_origin(origin: str, host: str = "") -> bool:
    """The page that asked for the passkey: a configured origin, or this API's own host over HTTPS."""
    origin = (origin or "").rstrip("/")
    if not origin:
        return False
    if origin in configured_origins():
        return True
    u = urlparse(origin)
    return bool(host) and u.scheme == "https" and u.netloc == host and not u.path


def _client_origin(response: dict) -> str:
    try:
        data = json.loads(_b64url_decode(response["clientDataJSON"]))
        return str(data.get("origin") or "")
    except (KeyError, TypeError, ValueError):
        return ""


def _bad(detail="The browser sent a passkey Tenmina cannot use. Try again, or use the code instead.",
         code="passkey-invalid"):
    return Invalid(detail, code=code)


@dataclass
class NewPasskey:
    public_key: str  # COSE key, base64
    key_sha256: str
    credential_id: str  # base64url
    rp_id: str
    sign_count: int
    backed_up: bool


def verify_new_passkey(credential, challenge: str, host: str = "") -> NewPasskey:
    """Check a passkey made by navigator.credentials.create() over `challenge` (already spent by the caller)."""
    from webauthn import verify_registration_response
    from webauthn.helpers import parse_registration_credential_json
    from webauthn.helpers.exceptions import InvalidRegistrationResponse
    from webauthn.helpers.structs import COSEAlgorithmIdentifier as Alg

    if not isinstance(credential, dict) or not isinstance(credential.get("response"), dict):
        raise _bad()
    origin = _client_origin(credential["response"])
    if not allowed_origin(origin, host):
        raise _bad("Face ID in the browser works only on Tenmina's own site.", code="passkey-origin")
    try:
        parsed = parse_registration_credential_json(json.dumps(credential))
        v = verify_registration_response(
            credential=parsed, expected_challenge=str(challenge).encode(), expected_origin=origin,
            expected_rp_id=urlparse(origin).hostname or "", require_user_verification=True,
            supported_pub_key_algs=[Alg.ECDSA_SHA_256, Alg.EDDSA, Alg.RSASSA_PKCS1_v1_5_SHA_256],
        )
    except (InvalidRegistrationResponse, ValueError, TypeError, KeyError) as exc:
        raise _bad() from exc
    return NewPasskey(
        public_key=base64.b64encode(v.credential_public_key).decode(),
        key_sha256=hashlib.sha256(v.credential_public_key).hexdigest(),
        credential_id=_b64url(v.credential_id),
        rp_id=urlparse(origin).hostname or "",
        sign_count=int(v.sign_count or 0),
        backed_up=bool(getattr(v, "credential_backed_up", False)),
    )


def verify_passkey_assertion(key, assertion, challenge: str, host: str = "") -> int:
    """Check the passkey's answer from navigator.credentials.get() over `challenge` (already spent by the caller).
    Returns the new signature counter."""
    from webauthn import verify_authentication_response
    from webauthn.helpers import parse_authentication_credential_json
    from webauthn.helpers.exceptions import InvalidAuthenticationResponse

    if not isinstance(assertion, dict) or not isinstance(assertion.get("response"), dict):
        raise _bad()
    if str(assertion.get("id") or "") != key.credential_id:
        raise _bad("That passkey is not the one set up for approvals on this device. Use the code instead.",
                   code="passkey-unknown")
    origin = _client_origin(assertion["response"])
    if not allowed_origin(origin, host) or urlparse(origin).hostname != key.rp_id:
        raise _bad("Face ID in the browser works only on Tenmina's own site.", code="passkey-origin")
    try:
        parsed = parse_authentication_credential_json(json.dumps(assertion))
        v = verify_authentication_response(
            credential=parsed, expected_challenge=str(challenge).encode(), expected_rp_id=key.rp_id,
            expected_origin=origin, credential_public_key=base64.b64decode(key.public_key),
            credential_current_sign_count=int(key.sign_count or 0), require_user_verification=True,
        )
    except (InvalidAuthenticationResponse, ValueError, TypeError, KeyError) as exc:
        raise _bad("The passkey's signature did not check out. Use the code instead.",
                   code="mfa-signature-invalid") from exc
    return int(v.new_sign_count or 0)
