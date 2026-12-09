from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from countries.models import Country
from evidence.models import Evidence

from .models import (ApprovalKey, BankAccount, FamilyMember, IdentityCheck, Invitation, Membership, NationalIdCheck,
                     Organisation, Person, ProfessionalLicence, RepresentativeGrant, RightsRequest, RoleGrant,
                     Vetting)
from .normalise import mask


class StrictMixin:
    """Refuse fields the API does not know (TC-ACC-012-02: only catalogued
    fields are accepted, NFR-PRIV-02)."""

    def to_internal_value(self, data):
        if hasattr(data, "keys"):
            unknown = set(data.keys()) - set(self.fields)
            if unknown:
                raise serializers.ValidationError({k: "This field is not accepted." for k in sorted(unknown)})
        return super().to_internal_value(data)


CountryCode = lambda **kw: serializers.SlugRelatedField(slug_field="code", queryset=Country.objects.all(), **kw)  # noqa: E731
EvidenceRef = lambda **kw: serializers.PrimaryKeyRelatedField(queryset=Evidence.objects.all(), **kw)  # noqa: E731


class SmsPauseSerializer(serializers.Serializer):
    reason = serializers.ChoiceField(choices=["phone_changed", "sim_swap"])
    until = serializers.DateTimeField()
    detail = serializers.CharField()


class WorkCountrySerializer(serializers.Serializer):
    code = serializers.CharField()
    name = serializers.CharField()
    currency = serializers.CharField()
    status = serializers.CharField()


class PersonSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    home_country = serializers.SlugRelatedField(slug_field="code", read_only=True)
    email_verified = serializers.SerializerMethodField()
    phone_verified = serializers.SerializerMethodField()
    privacy_notice_pending = serializers.SerializerMethodField()
    channels_off = serializers.ListField(child=serializers.ChoiceField(choices=Person.CHANNELS), required=False)
    second_factor = serializers.SerializerMethodField(
        help_text="FR-ACC-003, FR-ACC-015: how this person signs in and approves on the web: the authenticator "
                  "app, a code by SMS (clients only), or none yet.")
    phone_masked = serializers.SerializerMethodField(help_text="The mobile number as screens show it, e.g. "
                                                               "+44 •••• 123.")
    sms_pause = serializers.SerializerMethodField(
        help_text="FR-ACC-015: when SMS approvals are paused (72 hours after a number change or a reported SIM "
                  "swap), why and until when. Null when not paused.")
    work_countries = serializers.SerializerMethodField(
        help_text="The countries this person works in, from their role grants (every configured country for a grant "
                  "with no country), else their home country. Screens take country, currency and wording from "
                  "here or from the object itself; nothing is hard-coded (CLAUDE.md, DA-09). The home country "
                  "comes first.")

    residence_currency = serializers.SerializerMethodField(
        help_text="The currency configuration gives where the person lives (display.residence_currencies), or null.")
    guide_currency = serializers.SerializerMethodField(
        help_text="UX proposal 7: the currency the apps show '≈' guides in: display_currency when chosen, else "
                  "residence_currency; null when the person chose the home currency or no guide for it is published.")
    guide_currencies = serializers.SerializerMethodField(
        help_text="Currencies with a published guide rate against the home currency: what display_currency may be, "
                  "besides blank (follow where I live) and the home currency (no guide).")

    class Meta:
        model = Person
        fields = ["id", "email", "phone", "full_name", "preferred_language", "residence_country", "home_country",
                  "display_currency", "residence_currency", "guide_currency", "guide_currencies",
                  "mfa_enabled", "second_factor", "phone_masked", "sms_pause", "work_countries", "roles", "status",
                  "id_check_status", "email_verified", "phone_verified", "preferred_channel", "channels_off",
                  "privacy_notice_pending", "created_at"]
        read_only_fields = ["id", "email", "mfa_enabled", "roles", "status", "id_check_status", "created_at"]

    def _offered(self, obj) -> list[str]:
        from .display_currency import guide_currencies

        cache = self.context.setdefault("_guide_currencies", {})
        key = getattr(obj, "home_country_id", None)
        if key not in cache:
            cache[key] = guide_currencies(obj.home_country) if key else []
        return cache[key]

    def get_residence_currency(self, obj) -> str | None:
        from .display_currency import residence_currency

        return residence_currency(obj)

    def get_guide_currency(self, obj) -> str | None:
        from .display_currency import guide_currency

        return guide_currency(obj, self._offered(obj))

    def get_guide_currencies(self, obj) -> list[str]:
        return self._offered(obj)

    def get_second_factor(self, obj) -> str:
        from .services import second_factor

        return second_factor(obj)

    def get_phone_masked(self, obj) -> str:
        from .services import mask_phone

        return mask_phone(obj.phone) if obj.phone else ""

    @extend_schema_field(WorkCountrySerializer(many=True))
    def get_work_countries(self, obj):
        from countries.models import Country
        from countries.selectors import staff_country_codes

        from core.permissions import ALL_ROLES

        codes = staff_country_codes(obj, *[r for r in ALL_ROLES if r != "CL"])
        qs = Country.objects.exclude(status="paused") if codes is None else Country.objects.filter(code__in=codes)
        rows = list(qs.order_by("code"))
        home = obj.home_country
        if not rows and home is not None:
            rows = [home]
        rows.sort(key=lambda c: (c.pk != getattr(home, "pk", None), c.status != "active", c.code))
        return [{"code": c.code, "name": c.name, "currency": c.currency, "status": c.status} for c in rows]

    @extend_schema_field(SmsPauseSerializer(allow_null=True))
    def get_sms_pause(self, obj):
        from .services import sms_allowed, sms_pause

        if not obj.phone or not sms_allowed(obj):
            return None
        p = sms_pause(obj)
        return {"reason": p["reason"], "until": p["until"], "detail": p["detail"]} if p else None

    def get_roles(self, obj) -> list[str]:
        return sorted(obj.roles())

    def get_email_verified(self, obj) -> bool:
        return bool(obj.email_verified_at)

    def get_phone_verified(self, obj) -> bool:
        return bool(obj.phone_verified_at)

    def get_privacy_notice_pending(self, obj) -> str | None:
        """US-DPR-001 AC2: the version to accept, when a newer notice exists."""
        from dataprotection.selectors import pending_notice_version

        return pending_notice_version(obj)


class PersonSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Person
        fields = ["id", "full_name", "email"]


class SignupSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(min_length=10, write_only=True)
    full_name = serializers.CharField()
    phone = serializers.CharField()
    residence_country = serializers.CharField(required=False, allow_blank=True, max_length=2)
    home_country = serializers.CharField(required=False, allow_blank=True, default="", max_length=2,
                                         help_text="Required when Tenmina works in more than one country")
    preferred_language = serializers.CharField(required=False, default="en")
    privacy_notice_version = serializers.CharField(required=False, allow_blank=True)
    mode = serializers.ChoiceField(choices=["session", "token"], required=False, default="session")


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(min_length=10, write_only=True)
    full_name = serializers.CharField()
    phone = serializers.CharField(required=False, allow_blank=True, default="")
    residence_country = serializers.CharField(required=False, allow_blank=True, max_length=2)
    home_country = serializers.CharField(required=False, allow_blank=True, default="", max_length=2,
                                         help_text="Required when Tenmina works in more than one country")
    preferred_language = serializers.CharField(required=False, default="en")
    privacy_notice_version = serializers.CharField(required=False, allow_blank=True)


class SignupResultSerializer(serializers.Serializer):
    person = PersonSerializer()
    verification = serializers.DictField(child=serializers.CharField())


class OtpSendSerializer(serializers.Serializer):
    identifier = serializers.CharField(help_text="Email address or mobile number")
    channel = serializers.ChoiceField(choices=["email", "phone"], required=False)
    purpose = serializers.ChoiceField(choices=["signup", "login"], default="signup")


class OtpVerifySerializer(serializers.Serializer):
    identifier = serializers.CharField()
    channel = serializers.ChoiceField(choices=["email", "phone"])
    code = serializers.CharField()
    mode = serializers.ChoiceField(choices=["session", "token"], required=False, default="session")


class OtpVerifyResultSerializer(serializers.Serializer):
    email_verified = serializers.BooleanField()
    phone_verified = serializers.BooleanField()
    verified = serializers.BooleanField()
    person = PersonSerializer(required=False)
    access = serializers.CharField(required=False)
    refresh = serializers.CharField(required=False)
    expires_in = serializers.IntegerField(required=False)


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(required=False, help_text="Email address or mobile number")
    email = serializers.CharField(required=False, help_text="Same as identifier (older clients)")
    password = serializers.CharField(required=False, write_only=True)
    otp = serializers.CharField(required=False, help_text="One-time code instead of a password")
    channel = serializers.ChoiceField(choices=["email", "phone"], required=False)
    code = serializers.CharField(required=False, help_text="The second factor: the authenticator code, or the "
                                                            "code sent by SMS when the answer was mfa-required "
                                                            "with method sms (FR-ACC-015)")

    def validate(self, attrs):
        attrs["identifier"] = attrs.get("identifier") or attrs.get("email") or ""
        if not attrs["identifier"]:
            raise serializers.ValidationError({"identifier": "Enter your email address or mobile number."})
        if not attrs.get("password") and not attrs.get("otp"):
            raise serializers.ValidationError({"password": "Enter your password or a one-time code."})
        return attrs


class TokenPairSerializer(serializers.Serializer):
    person = PersonSerializer(required=False)
    access = serializers.CharField()
    refresh = serializers.CharField()
    expires_in = serializers.IntegerField()
    privacy_notice_pending = serializers.CharField(allow_null=True, required=False)


class RefreshSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class PasswordResetSerializer(serializers.Serializer):
    identifier = serializers.CharField()
    channel = serializers.ChoiceField(choices=["email", "phone"], required=False)


class PasswordResetConfirmSerializer(serializers.Serializer):
    identifier = serializers.CharField()
    channel = serializers.ChoiceField(choices=["email", "phone"], required=False)
    code = serializers.CharField(help_text="The code from the email (or the phone)")
    sms_code = serializers.CharField(required=False, allow_blank=True, default="",
                                     help_text="FR-ACC-015: for a client whose second factor is SMS, the code "
                                               "texted to the phone as well")
    new_password = serializers.CharField(min_length=10, write_only=True)


class PasswordChangeSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(min_length=10, write_only=True)


class CodeSerializer(serializers.Serializer):
    code = serializers.CharField()


class StepUpSerializer(StrictMixin, serializers.Serializer):
    """A fresh MFA step-up: the authenticator `code`; an SMS `code` with
    `method` "sms" (clients only, FR-ACC-015); or a signature from this
    phone's approval key over a challenge (FR-ACC-014). Without `method`, a
    code is the authenticator's when the person has one, else an SMS code."""

    method = serializers.ChoiceField(choices=["totp", "sms"], required=False, allow_blank=True, default="")
    code = serializers.CharField(required=False, allow_blank=True, default="")
    key_id = serializers.UUIDField(required=False, allow_null=True, default=None)
    challenge = serializers.CharField(required=False, allow_blank=True, default="")
    signature = serializers.CharField(required=False, allow_blank=True, default="",
                                      help_text="Ed25519 signature, base64 or base64url, over the UTF-8 bytes of "
                                                "the challenge's `message`.")
    assertion = serializers.JSONField(required=False, default=None,
                                      help_text="Web: the passkey's answer from navigator.credentials.get() over "
                                                "the challenge, as WebAuthn JSON (base64url).")


class MfaChallengeResultSerializer(serializers.Serializer):
    challenge = serializers.CharField()
    message = serializers.CharField(help_text="The exact text to sign: a fixed prefix, then the challenge.")
    expires_at = serializers.DateTimeField()


class ApprovalKeyEnrolSerializer(StrictMixin, serializers.Serializer):
    public_key = serializers.CharField(required=False, allow_blank=True, default="",
                                       help_text="Phone apps: Ed25519 public key, 32 raw bytes in base64 or "
                                                 "base64url, or DER SubjectPublicKeyInfo in base64.")
    device_name = serializers.CharField(max_length=80)
    platform = serializers.ChoiceField(choices=["ios", "android", "web"])
    challenge = serializers.CharField(required=False, allow_blank=True, default="",
                                      help_text="Web: the challenge from POST /v1/auth/mfa/challenge that the "
                                                "passkey was made with.")
    credential = serializers.JSONField(required=False, default=None,
                                       help_text="Web: the passkey made by navigator.credentials.create(), as "
                                                 "WebAuthn JSON (id, rawId, type, response.clientDataJSON, "
                                                 "response.attestationObject, base64url).")
    code = serializers.CharField(required=False, allow_blank=True, default="",
                                 help_text="The authenticator code, or for a client without one the code sent "
                                           "by POST /v1/auth/mfa/sms. Without it, a code step-up in the last 5 "
                                           "minutes is needed.")


class ApprovalKeySerializer(serializers.ModelSerializer):
    class Meta:
        model = ApprovalKey
        fields = ["id", "device_name", "platform", "key_alg", "status", "created_at", "last_used_at", "revoked_at",
                  "revoke_reason"]
        read_only_fields = fields


class MfaSetupResultSerializer(serializers.Serializer):
    otpauth_uri = serializers.CharField()
    secret = serializers.CharField()


class MfaStepUpResultSerializer(serializers.Serializer):
    mfa_at = serializers.DateTimeField()
    valid_for_seconds = serializers.IntegerField()
    mfa_method = serializers.ChoiceField(choices=["totp", "device_biometric", "sms_code"])


class SmsCodeSentSerializer(serializers.Serializer):
    sent_to = serializers.CharField(help_text="The number the code went to, masked: +44 •••• 123")
    expires_in = serializers.IntegerField(help_text="Seconds the code works for")
    detail = serializers.CharField()


class PhoneChangeSerializer(StrictMixin, serializers.Serializer):
    phone = serializers.CharField(help_text="The new mobile number with its country code")
    password = serializers.CharField(write_only=True)


class CsrfSerializer(serializers.Serializer):
    csrf_token = serializers.CharField()


class DetailSerializer(serializers.Serializer):
    detail = serializers.CharField()


class DecisionSerializer(serializers.Serializer):
    decision = serializers.ChoiceField(choices=["approve", "reject"], default="approve")
    note = serializers.CharField(required=False, allow_blank=True, default="")


class ReasonSerializer(serializers.Serializer):
    reason = serializers.CharField()


# ---- organisations

class OrganisationSerializer(StrictMixin, serializers.ModelSerializer):
    country = CountryCode()
    my_org_role = serializers.SerializerMethodField()

    class Meta:
        model = Organisation
        fields = ["id", "name", "kind", "country", "registration_number", "status", "contact_email",
                  "contact_phone", "address", "my_org_role", "created_at"]
        read_only_fields = ["id", "status", "my_org_role", "created_at"]

    def get_my_org_role(self, obj) -> str | None:
        req = self.context.get("request")
        if not req:
            return None
        m = Membership.objects.filter(organisation=obj, person=req.user, status="active").first()
        return m.org_role if m else None


class MembershipSerializer(serializers.ModelSerializer):
    person = PersonSummarySerializer(read_only=True)

    class Meta:
        model = Membership
        fields = ["id", "organisation", "person", "org_role", "status", "added_by", "removed_at", "created_at"]


class AddMemberSerializer(serializers.Serializer):
    email = serializers.EmailField()
    full_name = serializers.CharField(required=False, allow_blank=True, default="")
    org_role = serializers.ChoiceField(choices=["admin", "member"], default="member")


class AddMemberResultSerializer(serializers.Serializer):
    membership = MembershipSerializer(allow_null=True)
    invitation_id = serializers.UUIDField(allow_null=True)


# ---- roles, invitations, rights

class RoleGrantSerializer(serializers.ModelSerializer):
    country = serializers.SlugRelatedField(slug_field="code", read_only=True)

    class Meta:
        model = RoleGrant
        fields = ["id", "person", "role", "country", "organisation", "scope_type", "scope_id", "granted_by",
                  "approval_request", "valid_to", "revoked_at", "revoke_reason", "created_at"]


class GrantRoleSerializer(StrictMixin, serializers.Serializer):
    role = serializers.CharField(max_length=4)
    country = CountryCode(required=False, allow_null=True)
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.all(), required=False,
                                                      allow_null=True)
    scope_type = serializers.ChoiceField(choices=RoleGrant.SCOPE_TYPES, required=False)
    scope_id = serializers.UUIDField(required=False)


class PersonPickSerializer(serializers.Serializer):
    """One row of the staff people picker: enough to choose the right person, nothing more."""
    id = serializers.UUIDField()
    full_name = serializers.CharField()
    roles = serializers.ListField(child=serializers.CharField())
    email_masked = serializers.CharField()


class PersonPickPageSerializer(serializers.Serializer):
    items = PersonPickSerializer(many=True)
    next_cursor = serializers.CharField(allow_null=True)


class AdminPersonSerializer(serializers.ModelSerializer):
    home_country = serializers.SlugRelatedField(slug_field="code", read_only=True)
    grants = serializers.SerializerMethodField()

    class Meta:
        model = Person
        fields = ["id", "email", "phone", "full_name", "home_country", "status", "mfa_enabled", "id_check_status",
                  "is_active", "locked_until", "grants", "created_at"]

    def get_grants(self, obj) -> list[dict]:
        return RoleGrantSerializer(obj.role_grants.filter(revoked_at__isnull=True), many=True).data


class InvitationSerializer(StrictMixin, serializers.ModelSerializer):
    country = CountryCode(required=False, allow_null=True)
    roles = serializers.ListField(child=serializers.CharField(max_length=4), required=False)

    class Meta:
        model = Invitation
        fields = ["id", "email", "full_name", "roles", "country", "organisation", "case_id", "status", "expires_at",
                  "invited_by", "accepted_person", "accepted_at", "created_at"]
        read_only_fields = ["id", "status", "expires_at", "invited_by", "accepted_person", "accepted_at",
                            "created_at"]


class AcceptInvitationSerializer(serializers.Serializer):
    token = serializers.CharField()
    password = serializers.CharField(write_only=True)
    full_name = serializers.CharField(required=False, allow_blank=True, default="")
    phone = serializers.CharField(required=False, allow_blank=True, default="")
    privacy_notice_version = serializers.CharField(required=False, allow_blank=True)


class RightsRequestSerializer(StrictMixin, serializers.ModelSerializer):
    country = CountryCode(required=False, allow_null=True)
    person_name = serializers.CharField(source="person.full_name", read_only=True)
    approval_status = serializers.CharField(source="approval_request.status", read_only=True, default=None)

    class Meta:
        model = RightsRequest
        fields = ["id", "person", "person_name", "right", "country", "reason", "requested_by", "approval_request",
                  "approval_status", "grant", "status", "created_at"]
        read_only_fields = ["id", "requested_by", "approval_request", "grant", "status", "created_at"]


# ---- licences

class LicenceSerializer(StrictMixin, serializers.ModelSerializer):
    person = serializers.PrimaryKeyRelatedField(queryset=Person.objects.all(), required=False)
    country = CountryCode(required=False)
    evidence = EvidenceRef(required=False, allow_null=True)
    valid_today = serializers.SerializerMethodField()

    class Meta:
        model = ProfessionalLicence
        validators = []  # uniqueness is checked in services and the database
        fields = ["id", "person", "role", "country", "body", "number", "expires_on", "status", "verified_by",
                  "verified_on", "evidence", "rejected_reason", "valid_today", "created_at"]
        read_only_fields = ["id", "status", "verified_by", "verified_on", "rejected_reason", "valid_today",
                            "created_at"]

    def get_valid_today(self, obj) -> bool:
        from django.utils import timezone

        return obj.status == "verified" and obj.expires_on >= timezone.localdate()


# ---- identity

class IdentityCheckSerializer(serializers.ModelSerializer):
    person = PersonSummarySerializer(read_only=True)
    document_number = serializers.SerializerMethodField()

    class Meta:
        model = IdentityCheck
        fields = ["id", "person", "method", "provider", "provider_reference", "provider_result", "document_type",
                  "document_number", "status", "reviewed_by", "reviewed_at", "evidence", "notes", "created_at"]

    def get_document_number(self, obj) -> str:
        return mask(obj.document_number)


class StartIdentityCheckSerializer(StrictMixin, serializers.Serializer):
    document_type = serializers.ChoiceField(choices=IdentityCheck.DOCUMENT_TYPES)
    document_number = serializers.CharField()
    country = CountryCode(required=False)


class ManualCheckSerializer(StrictMixin, serializers.Serializer):
    person = serializers.PrimaryKeyRelatedField(queryset=Person.objects.all(), required=False)
    document_type = serializers.ChoiceField(choices=IdentityCheck.DOCUMENT_TYPES)
    document_number = serializers.CharField()
    outcome = serializers.ChoiceField(choices=["passed", "failed"])
    evidence = EvidenceRef(required=False, allow_null=True)
    notes = serializers.CharField(required=False, allow_blank=True, default="")


class NationalIdCheckSerializer(serializers.ModelSerializer):
    """Result, reference and time only (FR-ACC-013). The number is masked."""

    country = serializers.SlugRelatedField(slug_field="code", read_only=True)
    id_number = serializers.SerializerMethodField()

    class Meta:
        model = NationalIdCheck
        fields = ["id", "country", "subject_role", "person", "subject_name", "id_number", "channel", "adapter",
                  "requested_by", "requested_at", "result", "provider_reference", "checked_at", "checked_by",
                  "attempts", "context_type", "context_id"]

    def get_id_number(self, obj) -> str:
        return mask(obj.id_number)


class RequestNationalIdCheckSerializer(serializers.Serializer):
    country = CountryCode(required=False)
    subject_role = serializers.ChoiceField(choices=NationalIdCheck.SUBJECT_ROLES)
    subject_name = serializers.CharField()
    id_number = serializers.CharField()
    person = serializers.PrimaryKeyRelatedField(queryset=Person.objects.all(), required=False, allow_null=True)
    adapter = serializers.ChoiceField(choices=["api", "staff_portal"], default="api")
    context_type = serializers.CharField(required=False, allow_blank=True, default="")
    context_id = serializers.UUIDField(required=False, allow_null=True)


class StaffPortalResultSerializer(serializers.Serializer):
    id_number = serializers.CharField()
    result = serializers.ChoiceField(choices=["match", "no_match", "not_found"])
    provider_reference = serializers.CharField()
    returned_name = serializers.CharField(required=False, allow_blank=True, default="")


# ---- representatives, family, bank accounts, vetting

class RepresentativeSerializer(StrictMixin, serializers.ModelSerializer):
    email = serializers.EmailField(source="invited_email")
    full_name = serializers.CharField(source="invited_name", required=False, allow_blank=True)
    representative = PersonSummarySerializer(read_only=True)
    client = PersonSummarySerializer(read_only=True)

    class Meta:
        model = RepresentativeGrant
        fields = ["id", "client", "email", "full_name", "representative", "subject_type", "subject_id", "read_only",
                  "expires_at", "status", "revoked_at", "created_at"]
        read_only_fields = ["id", "client", "representative", "read_only", "status", "revoked_at", "created_at"]


class FamilyMemberSerializer(StrictMixin, serializers.ModelSerializer):
    country = CountryCode(required=False)

    class Meta:
        model = FamilyMember
        fields = ["id", "full_name", "relationship", "phone", "address", "latitude", "longitude",
                  "may_confirm_visits", "country", "status", "person", "removed_at", "created_at"]
        read_only_fields = ["id", "status", "person", "removed_at", "created_at"]


class BankAccountSerializer(StrictMixin, serializers.ModelSerializer):
    country = CountryCode(required=False)
    evidence = EvidenceRef(required=False, allow_null=True)
    account_number = serializers.CharField(write_only=True)
    account_number_last4 = serializers.CharField(source="last4", read_only=True)
    holder = PersonSummarySerializer(read_only=True)
    approval_status = serializers.CharField(source="approval_request.status", read_only=True, default=None)
    purpose = serializers.ChoiceField(choices=["rent_destination", "professional_pay"], required=False)

    class Meta:
        model = BankAccount
        fields = ["id", "holder", "country", "bank_name", "branch", "account_number", "account_number_last4",
                  "account_name", "name_match", "name_source", "verification_status", "evidence", "approval_request",
                  "approval_status", "bank_partner_id", "purpose", "verified_at", "created_at"]
        read_only_fields = ["id", "holder", "name_match", "verification_status", "approval_request",
                            "approval_status", "verified_at", "created_at"]


class BankVerificationSerializer(StrictMixin, serializers.Serializer):
    evidence = EvidenceRef(required=False, allow_null=True)
    name_source = serializers.ChoiceField(choices=["bank_letter", "bank_name_check"], default="bank_letter")


class VettingSerializer(StrictMixin, serializers.ModelSerializer):
    country = CountryCode(required=False)
    person = serializers.PrimaryKeyRelatedField(queryset=Person.objects.all())
    national_id_check = serializers.PrimaryKeyRelatedField(queryset=NationalIdCheck.objects.all(), required=False,
                                                           allow_null=True)
    references_evidence = EvidenceRef(required=False, allow_null=True)
    background_check_evidence = EvidenceRef(required=False, allow_null=True)
    training_evidence = EvidenceRef(required=False, allow_null=True)

    class Meta:
        model = Vetting
        validators = []  # uniqueness is checked in services and the database
        fields = ["id", "person", "kind", "country", "national_id_check", "references_evidence",
                  "background_check_evidence", "training_evidence", "checklist_version", "status", "created_by",
                  "vetted_by", "vetted_at", "valid_until", "revoke_reason", "created_at"]
        read_only_fields = ["id", "checklist_version", "status", "created_by", "vetted_by", "vetted_at",
                            "valid_until", "revoke_reason", "created_at"]


# ---- home

class HomeItemSerializer(serializers.Serializer):
    kind = serializers.CharField()
    id = serializers.CharField()
    title = serializers.CharField()
    status = serializers.CharField(allow_blank=True)
    status_text = serializers.CharField(allow_blank=True)
    next_date = serializers.CharField(allow_null=True)
    needs_action = serializers.BooleanField()
    link = serializers.CharField(allow_blank=True)
    family_member_id = serializers.CharField(allow_null=True)
    line = serializers.CharField(allow_blank=True)
    amount = serializers.DictField(allow_null=True, required=False)
    action = serializers.CharField(allow_blank=True, required=False, help_text="The verb on the button: Approve, Pay, Send…")
    due_label = serializers.CharField(allow_blank=True, required=False, help_text="Overdue, Due today, Due in 3 days, Due 17 Dec")
    urgency = serializers.IntegerField(required=False, help_text="0 now, 1 this fortnight, 2 later, 3 no date")


class HomeSerializer(serializers.Serializer):
    person = PersonSerializer()
    family_members = FamilyMemberSerializer(many=True)
    items = HomeItemSerializer(many=True)
    needs_action_count = serializers.IntegerField()


class PersonPickSerializer(serializers.Serializer):
    """A back-office people picker row: never more than this (no full email, phone or address)."""

    id = serializers.UUIDField()
    name = serializers.CharField()
    roles = serializers.ListField(child=serializers.CharField())
    email_masked = serializers.CharField()


class PeopleSearchQuery(serializers.Serializer):
    search = serializers.CharField(help_text="Part of a name or email; at least 2 characters.")
    role = serializers.CharField(required=False, allow_blank=True, help_text="Only people holding this role.")
    limit = serializers.IntegerField(required=False, min_value=1, max_value=50, default=20)


class PeopleSearchResultSerializer(serializers.Serializer):
    items = PersonPickSerializer(many=True)
