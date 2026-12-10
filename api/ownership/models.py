"""Ownership after purchase: the buyer's registration (RUL-39, FR-CASE-017, FR-CASE-018) and land watch
(RUL-40, module WCH, FR-WCH-001 to FR-WCH-008).

A registration follows one purchase from the bank's confirmation of the release to the certificate in the
client's hands. Its steps are the tasks of a CASE case on the line `registration`; this module records the
facts (the registry's reference, the acknowledgement, queries, the certificate) and moves the status.

A land watch keeps an eye on a plot the client owns: scheduled official searches, site visits and satellite
comparisons, each a `WatchCheck`. A change found on any of them is a `WatchAlert`, an incident the case
manager opens the same day and the client sees with their options. Haily never acts on the land without the
client's instruction and a lawyer's advice (RUL-40)."""
from django.conf import settings
from django.db import models
from django.db.models import Q

from core import state
from core.models import BaseModel, CountryScopedModel

REGISTRATION_STATUSES = ["documents_held", "lodged", "acknowledged", "query", "registered", "handed_over",
                         "refused"]


class Registration(CountryScopedModel):
    """01 state model "Registration". One per purchase escrow."""

    reference = models.TextField(unique=True)
    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="registrations")
    asset = models.ForeignKey("geo.Asset", null=True, blank=True, on_delete=models.PROTECT, related_name="+")
    escrow_id = models.UUIDField(unique=True)  # esc_escrow: the purchase this registration completes
    escrow_kind = models.TextField(default="purchase")
    release_instruction_id = models.UUIDField(null=True, blank=True)  # the release the bank confirmed
    released_at = models.DateTimeField()  # the bank's confirmation: the lodgement clock starts here (RUL-39)
    case = models.ForeignKey("cases.Case", null=True, blank=True, on_delete=models.PROTECT, related_name="+")
    status = models.TextField(default="documents_held", choices=[(s, s) for s in REGISTRATION_STATUSES])
    lodge_by = models.DateField()  # [5 working days, TO VERIFY] after the release confirmation
    registry_reference = models.TextField(blank=True, default="")  # the registry's lodgement or job number
    lodged_at = models.DateTimeField(null=True, blank=True)
    acknowledged_at = models.DateTimeField(null=True, blank=True)
    query_text = models.TextField(blank=True, default="")
    query_raised_at = models.DateTimeField(null=True, blank=True)
    registered_at = models.DateTimeField(null=True, blank=True)
    certificate_number = models.TextField(blank=True, default="")
    handed_over_at = models.DateTimeField(null=True, blank=True)
    handed_to = models.TextField(blank=True, default="")  # the client or their named representative
    refused_reason = models.TextField(blank=True, default="")
    refused_at = models.DateTimeField(null=True, blank=True)
    late_alerted_at = models.DateTimeField(null=True, blank=True)  # FR-CASE-018, once per registration

    class Meta:
        db_table = "own_registration"
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(condition=Q(status__in=REGISTRATION_STATUSES), name="own_registration_status"),
            models.CheckConstraint(condition=Q(status="documents_held") | Q(status="refused") |
                                   ~Q(registry_reference=""), name="own_registration_lodged_has_reference"),
            models.CheckConstraint(condition=~Q(status="refused") | ~Q(refused_reason=""),
                                   name="own_registration_refused_has_reason"),
        ]

    def __str__(self):
        return self.reference


REGISTRATION = state.register("own_registration", "own_registration", {
    "documents_held": {"lodged", "refused"},
    "lodged": {"acknowledged", "refused"},
    "acknowledged": {"query", "registered", "refused"},
    "query": {"acknowledged", "refused"},
    "registered": {"handed_over"},
})

WATCH_STATUSES = ["awaiting_payment", "active", "lapsed", "ended"]
WATCH_PLANS = ["monthly", "yearly"]  # FR-WCH-001, decision 2026-12-10


class LandWatch(CountryScopedModel):
    """FR-WCH-001: a plot or building the client owns, on watch for a paid period."""

    reference = models.TextField(unique=True)
    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="land_watches")
    asset = models.ForeignKey("geo.Asset", on_delete=models.PROTECT, related_name="+")
    status = models.TextField(default="awaiting_payment", choices=[(s, s) for s in WATCH_STATUSES])
    eligibility = models.TextField()  # how the client's ownership is known: registration, report or owner
    eligibility_ref = models.UUIDField(null=True, blank=True)
    order_id = models.UUIDField(null=True, blank=True)  # the current period's fee order
    # Monthly or yearly: the plan of the last paid period, or of the first order until it is paid.
    plan = models.TextField(default="monthly", choices=[(s, s) for s in WATCH_PLANS])
    started_at = models.DateTimeField(null=True, blank=True)
    paid_until = models.DateField(null=True, blank=True)
    # The starting point (FR-WCH-001): the last official search, the boundary and the pillar and land photos.
    baseline = models.JSONField(default=dict, blank=True)
    search_every_days = models.PositiveIntegerField()
    visit_every_days = models.PositiveIntegerField()
    next_search_on = models.DateField(null=True, blank=True)
    next_visit_on = models.DateField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    end_notice_sent_at = models.DateTimeField(null=True, blank=True)  # FR-WCH-008
    # AL-65: the paid-until date staff were last told is coming up, and when staff were told it lapsed unpaid.
    expiry_listed_for = models.DateField(null=True, blank=True)
    lapse_listed_at = models.DateTimeField(null=True, blank=True)
    # FR-WCH-009: the paid-until date the client was last reminded about, and the smallest step sent for it.
    renewal_reminded_for = models.DateField(null=True, blank=True)
    renewal_reminded_days = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        db_table = "own_land_watch"
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(condition=Q(status__in=WATCH_STATUSES), name="own_watch_status"),
            models.CheckConstraint(condition=Q(plan__in=WATCH_PLANS), name="own_watch_plan"),
            models.UniqueConstraint(fields=["client", "asset"], condition=Q(status__in=["awaiting_payment", "active"]),
                                    name="own_one_live_watch_per_plot"),
            models.CheckConstraint(condition=~Q(status="active") | Q(paid_until__isnull=False),
                                   name="own_active_watch_is_paid"),
        ]

    def __str__(self):
        return self.reference


LAND_WATCH = state.register("own_land_watch", "own_land_watch", {
    "awaiting_payment": {"active", "ended"},
    "active": {"lapsed", "ended"},
    "lapsed": {"active", "ended"},
})

CHECK_KINDS = ["search", "visit", "satellite"]
CHECK_STATUSES = ["open", "no_change", "change_found", "cancelled"]


class WatchCheck(CountryScopedModel):
    """One search, visit or satellite comparison on a watched plot (FR-WCH-002 to FR-WCH-004, FR-WCH-006)."""

    watch = models.ForeignKey(LandWatch, on_delete=models.PROTECT, related_name="checks")
    kind = models.TextField(choices=[(k, k) for k in CHECK_KINDS])
    case = models.ForeignKey("cases.Case", null=True, blank=True, on_delete=models.PROTECT, related_name="+")
    monitoring_alert_id = models.UUIDField(null=True, blank=True)  # geo_monitoring_alert for a satellite change
    status = models.TextField(default="open", choices=[(s, s) for s in CHECK_STATUSES])
    due_on = models.DateField()
    # Why it was opened: "scheduled", or an extra check after a change ("After alert …", "satellite change").
    reason = models.TextField(blank=True, default="")
    finding = models.TextField(blank=True, default="")
    decided_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.PROTECT,
                                   related_name="+")
    decided_at = models.DateTimeField(null=True, blank=True)
    late_alerted_at = models.DateTimeField(null=True, blank=True)  # AL-65: still open well after its due date

    class Meta:
        db_table = "own_watch_check"
        ordering = ["-due_on", "-created_at"]
        constraints = [
            models.CheckConstraint(condition=Q(kind__in=CHECK_KINDS), name="own_check_kind"),
            models.CheckConstraint(condition=Q(status__in=CHECK_STATUSES), name="own_check_status"),
            models.CheckConstraint(condition=~Q(status="change_found") | ~Q(finding=""),
                                   name="own_change_found_is_described"),
            models.UniqueConstraint(fields=["watch", "kind"], condition=Q(status="open"),
                                    name="own_one_open_check_per_kind"),
        ]


WATCH_CHECK = state.register("own_watch_check", "own_watch_check", {
    "open": {"no_change", "change_found", "cancelled"},
})

ALERT_STATUSES = ["open", "incident_opened", "instructed", "closed"]
# What the client can do (FR-WCH-005). Shown in plain words; Haily acts only on the client's instruction and a
# lawyer's advice (RUL-40).
CLIENT_OPTIONS = ["watch_closely", "visit_with_representative", "lawyer_letter", "caveat", "police_report",
                  "court_action"]


class WatchAlert(CountryScopedModel):
    """RUL-40, FR-WCH-005: a change on a watched plot. The case manager opens the incident within
    [1 working day, TO VERIFY]; the client chooses what to do with a lawyer's advice."""

    watch = models.ForeignKey(LandWatch, on_delete=models.PROTECT, related_name="alerts")
    check_ref = models.ForeignKey(WatchCheck, null=True, blank=True, on_delete=models.PROTECT,
                                  related_name="alerts", db_column="check_id")
    source = models.TextField(choices=[(k, k) for k in [*CHECK_KINDS, "client", "staff"]])
    summary = models.TextField()
    status = models.TextField(default="open", choices=[(s, s) for s in ALERT_STATUSES])
    incident_due_at = models.DateTimeField()
    incident_note = models.TextField(blank=True, default="")
    incident_opened_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True,
                                           on_delete=models.PROTECT, related_name="+")
    incident_opened_at = models.DateTimeField(null=True, blank=True)
    late_alerted_at = models.DateTimeField(null=True, blank=True)
    client_choice = models.TextField(blank=True, default="")
    client_instruction = models.TextField(blank=True, default="")
    client_instructed_at = models.DateTimeField(null=True, blank=True)
    lawyer_advice_evidence = models.ForeignKey("evidence.Evidence", null=True, blank=True, on_delete=models.PROTECT,
                                               related_name="+")
    closed_note = models.TextField(blank=True, default="")
    closed_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.PROTECT,
                                  related_name="+")
    closed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "own_watch_alert"
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(condition=Q(status__in=ALERT_STATUSES), name="own_alert_status"),
            models.CheckConstraint(condition=Q(client_choice="") | Q(client_choice__in=CLIENT_OPTIONS),
                                   name="own_alert_choice_valid"),
            # RUL-40: an instruction to act against anyone on the land needs a lawyer's advice on record.
            models.CheckConstraint(condition=Q(client_choice__in=["", "watch_closely"]) |
                                   Q(lawyer_advice_evidence__isnull=False) | ~Q(status="instructed"),
                                   name="own_alert_action_needs_lawyer"),
        ]


WATCH_ALERT = state.register("own_watch_alert", "own_watch_alert", {
    "open": {"incident_opened", "closed"},
    "incident_opened": {"instructed", "closed"},
    "instructed": {"closed"},
})
