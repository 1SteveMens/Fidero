"""Monthly statements of the client's Tenmina account (FR-ESC-014, FR-ESC-025; 03 SCR-PTL-59, 02 7.4).

One statement per calendar month, in the account country's own time, from the month the account opened to this
one. Built only from what the bank has confirmed (`esc_bank_event` with status confirmed), never from Tenmina's
own records. Money the bank credited by mistake, and the bank's correction of it, are left out (RUL-34).

For each currency: the opening balance, money in (pay ins and money converted into it), money out (payments to
verified payees, refunds and money converted out of it) and the closing balance. Moves between the free balance
and a commitment stay inside the account, so they change neither.

The PDF of a finished month is made once and kept: the stored bytes and their SHA-256 are the statement
(FR-EVD-001), registered as an issued document so anyone holding it can check its fingerprint. The month in
progress is made fresh each time, marked "so far".
"""
import zoneinfo
from datetime import date, datetime
from decimal import Decimal

from django.utils import timezone

from core.errors import Invalid

from .accounts import _money, activity_row
from .models import BankEvent, ClientAccount

MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
          "November", "December"]
IN = ("deposit", "conversion_credit")
OUT = ("release_confirmed", "refund_confirmed", "conversion_debit")
SUBJECT = "account_statement"


def _tz(acc):
    try:
        return zoneinfo.ZoneInfo(getattr(acc.country, "timezone", "") or "UTC")
    except Exception:  # noqa: BLE001
        return zoneinfo.ZoneInfo("UTC")


def _bounds(acc, y: int, m: int) -> tuple[datetime, datetime]:
    tz = _tz(acc)
    start = datetime(y, m, 1, tzinfo=tz)
    ny, nm = (y + 1, 1) if m == 12 else (y, m + 1)
    return start, datetime(ny, nm, 1, tzinfo=tz)


def _events(acc):
    """Bank-confirmed events that count on a statement: not the bank's mistakes or their correction."""
    return (BankEvent.objects.filter(escrow__account=acc, status="confirmed", misdirected=False)
            .exclude(kind="correction_debit"))


def _sum(qs) -> Decimal:
    return sum((e.amount for e in qs), start=Decimal("0"))


def parse_month(text: str) -> tuple[int, int]:
    try:
        y, m = (int(x) for x in str(text).split("-"))
        if not (2000 <= y <= 2100 and 1 <= m <= 12):
            raise ValueError
        return y, m
    except ValueError:
        raise Invalid("The month is written like 2026-12.", code="validation-error") from None


def _today(acc) -> date:
    return timezone.now().astimezone(_tz(acc)).date()


def months_of(acc) -> list[tuple[int, int]]:
    """Every month from the one the account opened in to this one, newest first."""
    first = acc.opened_at.astimezone(_tz(acc)).date()
    earliest = _events(acc).order_by("occurred_at").values_list("occurred_at", flat=True).first()
    if earliest is not None:
        first = min(first, earliest.astimezone(_tz(acc)).date())
    today = _today(acc)
    out, y, m = [], today.year, today.month
    while (y, m) >= (first.year, first.month):
        out.append((y, m))
        y, m = (y - 1, 12) if m == 1 else (y, m - 1)
    return out


def month_summary(acc, y: int, m: int) -> dict:
    start, end = _bounds(acc, y, m)
    evs = _events(acc)
    currencies = sorted(set(evs.values_list("currency", flat=True))) or [acc.country.currency]
    rows = []
    for cur in currencies:
        before = evs.filter(currency=cur, occurred_at__lt=start)
        inside = evs.filter(currency=cur, occurred_at__gte=start, occurred_at__lt=end)
        opening = _sum(before.filter(kind__in=IN)) - _sum(before.filter(kind__in=OUT))
        money_in, money_out = _sum(inside.filter(kind__in=IN)), _sum(inside.filter(kind__in=OUT))
        rows.append({"currency": cur, "opening": _money(opening, cur), "money_in": _money(money_in, cur),
                     "money_out": _money(money_out, cur), "closing": _money(opening + money_in - money_out, cur)})
    today = _today(acc)
    complete = (y, m) < (today.year, today.month)
    lines = (evs.filter(occurred_at__gte=start, occurred_at__lt=end).exclude(kind="commitment_debit").count())
    return {"month": f"{y:04d}-{m:02d}", "label": f"{MONTHS[m - 1]} {y}", "complete": complete,
            "currencies": rows, "lines": lines, "pdf": _issued(acc, y, m) if complete else None}


def _name(y, m) -> str:
    return f"tenmina-statement-{y:04d}-{m:02d}.pdf"


def _issued(acc, y, m) -> dict | None:
    from evidence.models import IssuedDocument

    doc = (IssuedDocument.objects.filter(subject_type=SUBJECT, subject_id=acc.pk, evidence__original_name=_name(y, m))
           .select_related("evidence").order_by("-issued_at").first())
    return {"evidence_id": str(doc.evidence_id), "sha256": doc.sha256, "issued_at": doc.issued_at.isoformat()} if doc else None


def statements(acc) -> dict:
    return {"account": {**statements_header(acc), "country": acc.country.code},
            "months": [month_summary(acc, y, m) for y, m in months_of(acc)]}


def statement_pdf(acc, y: int, m: int, *, by) -> dict:
    """The month's statement as a PDF. A finished month's is made once and kept; this month's is made fresh."""
    from evidence.services import link, register_issued, store

    from .statement_pdf import render

    if (y, m) not in months_of(acc):
        raise Invalid("There is no statement for that month.", code="validation-error")
    summary = month_summary(acc, y, m)
    if summary["complete"] and summary["pdf"]:
        return {"month": summary["month"], **summary["pdf"]}
    start, end = _bounds(acc, y, m)
    evs = (_events(acc).filter(occurred_at__gte=start, occurred_at__lt=end).exclude(kind="commitment_debit")
           .select_related("escrow", "instruction", "instruction__payee").order_by("occurred_at", "id"))
    lines = [activity_row(ev) for ev in evs]
    raw = render(summary, lines, account=statements_header(acc), period_end=None if summary["complete"] else _today(acc))
    ev = store(data=raw, country=acc.country, uploaded_by=by, content_type="application/pdf",
               original_name=_name(y, m), source="generated", owner_type=SUBJECT, owner_id=acc.pk,
               description=f"Tenmina account statement, {summary['label']}", data_class="family_payment")
    link(ev, SUBJECT, acc.pk, role="statement_pdf", by=by)
    doc = register_issued(ev, SUBJECT, acc.pk, kind="account_statement", by=by)
    return {"month": summary["month"], "evidence_id": str(ev.pk), "sha256": ev.sha256,
            "issued_at": doc.issued_at.isoformat()}


def statements_header(acc) -> dict:
    return {"reference": acc.virtual_account_ref or acc.reference, "holder": acc.client.full_name,
            "bank": acc.bank_partner.name}


def can_view(user, sid) -> bool:
    return ClientAccount.objects.filter(pk=sid, client=user).exists()


def country_of(sid):
    acc = ClientAccount.objects.filter(pk=sid).select_related("country").first()
    return acc.country if acc else None
