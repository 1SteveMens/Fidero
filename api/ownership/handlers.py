"""Ownership event subscribers and registrations. Handlers are idempotent and never raise a domain error back
into the producer's transaction: a confirmed release stays confirmed even if its registration cannot open yet
(the case manager is told instead).

Consumes: release.confirmed (a purchase's main release), escrow.released (an off-plan purchase's last stage),
order.paid (land watch fee), task.completed (a watch search or visit is done), monitoring.alert_raised
(satellite change on a watched plot).
Registers: client home items, evidence access for registration and watch_alert, data protection open matters
and exporter.
"""
import logging

from django.db import transaction
from django.utils import timezone

from core.errors import DomainError
from core.events import subscribe

log = logging.getLogger(__name__)


def _start(escrow_id, **kw):
    from escrow.models import Escrow

    from . import services

    try:
        with transaction.atomic():
            services.start_registration(escrow_id, **kw)
    except DomainError as exc:
        e = Escrow.objects.filter(pk=escrow_id).select_related("country").first()
        log.warning("escrow %s: registration not started: %s", escrow_id, exc.detail)
        if e is not None:
            services._alert(e.country, ("CM",), subject=f"Registration for {e.reference} did not open",
                            body=f"The release on {e.reference} is confirmed but the registration could not open: "
                                 f"{exc.detail} Open it by hand (RUL-39).", link=f"/escrows/{e.pk}")


@subscribe("release.confirmed")
def on_release_confirmed(ev):
    """FR-CASE-017: a purchase's main release is the moment the buyer's registration starts."""
    from escrow.models import Escrow

    p = ev.payload
    if p.get("kind") != "release" or p.get("release_part", "main") != "main":
        return
    e = Escrow.objects.filter(pk=p.get("escrow_id"), kind="purchase").first()
    if e is None:
        return
    _start(e.pk, instruction_id=p.get("instruction_id"), released_at=p.get("confirmed_at"))


@subscribe("escrow.released")
def on_escrow_released(ev):
    """An off-plan purchase registers when its last stage is paid and the escrow is released."""
    if ev.payload.get("kind") == "offplan":
        _start(ev.payload.get("escrow_id"))


@subscribe("order.paid")
def on_order_paid(ev):
    from . import services

    if ev.payload.get("kind") == "land_watch":
        services.on_order_paid(ev.payload)


@subscribe("task.completed")
def on_task_completed(ev):
    from . import services

    services.on_task_completed(ev.payload)


@subscribe("monitoring.alert_raised")
def on_monitoring_alert(ev):
    from . import services

    services.on_satellite_alert(ev.payload)


# --------------------------------------------------------------------------- registries

def _register():
    from accounts import home
    from dataprotection import registry
    from evidence import access

    from . import services
    from .models import LandWatch, Registration, WatchAlert

    def _reg(sid):
        return Registration.objects.filter(pk=sid).select_related("country").first()

    def _alert(sid):
        return WatchAlert.objects.filter(pk=sid).select_related("country", "watch").first()

    def _staff(u, country, roles=services.LEGAL):
        from core.permissions import has_role

        return has_role(u, *roles, country=country)

    access.register(
        "registration",
        can_view=lambda u, sid: (lambda r: r is not None and (r.client_id == u.pk or _staff(u, r.country)))(_reg(sid)),
        can_attach=lambda u, sid: (lambda r: r is not None and _staff(u, r.country))(_reg(sid)),
        country=lambda sid: _reg(sid).country, owner=lambda sid: ("registration", sid))
    access.register(
        "watch_alert",
        can_view=lambda u, sid: (lambda a: a is not None and (a.watch.client_id == u.pk or _staff(
            u, a.country, services.STAFF)))(_alert(sid)),
        can_attach=lambda u, sid: (lambda a: a is not None and _staff(u, a.country, services.STAFF))(_alert(sid)),
        country=lambda sid: _alert(sid).country, owner=lambda sid: ("watch_alert", sid))

    @home.register
    def ownership_items(person):
        out = []
        for r in Registration.objects.filter(client=person).select_related("asset").order_by("-created_at")[:10]:
            if r.status == "handed_over" and r.handed_over_at and (timezone.now() - r.handed_over_at).days > 30:
                continue
            out.append(home.item(kind="registration", id=r.pk, title=f"Registering {services._place(r.asset)}",
                                 status=r.status, status_text=services.REG_WORDS.get(r.status, ""),
                                 next_date=r.lodge_by if r.status == "documents_held" else None,
                                 needs_action=r.status == "refused", link=f"/registrations/{r.pk}", line="property"))
        for w in LandWatch.objects.filter(client=person).exclude(status="ended").select_related("asset"):
            nxt = min((d for d in (w.next_search_on, w.next_visit_on) if d), default=None)
            text = {"awaiting_payment": "Pay the fee to start the watch.",
                    "active": "On watch. No open alerts." if not w.alerts.exclude(status="closed").exists()
                    else "Change found. See the alert.",
                    "lapsed": "No longer watched. Renew to keep it watched."}[w.status]
            out.append(home.item(kind="land_watch", id=w.pk, title=f"Watching {services._place(w.asset)}",
                                 status=w.status, status_text=text, next_date=nxt if w.status == "active" else None,
                                 needs_action=w.status in ("awaiting_payment", "lapsed"),
                                 link=f"/land-watch/{w.pk}", line="property"))
        for a in WatchAlert.objects.filter(watch__client=person).exclude(status="closed").select_related(
                "watch", "watch__asset"):
            out.append(home.item(kind="watch_alert", id=a.pk, title=f"Change found on {services._place(a.watch.asset)}",
                                 status=a.status, status_text=a.summary, needs_action=not a.client_choice,
                                 link=f"/land-watch/{a.watch_id}/alerts/{a.pk}", line="property"))
        return out

    @registry.open_matters
    def open_ownership(person):
        out = [{"kind": "registration", "id": str(r.pk), "title": r.reference,
                "reason": "Tenmina is following this registration at the registry."}
               for r in Registration.objects.filter(client=person).exclude(status__in=["handed_over", "refused"])]
        out += [{"kind": "land_watch", "id": str(w.pk), "title": w.reference, "reason": "This plot is on watch."}
                for w in LandWatch.objects.filter(client=person, status="active")]
        return out

    @registry.exporter("ownership")
    def export_ownership(person):
        return {
            "registrations": [{"reference": r.reference, "status": r.status, "registry_reference": r.registry_reference,
                               "lodged_at": r.lodged_at.isoformat() if r.lodged_at else None,
                               "certificate_number": r.certificate_number}
                              for r in Registration.objects.filter(client=person)],
            "land_watches": [{"reference": w.reference, "status": w.status,
                              "paid_until": w.paid_until.isoformat() if w.paid_until else None,
                              "checks": services.timeline(w)}
                             for w in LandWatch.objects.filter(client=person)],
        }


_register()
