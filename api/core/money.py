"""Money as numeric(18,2) plus an ISO 4217 code. Never floating point (6.1)."""
import re
from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal, InvalidOperation

from django.db import models
from rest_framework import serializers

TWOPLACES = Decimal("0.01")


def amount_field(**kw):
    return models.DecimalField(max_digits=18, decimal_places=2, **kw)


def currency_field(**kw):
    return models.CharField(max_length=3, **kw)


def q(value) -> Decimal:
    return Decimal(str(value)).quantize(TWOPLACES, rounding=ROUND_HALF_UP)


# --- Money in text (docs/specs/03 DA-03 and 5.6, amended 4 December 2026) ---------------
#
# How each currency is written before an amount, keyed by ISO code, never by
# country: a Ghana client can see dollars and pounds too. A currency not listed
# is written with its ISO code. The same table as packages/shared/src/format.ts
# (CURRENCY_SIGN); keep the two in step.
CURRENCY_SIGN = {
    "GHS": "GH₵",
    "NGN": "₦",
    "KES": "KSh",
    "USD": "US$",
    "CAD": "C$",
    "GBP": "£",
    "EUR": "€",
}
MINUS = "\u2212"


def money_text(amount, currency) -> str:
    """'GH₵ 85,000', 'GH₵ 1,860.05', '£118.50', '−GH₵ 210'.

    A sign of more than one character is followed by a space. Thousands are
    grouped with commas. A whole amount drops '.00'; any fraction shows, with
    at least two digits. Never rounded: the digits given are the digits shown.
    Accepts Decimal, str, int or float (a float goes through str, so 0.1 stays 0.1).
    """
    try:
        d = Decimal(str(amount).strip().replace(",", ""))
    except (InvalidOperation, TypeError) as exc:
        raise ValueError(f"Not an amount: {amount!r}") from exc
    if not d.is_finite():
        raise ValueError(f"Not an amount: {amount!r}")
    code = (currency or "").strip().upper()
    sign = CURRENCY_SIGN.get(code, code)
    gap = " " if len(sign) > 1 else ""
    whole, _, frac = format(abs(d), "f").partition(".")
    frac = frac.rstrip("0")
    if frac:
        frac = "." + frac.ljust(2, "0")
    return f"{MINUS if d < 0 else ''}{sign}{gap}{int(whole):,}{frac}"


# The signs above, longest first, when they stand before an amount.
_SIGN_BEFORE_AMOUNT = re.compile(
    "(?<![A-Za-z])(" + "|".join(re.escape(s) for s in sorted(CURRENCY_SIGN.values(), key=len, reverse=True))
    + r")\s?(?=\d)")
_ISO_FOR_SIGN = {sign: code for code, sign in CURRENCY_SIGN.items()}


def iso_money_text(text: str) -> str:
    """Write currency signs back as ISO codes, and the minus as a hyphen:
    'GH₵ 1,850' becomes 'GHS 1,850', '−£12.50' becomes '-GBP 12.50'.

    Only where the signs cannot be shown. SMS: the cedi and naira signs and the
    minus are outside the GSM-7 character set, and one such character turns
    every part of the message into a dearer UCS-2 message. PDFs drawn with the
    built-in Latin-1 fonts: they have no cedi, naira or euro sign. Email,
    in-app, WhatsApp and push text keep the signs.
    """
    out = _SIGN_BEFORE_AMOUNT.sub(lambda m: f"{_ISO_FOR_SIGN[m.group(1)]} ", text or "")
    return out.replace(MINUS, "-")


@dataclass(frozen=True)
class Money:
    amount: Decimal
    currency: str

    def __post_init__(self):
        object.__setattr__(self, "amount", q(self.amount))
        object.__setattr__(self, "currency", self.currency.upper())

    def __add__(self, other: "Money") -> "Money":
        self._same(other)
        return Money(self.amount + other.amount, self.currency)

    def __sub__(self, other: "Money") -> "Money":
        self._same(other)
        return Money(self.amount - other.amount, self.currency)

    def _same(self, other):
        if self.currency != other.currency:
            raise ValueError(f"Currency mismatch: {self.currency} and {other.currency}")

    def as_dict(self):
        return {"amount": f"{self.amount:.2f}", "currency": self.currency}


class MoneyField(serializers.Field):
    """Serialises `<prefix>_amount` and `<prefix>_currency` model fields as
    {"amount": "250.00", "currency": "USD"} (7.1).

    Usage: price = MoneyField(prefix="price")
    """

    def __init__(self, prefix, **kw):
        self.prefix = prefix
        kw.setdefault("source", "*")
        super().__init__(**kw)

    def to_representation(self, obj):
        amount = getattr(obj, f"{self.prefix}_amount", None)
        if amount is None:
            return None
        return {"amount": f"{Decimal(amount):.2f}", "currency": getattr(obj, f"{self.prefix}_currency")}

    def to_internal_value(self, data):
        try:
            amount = q(data["amount"])
            currency = str(data["currency"]).upper()
        except Exception as exc:  # noqa: BLE001
            raise serializers.ValidationError('Use {"amount": "250.00", "currency": "USD"}.') from exc
        if len(currency) != 3:
            raise serializers.ValidationError("Currency must be an ISO 4217 code.")
        if amount < 0:
            raise serializers.ValidationError("Amount cannot be negative.")
        return {f"{self.prefix}_amount": amount, f"{self.prefix}_currency": currency}
