"""Your currency (UX proposal 7; founder 9 December 2026): which currency the "≈" guide is in comes from configuration,
and the client may choose another one, or none."""
import pytest

from accounts.display_currency import guide_currency, residence_currency
from administration import services as adm
from core.errors import Invalid


def test_guide_follows_where_the_client_lives(seeded, api, people):
    """The seed publishes GBP and USD guides against GHS. A client in the UK gets £; in the US, $."""
    r = api(people["client"]).get("/v1/me").json()
    assert r["residence_currency"] == "GBP" and r["guide_currency"] == "GBP" and r["display_currency"] == ""
    assert "GBP" in r["guide_currencies"] and "USD" in r["guide_currencies"]
    assert api(people["client2"]).get("/v1/me").json()["guide_currency"] == "USD"


def test_a_currency_with_no_guide_is_not_offered(seeded, api, people):
    c = api(people["client"])
    r = c.patch("/v1/me", {"residence_country": "DE"}, format="json").json()
    assert r["residence_currency"] == "EUR" and r["guide_currency"] is None  # no EUR guide published


def test_the_map_is_configuration(seeded, people, gh):
    """An administrator can change which currency a country of residence maps to, per country."""
    p = people["client"]
    adm.change_setting(key="display.residence_currencies", value={"gb": "usd"}, by=people["admin"], country=gh)
    p.refresh_from_db()
    assert residence_currency(p) == "USD" and guide_currency(p) == "USD"
    with pytest.raises(Invalid):
        adm.change_setting(key="display.residence_currencies", value={"GBR": "GBP"}, by=people["admin"], country=gh)


def test_the_client_chooses_their_currency(seeded, api, people, gh):
    c = api(people["client"])
    r = c.patch("/v1/me", {"display_currency": "usd"}, format="json")
    assert r.status_code == 200 and r.json()["display_currency"] == "USD" and r.json()["guide_currency"] == "USD"
    # The home currency turns the guide off.
    r = c.patch("/v1/me", {"display_currency": gh.currency}, format="json").json()
    assert r["guide_currency"] is None
    # Blank follows where they live again.
    assert c.patch("/v1/me", {"display_currency": ""}, format="json").json()["guide_currency"] == "GBP"
    # A currency with no published guide is refused.
    r = c.patch("/v1/me", {"display_currency": "JPY"}, format="json")
    assert r.status_code == 422 and r.json()["errors"][0]["pointer"] == "/display_currency"


def test_the_back_office_may_send_the_map_as_json_text(seeded, people, gh):
    """The back office settings form sends an object as JSON text."""
    from administration import registry

    assert registry.validate("display.residence_currencies", '{"gb": "gbp", "DE": "EUR"}') == {"GB": "GBP", "DE": "EUR"}
    with pytest.raises(Invalid):
        registry.validate("display.residence_currencies", "GB=GBP")
