"""The configurable values of FR-ADM-005 and 02 section 6.8 (`adm_setting`).

Every default here is a working assumption, not verified data. Defaults
marked `to_verify` count as unset: a feature flag that depends on them cannot
be switched on until an administrator sets the value (US-ADM-005 criterion 2).

`affects_release`: a change needs a second administrator
(approval `release_setting_change`). `second_admin`: a change needs a second
administrator for another reason (approval `setting_change`).
"""
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation

from core.errors import Invalid


@dataclass(frozen=True)
class SettingDef:
    key: str
    type: str  # int | decimal | money | text | choice | json | list | bool
    default: object
    description: str
    unit: str = ""
    min: object = None
    max: object = None
    choices: tuple = ()
    affects_release: bool = False
    second_admin: bool = False
    to_verify: bool = False
    source: str = ""
    per_country: bool = True
    tags: tuple = field(default_factory=tuple)


S = SettingDef
DEFS = [
    S("fresh_search_window_days", "int", 14, "Fresh-search window, counted from the registry result date",
      "days", 1, 90, affects_release=True, to_verify=True, source="RUL-07"),
    S("listing_report_max_age_days", "int", 90, "Oldest report a listing may show", "days", 1, 365,
      affects_release=True, to_verify=True, source="RUL-12"),
    S("badge_validity_days", "int", 180, "How long a verified badge stays valid", "days", 1, 730,
      affects_release=True, to_verify=True, source="FR-LST-006"),
    S("plot_buffer_m", "decimal", "50", "Buffer distance around a plot for overlays", "m", "0", "1000",
      to_verify=True, source="FR-GEO-002"),
    S("device_time_gap_s", "int", 300, "Largest gap between device and server time before a flag", "s", 1, 86400,
      to_verify=True, source="FR-MOB-011"),
    S("dispute_deadlines", "json", {"response_days": 5, "evidence_days": 10, "decision_days": 10, "appeal_days": 10},
      "Dispute deadlines", "working days", affects_release=True, to_verify=True, source="FR-DSP-003"),
    S("client_approval_reminder_days", "int", 3, "Days before the client is reminded of an approval", "days", 1, 30,
      affects_release=True, to_verify=True, source="FR-ESC-006"),
    S("ntf_amount_threshold", "money", {"amount": "500.00", "currency": "USD"},
      "Amounts above this never appear in SMS, WhatsApp or push", "money", "0", None, to_verify=True,
      source="FR-NTF-004"),
    S("prj_enhanced_check_amount", "money", {"amount": "10000.00", "currency": "USD"},
      "Project fund amount that triggers enhanced checks", "money", "0", None, affects_release=True,
      to_verify=True, source="FR-PRJ-005"),
    S("checkin_radius_m", "int", 100, "Check-in distance from the registered address", "m", 10, 2000,
      to_verify=True, source="ADR-19"),
    S("visit_confirm_hours", "int", 24, "Hours a family member has to confirm a visit", "hours", 1, 72,
      source="FR-CARE-005"),
    S("rent_grace_days", "int", 5, "Days after the due date before rent is late", "days", 0, 60, to_verify=True,
      source="FR-PMG-003"),
    S("receipt_target_days", "int", 10, "Days for an institution to return a receipt", "days", 1, 60,
      to_verify=True, source="FR-FEE-004"),
    S("payee_cooling_off_hours", "int", 72, "Cooling-off after a payee account change", "hours", 1, 720,
      affects_release=True, to_verify=True, source="RUL-28"),
    S("recheck_sample_pct", "decimal", "5", "Monthly re-check share", "%", "0.5", "100", affects_release=True,
      to_verify=True, source="RUL-32"),
    S("search_result_overdue_days", "int", 10, "Days before a missing registry result is overdue", "days", 1, 90,
      to_verify=True, source="FR-CASE-016"),
    S("release_bank_pay_working_days", "int", 2, "Working days for the bank to pay after sending", "working days",
      1, 20, affects_release=True, to_verify=True, source="NFR-PERF-06"),
    S("release_median_target_working_days", "int", 5, "Median release time target (a reporting target)",
      "working days", 1, 30, affects_release=True, to_verify=True, source="NFR-PERF-06"),
    S("fx_hold_buffer_pct", "decimal", "5", "Foreign currency buffer for conversion at release", "%", "0", "50",
      affects_release=True, to_verify=True, source="RUL-36"),
    S("fx_comparison_providers", "list", [], "Providers in the daily rate comparison, per corridor", "",
      second_admin=True, to_verify=True, source="FR-ESC-024"),
    S("fx_comparison_amounts", "json", {}, "Send amounts per corridor for the comparison bands", "",
      to_verify=True, source="FR-ESC-024"),
    S("fx_rate_stale_hours", "int", 24, "A reference rate older than this cannot back a quote", "hours", 1, 168,
      to_verify=True, source="FR-ESC-023"),
    S("fx_quote_valid_minutes", "int", 15, "How long a quote holds", "minutes", 1, 240, to_verify=True,
      source="FR-ESC-023"),
    S("fx_delivery_tolerance", "decimal", "1.00", "Rounding allowed between quoted and delivered amount",
      "local currency", "0", "100", to_verify=True, source="IF-15"),
    S("app_fee_payment_mode", "choice", "web", "How the apps take Haily's fees (per country)", "",
      choices=("web", "in_app_provider"), second_admin=True, source="FR-APP-005"),
    # Keys the line modules read from the country configuration (countries.selectors.config). A value in the
    # published country configuration wins; else an administrator's setting row; else the module's default,
    # which is the default shown here. All are working assumptions [TO VERIFY].
    S("fees.payment_route", "choice", "client_direct", "How family payments to institutions are paid: the client "
      "pays the verified account directly, or the bank pays from money held for the client", "",
      choices=("client_direct", "held_funds"), affects_release=True, to_verify=True, source="FR-FEE-003"),
    S("fees.service_fee", "choice", "per_payment", "Haily's own fee on a family payment: per payment, or none",
      "", choices=("per_payment", "none"), second_admin=True, to_verify=True, source="FR-FEE-003"),
    S("fees.term_months", "int", 4, "Length of a school term for recurring fee schedules", "months", 1, 12,
      to_verify=True, source="FR-FEE-005"),
    S("construction.payment_route", "choice", "client_direct", "How stage payments on a build are paid: the client "
      "pays the verified contractor directly, or the bank pays from escrow", "",
      choices=("client_direct", "escrow"), affects_release=True, to_verify=True, source="FR-BLD-005"),
    S("pmg.repair_single_quote_max_amount", "decimal", None, "Largest repair that may go ahead on one quote (unset: "
      "every repair needs two quotes)", "local currency", "0", None, affects_release=True, to_verify=True,
      source="FR-PMG-004"),
    S("pmg.inspection_interval_months", "int", 6, "Months between routine inspections of a managed property",
      "months", 1, 24, to_verify=True, source="FR-PMG-002"),
    S("evt.deposit_share_pct", "decimal", "50", "Share of an event vendor's price paid as a deposit", "%", "0",
      "100", affects_release=True, to_verify=True, source="FR-EVT-002"),
    S("insurance.renewal_reminder_days", "int", 30, "Days before renewal that the client is reminded", "days", 1,
      120, to_verify=True, source="FR-INS-003"),
    S("insurance.premium_lead_days", "int", 14, "Days before a premium is due that the client is reminded", "days",
      1, 60, to_verify=True, source="FR-INS-002"),
    S("registration_lodge_working_days", "int", 5, "Working days after the release for the lawyer to lodge the "
      "buyer's documents, and for the registry to acknowledge them", "working days", 1, 30, to_verify=True,
      source="RUL-39, FR-CASE-018"),
    S("registration.caveat_allowed", "bool", False, "A buyer's caveat must be on record before a purchase is "
      "released (switch on only once the lawyer's answer to Q-38 is recorded)", "", affects_release=True,
      second_admin=True, to_verify=True, source="Q-38, FR-ESC-030"),
    S("watch.search_every_days", "int", 182, "Days between official searches on a watched plot", "days", 30, 730,
      to_verify=True, source="Q-40, FR-WCH-002"),
    S("watch.visit_every_days", "int", 91, "Days between site visits to a watched plot", "days", 14, 365,
      to_verify=True, source="Q-40, FR-WCH-003"),
    S("watch.incident_working_days", "int", 1, "Working days for the case manager to open an incident after a "
      "change is found on a watched plot", "working days", 1, 10, to_verify=True, source="RUL-40"),
    S("watch.report_max_age_days", "int", 365, "Oldest Haily report that lets a client put a plot on watch "
      "without a new verification", "days", 30, 1825, to_verify=True, source="FR-WCH-001"),
    S("watch.check_overdue_working_days", "int", 5, "Working days after its due date that an open land watch "
      "search or visit is reported to the case manager as overdue", "working days", 1, 30, to_verify=True,
      source="AL-65, FR-WCH-002, FR-WCH-003"),
    S("watch.renewal_reminder_days", "list", [30, 7], "Days before a land watch's paid period ends that the client "
      "is reminded to renew, one reminder for each", "days", to_verify=True, source="FR-WCH-009"),
    S("watch.monthly_reminder_days", "list", [5, 1], "Days before a monthly land watch's paid date that the "
      "client is reminded to pay the next month, one reminder for each", "days", to_verify=True,
      source="FR-WCH-009"),
    S("watch.expiry_notice_days", "int", 30, "Days before a land watch's paid period ends that it is listed for "
      "the case managers", "days", 1, 90, to_verify=True, source="AL-65, FR-WCH-008"),
    S("display.residence_currencies", "json", {
        "GB": "GBP", "US": "USD", "CA": "CAD", "AU": "AUD", "NZ": "NZD", "CH": "CHF", "ZA": "ZAR", "AE": "AED",
        "NG": "NGN", "NO": "NOK", "SE": "SEK", "DK": "DKK",
        "AT": "EUR", "BE": "EUR", "CY": "EUR", "DE": "EUR", "EE": "EUR", "ES": "EUR", "FI": "EUR", "FR": "EUR",
        "GR": "EUR", "HR": "EUR", "IE": "EUR", "IT": "EUR", "LT": "EUR", "LU": "EUR", "LV": "EUR", "MT": "EUR",
        "NL": "EUR", "PT": "EUR", "SI": "EUR", "SK": "EUR"},
      "The currency a client living in each country thinks in (country code to currency code). Picks which guide "
      "rate the apps offer next to the home currency; a currency with no published guide is never offered, and a "
      "client may choose another one in their profile", "", source="US-ADM-002, UX proposal 7"),
    S("insurance.intermediary_licence_required", "bool", True, "Haily must hold an intermediary licence before "
      "insurance is offered in the country", "", second_admin=True, to_verify=True, source="C-11"),
]
REGISTRY = {d.key: d for d in DEFS}

# Settings a feature needs before it can be switched on (US-ADM-005 criterion 2).
FLAG_REQUIRES = {
    "escrow.enabled": ["fresh_search_window_days", "client_approval_reminder_days", "payee_cooling_off_hours",
                       "release_bank_pay_working_days", "release_median_target_working_days",
                       "fx_hold_buffer_pct", "fx_rate_stale_hours", "fx_quote_valid_minutes", "recheck_sample_pct"],
    "listings.enabled": ["listing_report_max_age_days", "badge_validity_days", "fresh_search_window_days"],
    "mobile.capture": ["device_time_gap_s", "plot_buffer_m"],
    "projects.funds": ["prj_enhanced_check_amount"],
    "building.construction": ["device_time_gap_s"],
    "lines.fee": ["receipt_target_days", "ntf_amount_threshold"],
    "lines.care": ["checkin_radius_m", "visit_confirm_hours"],
    "lines.pmg": ["rent_grace_days"],
    "lines.tsk": ["search_result_overdue_days"],
    "lines.watch": ["watch.search_every_days", "watch.visit_every_days", "watch.incident_working_days",
                    "watch.report_max_age_days", "watch.renewal_reminder_days",
                    "watch.monthly_reminder_days"],
}


def definition(key: str) -> SettingDef:
    d = REGISTRY.get(key)
    if d is None:
        raise Invalid(f"There is no setting called '{key}'.", code="unknown-setting")
    return d


def _range_msg(d):
    lo = "" if d.min is None else f"from {d.min}"
    hi = "" if d.max is None else f"to {d.max}"
    return " ".join(x for x in (lo, hi) if x) + (f" {d.unit}" if d.unit else "")


def validate(key: str, value):
    """Check a value against its definition; return the normalised value.
    Unsafe values are refused with the allowed range (TC-ADM-005-02)."""
    d = definition(key)
    err = {"allowed": {"min": d.min, "max": d.max, "choices": list(d.choices), "type": d.type}}
    if d.type in ("json", "list") and isinstance(value, str):
        # The back office form sends an object or a list as JSON text.
        import json

        try:
            value = json.loads(value)
        except ValueError:
            raise Invalid(f"{key} must be written as JSON, for example {json.dumps(d.default)[:80]}.",
                          code="setting-out-of-range", extra=err) from None
    if d.type == "int":
        try:
            v = int(value)
            if str(value).strip() not in (str(v), f"{v}.0"):
                raise ValueError
        except (TypeError, ValueError):
            raise Invalid(f"{key} must be a whole number.", code="setting-out-of-range", extra=err) from None
        if (d.min is not None and v < d.min) or (d.max is not None and v > d.max):
            raise Invalid(f"{key} must be {_range_msg(d)}.", code="setting-out-of-range", extra=err)
        return v
    if d.type in ("decimal", "money"):
        raw = value.get("amount") if (d.type == "money" and isinstance(value, dict)) else value
        try:
            v = Decimal(str(raw))
        except (InvalidOperation, TypeError):
            raise Invalid(f"{key} must be a number.", code="setting-out-of-range", extra=err) from None
        if (d.min is not None and v < Decimal(str(d.min))) or (d.max is not None and v > Decimal(str(d.max))):
            raise Invalid(f"{key} must be {_range_msg(d)}.", code="setting-out-of-range", extra=err)
        if d.type == "money":
            cur = str((value or {}).get("currency", "")).upper() if isinstance(value, dict) else ""
            if len(cur) != 3:
                raise Invalid(f'{key} needs a currency: {{"amount": "500.00", "currency": "USD"}}.',
                              code="setting-out-of-range", extra=err)
            return {"amount": f"{v:.2f}", "currency": cur}
        return str(v)
    if d.type == "choice":
        if value not in d.choices:
            raise Invalid(f"{key} must be one of {', '.join(d.choices)}.", code="setting-out-of-range", extra=err)
        return value
    if d.type == "bool":
        if isinstance(value, bool):
            return value
        if str(value).strip().lower() in ("true", "false"):
            return str(value).strip().lower() == "true"
        raise Invalid(f"{key} must be true or false.", code="setting-out-of-range", extra=err)
    if d.type == "list":
        if not isinstance(value, list):
            raise Invalid(f"{key} must be a list.", code="setting-out-of-range", extra=err)
        if key in ("watch.renewal_reminder_days", "watch.monthly_reminder_days"):
            whole = all(isinstance(v, int) and not isinstance(v, bool) for v in value)
            days = sorted(set(value), reverse=True) if whole else []
            if not days or not all(1 <= v <= 90 for v in days):
                raise Invalid(f"{key} is a list of whole days from 1 to 90, such as [30, 7].",
                              code="setting-out-of-range", extra=err)
            return days
        return value
    if d.type == "json":
        if not isinstance(value, dict):
            raise Invalid(f"{key} must be an object.", code="setting-out-of-range", extra=err)
        if key == "display.residence_currencies":
            out = {}
            for k, v in value.items():
                k2, v2 = str(k).strip().upper(), str(v).strip().upper()
                if len(k2) != 2 or not k2.isalpha() or len(v2) != 3 or not v2.isalpha():
                    raise Invalid(f'{key} maps a two-letter country code to a three-letter currency code, for '
                                  f'example {{"GB": "GBP"}}; "{k}": "{v}" is not one.', code="setting-out-of-range",
                                  extra=err)
                out[k2] = v2
            return out
        for k, v in value.items():
            if isinstance(v, (int, float)) and v <= 0:
                raise Invalid(f"{key}.{k} must be above zero.", code="setting-out-of-range", extra=err)
        return value
    if not isinstance(value, str):
        raise Invalid(f"{key} must be text.", code="setting-out-of-range", extra=err)
    return value
