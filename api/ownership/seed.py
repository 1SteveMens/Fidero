"""Ownership demo data (J-02 step 7, J-13), built through the real services:

- the released Prampram purchase (escrow seed) has its registration under way: the originals are with the
  lawyer, the documents are lodged and the registry has acknowledged them;
- the client's verified plot at Aburi is on land watch: the fee is paid by card, the first search and visit are
  booked, and a satellite comparison found clearing, so an alert waits for the case manager's incident.

Every date and duration is a working assumption [TO VERIFY]. Idempotent."""


def _ev(gh, by, name, **doc):
    from core import samples
    from evidence.models import Evidence
    from evidence.services import store

    data, ct, fname = samples.file_for(name, **doc)
    ev = Evidence.objects.filter(original_name=fname, country=gh).first()
    return ev or store(data=data, country=gh, uploaded_by=by, content_type=ct, original_name=fname,
                       data_class="case")


def run(ctx):
    from administration import flags
    from escrow.models import Escrow, ReleaseInstruction

    from . import services
    from .models import LandWatch, Registration

    gh, people = ctx.get("gh"), ctx.get("people") or {}
    if gh is None or not {"client", "cm", "lawyer"} <= set(people):
        return
    client, cm, lawyer = people["client"], people["cm"], people["lawyer"]

    # 1. Registration after purchase (RUL-39): every purchase paid out has its registration.
    for ins in ReleaseInstruction.objects.filter(escrow__kind="purchase", kind="release", release_part="main",
                                                 status="confirmed").select_related("escrow"):
        services.start_registration(ins.escrow_id, instruction_id=ins.pk)
    reg = Registration.objects.filter(client=client, status="documents_held").order_by("created_at").first()
    if reg is not None:
        task = services._step(reg, "originals_held")
        if task is not None and task.status != "done":
            services.record_originals(reg, lawyer, evidence_ids=[_ev(gh, lawyer, "receipt-originals-prampram",
                                                                     title="Receipt for original documents").pk])
        services.record_lodgement(reg, lawyer, registry_reference="LC/GA/2026/[demo]-0412",
                                  evidence_ids=[_ev(gh, lawyer, "receipt-lodgement-prampram",
                                                    title="Lodgement receipt").pk])
        services.record_acknowledgement(Registration.objects.get(pk=reg.pk), cm,
                                        evidence_ids=[_ev(gh, cm, "search_result-acknowledgement-prampram",
                                                          title="Registry acknowledgement").pk])

    # 2. Land watch (F-40): a plot the client verified with Tenmina.
    if not flags.enabled(services.FLAG, gh):
        return
    if LandWatch.objects.filter(client=client).exists():
        return
    eligible = services.eligible_assets(client)
    if not eligible:
        return
    from geo.models import Asset
    from orders.models import Order
    from orders import legal
    from payments.seed import _card

    pick = next((a for a in eligible if "aburi" in a["name"].lower()), eligible[0])
    asset = Asset.objects.get(pk=pick["asset_id"])
    cur = legal.current(gh)
    w = services.start_watch(client, asset, terms_version=cur["terms_version"], scope_version=cur["scope_version"])
    order = Order.objects.get(pk=w.order_id)
    if order.status == "awaiting_payment":
        _card(order, client)
    w.refresh_from_db()
    if w.status != "active":  # the fake provider is off: start it as if paid
        services.on_order_paid({"kind": "land_watch", "subject_id": str(w.pk), "order_id": str(order.pk)})
    services.run_schedule()
    w.refresh_from_db()
    services.on_satellite_alert({"asset_id": str(asset.pk), "change_kind": "clearing"})
    ctx.setdefault("ownership", {})["watch"] = w
