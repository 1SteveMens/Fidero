from rest_framework import serializers

from .models import CLIENT_OPTIONS, LandWatch, Registration, WatchAlert, WatchCheck


def _place(asset):
    from .services import _place as place

    return place(asset)


class RegistrationStepSerializer(serializers.Serializer):
    key = serializers.CharField()
    title = serializers.CharField()
    status = serializers.CharField()
    due_at = serializers.DateTimeField(allow_null=True)
    completed_at = serializers.DateTimeField(allow_null=True)


class RegistrationSerializer(serializers.ModelSerializer):
    place = serializers.SerializerMethodField()
    status_text = serializers.SerializerMethodField()
    steps = serializers.SerializerMethodField()
    escrow_reference = serializers.SerializerMethodField()
    held_back_open = serializers.SerializerMethodField()
    client_name = serializers.SerializerMethodField()
    case_reference = serializers.SerializerMethodField()

    class Meta:
        model = Registration
        fields = ["id", "reference", "country", "client", "client_name", "asset", "place", "escrow_id",
                  "escrow_reference", "escrow_kind", "released_at", "case", "case_reference", "status",
                  "status_text", "lodge_by", "registry_reference", "lodged_at", "acknowledged_at", "query_text",
                  "query_raised_at", "registered_at", "certificate_number", "handed_over_at", "handed_to",
                  "refused_reason", "refused_at", "late_alerted_at", "steps", "held_back_open", "created_at"]

    def get_place(self, obj):
        return _place(obj.asset)

    def get_status_text(self, obj):
        from .services import REG_WORDS

        return REG_WORDS.get(obj.status, "")

    def get_steps(self, obj):
        if obj.case_id is None:
            return []
        return [{"key": t.step_key, "title": t.title, "status": t.status, "due_at": t.due_at,
                 "completed_at": t.completed_at} for t in obj.case.tasks.order_by("position")]

    def get_escrow_reference(self, obj):
        from escrow.models import Escrow

        e = Escrow.objects.filter(pk=obj.escrow_id).only("reference").first()
        return e.reference if e else ""

    def get_held_back_open(self, obj):
        from escrow.models import Condition

        return Condition.objects.filter(escrow_id=obj.escrow_id, release_part="held_back", status="open").exists()

    def get_client_name(self, obj):
        return obj.client.full_name

    def get_case_reference(self, obj):
        return obj.case.reference if obj.case_id else ""


class EvidenceIn(serializers.Serializer):
    evidence_ids = serializers.ListField(child=serializers.UUIDField(), required=False, default=list)
    note = serializers.CharField(required=False, allow_blank=True, default="")


class LodgementIn(EvidenceIn):
    registry_reference = serializers.CharField()


class QueryIn(EvidenceIn):
    text = serializers.CharField()


class CertificateIn(EvidenceIn):
    certificate_number = serializers.CharField(required=False, allow_blank=True, default="")


class HandoverIn(EvidenceIn):
    handed_to = serializers.CharField()


class RefusalIn(EvidenceIn):
    reason = serializers.CharField()


class WatchCheckSerializer(serializers.ModelSerializer):
    place = serializers.SerializerMethodField()
    watch_reference = serializers.SerializerMethodField()
    case_reference = serializers.SerializerMethodField()
    blockers = serializers.SerializerMethodField()
    baseline = serializers.SerializerMethodField()

    class Meta:
        model = WatchCheck
        fields = ["id", "watch", "watch_reference", "place", "kind", "case", "case_reference", "status", "due_on",
                  "finding", "decided_at", "blockers", "baseline", "created_at"]

    def get_place(self, obj):
        return _place(obj.watch.asset)

    def get_watch_reference(self, obj):
        return obj.watch.reference

    def get_case_reference(self, obj):
        return obj.case.reference if obj.case_id else ""

    def get_blockers(self, obj):
        from .services import check_blockers

        return check_blockers(obj) if obj.status == "open" else []

    def get_baseline(self, obj):
        return obj.watch.baseline


class FindingIn(serializers.Serializer):
    outcome = serializers.ChoiceField(choices=["no_change", "change_found"])
    finding = serializers.CharField(required=False, allow_blank=True, default="")


class WatchAlertSerializer(serializers.ModelSerializer):
    place = serializers.SerializerMethodField()
    watch_reference = serializers.SerializerMethodField()
    options = serializers.SerializerMethodField()
    client_choice_text = serializers.SerializerMethodField()

    class Meta:
        model = WatchAlert
        fields = ["id", "watch", "watch_reference", "place", "source", "summary", "status", "incident_due_at",
                  "incident_note", "incident_opened_at", "client_choice", "client_choice_text", "client_instruction",
                  "client_instructed_at", "lawyer_advice_evidence", "closed_note", "closed_at", "options",
                  "created_at"]

    def get_place(self, obj):
        return _place(obj.watch.asset)

    def get_watch_reference(self, obj):
        return obj.watch.reference

    def get_options(self, obj):
        from .services import ACTION_CHOICES, CHOICE_WORDS

        return [{"key": k, "label": CHOICE_WORDS[k], "needs_lawyer": k in ACTION_CHOICES} for k in CLIENT_OPTIONS]

    def get_client_choice_text(self, obj):
        from .services import CHOICE_WORDS

        return CHOICE_WORDS.get(obj.client_choice, "")


class LandWatchSerializer(serializers.ModelSerializer):
    place = serializers.SerializerMethodField()
    timeline = serializers.SerializerMethodField()
    alerts = serializers.SerializerMethodField()
    order_status = serializers.SerializerMethodField()
    client_name = serializers.SerializerMethodField()
    renewal_due = serializers.SerializerMethodField()

    class Meta:
        model = LandWatch
        fields = ["id", "reference", "country", "client", "client_name", "asset", "place", "status", "eligibility",
                  "order_id", "order_status", "plan", "started_at", "paid_until", "baseline", "search_every_days",
                  "visit_every_days", "next_search_on", "next_visit_on", "ended_at", "timeline", "alerts",
                  "renewal_due", "created_at"]

    def get_place(self, obj):
        return _place(obj.asset)

    def get_timeline(self, obj):
        from .services import timeline

        return timeline(obj)

    def get_alerts(self, obj):
        return WatchAlertSerializer(obj.alerts.order_by("-created_at")[:10], many=True).data

    def get_order_status(self, obj):
        from orders.models import Order

        o = Order.objects.filter(pk=obj.order_id).only("status").first() if obj.order_id else None
        return o.status if o else ""

    def get_client_name(self, obj):
        return obj.client.full_name

    def get_renewal_due(self, obj) -> bool:
        from .services import renewal_due

        return renewal_due(obj)



class TermsIn(serializers.Serializer):
    terms_version = serializers.CharField(required=False, allow_blank=True, default="")
    scope_version = serializers.CharField(required=False, allow_blank=True, default="")


class WatchIn(TermsIn):
    asset_id = serializers.UUIDField()
    plan = serializers.ChoiceField(choices=["monthly", "yearly"], default="monthly")


class _MoneyOut(serializers.Serializer):
    amount = serializers.CharField()
    currency = serializers.CharField()


class WatchPlanSerializer(serializers.Serializer):
    plan = serializers.ChoiceField(choices=["monthly", "yearly"])
    months = serializers.IntegerField()
    price = _MoneyOut()
    local_price = _MoneyOut(allow_null=True)
    first_payment = _MoneyOut()
    first_local = _MoneyOut(allow_null=True)


class WatchPlansSerializer(serializers.Serializer):
    plans = WatchPlanSerializer(many=True)
    setup_fee = _MoneyOut()


class RenewIn(TermsIn):
    plan = serializers.ChoiceField(choices=["monthly", "yearly"], required=False, allow_null=True, default=None)


class NoteIn(serializers.Serializer):
    note = serializers.CharField()


class InstructionIn(serializers.Serializer):
    choice = serializers.ChoiceField(choices=CLIENT_OPTIONS)
    instruction = serializers.CharField(required=False, allow_blank=True, default="")


class ProceedIn(serializers.Serializer):
    lawyer_advice_evidence_id = serializers.UUIDField(required=False, allow_null=True)
    note = serializers.CharField(required=False, allow_blank=True, default="")


class CheckIn(serializers.Serializer):
    kind = serializers.ChoiceField(choices=["search", "visit"])
