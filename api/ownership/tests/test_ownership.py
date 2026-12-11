"""Registration after purchase (RUL-39, FR-CASE-017, FR-CASE-018, FR-ESC-030) and land watch (RUL-40,
FR-WCH-001 to FR-WCH-008)."""
from datetime import timedelta
from decimal import Decimal

import pytest
from django.db import DatabaseError, transaction
from django.utils import timezone

from core.errors import Forbidden, Invalid, RuleBlocked, StateConflict
from escrow import services as esc
from escrow.models import Escrow
from escrow.tests.conftest import Builder
from ownership import services
from ownership.models import LandWatch, Registration, WatchAlert, WatchCheck


@pytest.fixture
def b(seeded):
    return Builder(seeded)


def _held_back_allowed(monkeypatch):
    real = esc.cfg
    monkeypatch.setattr(esc, "cfg", lambda c, k, d=None: True if k == "escrow.held_back_share_allowed"
                        else real(c, k, d))


def _paid_purchase(b, **kw):
    """A purchase whose main release the bank confirmed: the registration opens from release.confirmed."""
    e = b.agree(b.purchase(**kw))
    b.deposit(e, kw.get("price", "100000.00"))
    e = Escrow.objects.get(pk=e.pk)
    b.close_all(e)
    b.fresh(e)
    main = esc.request_release(Escrow.objects.get(pk=e.pk), requested_by=b.cm)
    b.confirm(b.approve_all(main))
    return Escrow.objects.get(pk=e.pk)


# --------------------------------------------------------------------------- FR-ESC-030

def test_purchase_escrow_carries_the_registration_conditions(b):
    """FR-ESC-030: the indenture signed and the originals with Haily's lawyer, on every purchase."""
    e = b.purchase()
    keys = set(e.conditions.values_list("key", flat=True))
    assert {"indenture_signed", "originals_with_lawyer"} <= keys
    assert "buyer_caveat" not in keys  # Q-38 not answered: no caveat condition yet


def test_caveat_condition_once_the_setting_is_on(b, monkeypatch):
    from administration import selectors

    real = selectors.setting
    monkeypatch.setattr(selectors, "setting", lambda k, c=None, d=None: True if k == "registration.caveat_allowed"
                        else real(k, c, d))
    e = b.purchase()
    assert e.conditions.filter(key="buyer_caveat", status="open").exists()


def test_held_back_condition_defaults_to_the_acknowledgement(b, monkeypatch):
    """FR-ESC-030, RUL-39: a held-back share is released when the registry acknowledges the lodgement."""
    _held_back_allowed(monkeypatch)
    e = b.purchase(held_back="10000.00")
    c = e.conditions.get(release_part="held_back")
    assert "acknowledged the lodgement" in c.text


# --------------------------------------------------------------------------- FR-CASE-017: the happy path

def test_registration_follows_the_purchase_to_the_certificate(b, monkeypatch):
    _held_back_allowed(monkeypatch)
    e = _paid_purchase(b, held_back="10000.00")
    reg = Registration.objects.get(escrow_id=e.pk)
    assert reg.status == "documents_held" and reg.case is not None
    assert reg.case.product_line == "registration" and reg.case.status == "in_progress"
    assert reg.lodge_by > timezone.localdate()
    # The originals were recorded on the escrow condition before the release: the first step is done.
    assert reg.case.tasks.get(step_key="originals_held").status == "done"
    lawyer = b.p["lawyer"]

    with pytest.raises(Invalid):
        services.record_lodgement(reg, lawyer, registry_reference=" ", evidence_ids=[b.ev("lodge").pk])
    with pytest.raises(Invalid):
        services.record_lodgement(reg, lawyer, registry_reference="LC/1", evidence_ids=[])
    reg = services.record_lodgement(reg, lawyer, registry_reference="LC/GA/2026/0001",
                                    evidence_ids=[b.ev("lodgement", by=lawyer).pk])
    assert reg.status == "lodged" and reg.case.tasks.get(step_key="lodged").status == "done"

    # RUL-30: the registry's acknowledgement is received by Haily staff, not the lawyer.
    with pytest.raises(Forbidden):
        services.record_acknowledgement(reg, lawyer, evidence_ids=[b.ev("ack").pk])
    held = e.conditions.get(release_part="held_back")
    assert held.status == "open"
    reg = services.record_acknowledgement(reg, b.cm, evidence_ids=[b.ev("acknowledgement").pk])
    assert reg.status == "acknowledged"
    held.refresh_from_db()
    assert held.status == "closed"  # the held-back share can now be released (RUL-39)
    share = esc.request_release(Escrow.objects.get(pk=e.pk), requested_by=b.cm, release_part="held_back")
    assert share.amount == Decimal("10000.00")

    reg = services.record_query(reg, lawyer, text="Site plan signature missing")
    assert reg.status == "query"
    with pytest.raises(Invalid):
        services.answer_query(reg, lawyer, note="", evidence_ids=[])
    reg = services.answer_query(reg, lawyer, note="Signed site plan supplied", evidence_ids=[b.ev("answer", by=lawyer).pk])
    assert reg.status == "acknowledged"
    reg = services.record_certificate(reg, lawyer, certificate_number="GA-12345",
                                      evidence_ids=[b.ev("certificate", by=lawyer).pk])
    assert reg.status == "registered"
    with pytest.raises(Forbidden):
        services.record_handover(reg, lawyer, handed_to="Ama", evidence_ids=[b.ev("h").pk])
    reg = services.record_handover(reg, b.cm, handed_to="Ama Mensah", evidence_ids=[b.ev("handover").pk])
    assert reg.status == "handed_over"
    reg.case.refresh_from_db()
    assert reg.case.status == "completed" and reg.case.outcome == "verified"


def test_lodgement_waits_for_the_originals(b):
    """RUL-39: nothing is lodged before the lawyer holds the originals."""
    e = b.agree(b.purchase())
    reg = services.start_registration(e.pk)  # the originals' condition is still open: the first step is too
    assert reg.case.tasks.get(step_key="originals_held").status == "open"
    lawyer = b.p["lawyer"]
    with pytest.raises(RuleBlocked):
        services.record_lodgement(reg, lawyer, registry_reference="LC/2", evidence_ids=[b.ev("l", by=lawyer).pk])
    services.record_originals(reg, lawyer, evidence_ids=[b.ev("originals", by=lawyer).pk])
    reg = services.record_lodgement(reg, lawyer, registry_reference="LC/2", evidence_ids=[b.ev("l2", by=lawyer).pk])
    assert reg.status == "lodged"


def test_registration_opens_once_and_only_for_purchases(b):
    e = _paid_purchase(b)
    first = Registration.objects.get(escrow_id=e.pk)
    assert services.start_registration(e.pk).pk == first.pk
    hf = b.held_funds("100.00")
    assert services.start_registration(hf.pk) is None


def test_refusal_tells_the_client_and_closes_the_case(b):
    from notifications.models import Message

    e = _paid_purchase(b)
    reg = Registration.objects.get(escrow_id=e.pk)
    with pytest.raises(Invalid):
        services.record_refusal(reg, b.cm, reason="")
    reg = services.record_refusal(reg, b.cm, reason="A competing application exists.")
    assert reg.status == "refused"
    reg.case.refresh_from_db()
    assert reg.case.status == "completed" and reg.case.outcome == "not_verified"
    assert Message.objects.filter(person=b.client, template="registration_refused").exists()
    with pytest.raises(StateConflict):
        services.record_refusal(reg, b.cm, reason="again")


def test_late_lodgement_alerts_once(b):
    """FR-CASE-018."""
    e = _paid_purchase(b)
    reg = Registration.objects.get(escrow_id=e.pk)
    later = reg.lodge_by + timedelta(days=1)
    assert services.registration_delays(later) >= 1
    reg.refresh_from_db()
    assert reg.late_alerted_at is not None
    assert reg.case.status_messages.filter(text__icontains="longer than planned").exists()
    before = Registration.objects.filter(late_alerted_at__isnull=False).count()
    services.registration_delays(later)
    assert Registration.objects.filter(late_alerted_at__isnull=False).count() == before


def test_lodged_registration_needs_a_reference_in_the_database(b):
    e = _paid_purchase(b)
    reg = Registration.objects.get(escrow_id=e.pk)
    with pytest.raises(DatabaseError), transaction.atomic():
        Registration.objects.filter(pk=reg.pk).update(status="lodged")


# --------------------------------------------------------------------------- land watch

def _owned(seeded):
    """A plot the seed's client verified with a released Haily report."""
    from cases.models import Case

    c = Case.objects.filter(status="released", product_line="land", asset__isnull=False,
                            client__isnull=False).select_related("asset", "client").order_by("-updated_at").first()
    assert c is not None
    LandWatch.objects.filter(client=c.client, asset=c.asset, status__in=["awaiting_payment", "active"]).update(
        status="ended")  # a clean start whatever the seed did (direct update: test set-up only)
    return c.client, c.asset


def _active(client, asset, plan="yearly"):
    w = services.start_watch(client, asset, plan=plan)
    services.on_order_paid({"kind": "land_watch", "subject_id": str(w.pk), "order_id": str(w.order_id)})
    return LandWatch.objects.get(pk=w.pk)


@pytest.fixture
def unlocked(db):
    """Direct status updates in set-up need the transition trigger off for this transaction only."""
    from django.db import connection

    with connection.cursor() as cur:
        cur.execute("SET LOCAL session_replication_role = replica")
    yield


def test_watch_needs_ownership_through_haily(seeded, b):
    """FR-WCH-001: a plot with no Haily purchase or recent report needs a verification first."""
    from cases.models import Case
    from geo.models import Asset

    mine = Case.objects.filter(client=b.client, asset__isnull=False).values("asset_id")
    stranger = Asset.objects.filter(country=b.gh).exclude(pk__in=Registration.objects.values("asset_id")) \
        .exclude(pk__in=mine).first()
    assert stranger is not None
    with pytest.raises(RuleBlocked) as ei:
        services.start_watch(b.client, stranger)
    assert ei.value.code == "watch-not-eligible"


def test_watch_starts_when_paid_and_books_its_checks(seeded, unlocked):
    client, asset = _owned(seeded)
    w = services.start_watch(client, asset)
    assert w.status == "awaiting_payment" and w.order_id
    assert services.start_watch(client, asset).pk == w.pk  # one live watch per plot
    services.on_order_paid({"kind": "land_watch", "subject_id": str(w.pk), "order_id": str(w.order_id)})
    w.refresh_from_db()
    assert w.status == "active" and w.paid_until > timezone.localdate()
    assert w.baseline.get("because") == "report"
    w.next_search_on = w.next_visit_on = timezone.localdate()
    w.save(update_fields=["next_search_on", "next_visit_on"])
    out = services.run_schedule()
    assert out["searches"] >= 1 and out["visits"] >= 1
    s = w.checks.get(kind="search", status="open")
    v = w.checks.get(kind="visit", status="open")
    assert s.case.product_line == "watch_search" and v.case.product_line == "watch_visit"
    assert v.case.tasks.get(step_key="site_visit").site_visit  # RUL-17: the risk screen applies


def test_finding_waits_for_the_work_then_change_raises_an_alert(seeded, b, unlocked):
    """FR-WCH-003, RUL-40: compared only once the visit is done; a change is told the same day."""
    from cases.models import Task
    from notifications.models import Message

    client, asset = _owned(seeded)
    w = _active(client, asset)
    check = services.open_check(w, "visit")
    with pytest.raises(Forbidden):
        services.record_finding(check, b.cm, outcome="no_change")
    with pytest.raises(RuleBlocked):
        services.record_finding(check, b.rv, outcome="no_change")
    Task.objects.filter(case=check.case, review_step=False).update(status="done")  # the visit, captured in Field
    with pytest.raises(Invalid):
        services.record_finding(check, b.rv, outcome="change_found", finding="")
    services.record_finding(check, b.rv, outcome="change_found", finding="Two pillars are missing on the east side.")
    check.refresh_from_db()
    assert check.status == "change_found"
    check.case.refresh_from_db()
    assert check.case.status == "completed"
    a = WatchAlert.objects.get(check_ref=check)
    assert a.status == "open" and a.incident_due_at > timezone.now()
    assert Message.objects.filter(person=client, template="watch_alert").exists()


def test_action_on_the_land_needs_the_clients_instruction_and_a_lawyer(seeded, b, unlocked):
    """RUL-40: nothing against anyone on the land without the client's instruction and a lawyer's advice."""
    client, asset = _owned(seeded)
    w = _active(client, asset)
    a = services.raise_alert(w, source="staff", summary="Someone is clearing the plot.")
    with pytest.raises(Forbidden):
        services.open_incident(a, b.rv, note="x")
    a = services.open_incident(a, b.cm, note="Called the client; photos attached.")
    with pytest.raises(RuleBlocked):
        services.proceed(a, b.cm)  # no instruction yet
    with pytest.raises(Exception):
        services.client_instruction(a, b.cm, choice="police_report")  # only the client instructs
    a = services.client_instruction(a, client, choice="police_report", instruction="Please report it.")
    with pytest.raises(RuleBlocked) as ei:
        services.proceed(a, b.cm)
    assert ei.value.code == "lawyer-advice-missing"
    a = services.proceed(a, b.cm, lawyer_advice_evidence_id=b.ev("advice").pk)
    assert a.status == "instructed" and a.lawyer_advice_evidence_id is not None
    a = services.close_alert(a, b.cm, note="Police report filed; the clearing stopped.")
    assert a.status == "closed"


def test_visits_after_an_alert_need_two_people(seeded, b, unlocked):
    """RUL-40, RUL-17: once a change was found, every later visit needs a risk screen and two people."""
    from cases import services as cs

    client, asset = _owned(seeded)
    w = _active(client, asset)
    first = services.open_check(w, "visit", reason="scheduled")
    assert first.case.risk_flag is False
    WatchCheck.objects.filter(pk=first.pk).update(status="cancelled")
    a = services.raise_alert(w, source="staff", summary="New foundation.")
    services.close_alert(services.open_incident(a, b.cm, note="Called the client."), b.cm, note="Owner's builder.")
    later = services.open_check(w, "visit", reason="scheduled")
    assert later.case.risk_flag is True
    task = later.case.tasks.filter(site_visit=True).first()
    with pytest.raises(RuleBlocked):
        cs.record_risk_screen(later.case, b.cm, task=task, outcome="proceed", people_required=1)


def test_lawyer_rule_holds_in_the_database(seeded, b, unlocked):
    client, asset = _owned(seeded)
    w = _active(client, asset)
    a = services.raise_alert(w, source="staff", summary="New foundation.")
    WatchAlert.objects.filter(pk=a.pk).update(client_choice="court_action")
    with pytest.raises(DatabaseError), transaction.atomic():
        WatchAlert.objects.filter(pk=a.pk).update(status="instructed")


def test_satellite_change_becomes_an_alert_and_a_visit(seeded, unlocked):
    """FR-WCH-004."""
    client, asset = _owned(seeded)
    w = _active(client, asset)
    assert services.on_satellite_alert({"asset_id": str(asset.pk), "change_kind": "new_structure"}) == 1
    assert w.checks.filter(kind="satellite", status="change_found").exists()
    assert w.checks.filter(kind="visit", status="open").exists()
    assert w.alerts.filter(source="satellite").exists()


def test_unpaid_watch_lapses_with_a_notice(seeded, unlocked):
    """FR-WCH-008."""
    from notifications.models import Message

    client, asset = _owned(seeded)
    w = _active(client, asset)
    LandWatch.objects.filter(pk=w.pk).update(paid_until=timezone.localdate() - timedelta(days=1))
    assert services.run_schedule()["lapsed"] >= 1
    w.refresh_from_db()
    assert w.status == "lapsed" and w.end_notice_sent_at is not None
    assert Message.objects.filter(person=client, template="watch_ended").exists()
    # Paying again brings it back.
    services.renew(w, client)
    services.on_order_paid({"kind": "land_watch", "subject_id": str(w.pk), "order_id": str(w.order_id)})
    w.refresh_from_db()
    assert w.status == "active"


def test_overdue_check_is_reported_once(seeded, unlocked):
    """AL-65: a search or visit still open some working days after its due date is reported once."""
    from notifications.models import Message

    client, asset = _owned(seeded)
    w = _active(client, asset)
    c = services.open_check(w, "search", reason="scheduled")
    today = timezone.localdate()
    WatchCheck.objects.filter(pk=c.pk).update(due_on=today - timedelta(days=2))
    assert services.watch_followups(today=today)["overdue_checks"] == 0  # not yet past the working days
    WatchCheck.objects.filter(pk=c.pk).update(due_on=today - timedelta(days=20))
    assert services.watch_followups(today=today)["overdue_checks"] == 1
    assert Message.objects.filter(subject__startswith=f"Overdue land watch search: {w.reference}").exists()
    assert services.watch_followups(today=today)["overdue_checks"] == 0


def test_watches_ending_or_lapsed_are_listed_once(seeded, unlocked):
    """AL-65: watches whose paid period ends soon, and watches lapsed unpaid, are listed once each."""
    from notifications.models import Message

    client, asset = _owned(seeded)
    w = _active(client, asset)
    today = timezone.localdate()
    LandWatch.objects.filter(pk=w.pk).update(paid_until=today + timedelta(days=200))
    assert services.watch_followups(today=today)["expiring"] == 0
    LandWatch.objects.filter(pk=w.pk).update(paid_until=today + timedelta(days=10))
    assert services.watch_followups(today=today)["expiring"] == 1
    assert Message.objects.filter(subject__startswith="Land watch: 1 ending soon").exists()
    assert services.watch_followups(today=today)["expiring"] == 0  # listed once for this paid date
    LandWatch.objects.filter(pk=w.pk).update(paid_until=today - timedelta(days=1))
    services.run_schedule(today=today)
    assert services.watch_followups(today=today)["lapsed"] == 1
    assert services.watch_followups(today=today)["lapsed"] == 0
    # Renewed, then lapsed again: listed again.
    w.refresh_from_db()
    services.renew(w, client)
    services.on_order_paid({"kind": "land_watch", "subject_id": str(w.pk), "order_id": str(w.order_id)})
    LandWatch.objects.filter(pk=w.pk).update(paid_until=today - timedelta(days=1))
    services.run_schedule(today=today)
    assert services.watch_followups(today=today)["lapsed"] == 1


def test_home_shows_registration_and_watch_not_their_cases(b, monkeypatch):
    from accounts import home

    e = _paid_purchase(b)
    reg = Registration.objects.get(escrow_id=e.pk)
    items = home.items_for(b.client)
    assert any(i["kind"] == "registration" and i["id"] == str(reg.pk) for i in items)
    assert not any(i["kind"] == "case" and i["id"] == str(reg.case_id) for i in items)


def test_api_lists_and_acts(b):
    from rest_framework.test import APIClient

    e = _paid_purchase(b)
    reg = Registration.objects.get(escrow_id=e.pk)
    api = APIClient()
    api.force_authenticate(b.client)
    r = api.get("/v1/registrations")
    assert r.status_code == 200 and any(x["id"] == str(reg.pk) for x in r.json()["items"])
    r = api.get(f"/v1/registrations/{reg.pk}")
    assert r.status_code == 200 and r.json()["steps"][0]["key"] == "originals_held"
    r = api.post(f"/v1/registrations/{reg.pk}/lodgement", {"registry_reference": "X", "evidence_ids": []},
                 format="json", HTTP_IDEMPOTENCY_KEY="own-t-1")
    assert r.status_code == 403
    staff = APIClient()
    staff.force_authenticate(b.p["lawyer"])
    r = staff.post(f"/v1/registrations/{reg.pk}/lodgement",
                   {"registry_reference": "LC/API/1", "evidence_ids": [str(b.ev("api", by=b.p["lawyer"]).pk)]},
                   format="json", HTTP_IDEMPOTENCY_KEY="own-t-2")
    assert r.status_code == 200, r.content
    assert r.json()["status"] == "lodged"


def test_client_reminded_before_the_watch_ends(seeded, unlocked):
    """FR-WCH-009: the client is reminded once at each step before the paid date, and not after a renewal."""
    from administration.registry import validate
    from notifications.models import Message

    client, asset = _owned(seeded)
    w = _active(client, asset)
    today = timezone.localdate()
    sent = lambda: Message.objects.filter(template="watch_renewal_due").count()  # noqa: E731
    LandWatch.objects.filter(pk=w.pk).update(paid_until=today + timedelta(days=45))
    assert services.renewal_reminders(today=today) == 0
    w.refresh_from_db()
    assert not services.renewal_due(w, today=today)
    LandWatch.objects.filter(pk=w.pk).update(paid_until=today + timedelta(days=30))
    assert services.renewal_reminders(today=today) == 1
    assert services.renewal_reminders(today=today + timedelta(days=1)) == 0  # once for the 30-day step
    w.refresh_from_db()
    assert services.renewal_due(w, today=today)
    assert services.renewal_reminders(today=today + timedelta(days=23)) == 1  # 7 days left
    assert services.renewal_reminders(today=today + timedelta(days=24)) == 0
    assert sent() == 2
    m = Message.objects.filter(template="watch_renewal_due").latest("created_at")
    assert "ends in 7 days" in m.subject and "no gap" in m.body
    # Renewed: the paid date moves on from the old end, and the reminders stop until near the new end.
    old_end = w.paid_until
    services.renew(w, client)
    services.on_order_paid({"kind": "land_watch", "subject_id": str(w.pk), "order_id": str(w.order_id)})
    w.refresh_from_db()
    assert w.paid_until > old_end
    assert services.renewal_reminders(today=today + timedelta(days=25)) == 0
    assert not services.renewal_due(w, today=today + timedelta(days=25))
    # The steps come from the setting, which accepts only whole days from 1 to 90.
    assert validate("watch.renewal_reminder_days", [7, 30, 7]) == [30, 7]
    for bad in ([], [0], [91], ["30"], [7.5], [True]):
        with pytest.raises(Invalid):
            validate("watch.renewal_reminder_days", bad)


def test_monthly_plan_setup_fee_reminders_and_switch(seeded, unlocked):
    """FR-WCH-001, FR-WCH-008, FR-WCH-009 (decision 2026-12-10): a monthly or yearly plan, the setup fee on the
    first payment only, short reminders for a monthly plan, one waiting renewal order, and a lapse the day after
    an unpaid month."""
    from orders import legal, pricing
    from orders.models import Order

    client, asset = _owned(seeded)
    gh = asset.country
    cur = legal.current(gh)
    terms = {"terms_version": cur["terms_version"], "scope_version": cur["scope_version"]}
    p = services.plans(gh)
    by = {x["plan"]: x for x in p["plans"]}
    fee = Decimal(p["setup_fee"]["amount"])
    assert set(by) == {"monthly", "yearly"} and by["monthly"]["months"] == 1 and by["yearly"]["months"] == 12
    assert Decimal(by["monthly"]["first_payment"]["amount"]) == Decimal(by["monthly"]["price"]["amount"]) + fee
    # The founder's prices: 18.99 a month, a year at 15% off twelve months (227.88 less 15% = 193.70).
    assert by["monthly"]["price"]["amount"] == "18.99" and by["yearly"]["price"]["amount"] == "193.70"
    with pytest.raises(Invalid):
        services.start_watch(client, asset, plan="weekly")

    w = services.start_watch(client, asset, plan="monthly")
    first = Order.objects.get(pk=w.order_id)
    assert first.details["setup"] is True
    assert pricing.quote(gh, "land_watch", details=first.details).price.amount == \
        Decimal(by["monthly"]["price"]["amount"]) + fee
    services.on_order_paid({"kind": "land_watch", "subject_id": str(w.pk), "order_id": str(w.order_id)})
    w.refresh_from_db()
    today = timezone.localdate()
    assert w.plan == "monthly" and w.status == "active"
    assert 28 <= (w.paid_until - today).days <= 31

    # Reminders at 5 days and 1 day; staff are not told each month.
    LandWatch.objects.filter(pk=w.pk).update(paid_until=today + timedelta(days=10))
    assert services.renewal_reminders(today=today) == 0
    assert services.renewal_reminders(today=today + timedelta(days=5)) == 1
    assert services.renewal_reminders(today=today + timedelta(days=9)) == 1
    assert services.renewal_reminders(today=today + timedelta(days=9)) == 0
    assert services.watch_followups(today=today + timedelta(days=9))["expiring"] == 0

    # One waiting renewal order per plan, with no setup fee; switching plan cancels the waiting one.
    w.refresh_from_db()
    services.renew(w, client, **terms)
    w.refresh_from_db()
    monthly_order = w.order_id
    assert Order.objects.get(pk=monthly_order).status == "awaiting_payment"
    assert Order.objects.get(pk=monthly_order).details.get("setup") is None
    services.renew(w, client, **terms)
    w.refresh_from_db()
    assert w.order_id == monthly_order
    services.renew(w, client, plan="yearly", **terms)
    w.refresh_from_db()
    assert w.order_id != monthly_order and Order.objects.get(pk=monthly_order).status == "cancelled"
    end = w.paid_until
    services.on_order_paid({"kind": "land_watch", "subject_id": str(w.pk), "order_id": str(w.order_id)})
    w.refresh_from_db()
    assert w.plan == "yearly" and w.paid_until == services._add_months(end, 12)

    # A month that is not paid: the watch lapses the next day, with no grace period.
    LandWatch.objects.filter(pk=w.pk).update(plan="monthly", paid_until=today)
    assert services.run_schedule(today=today)["lapsed"] == 0
    assert services.run_schedule(today=today + timedelta(days=1))["lapsed"] == 1
    w.refresh_from_db()
    assert w.status == "lapsed"
