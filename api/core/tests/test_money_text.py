"""Money in text (docs/specs/03 DA-03 and 5.6): the currency's sign, never rounded."""
from decimal import Decimal

import pytest

from core.money import iso_money_text, money_text


@pytest.mark.parametrize("amount, currency, text", [
    (Decimal("85000.00"), "GHS", "GH₵ 85,000"),          # whole amounts drop .00
    ("1860.05", "GHS", "GH₵ 1,860.05"),                   # a fraction always shows
    (Decimal("118.5"), "GBP", "£118.50"),                 # at least two digits; one-character sign, no space
    (118.5, "GBP", "£118.50"),                            # float goes through str, no binary noise
    (180, "USD", "US$ 180"),
    (12000, "NGN", "₦12,000"),
    (500, "KES", "KSh 500"),
    ("75.25", "CAD", "C$ 75.25"),
    ("0.10", "EUR", "€0.10"),
    ("1234.567", "GHS", "GH₵ 1,234.567"),                 # three decimals kept as given: never rounded
    (Decimal("-210.00"), "GHS", "−GH₵ 210"),              # U+2212 minus
    ("-12.5", "GBP", "−£12.50"),
    ("1234567.89", "XOF", "XOF 1,234,567.89"),            # any other currency: its ISO code
    ("5", "ghs", "GH₵ 5"),                                # the code is read in any case
    ("-0.00", "GHS", "GH₵ 0"),
    ("1,250.00", "USD", "US$ 1,250"),
])
def test_money_text(amount, currency, text):
    assert money_text(amount, currency) == text


def test_money_text_refuses_what_is_not_an_amount():
    with pytest.raises(ValueError):
        money_text("about 200", "GHS")
    with pytest.raises(ValueError):
        money_text(Decimal("NaN"), "GHS")


def test_sms_and_pdf_text_go_back_to_iso_codes():
    """GSM-7 has no cedi or naira sign and no U+2212 minus."""
    text = (f"Paid {money_text('1850', 'GHS')} and {money_text('-12.5', 'GBP')}; {money_text(180, 'USD')}, "
            f"{money_text(3, 'CAD')}, {money_text(500, 'KES')}, {money_text(12000, 'NGN')}, {money_text(4, 'EUR')}.")
    assert text == "Paid GH₵ 1,850 and −£12.50; US$ 180, C$ 3, KSh 500, ₦12,000, €4."
    assert iso_money_text(text) == "Paid GHS 1,850 and -GBP 12.50; USD 180, CAD 3, KES 500, NGN 12,000, EUR 4."
    assert iso_money_text("XOF 5, GHS 10 and the word KSh alone") == "XOF 5, GHS 10 and the word KSh alone"
    assert iso_money_text("") == ""
