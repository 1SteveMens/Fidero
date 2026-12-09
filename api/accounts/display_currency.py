"""Your currency (UX proposal 7, founder 9 December 2026): which currency the apps offer an "≈" guide in.

The client's account holds the home country's currency. A client abroad thinks in theirs. Which one that is comes
from configuration (`display.residence_currencies`, country code to currency, set per country or for the platform),
and the client may choose another one, or none, in their profile. A guide is offered only for a currency with a
published guide rate against the home currency (US-ADM-002): never a quote, never a conversion, and Tenmina moves no
money across borders. Nothing here names a country.
"""
from countries.selectors import config

KEY = "display.residence_currencies"


def _map(country) -> dict:
    from administration.registry import REGISTRY

    m = config(country, KEY, None) if country else None
    return m if isinstance(m, dict) else REGISTRY[KEY].default


def residence_currency(person) -> str | None:
    """The currency the configuration gives where the person lives; None when it names none."""
    r = (getattr(person, "residence_country", "") or "").upper()
    if not r:
        return None
    return _map(getattr(person, "home_country", None)).get(r)


def currency_for_residence(residence: str, country) -> str | None:
    return _map(country).get((residence or "").upper()) if residence else None


def guide_currencies(country) -> list[str]:
    """Currencies with a published guide rate against the country's currency, in a stable order."""
    if country is None:
        return []
    from administration.models import FxRate

    return sorted(set(FxRate.objects.filter(country=country, quote_currency=country.currency)
                      .values_list("base_currency", flat=True)))


def guide_currency(person, offered: list[str] | None = None) -> str | None:
    """The currency to show guides in: the one the person chose, else the one where they live; None when they
    chose the home currency, or no guide for it is published."""
    country = getattr(person, "home_country", None)
    if country is None:
        return None
    chosen = (getattr(person, "display_currency", "") or "").upper()
    if chosen == country.currency:
        return None
    want = chosen or residence_currency(person)
    if not want or want == country.currency:
        return None
    return want if want in (offered if offered is not None else guide_currencies(country)) else None
