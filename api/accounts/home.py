"""The client's home dashboard (FR-ACC-012, `GET /v1/home`).

A registry: each module that has something running at home registers a
provider once, usually in its handlers.py or AppConfig.ready():

    from accounts import home

    @home.register
    def my_items(person):
        return [home.item(kind="fee_payment", id=p.pk, title="School fees for Kofi", status=p.status,
                          status_text="Waiting for your approval", next_date=p.due_on, needs_action=True,
                          link=f"/fees/payments/{p.pk}", family_member_id=p.family_member_id, line="fee")]

`needs_action` is what the apps show in orange: only things that need the
client. A provider that fails is logged and skipped, so one module never
breaks the dashboard.
"""
import logging
import re
from datetime import date

from django.utils import timezone

log = logging.getLogger(__name__)
_providers: list = []


def register(fn):
    if fn not in _providers:
        _providers.append(fn)
    return fn


def unregister(fn):
    if fn in _providers:
        _providers.remove(fn)


def item(*, kind, id, title, status="", status_text="", next_date=None, needs_action=False, link="",
         family_member_id=None, line="", amount=None):
    return {"kind": kind, "id": str(id), "title": title, "status": status, "status_text": status_text,
            "next_date": next_date.isoformat() if hasattr(next_date, "isoformat") else next_date,
            "needs_action": bool(needs_action), "link": link,
            "family_member_id": str(family_member_id) if family_member_id else None, "line": line, "amount": amount}


def _own_items(person):
    from .models import BankAccount, IdentityCheck, RepresentativeGrant

    out = []
    if person.id_check_status in ("none", "failed"):
        out.append(item(kind="identity_check", id=person.pk, title="Confirm your identity",
                        status=person.id_check_status, needs_action=True, link="/account/identity",
                        status_text="We need to confirm who you are before your first report or escrow."))
    else:
        chk = IdentityCheck.objects.filter(person=person, status="manual_review").first()
        if chk:
            out.append(item(kind="identity_check", id=chk.pk, title="Identity check", status=chk.status,
                            status_text="A case manager is checking your document by hand.",
                            link="/account/identity"))
    if not person.phone_verified_at and person.phone:
        out.append(item(kind="contact_check", id=person.pk, title="Confirm your mobile number", status="pending",
                        needs_action=True, link="/account/profile",
                        status_text="Enter the code we sent to your phone."))
    for acct in BankAccount.objects.filter(holder=person).exclude(verification_status="verified"):
        text = {"unverified": "Send a letter from your bank so we can verify it.",
                "pending": "Tenmina is checking this account.",
                "rejected": "We could not verify this account. Send a new bank letter.",
                "suspended": "This account is suspended. Contact your case manager."}[acct.verification_status]
        out.append(item(kind="bank_account", id=acct.pk, title=f"{acct.bank_name} account ending {acct.last4}",
                        status=acct.verification_status, status_text=text,
                        needs_action=acct.verification_status in ("unverified", "rejected"),
                        link=f"/account/bank-accounts/{acct.pk}"))
    for g in RepresentativeGrant.objects.filter(client=person, status="pending"):
        out.append(item(kind="representative", id=g.pk, title=f"Representative {g.invited_name or g.invited_email}",
                        status="pending", status_text="Waiting for them to sign up.",
                        link="/account/representatives"))
    return out


def items_for(person) -> list[dict]:
    out = _own_items(person)
    for fn in list(_providers):
        try:
            out.extend(fn(person) or [])
        except Exception:  # noqa: BLE001
            log.exception("home provider %s failed", getattr(fn, "__name__", fn))
    today = timezone.localdate()
    for i in out:
        i["title"] = _REF.sub("", i["title"]).strip() or i["title"]
        i["action"] = action_for(i) if i["needs_action"] else ""
        i["due_label"] = due_label(i["next_date"], today) if i["needs_action"] else ""
        i["urgency"] = urgency(i, today)
    # What needs the client first, most urgent first; then everything else by date.
    out.sort(key=lambda i: (not i["needs_action"], i["urgency"], i["next_date"] or "9999", i["title"]))
    return out


# An internal reference in brackets after a title, e.g. "Birth certificate copy (TSK-GH-2612-1A2B3C)". The client
# sees the reference on the detail screen; in a list it is noise.
_REF = re.compile(r"\s*\((?:[A-Z]{2,5}-){1,3}[A-Z0-9]*\d[A-Z0-9-]*\)")

# The one verb on the button for each thing that needs the client. Status first, then kind; "Open" when unsure.
_ACTION_BY_STATUS = {
    ("errand", "ordered"): "Upload", ("escrow", "proposed"): "Accept", ("fee_payment", "awaiting_client_payment"): "Pay",
    ("bank_account", "unverified"): "Send", ("bank_account", "rejected"): "Send",
}
_ACTION_BY_KIND = {
    "release_approval": "Approve", "fee_invoice": "Approve", "payee_change": "Approve", "project": "Approve",
    "event": "Approve", "milestone": "Approve", "fee_schedule": "Approve",
    "ins_premium": "Pay", "fee_payment": "Pay", "held_funds": "Pay",
    "document_request": "Send", "dispute": "Send", "bank_account": "Send", "case_task": "Send",
    "errand": "Upload", "identity_check": "Confirm", "contact_check": "Confirm", "partner_order": "Confirm",
    "listing_reservation": "Accept", "escrow": "Accept", "care_plan": "Accept",
    "ins_application": "Accept", "purchase": "Accept",
    "watch_alert": "Choose", "repair": "Choose", "report": "Read", "privacy_notice": "Read",
    "rating_opportunity": "Rate",
}
# Kinds where waiting costs the client: a change found on their land, a new payee on their money.
_URGENT_KINDS = {"watch_alert", "payee_change", "dispute"}


def action_for(i: dict) -> str:
    return _ACTION_BY_STATUS.get((i["kind"], i["status"])) or _ACTION_BY_KIND.get(i["kind"], "Open")


def _as_date(v):
    if not v:
        return None
    try:
        return date.fromisoformat(str(v)[:10])
    except ValueError:
        return None


def due_label(next_date, today) -> str:
    d = _as_date(next_date)
    if d is None:
        return ""
    days = (d - today).days
    if days < 0:
        return "Overdue"
    if days == 0:
        return "Due today"
    if days == 1:
        return "Due tomorrow"
    if days <= 6:
        return f"Due in {days} days"
    return f"Due {d.day} {d:%b}"


def urgency(i: dict, today) -> int:
    """0 now (urgent kind, overdue or due within 3 days), 1 this fortnight, 2 later, 3 no date. Only for needs_action."""
    if not i["needs_action"]:
        return 3
    d = _as_date(i["next_date"])
    if i["kind"] in _URGENT_KINDS or (d is not None and (d - today).days <= 3):
        return 0
    if d is not None and (d - today).days <= 14:
        return 1
    return 2 if d is not None else 3
