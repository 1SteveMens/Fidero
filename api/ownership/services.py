"""Registration after purchase (RUL-39, FR-CASE-017, FR-CASE-018, FR-ESC-030) and land watch (RUL-40,
FR-WCH-001 to FR-WCH-008).

Registration: when the bank confirms the release of a purchase price, a registration and its CASE case open.
Staff record each fact here (originals held, lodgement, acknowledgement, query, certificate, handover,
refusal); each action attaches the evidence to the matching case step and closes it, so the client's
status messages and the field and back office queues stay those of CASE. The registry's acknowledgement
closes the escrow's held-back condition (RUL-39, RUL-33).

Land watch: the client puts a plot they own on watch and pays the fee; a daily job opens the scheduled
searches and visits as CASE cases. A reviewer records each finding. A change found raises an alert the
client and the case manager see the same day; the case manager opens the incident within the setting's
working days, and nothing is done against anyone on the land without the client's instruction and a
lawyer's advice (RUL-40)."""
import logging
import secrets
from datetime import date, datetime, time, timedelta

from django.db import transaction
from django.utils import timezone

from administration import flags
from audit.services import record
from core import state
from core.errors import Forbidden, Invalid, NotFound, RuleBlocked, StateConflict
from core.events import publish
from core.permissions import has_role

from .models import CLIENT_OPTIONS, LandWatch, Registration, WATCH_PLANS, WatchAlert, WatchCheck

log = logging.getLogger(__name__)

FLAG = "lines.watch"
STAFF = ("CM", "RV")
LEGAL = ("CM", "RV", "LW")
# Escrow kinds whose release completes a purchase (RUL-39). Off-plan starts its registration when the last stage
# is paid, so its escrow reaches "released" (handled from escrow.released).
PURCHASE_KINDS = ("purchase", "offplan")
ACTION_CHOICES = {"lawyer_letter", "caveat", "police_report", "court_action"}
CHOICE_WORDS = {
    "watch_closely": "Keep watching closely and visit again soon",
    "visit_with_representative": "Visit the plot with your representative",
    "lawyer_letter": "A lawyer's letter to the people involved",
    "caveat": "Lodge a caveat at the registry",
    "police_report": "Report it to the police",
    "court_action": "Go to court",
}


def _now():
    return timezone.now()


def _today():
    return timezone.localdate()


def _setting(key, country, default):
    from administration.selectors import setting

    v = setting(key, country, default)
    return default if v in (None, "") else v


def _working_days(country, start: date, n: int) -> date:
    from countries.selectors import add_working_days

    return add_working_days(country, start, int(n))


def _reference(prefix, country) -> str:
    return f"{prefix}-{country.code}-{timezone.now():%y%m}-{secrets.token_hex(3).upper()}"


def _staff_people(country, *roles):
    from cases.services import _staff_people as people

    return people(country, *roles)


def _notify(person, template, *, subject, body, link="", obj=None, needs_action=False, category=None):
    from notifications.services import notify

    try:
        notify(person, template, subject=subject, body=body, link=link, subject_obj=obj,
               needs_action=needs_action, category=category)
    except Exception:  # noqa: BLE001 - a notice that cannot be sent never undoes the fact it reports
        log.exception("ownership notice %s to %s failed", template, getattr(person, "pk", None))


def _alert(country, roles, *, subject, body, link="", obj=None):
    for p in _staff_people(country, *roles):
        _notify(p, "generic", subject=subject, body=body, link=link, obj=obj)


def _evidence(ids, by):
    from evidence import access
    from evidence.models import Evidence

    out = []
    for i in ids or ():
        ev = Evidence.objects.filter(pk=i).first()
        if ev is None or not access.can_view(by, ev):
            raise Invalid(f"Evidence {i} was not found.", code="validation-error")
        out.append(ev)
    return out


def _require(user, country, roles, message):
    if user is None or not has_role(user, *roles, country=country):
        raise Forbidden(message)


def _place(asset) -> str:
    if asset is None:
        return "your plot"
    return asset.name or " ".join(x for x in (asset.locality, f"plot {asset.plot_number}" if asset.plot_number
                                              else "") if x) or asset.reference


# =========================================================================== registration (RUL-39)

REG_WORDS = {
    "documents_held": "Your documents are with Haily's lawyer, ready to lodge.",
    "lodged": "Lodged at the registry. Waiting for its acknowledgement.",
    "acknowledged": "The registry has your documents. Registration in progress.",
    "query": "The registry asked a question. Haily's lawyer is answering it.",
    "registered": "Registered. Your certificate will be handed to you.",
    "handed_over": "Registered and handed over.",
    "refused": "The registry refused. Your case manager will call you.",
}

def registrations_for(user):
    from accounts.selectors import scope_to_staff_countries

    own = Registration.objects.filter(client=user)
    if has_role(user, *LEGAL):
        return (scope_to_staff_countries(Registration.objects.all(), user, roles=LEGAL) | own).distinct()
    return own


def _step(reg, key):
    if reg.case_id is None:
        return None
    return reg.case.tasks.filter(step_key=key).first()


def _close_step(reg, key, actor, evidence, role, note=""):
    """Attach the evidence to the case step and close it (FR-CASE-004 still checks the evidence)."""
    from cases import services as cs
    from evidence.services import link

    task = _step(reg, key)
    if task is None or task.status in ("done", "cancelled"):
        return task
    for ev in evidence:
        link(ev, "task", task.pk, role=role, by=actor)
    return cs.complete_task(task, actor, note=note, system=True)


@transaction.atomic
def start_registration(escrow_id, *, instruction_id=None, released_at=None) -> Registration | None:
    """FR-CASE-017: open the registration when the bank confirms the purchase price's release."""
    from cases import services as cs
    from escrow.models import Escrow
    from geo.models import Asset

    e = Escrow.objects.select_related("country", "client").filter(pk=escrow_id).first()
    if e is None or e.kind not in PURCHASE_KINDS:
        return None
    existing = Registration.objects.filter(escrow_id=e.pk).first()
    if existing is not None:
        return existing
    released_at = released_at or _now()
    if isinstance(released_at, str):
        released_at = datetime.fromisoformat(released_at)
    country = e.country
    days = int(_setting("registration_lodge_working_days", country, 5))
    asset = Asset.objects.filter(pk=e.asset_id).first() if e.asset_id else None
    reg = Registration.objects.create(
        country=country, reference=_reference("REG", country), client=e.client, asset=asset, escrow_id=e.pk,
        escrow_kind=e.kind, release_instruction_id=instruction_id, released_at=released_at,
        lodge_by=_working_days(country, timezone.localtime(released_at).date(), days))
    verification = None
    if e.case_id:
        from cases.models import Case

        verification = Case.objects.filter(pk=e.case_id).first()
    case = cs.open_case("registration", country, "registration", reg.pk, e.client, asset=asset,
                        title=f"Registration: {e.title or _place(asset)}", origin="line", origin_ref=e.pk,
                        case_manager=verification.case_manager if verification else None)
    reg.case = case
    reg.save(update_fields=["case"])
    # FR-ESC-030: the originals were with the lawyer before the release; that evidence closes the first step.
    from escrow.models import Condition
    from evidence.selectors import for_subject

    held = Condition.objects.filter(escrow=e, key="originals_with_lawyer", status="closed").first()
    if held is not None:
        evs = list(for_subject("escrow_condition", held.pk))
        if evs:
            _close_step(reg, "originals_held", None, evs, "originals_receipt",
                        note="The lawyer's receipt for the originals, recorded before the release.")
    record(action="registration.started", entity="registration", entity_id=reg.pk, country=country,
           data={"escrow_id": str(e.pk), "lodge_by": reg.lodge_by.isoformat(), "case_id": str(case.pk)})
    publish("registration.started", reg.pk, _payload(reg))
    place = _place(asset)
    _notify(e.client, "registration_started", subject=f"Next: registering {place} in your name",
            body=f"The bank paid for {place}. Haily's lawyer holds your signed documents and will lodge them "
                 f"for stamping and registration by {reg.lodge_by:%d %B %Y}. We will show you each step until "
                 f"your certificate is in your hands.", link=f"/registrations/{reg.pk}", obj=reg)
    _alert(country, ("CM", "LW"), subject=f"Lodge the documents for {reg.reference} by {reg.lodge_by:%d %b %Y}",
           body=f"The release on escrow {e.reference} is confirmed. Lodge the buyer's documents for stamping and "
                f"registration by {reg.lodge_by:%d %B %Y} (RUL-39).", link=f"/registrations/{reg.pk}", obj=reg)
    return reg


def _payload(reg, **extra):
    return {"registration_id": reg.pk, "escrow_id": reg.escrow_id, "client_id": reg.client_id,
            "asset_id": reg.asset_id, "status": reg.status, "country": reg.country.code, **extra}


def _move(reg, to, actor, fields=(), **extra):
    return state.transition(reg, "own_registration", to, actor=actor, event=f"registration.{to}",
                            payload=_payload(reg, status=to, **extra), extra_fields=list(fields))


def _locked(reg) -> Registration:
    flags.read_only_guard()
    return Registration.objects.select_for_update(of=("self",)).select_related("country", "case", "asset", "client").get(
        pk=reg.pk)


@transaction.atomic
def record_originals(reg, actor, *, evidence_ids, note="") -> Registration:
    """The lawyer's receipt for the complete signed originals (RUL-39)."""
    reg = _locked(reg)
    _require(actor, reg.country, LEGAL, "Only Haily's case manager or lawyer records the originals.")
    if reg.status != "documents_held":
        raise StateConflict("The originals are already recorded for this registration.")
    evs = _evidence(evidence_ids, actor)
    if not evs:
        raise Invalid("Attach the lawyer's receipt for the originals.", code="evidence-required")
    _close_step(reg, "originals_held", actor, evs, "originals_receipt", note)
    return reg


@transaction.atomic
def record_lodgement(reg, actor, *, registry_reference, evidence_ids, note="") -> Registration:
    reg = _locked(reg)
    _require(actor, reg.country, LEGAL, "Only Haily's case manager or lawyer records the lodgement.")
    if reg.status != "documents_held":
        raise StateConflict(f"This registration is {reg.status.replace('_', ' ')}.")
    first = _step(reg, "originals_held")
    if first is not None and first.status != "done":
        raise RuleBlocked("Record the lawyer's receipt for the originals first.", code="originals-missing",
                          blocking_reasons=[{"rule": "RUL-39", "message": "The originals are not recorded as "
                                                                          "held by Haily's lawyer."}])
    if not (registry_reference or "").strip():
        raise Invalid("Enter the registry's reference for the lodgement.", code="validation-error")
    evs = _evidence(evidence_ids, actor)
    if not evs:
        raise Invalid("Attach the lodgement receipt.", code="evidence-required")
    _close_step(reg, "lodged", actor, evs, "lodgement_receipt", note)
    reg.registry_reference, reg.lodged_at = registry_reference.strip(), _now()
    return _move(reg, "lodged", actor, ["registry_reference", "lodged_at"])


@transaction.atomic
def record_acknowledgement(reg, actor, *, evidence_ids, note="") -> Registration:
    """RUL-39, RUL-30: the acknowledgement comes through the registry's official channel, received by Haily
    staff. It closes the escrow's held-back condition, so the held-back share can be released."""
    reg = _locked(reg)
    _require(actor, reg.country, STAFF, "Only a case manager or reviewer receives the registry's acknowledgement.")
    if reg.status != "lodged":
        raise StateConflict("The lodgement must be recorded first.")
    evs = _evidence(evidence_ids, actor)
    if not evs:
        raise Invalid("Attach the registry's acknowledgement.", code="evidence-required")
    _close_step(reg, "acknowledged", actor, evs, "registry_acknowledgement", note)
    reg.acknowledged_at = _now()
    _move(reg, "acknowledged", actor, ["acknowledged_at"])
    _close_held_back(reg, actor, evs)
    _notify(reg.client, "registration_acknowledged", subject="The registry has your documents",
            body=f"The registry acknowledged the lodgement of your documents for {_place(reg.asset)} "
                 f"(reference {reg.registry_reference}). Registration takes time; we follow it for you and will "
                 f"tell you when the certificate is issued.", link=f"/registrations/{reg.pk}", obj=reg)
    return reg


def _close_held_back(reg, actor, evs):
    from escrow import services as esc
    from escrow.models import Condition

    for c in Condition.objects.filter(escrow_id=reg.escrow_id, release_part="held_back", status="open"):
        esc.close_condition(c, actor, evidence_ids=[e.pk for e in evs],
                            note=f"Registry acknowledgement of lodgement {reg.registry_reference} (RUL-39).")


@transaction.atomic
def record_query(reg, actor, *, text, evidence_ids=()) -> Registration:
    reg = _locked(reg)
    _require(actor, reg.country, LEGAL, "Only Haily's case manager or lawyer records a registry query.")
    if reg.status != "acknowledged":
        raise StateConflict("A query is recorded after the registry acknowledged the lodgement.")
    if not (text or "").strip():
        raise Invalid("Say what the registry asked.", code="validation-error")
    from evidence.services import link

    for ev in _evidence(evidence_ids, actor):
        link(ev, "registration", reg.pk, role="registry_query", by=actor)
    reg.query_text, reg.query_raised_at = text.strip(), _now()
    _move(reg, "query", actor, ["query_text", "query_raised_at"])
    _notify(reg.client, "registration_query", subject="The registry asked a question about your registration",
            body="The registry asked a question about your documents. Haily's lawyer is answering it; you do "
                 "not need to do anything unless we ask you.", link=f"/registrations/{reg.pk}", obj=reg)
    return reg


@transaction.atomic
def answer_query(reg, actor, *, note, evidence_ids) -> Registration:
    reg = _locked(reg)
    _require(actor, reg.country, LEGAL, "Only Haily's case manager or lawyer records the answer.")
    if reg.status != "query":
        raise StateConflict("There is no open registry query.")
    evs = _evidence(evidence_ids, actor)
    if not evs or not (note or "").strip():
        raise Invalid("Say how the query was answered and attach the registry's acceptance.",
                      code="evidence-required")
    from evidence.services import link

    for ev in evs:
        link(ev, "registration", reg.pk, role="query_answer", by=actor)
    record(actor=actor, action="registration.query_answered", entity="registration", entity_id=reg.pk,
           country=reg.country, data={"note": note.strip()})
    return _move(reg, "acknowledged", actor)


@transaction.atomic
def record_certificate(reg, actor, *, certificate_number, evidence_ids, note="") -> Registration:
    reg = _locked(reg)
    _require(actor, reg.country, LEGAL, "Only Haily's case manager or lawyer records the certificate.")
    if reg.status != "acknowledged":
        raise StateConflict(f"This registration is {reg.status.replace('_', ' ')}.")
    evs = _evidence(evidence_ids, actor)
    if not evs:
        raise Invalid("Attach a copy of the certificate.", code="evidence-required")
    _close_step(reg, "certificate", actor, evs, "land_certificate", note)
    reg.certificate_number, reg.registered_at = (certificate_number or "").strip(), _now()
    _move(reg, "registered", actor, ["certificate_number", "registered_at"])
    _notify(reg.client, "registration_registered", subject=f"{_place(reg.asset)} is registered in your name",
            body="The registry issued your certificate. We will hand it to you or your representative and "
                 "record the handover.", link=f"/registrations/{reg.pk}", obj=reg)
    return reg


@transaction.atomic
def record_handover(reg, actor, *, handed_to, evidence_ids, note="") -> Registration:
    from cases import services as cs

    reg = _locked(reg)
    _require(actor, reg.country, STAFF, "Only a case manager records the handover.")
    if reg.status != "registered":
        raise StateConflict("The certificate must be recorded first.")
    if not (handed_to or "").strip():
        raise Invalid("Say who received the certificate.", code="validation-error")
    evs = _evidence(evidence_ids, actor)
    if not evs:
        raise Invalid("Attach the signed receipt or a photo of the handover.", code="evidence-required")
    _close_step(reg, "handover", actor, evs, "handover_record", note)
    reg.handed_to, reg.handed_over_at = handed_to.strip(), _now()
    _move(reg, "handed_over", actor, ["handed_to", "handed_over_at"])
    if reg.case is not None:
        cs.finish_module_case(reg.case, actor, outcome="verified", note="Certificate handed over.")
    if reg.asset is not None:
        _notify(reg.client, "watch_offer", subject=f"Keep an eye on {_place(reg.asset)}",
                body="Your plot is registered. Land watch searches it at the registry and visits it on a "
                     "schedule, and tells you the same day if anything changes.",
                link=f"/land-watch/new?asset={reg.asset_id}", obj=reg)
    return reg


@transaction.atomic
def record_refusal(reg, actor, *, reason, evidence_ids=()) -> Registration:
    """The registry refuses: the client is told the same day; the case manager and lawyer open an incident."""
    from cases import services as cs

    reg = _locked(reg)
    _require(actor, reg.country, STAFF, "Only a case manager records a refusal.")
    if reg.status in ("registered", "handed_over", "refused"):
        raise StateConflict(f"This registration is {reg.status.replace('_', ' ')}.")
    if not (reason or "").strip():
        raise Invalid("Say why the registry refused.", code="validation-error")
    from evidence.services import link

    for ev in _evidence(evidence_ids, actor):
        link(ev, "registration", reg.pk, role="registry_refusal", by=actor)
    reg.refused_reason, reg.refused_at = reason.strip(), _now()
    _move(reg, "refused", actor, ["refused_reason", "refused_at"])
    if reg.case is not None:
        cs.finish_module_case(reg.case, actor, outcome="not_verified", note=f"Refused: {reason.strip()}")
    _notify(reg.client, "registration_refused", subject="The registry refused your registration",
            body=f"The registry refused to register {_place(reg.asset)}: {reason.strip()} Your case manager and "
                 f"Haily's lawyer will call you today about what happens next.",
            link=f"/registrations/{reg.pk}", obj=reg, needs_action=True)
    _alert(reg.country, ("CM", "LW", "RV"), subject=f"Registration {reg.reference} refused: open an incident",
           body=f"The registry refused registration {reg.reference}: {reason.strip()} Call the client today.",
           link=f"/registrations/{reg.pk}", obj=reg)
    return reg


def registration_delays(today=None) -> int:
    """FR-CASE-018: the lodgement is not acknowledged by its date. Alert once and tell the client plainly."""
    from cases.services import post_status

    today = today or _today()
    n = 0
    for reg in Registration.objects.filter(status__in=["documents_held", "lodged"], lodge_by__lt=today,
                                           late_alerted_at__isnull=True).select_related("country", "case", "asset"):
        with transaction.atomic():
            reg.late_alerted_at = _now()
            reg.save(update_fields=["late_alerted_at"])
            what = "lodged" if reg.status == "documents_held" else "acknowledged by the registry"
            _alert(reg.country, ("CM", "LW"), subject=f"Registration {reg.reference} is late",
                   body=f"The buyer's documents were due to be {what} by {reg.lodge_by:%d %B %Y} (FR-CASE-018).",
                   link=f"/registrations/{reg.pk}", obj=reg)
            text = ("Your documents are taking longer than planned to be "
                    + ("lodged" if reg.status == "documents_held" else "acknowledged by the {registry}")
                    + ". Your case manager is following it and will update you by {next_date}.")
            if reg.case is not None:
                post_status(reg.case, None, "registration_late", text, next_date=_working_days(reg.country, today, 2))
            else:
                _notify(reg.client, "registration_late", subject="Your registration is taking longer",
                        body="Your documents are taking longer than planned. Your case manager is following it.",
                        link=f"/registrations/{reg.pk}", obj=reg)
            n += 1
    return n


# =========================================================================== land watch (RUL-40)

def watches_for(user):
    from accounts.selectors import scope_to_staff_countries

    own = LandWatch.objects.filter(client=user)
    if has_role(user, *STAFF):
        return (scope_to_staff_countries(LandWatch.objects.all(), user, roles=STAFF) | own).distinct()
    return own


def eligibility(client, asset):
    """FR-WCH-001: bought through Haily, or verified by a Haily report not older than the setting.
    Returns (kind, ref) or raises RuleBlocked naming what is missing."""
    from cases.models import Case

    reg = Registration.objects.filter(client=client, asset=asset).exclude(status="refused").first()
    if reg is not None:
        return "registration", reg.pk
    max_age = int(_setting("watch.report_max_age_days", asset.country, 365))
    since = _now() - timedelta(days=max_age)
    case = Case.objects.filter(client=client, asset=asset, product_line__in=["land", "building"],
                               status="released", updated_at__gte=since).order_by("-updated_at").first()
    if case is not None:
        return "report", case.pk
    raise RuleBlocked("This plot needs a Haily verification first.", code="watch-not-eligible",
                      blocking_reasons=[{"rule": "FR-WCH-001",
                                         "message": f"No purchase through Haily and no Haily report from the "
                                                    f"last {max_age} days for this plot."}])


def eligible_assets(client):
    """Plots the client can put on watch now, with the reason."""
    from cases.models import Case
    from geo.models import Asset

    ids = set(Registration.objects.filter(client=client, asset__isnull=False).exclude(status="refused")
              .values_list("asset_id", flat=True))
    ids |= set(Case.objects.filter(client=client, status="released", product_line__in=["land", "building"],
                                   asset__isnull=False).values_list("asset_id", flat=True))
    live = set(LandWatch.objects.filter(client=client, status__in=["awaiting_payment", "active"])
               .values_list("asset_id", flat=True))
    out = []
    for a in Asset.objects.filter(pk__in=ids - live).select_related("country"):
        try:
            kind, _ = eligibility(client, a)
        except RuleBlocked:
            continue
        out.append({"asset_id": str(a.pk), "name": _place(a), "reference": a.reference, "because": kind,
                    "country": a.country.code})
    return out


def _baseline(asset, kind, ref) -> dict:
    """FR-WCH-001: the last official search, the boundary, and the pillar and land photos on record."""
    from cases.models import Case, SearchRequest
    from evidence.models import EvidenceLink

    cases = Case.objects.filter(asset=asset, product_line__in=["land", "building", "fresh_search", "watch_search",
                                                               "watch_visit"])
    sr = SearchRequest.objects.filter(case__in=cases, registry_result_date__isnull=False) \
        .order_by("-registry_result_date").first()
    photos = list(EvidenceLink.objects.filter(subject_type="task", role__in=["pillar_photo", "site_photo"],
                                              subject_id__in=[t for c in cases for t in
                                                              c.tasks.values_list("pk", flat=True)])
                  .order_by("-created_at").values_list("evidence_id", "role", "created_at")[:20])
    last_photo = max((p[2] for p in photos), default=None)
    return {
        "because": kind, "ref": str(ref),
        "search_date": sr.registry_result_date.isoformat() if sr else None,
        "search_request_id": str(sr.pk) if sr else None,
        "boundary_version_id": str(asset.current_boundary_id) if asset.current_boundary_id else None,
        "photos": [{"evidence_id": str(e), "role": r} for e, r, _ in photos],
        "photos_date": timezone.localtime(last_photo).date().isoformat() if last_photo else None,
    }


@transaction.atomic
def _plan(plan) -> str:
    plan = plan or "monthly"
    if plan not in WATCH_PLANS:
        raise Invalid("Choose a monthly or a yearly plan.", code="validation-error",
                      extra={"errors": [{"pointer": "/plan", "message": "Choose monthly or yearly."}]})
    return plan


def plans(country, residence="") -> dict:
    """FR-WCH-001: the plans a client can choose, each with its price, and the setup fee added to the first
    payment. Prices come from the country configuration; every default is [TO VERIFY]."""
    from orders import pricing

    out = []
    for code in WATCH_PLANS:
        q = pricing.quote(country, "land_watch", details={"plan": code}, residence=residence)
        first = pricing.quote(country, "land_watch", details={"plan": code, "setup": True}, residence=residence)
        out.append({"plan": code, "months": int(pricing.watch_prices(country)["plans"][code]["months"]),
                    "price": q.price.as_dict(), "local_price": q.local_price.as_dict() if q.local_price else None,
                    "first_payment": first.price.as_dict(),
                    "first_local": first.local_price.as_dict() if first.local_price else None})
    fee = pricing.watch_prices(country)["setup_fee"]
    return {"plans": out, "setup_fee": {"amount": fee, "currency": out[0]["price"]["currency"]}}


def start_watch(client, asset, *, actor=None, terms_version="", scope_version="", plan="monthly"):
    """FR-WCH-001: check the client may watch this plot, record the watch and its fee order: the first month or
    year of the chosen plan and the setup fee. The watch starts when the fee is paid (order.paid)."""
    from orders.services import create_line_order

    flags.read_only_guard()
    flags.require(FLAG, asset.country)
    actor = actor or client
    if actor.pk != client.pk and not has_role(actor, "CM", country=asset.country):
        raise Forbidden("A client puts their own plot on watch.")
    plan = _plan(plan)
    live = LandWatch.objects.filter(client=client, asset=asset, status__in=["awaiting_payment", "active"]).first()
    if live is not None:
        return live
    kind, ref = eligibility(client, asset)
    country = asset.country
    w = LandWatch.objects.create(
        country=country, reference=_reference("WCH", country), client=client, asset=asset, eligibility=kind,
        eligibility_ref=ref, search_every_days=int(_setting("watch.search_every_days", country, 182)),
        visit_every_days=int(_setting("watch.visit_every_days", country, 91)), plan=plan)
    order = create_line_order(client=client, kind="land_watch", country=country, subject_type="land_watch",
                              subject_id=w.pk, placed_by=actor,
                              details={"asset_id": str(asset.pk), "plan": plan, "setup": True},
                              accepted_terms=(terms_version, scope_version) if terms_version else None)
    w.order_id = order.pk
    w.save(update_fields=["order_id"])
    record(actor=actor, action="watch.requested", entity="land_watch", entity_id=w.pk, country=country,
           data={"asset_id": str(asset.pk), "because": kind, "order_id": str(order.pk)})
    return w


@transaction.atomic
def renew(w: LandWatch, actor, *, terms_version="", scope_version="", plan=None):
    """The next month or year (FR-WCH-009). The client may switch plan here. A renewal fee already waiting for
    the same plan is returned rather than a second order; a waiting one for the other plan is cancelled."""
    from orders.models import Order
    from orders.services import cancel, create_line_order

    flags.read_only_guard()
    flags.require(FLAG, w.country)
    if actor.pk != w.client_id:
        raise Forbidden("Only the client renews their watch.")
    if w.status not in ("active", "lapsed"):
        raise StateConflict("Only a watch that ran can be renewed.")
    plan = _plan(plan or w.plan)
    waiting = Order.objects.filter(pk=w.order_id, status__in=["draft", "awaiting_payment"],
                                   details__renewal=True).first() if w.order_id else None
    if waiting is not None:
        if (waiting.details or {}).get("plan", "yearly") == plan:
            return w
        if waiting.status == "awaiting_payment":  # a draft was never offered for payment and stays a draft
            cancel(waiting, actor, "The client chose the other plan.")
    order = create_line_order(client=w.client, kind="land_watch", country=w.country, subject_type="land_watch",
                              subject_id=w.pk, placed_by=actor,
                              details={"asset_id": str(w.asset_id), "renewal": True, "plan": plan},
                              accepted_terms=(terms_version, scope_version) if terms_version else None)
    w.order_id = order.pk
    w.save(update_fields=["order_id"])
    return w


@transaction.atomic
def on_order_paid(payload: dict):
    """The fee is paid: the watch starts, or runs on for another period."""
    if payload.get("kind") != "land_watch" or not payload.get("subject_id"):
        return None
    w = LandWatch.objects.select_for_update(of=("self",)).select_related("asset", "country").filter(
        pk=payload["subject_id"]).first()
    if w is None or w.status == "ended":
        return None
    from orders import pricing
    from orders.models import Order

    today = _today()
    order = Order.objects.filter(pk=payload.get("order_id")).only("details").first() \
        if payload.get("order_id") else None
    # Orders from before the plans (10 December 2026) carry no plan and paid for a year.
    w.plan = ((order.details or {}).get("plan") if order else None) or "yearly"
    months = int(pricing.watch_prices(w.country)["plans"][w.plan]["months"])
    start = max(today, w.paid_until or today) if w.status == "active" else today
    w.paid_until = _add_months(start, months)
    w.order_id = payload.get("order_id") or w.order_id
    if w.status in ("awaiting_payment", "lapsed"):
        first = w.status == "awaiting_payment"
        if first:
            w.baseline = _baseline(w.asset, w.eligibility, w.eligibility_ref)
            w.started_at = _now()
        w.next_search_on = _first_due(w.baseline.get("search_date"), w.search_every_days, today)
        w.next_visit_on = _first_due(w.baseline.get("photos_date"), w.visit_every_days, today)
        w.end_notice_sent_at = None
        state.transition(w, "own_land_watch", "active", event="watch.started",
                         payload={"watch_id": w.pk, "asset_id": w.asset_id, "client_id": w.client_id,
                                  "country": w.country.code},
                         extra_fields=["paid_until", "order_id", "plan", "baseline", "started_at", "next_search_on",
                                       "next_visit_on", "end_notice_sent_at"])
        _enrol_satellite(w)
        _notify(w.client, "watch_started", subject=f"{_place(w.asset)} is on watch",
                body=f"Land watch started. First search by {w.next_search_on:%d %B %Y}, first visit by "
                     f"{w.next_visit_on:%d %B %Y}. We tell you the same day if anything changes.",
                link=f"/land-watch/{w.pk}", obj=w)
    else:
        w.save(update_fields=["paid_until", "order_id", "plan"])
    return w


def _add_months(d: date, months: int) -> date:
    import calendar

    y, m = divmod(d.month - 1 + months, 12)
    y, m = d.year + y, m + 1
    return date(y, m, min(d.day, calendar.monthrange(y, m)[1]))


def _first_due(last_iso, every, today):
    if not last_iso:
        return today
    due = date.fromisoformat(last_iso) + timedelta(days=every)
    return max(today, due)


def _enrol_satellite(w):
    """FR-WCH-004: include the plot in the satellite comparison (Could; needs a boundary)."""
    from geo import services as geo

    if w.asset.current_boundary_id is None:
        return
    try:
        geo.enrol(w.asset, reason="land_watch", source_id=w.pk)
    except Exception:  # noqa: BLE001 - satellite is a bonus; searches and visits still run
        log.exception("watch %s: satellite enrolment failed", w.pk)


def _end_satellite(w, why):
    from geo import services as geo

    geo.end_for_source(w.pk, reason=why)


@transaction.atomic
def open_check(w: LandWatch, kind, *, actor=None, reason="") -> WatchCheck:
    """A scheduled (or asked-for) search or visit, as a CASE case. Visits go through the risk screen and
    Haily Field like every site visit (RUL-17, RUL-08)."""
    from cases import services as cs
    from cases.templates import DEFAULT_TEMPLATES

    if kind not in ("search", "visit"):
        raise Invalid("A check is a search or a visit.")
    if w.status != "active":
        raise StateConflict("Only an active watch has checks.")
    existing = WatchCheck.objects.filter(watch=w, kind=kind, status="open").first()
    if existing is not None:
        return existing
    line = "watch_search" if kind == "search" else "watch_visit"
    days = max(int(t["due_days"]) for t in DEFAULT_TEMPLATES[line]["tasks"])
    check = WatchCheck.objects.create(watch=w, country=w.country, kind=kind, due_on=_today() + timedelta(days=days),
                                      reason=reason)
    what = "Search" if kind == "search" else "Visit"
    case = cs.open_case(line, w.country, "watch_check", check.pk, w.client, asset=w.asset, actor=None,
                        title=f"Land watch {what.lower()}: {_place(w.asset)}", origin="line", origin_ref=w.pk)
    check.case = case
    check.save(update_fields=["case"])
    if kind == "visit" and not case.risk_flag and WatchAlert.objects.filter(watch=w).exists():
        # RUL-40: every visit after a change was found follows RUL-17 as on a disputed plot: a risk screen and
        # at least two people, whatever the alert's status now.
        case.risk_flag = True
        case.save(update_fields=["risk_flag"])
    record(actor=actor, action="watch.check_opened", entity="land_watch", entity_id=w.pk, country=w.country,
           data={"check_id": str(check.pk), "kind": kind, "case_id": str(case.pk), "reason": reason})
    return check


def run_schedule(today=None) -> dict:
    """Daily: open the searches and visits that are due; lapse unpaid watches (FR-WCH-002, -003, -008)."""
    today = today or _today()
    out = {"searches": 0, "visits": 0, "lapsed": 0}
    for w in LandWatch.objects.filter(status="active").select_related("asset", "country", "client"):
        if not flags.enabled(FLAG, w.country):
            continue
        if w.paid_until and w.paid_until < today:
            lapse(w)
            out["lapsed"] += 1
            continue
        try:
            with transaction.atomic():
                if w.next_search_on and w.next_search_on <= today:
                    open_check(w, "search", reason="scheduled")
                    w.next_search_on = today + timedelta(days=w.search_every_days)
                    out["searches"] += 1
                if w.next_visit_on and w.next_visit_on <= today:
                    open_check(w, "visit", reason="scheduled")
                    w.next_visit_on = today + timedelta(days=w.visit_every_days)
                    out["visits"] += 1
                w.save(update_fields=["next_search_on", "next_visit_on"])
        except Exception:  # noqa: BLE001 - one plot's failure never stops the others
            log.exception("watch %s: scheduled check failed", w.pk)
    return out


def renewal_steps(country, plan="yearly") -> list[int]:
    """FR-WCH-009: days before the paid date that the client is reminded, largest first. A monthly plan has its
    own, shorter steps."""
    key, default = ("watch.monthly_reminder_days", [5, 1]) if plan == "monthly" else \
        ("watch.renewal_reminder_days", [30, 7])
    raw = _setting(key, country, default)
    try:
        return sorted({int(v) for v in raw if int(v) > 0}, reverse=True) or default
    except (TypeError, ValueError):
        return default


def renewal_due(w: LandWatch, today=None) -> bool:
    """The client should renew now: an active watch whose paid date is within the first reminder step."""
    today = today or _today()
    return bool(w.status == "active" and w.paid_until
                and (w.paid_until - today).days <= renewal_steps(w.country, w.plan)[0])


def renewal_reminders(today=None) -> int:
    """FR-WCH-009: remind the client before the paid period ends, once for each step crossed. A paid renewal
    moves the paid date, so the reminders start again only near the new end."""
    today = today or _today()
    n = 0
    for w in LandWatch.objects.filter(status="active", paid_until__isnull=False, paid_until__gte=today) \
            .select_related("asset", "country", "client"):
        if not flags.enabled(FLAG, w.country):
            continue
        left = (w.paid_until - today).days
        crossed = [d for d in renewal_steps(w.country, w.plan) if left <= d]
        if not crossed:
            continue
        step = min(crossed)
        last = w.renewal_reminded_days if w.renewal_reminded_for == w.paid_until else None
        if last is not None and step >= last:
            continue
        w.renewal_reminded_for, w.renewal_reminded_days = w.paid_until, step
        w.save(update_fields=["renewal_reminded_for", "renewal_reminded_days"])
        when = "tomorrow" if left == 1 else "today" if left == 0 else f"in {left} days"
        if w.plan == "monthly":
            subject = f"Next month of land watch on {_place(w.asset)} is due {when}"
            body = (f"{_place(w.asset)} is watched until {w.paid_until:%d %B %Y}. If next month is not paid by then, "
                    "the watch stops that day. Pay now and the new month starts on that date, so there is no gap.")
        else:
            subject = f"Land watch on {_place(w.asset)} ends {when}"
            body = (f"{_place(w.asset)} is watched until {w.paid_until:%d %B %Y}. After that date no searches or "
                    "visits are made. Renew now and the new period starts on that date, so there is no gap.")
        _notify(w.client, "watch_renewal_due", subject=subject, body=body,
                link=f"/land-watch/{w.pk}", obj=w, needs_action=True)
        n += 1
    return n


def watch_followups(today=None) -> dict:
    """AL-65, daily after the schedule: searches and visits still open well after their due date, and the
    watches whose paid period ends soon or that lapsed unpaid. Each item is reported once. Also the clients'
    renewal reminders (FR-WCH-009)."""
    today = today or _today()
    out = {"overdue_checks": 0, "expiring": 0, "lapsed": 0, "reminders": renewal_reminders(today)}
    for c in WatchCheck.objects.filter(status="open", kind__in=["search", "visit"], late_alerted_at__isnull=True,
                                       due_on__lt=today).select_related("watch", "watch__asset", "country", "case"):
        if not flags.enabled(FLAG, c.country):
            continue
        n = int(_setting("watch.check_overdue_working_days", c.country, 5))
        if _working_days(c.country, c.due_on, n) >= today:
            continue
        c.late_alerted_at = _now()
        c.save(update_fields=["late_alerted_at"])
        what = "search" if c.kind == "search" else "visit"
        subject = f"Overdue land watch {what}: {c.watch.reference}"
        body = (f"The {what} of {_place(c.watch.asset)} was due on {c.due_on:%d %B %Y} and is still open (AL-65)."
                + (" If the registry result cannot be obtained, follow RB-44." if c.kind == "search" else ""))
        link = f"/land-watch/{c.watch_id}"
        cm = getattr(c.case, "case_manager", None) if c.case_id else None
        if cm is not None:
            _notify(cm, "generic", subject=subject, body=body, link=link, obj=c)
        else:
            _alert(c.country, ("CM",), subject=subject, body=body, link=link, obj=c)
        out["overdue_checks"] += 1

    by_country = {}
    for w in LandWatch.objects.filter(status="active", paid_until__isnull=False).select_related("asset", "country"):
        if not flags.enabled(FLAG, w.country) or w.expiry_listed_for == w.paid_until or w.plan == "monthly":
            continue  # a monthly watch is always near its paid date: staff hear only if it lapses
        days = int(_setting("watch.expiry_notice_days", w.country, 30))
        if w.paid_until <= today + timedelta(days=days):
            by_country.setdefault(w.country, ([], []))[0].append(w)
    for w in LandWatch.objects.filter(status="lapsed", lapse_listed_at__isnull=True).select_related("asset",
                                                                                                    "country"):
        if flags.enabled(FLAG, w.country):
            by_country.setdefault(w.country, ([], []))[1].append(w)
    for country, (expiring, lapsed) in by_country.items():
        lines = []
        if expiring:
            lines.append("Paid period ending soon:")
            lines += [f"- {w.reference}, {_place(w.asset)}: paid until {w.paid_until:%d %B %Y}" for w in expiring]
        if lapsed:
            lines.append("Lapsed unpaid, so no longer watched:")
            lines += [f"- {w.reference}, {_place(w.asset)}: paid until {w.paid_until:%d %B %Y}" for w in lapsed]
        with transaction.atomic():
            _alert(country, ("CM",), subject=f"Land watch: {len(expiring)} ending soon, {len(lapsed)} lapsed",
                   body="\n".join(lines), link="/land-watch")
            for w in expiring:
                w.expiry_listed_for = w.paid_until
                w.save(update_fields=["expiry_listed_for"])
            if lapsed:
                LandWatch.objects.filter(pk__in=[w.pk for w in lapsed]).update(lapse_listed_at=_now())
        out["expiring"] += len(expiring)
        out["lapsed"] += len(lapsed)
    return out


def _last_done(w, kind):
    c = w.checks.filter(kind=kind, status__in=["no_change", "change_found"]).order_by("-decided_at").first()
    return c.decided_at if c else None


@transaction.atomic
def lapse(w: LandWatch, *, ended=False, actor=None):
    """FR-WCH-008: the plot is no longer watched; tell the client with the date of its last search and visit."""
    w = LandWatch.objects.select_for_update(of=("self",)).select_related("asset", "client", "country").get(pk=w.pk)
    if w.status not in ("active", "lapsed", "awaiting_payment"):
        return w
    to = "ended" if ended else "lapsed"
    if w.status == to:
        return w
    w.ended_at = _now() if ended else w.ended_at
    w.end_notice_sent_at = _now()
    w.lapse_listed_at = None  # AL-65 lists each lapse, also after a renewal that lapses again
    state.transition(w, "own_land_watch", to, actor=actor, event=f"watch.{to}",
                     payload={"watch_id": w.pk, "asset_id": w.asset_id, "client_id": w.client_id},
                     extra_fields=["ended_at", "end_notice_sent_at", "lapse_listed_at"])
    _end_satellite(w, "Land watch " + to)
    s, v = _last_done(w, "search"), _last_done(w, "visit")

    def when(d):
        return f"{timezone.localtime(d):%d %B %Y}" if d else "none yet"

    _notify(w.client, "watch_ended", subject=f"{_place(w.asset)} is no longer watched",
            body=f"Land watch on {_place(w.asset)} has {'ended' if ended else 'lapsed unpaid'}. Last search: "
                 f"{when(s)}. Last visit: {when(v)}. Renew it to keep the plot watched.",
            link=f"/land-watch/{w.pk}", obj=w, needs_action=not ended)
    return w


@transaction.atomic
def end_watch(w: LandWatch, actor):
    if actor.pk != w.client_id and not has_role(actor, "CM", country=w.country):
        raise Forbidden("Only the client or a case manager ends a watch.")
    for c in w.checks.filter(status="open"):
        _cancel_check(c, actor, "The watch ended.")
    return lapse(w, ended=True, actor=actor)


def _cancel_check(c, actor, why):
    from cases import services as cs

    if c.case is not None and c.case.status == "in_progress":
        cs.finish_module_case(c.case, actor, outcome="not_verified", note=why)
    c.finding = why
    state.transition(c, "own_watch_check", "cancelled", actor=actor, extra_fields=["finding"])


def check_blockers(c: WatchCheck) -> list[dict]:
    if c.case is None:
        return []
    return [{"rule": "FR-CASE-002", "message": f"Not done yet: {t.title}"}
            for t in c.case.tasks.filter(status__in=["open", "in_progress"], review_step=False)]


@transaction.atomic
def record_finding(c: WatchCheck, actor, *, outcome, finding="") -> WatchCheck:
    """A reviewer compares the search or visit with the last one and the starting point (FR-WCH-002, -003)."""
    from cases import services as cs

    flags.read_only_guard()
    c = WatchCheck.objects.select_for_update(of=("self",)).select_related("watch", "watch__asset", "case", "country").get(
        pk=c.pk)
    _require(actor, c.country, ("RV",), "Only a reviewer records what a check found.")
    if c.status != "open":
        raise StateConflict("This check already has its finding.")
    if outcome not in ("no_change", "change_found"):
        raise Invalid("The finding is no_change or change_found.")
    if outcome == "change_found" and not (finding or "").strip():
        raise Invalid("Say what changed.", code="validation-error")
    blockers = check_blockers(c)
    if blockers:
        raise RuleBlocked("The search or visit is not done yet.", code="check-not-done", blocking_reasons=blockers)
    c.finding, c.decided_by, c.decided_at = (finding or "").strip(), actor, _now()
    state.transition(c, "own_watch_check", outcome, actor=actor, event="watch.check_decided",
                     payload={"check_id": c.pk, "watch_id": c.watch_id, "kind": c.kind, "outcome": outcome},
                     extra_fields=["finding", "decided_by", "decided_at"])
    if c.case is not None:
        cs.finish_module_case(c.case, actor, outcome="verified" if outcome == "no_change" else "not_verified",
                              note=c.finding or "No change found.")
    if outcome == "change_found":
        raise_alert(c.watch, source=c.kind, summary=c.finding, check=c, actor=actor)
    else:
        what = "search at the registry" if c.kind == "search" else "visit"
        _notify(c.watch.client, "watch_no_change", subject=f"No change found on {_place(c.watch.asset)}",
                body=f"Our {what} on {timezone.localtime(c.decided_at):%d %B %Y} found no change.",
                link=f"/land-watch/{c.watch_id}", obj=c.watch)
    return c


@transaction.atomic
def raise_alert(w: LandWatch, *, source, summary, check=None, actor=None) -> WatchAlert:
    """RUL-40, FR-WCH-005: tell the client and the case manager today; the incident is due within the setting's
    working days."""
    days = int(_setting("watch.incident_working_days", w.country, 1))
    due_day = _working_days(w.country, _today(), days)
    due = timezone.make_aware(datetime.combine(due_day, time(17, 0)))
    a = WatchAlert.objects.create(watch=w, country=w.country, check_ref=check, source=source, summary=summary,
                                  incident_due_at=due)
    record(actor=actor, action="watch.alert_raised", entity="land_watch", entity_id=w.pk, country=w.country,
           data={"alert_id": str(a.pk), "source": source, "summary": summary})
    publish("watch.alert_raised", a.pk, {"alert_id": a.pk, "watch_id": w.pk, "asset_id": w.asset_id,
                                         "client_id": w.client_id, "source": source, "country": w.country.code})
    place = _place(w.asset)
    _notify(w.client, "watch_alert", subject=f"We found a change on {place}",
            body=f"{summary} Your case manager will call you and open an incident by {due_day:%d %B %Y}. Nothing "
                 f"will be done on the land without your instruction and a lawyer's advice.",
            link=f"/land-watch/{w.pk}/alerts/{a.pk}", obj=a, needs_action=True)
    _alert(w.country, ("CM",), subject=f"Change found on watched plot {w.reference}: open an incident",
           body=f"{summary} Open the incident by {due_day:%d %B %Y} (RUL-40).", link=f"/watch-alerts/{a.pk}", obj=a)
    return a


def _locked_alert(a) -> WatchAlert:
    flags.read_only_guard()
    return WatchAlert.objects.select_for_update(of=("self",)).select_related("watch", "watch__asset", "watch__client",
                                                                  "country").get(pk=a.pk)


@transaction.atomic
def open_incident(a: WatchAlert, actor, *, note) -> WatchAlert:
    a = _locked_alert(a)
    _require(actor, a.country, ("CM",), "Only a case manager opens the incident.")
    if a.status != "open":
        raise StateConflict("The incident is already open.")
    if not (note or "").strip():
        raise Invalid("Record what you found and what you told the client.", code="validation-error")
    a.incident_note, a.incident_opened_by, a.incident_opened_at = note.strip(), actor, _now()
    state.transition(a, "own_watch_alert", "incident_opened", actor=actor, event="watch.incident_opened",
                     payload={"alert_id": a.pk, "watch_id": a.watch_id},
                     extra_fields=["incident_note", "incident_opened_by", "incident_opened_at"])
    _notify(a.watch.client, "watch_incident", subject="Choose what to do about the change on your plot",
            body=f"{note.strip()} Tell us what you want to do. Haily acts only on your instruction and with a "
                 f"lawyer's advice.", link=f"/land-watch/{a.watch_id}/alerts/{a.pk}", obj=a, needs_action=True)
    return a


@transaction.atomic
def client_instruction(a: WatchAlert, actor, *, choice, instruction="") -> WatchAlert:
    """The client's choice among the options (FR-WCH-005). Recorded; staff act only once the lawyer has
    advised where the choice is an action against someone (RUL-40)."""
    a = _locked_alert(a)
    if actor.pk != a.watch.client_id:
        raise NotFound()
    if a.status not in ("open", "incident_opened"):
        raise StateConflict("This alert is closed or already instructed.")
    if choice not in CLIENT_OPTIONS:
        raise Invalid(f"Choose one of: {', '.join(CLIENT_OPTIONS)}.", code="validation-error")
    a.client_choice, a.client_instruction, a.client_instructed_at = choice, (instruction or "").strip(), _now()
    a.save(update_fields=["client_choice", "client_instruction", "client_instructed_at"])
    record(actor=actor, action="watch.client_instructed", entity="watch_alert", entity_id=a.pk, country=a.country,
           data={"choice": choice})
    _alert(a.country, ("CM",), subject=f"Client chose: {CHOICE_WORDS[choice]}",
           body=f"On watch {a.watch.reference} the client chose: {CHOICE_WORDS[choice]}. "
                + ("Get a lawyer's advice before anything is done (RUL-40)." if choice in ACTION_CHOICES else ""),
           link=f"/watch-alerts/{a.pk}", obj=a)
    return a


@transaction.atomic
def proceed(a: WatchAlert, actor, *, lawyer_advice_evidence_id=None, note="") -> WatchAlert:
    """Act on the client's instruction. An action against anyone on the land needs a lawyer's advice on record
    (RUL-40, enforced again by own_alert_action_needs_lawyer)."""
    a = _locked_alert(a)
    _require(actor, a.country, ("CM",), "Only a case manager acts on the client's instruction.")
    if a.status != "incident_opened":
        raise StateConflict("Open the incident first.")
    if not a.client_choice:
        raise RuleBlocked("The client has not chosen what to do.", code="client-instruction-missing",
                          blocking_reasons=[{"rule": "RUL-40", "message": "No instruction from the client."}])
    advice = None
    if lawyer_advice_evidence_id:
        advice = _evidence([lawyer_advice_evidence_id], actor)[0]
    if a.client_choice in ACTION_CHOICES and advice is None:
        raise RuleBlocked("Attach the lawyer's advice first.", code="lawyer-advice-missing",
                          blocking_reasons=[{"rule": "RUL-40", "message": "No lawyer's advice is on record."}])
    if advice is not None:
        from evidence.services import link

        link(advice, "watch_alert", a.pk, role="lawyer_advice", by=actor)
        a.lawyer_advice_evidence = advice
    state.transition(a, "own_watch_alert", "instructed", actor=actor, event="watch.instructed",
                     payload={"alert_id": a.pk, "watch_id": a.watch_id, "choice": a.client_choice},
                     extra_fields=["lawyer_advice_evidence"])
    if a.client_choice in ("watch_closely", "visit_with_representative") and a.watch.status == "active":
        open_check(a.watch, "visit", actor=actor, reason=f"After alert {a.pk}")
    record(actor=actor, action="watch.proceeded", entity="watch_alert", entity_id=a.pk, country=a.country,
           data={"choice": a.client_choice, "note": note})
    return a


@transaction.atomic
def close_alert(a: WatchAlert, actor, *, note) -> WatchAlert:
    a = _locked_alert(a)
    _require(actor, a.country, ("CM", "RV"), "Only a case manager closes an alert.")
    if a.status == "closed":
        return a
    if not (note or "").strip():
        raise Invalid("Say how it was resolved.", code="validation-error")
    a.closed_note, a.closed_by, a.closed_at = note.strip(), actor, _now()
    state.transition(a, "own_watch_alert", "closed", actor=actor, event="watch.alert_closed",
                     payload={"alert_id": a.pk, "watch_id": a.watch_id},
                     extra_fields=["closed_note", "closed_by", "closed_at"])
    _notify(a.watch.client, "watch_alert_closed", subject="The change on your plot is resolved",
            body=note.strip(), link=f"/land-watch/{a.watch_id}/alerts/{a.pk}", obj=a)
    return a


def incident_overdue(now=None) -> int:
    """RUL-40: an alert with no incident by its due time goes to the case managers and reviewers again."""
    now = now or _now()
    n = 0
    for a in WatchAlert.objects.filter(status="open", incident_due_at__lt=now, late_alerted_at__isnull=True) \
            .select_related("watch", "country"):
        a.late_alerted_at = now
        a.save(update_fields=["late_alerted_at"])
        _alert(a.country, ("CM", "RV"), subject=f"Overdue: no incident on watch alert {a.watch.reference}",
               body=f"A change was found on {a.watch.reference} and no incident was opened by "
                    f"{timezone.localtime(a.incident_due_at):%d %B %Y %H:%M} (RUL-40).",
               link=f"/watch-alerts/{a.pk}", obj=a)
        n += 1
    return n


def on_satellite_alert(payload: dict) -> int:
    """FR-WCH-004: a satellite change on a watched plot becomes a check with a change found and an alert."""
    n = 0
    words = {"new_structure": "Satellite images show new building work on the plot.",
             "clearing": "Satellite images show land clearing on the plot.",
             "other": "Satellite images show a change on the plot."}
    for w in LandWatch.objects.filter(asset_id=payload.get("asset_id"), status="active"):
        with transaction.atomic():
            summary = words.get(payload.get("change_kind"), words["other"])
            c = WatchCheck.objects.create(watch=w, country=w.country, kind="satellite", status="change_found",
                                          monitoring_alert_id=payload.get("alert_id"), due_on=_today(),
                                          finding=summary, decided_at=_now())
            raise_alert(w, source="satellite", summary=summary + " We will visit to check.", check=c)
            open_check(w, "visit", reason="satellite change")
            n += 1
    return n


def on_task_completed(payload: dict):
    """When the search or visit of a watch check is done, ask a reviewer to compare (FR-WCH-002, -003)."""
    if payload.get("step_key") not in ("watch_search", "site_visit"):
        return
    c = WatchCheck.objects.filter(case_id=payload.get("case_id"), status="open").select_related(
        "watch", "country").first()
    if c is None:
        return
    _alert(c.country, ("RV",), subject=f"Compare the {c.kind} on watch {c.watch.reference}",
           body=f"The {c.kind} on watched plot {c.watch.reference} is done. Compare it with the last one and the "
                f"starting point, and record what changed.", link=f"/watch-checks/{c.pk}", obj=c)


# =========================================================================== timeline (FR-WCH-006)

STATUS_WORDS = {"open": "Booked", "no_change": "No change found", "change_found": "Change found",
                "cancelled": "Cancelled"}


def timeline(w: LandWatch) -> list[dict]:
    from evidence.models import EvidenceLink

    out = []
    for c in w.checks.select_related("case").order_by("-created_at"):
        photos = []
        if c.case_id:
            task_ids = list(c.case.tasks.values_list("pk", flat=True))
            photos = [str(e) for e in EvidenceLink.objects.filter(
                subject_type="task", subject_id__in=task_ids, role__in=["pillar_photo", "site_photo"])
                .values_list("evidence_id", flat=True)[:12]]
        when = c.decided_at or c.created_at
        out.append({"id": str(c.pk), "kind": c.kind, "status": c.status, "status_text": STATUS_WORDS[c.status],
                    "extra": c.reason not in ("", "scheduled"),
                    "date": timezone.localtime(when).date().isoformat(), "due_on": c.due_on.isoformat(),
                    "finding": c.finding if c.status == "change_found" else "", "photo_ids": photos,
                    "case_id": str(c.case_id) if c.case_id else None})
    b = w.baseline or {}
    if w.started_at:
        out.append({"id": f"start-{w.pk}", "kind": "start", "status": "start", "status_text": "Starting point",
                    "extra": False,
                    "date": timezone.localtime(w.started_at).date().isoformat(), "due_on": None,
                    "finding": "", "photo_ids": [p["evidence_id"] for p in b.get("photos", [])][:12],
                    "case_id": None, "search_date": b.get("search_date")})
    return out
