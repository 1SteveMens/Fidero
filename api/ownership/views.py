"""Ownership API (02 7.4: /v1/registrations, /v1/land-watches, /v1/watch-checks, /v1/watch-alerts).
Clients see their own registrations, watches and alerts; staff those of their countries. Staff actions record
the registry's facts with evidence; the client chooses what to do about an alert."""
from drf_spectacular.utils import extend_schema
from rest_framework import mixins, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.errors import NotFound
from core.idempotency import idempotent
from core.permissions import has_role

from . import serializers as S
from . import services
from .models import LandWatch, Registration, WatchAlert, WatchCheck

UUID_RE = r"[0-9a-fA-F-]{36}"


def _valid(cls, request):
    s = cls(data=request.data, context={"request": request})
    s.is_valid(raise_exception=True)
    return s.validated_data


class Base(viewsets.GenericViewSet, mixins.ListModelMixin, mixins.RetrieveModelMixin):
    permission_classes = [permissions.IsAuthenticated]
    lookup_value_regex = UUID_RE


class RegistrationViewSet(Base):
    """RUL-39, FR-CASE-017: the buyer's registration after a purchase."""

    serializer_class = S.RegistrationSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Registration.objects.none()
        qs = services.registrations_for(self.request.user).select_related("asset", "case", "client", "country")
        st = self.request.query_params.get("status")
        if st == "open":
            qs = qs.exclude(status__in=["handed_over", "refused"])
        elif st:
            qs = qs.filter(status=st)
        return qs.order_by("lodge_by" if st == "open" else "-created_at")

    def _out(self, reg):
        reg.refresh_from_db()
        return Response(S.RegistrationSerializer(reg).data)

    @extend_schema(request=S.EvidenceIn, responses=S.RegistrationSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def originals(self, request, pk=None):
        d = _valid(S.EvidenceIn, request)
        return self._out(services.record_originals(self.get_object(), request.user, evidence_ids=d["evidence_ids"],
                                                   note=d["note"]))

    @extend_schema(request=S.LodgementIn, responses=S.RegistrationSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def lodgement(self, request, pk=None):
        d = _valid(S.LodgementIn, request)
        return self._out(services.record_lodgement(self.get_object(), request.user,
                                                   registry_reference=d["registry_reference"],
                                                   evidence_ids=d["evidence_ids"], note=d["note"]))

    @extend_schema(request=S.EvidenceIn, responses=S.RegistrationSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def acknowledgement(self, request, pk=None):
        d = _valid(S.EvidenceIn, request)
        return self._out(services.record_acknowledgement(self.get_object(), request.user,
                                                         evidence_ids=d["evidence_ids"], note=d["note"]))

    @extend_schema(request=S.QueryIn, responses=S.RegistrationSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def query(self, request, pk=None):
        d = _valid(S.QueryIn, request)
        return self._out(services.record_query(self.get_object(), request.user, text=d["text"],
                                               evidence_ids=d["evidence_ids"]))

    @extend_schema(request=S.EvidenceIn, responses=S.RegistrationSerializer)
    @action(detail=True, methods=["post"], url_path="query-answer")
    @idempotent
    def query_answer(self, request, pk=None):
        d = _valid(S.EvidenceIn, request)
        return self._out(services.answer_query(self.get_object(), request.user, note=d["note"],
                                               evidence_ids=d["evidence_ids"]))

    @extend_schema(request=S.CertificateIn, responses=S.RegistrationSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def certificate(self, request, pk=None):
        d = _valid(S.CertificateIn, request)
        return self._out(services.record_certificate(self.get_object(), request.user,
                                                     certificate_number=d["certificate_number"],
                                                     evidence_ids=d["evidence_ids"], note=d["note"]))

    @extend_schema(request=S.HandoverIn, responses=S.RegistrationSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def handover(self, request, pk=None):
        d = _valid(S.HandoverIn, request)
        return self._out(services.record_handover(self.get_object(), request.user, handed_to=d["handed_to"],
                                                  evidence_ids=d["evidence_ids"], note=d["note"]))

    @extend_schema(request=S.RefusalIn, responses=S.RegistrationSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def refusal(self, request, pk=None):
        d = _valid(S.RefusalIn, request)
        return self._out(services.record_refusal(self.get_object(), request.user, reason=d["reason"],
                                                 evidence_ids=d["evidence_ids"]))


class LandWatchViewSet(Base):
    """F-40 Land watch: the client's watched plots, their timeline and alerts."""

    serializer_class = S.LandWatchSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return LandWatch.objects.none()
        qs = services.watches_for(self.request.user).select_related("asset", "client", "country")
        if self.request.query_params.get("status"):
            qs = qs.filter(status=self.request.query_params["status"])
        return qs.order_by("-created_at")

    @extend_schema(request=S.WatchIn, responses={201: S.LandWatchSerializer})
    @idempotent
    def create(self, request):
        from geo.models import Asset

        d = _valid(S.WatchIn, request)
        asset = Asset.objects.filter(pk=d["asset_id"]).select_related("country").first()
        if asset is None:
            raise NotFound("Plot not found.")
        w = services.start_watch(request.user, asset, actor=request.user, terms_version=d["terms_version"],
                                 scope_version=d["scope_version"], plan=d["plan"])
        return Response(S.LandWatchSerializer(w).data, status=201)

    @extend_schema(responses=S.WatchPlansSerializer)
    @action(detail=False, methods=["get"])
    def plans(self, request):
        """FR-WCH-001: the monthly and yearly plans with their prices, and the setup fee on the first payment."""
        from orders.views import _country_param

        country = _country_param(request)
        return Response(services.plans(country, getattr(request.user, "residence_country", "")))

    @action(detail=False, methods=["get"], url_path="eligible-assets")
    def eligible_assets(self, request):
        """Plots the client can put on watch now (FR-WCH-001)."""
        return Response(services.eligible_assets(request.user))

    @extend_schema(request=S.RenewIn, responses=S.LandWatchSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def renew(self, request, pk=None):
        d = _valid(S.RenewIn, request)
        return Response(S.LandWatchSerializer(services.renew(self.get_object(), request.user, **d)).data)

    @extend_schema(request=None, responses=S.LandWatchSerializer)
    @action(detail=True, methods=["post"])
    def end(self, request, pk=None):
        return Response(S.LandWatchSerializer(services.end_watch(self.get_object(), request.user)).data)

    @extend_schema(request=S.CheckIn, responses=S.WatchCheckSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def checks(self, request, pk=None):
        """A case manager books an extra search or visit now."""
        w = self.get_object()
        if not has_role(request.user, "CM", country=w.country):
            raise NotFound()
        d = _valid(S.CheckIn, request)
        return Response(S.WatchCheckSerializer(services.open_check(w, d["kind"], actor=request.user,
                                                                   reason="staff")).data, status=201)


class WatchCheckViewSet(Base):
    """Staff: searches and visits on watched plots, and the reviewer's finding."""

    serializer_class = S.WatchCheckSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return WatchCheck.objects.none()
        from accounts.selectors import scope_to_staff_countries

        u = self.request.user
        if not has_role(u, *services.STAFF):
            return WatchCheck.objects.none()
        qs = scope_to_staff_countries(WatchCheck.objects.all(), u, roles=services.STAFF) \
            .select_related("watch", "watch__asset", "case")
        if self.request.query_params.get("status"):
            qs = qs.filter(status=self.request.query_params["status"])
        return qs.order_by("due_on")

    @extend_schema(request=S.FindingIn, responses=S.WatchCheckSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def finding(self, request, pk=None):
        d = _valid(S.FindingIn, request)
        c = services.record_finding(self.get_object(), request.user, outcome=d["outcome"], finding=d["finding"])
        c.refresh_from_db()
        return Response(S.WatchCheckSerializer(c).data)


class WatchAlertViewSet(Base):
    """RUL-40, FR-WCH-005: alerts and incidents on watched plots."""

    serializer_class = S.WatchAlertSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return WatchAlert.objects.none()
        from accounts.selectors import scope_to_staff_countries

        u = self.request.user
        own = WatchAlert.objects.filter(watch__client=u)
        if has_role(u, *services.STAFF):
            qs = (scope_to_staff_countries(WatchAlert.objects.all(), u, roles=services.STAFF) | own).distinct()
        else:
            qs = own
        st = self.request.query_params.get("status")
        if st == "live":
            qs = qs.exclude(status="closed")
        elif st:
            qs = qs.filter(status=st)
        return qs.select_related("watch", "watch__asset").order_by("incident_due_at")

    def _out(self, a):
        a.refresh_from_db()
        return Response(S.WatchAlertSerializer(a).data)

    @extend_schema(request=S.NoteIn, responses=S.WatchAlertSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def incident(self, request, pk=None):
        d = _valid(S.NoteIn, request)
        return self._out(services.open_incident(self.get_object(), request.user, note=d["note"]))

    @extend_schema(request=S.InstructionIn, responses=S.WatchAlertSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def instruction(self, request, pk=None):
        d = _valid(S.InstructionIn, request)
        return self._out(services.client_instruction(self.get_object(), request.user, choice=d["choice"],
                                                     instruction=d["instruction"]))

    @extend_schema(request=S.ProceedIn, responses=S.WatchAlertSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def proceed(self, request, pk=None):
        d = _valid(S.ProceedIn, request)
        return self._out(services.proceed(self.get_object(), request.user,
                                          lawyer_advice_evidence_id=d.get("lawyer_advice_evidence_id"),
                                          note=d["note"]))

    @extend_schema(request=S.NoteIn, responses=S.WatchAlertSerializer)
    @action(detail=True, methods=["post"])
    @idempotent
    def close(self, request, pk=None):
        d = _valid(S.NoteIn, request)
        return self._out(services.close_alert(self.get_object(), request.user, note=d["note"]))

