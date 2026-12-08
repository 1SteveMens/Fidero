"""The client's home list (FR-ACC-012, 03 v0.21): what needs the client comes first, most urgent first, each with the
verb on its button and when it is due; internal references stay off list titles."""
from datetime import date, timedelta

from accounts import home


def _item(kind, *, needs=True, due=None, title="Thing", status=""):
    return home.item(kind=kind, id=kind + title, title=title, status=status, needs_action=needs, next_date=due)


def test_due_labels():
    today = date(2026, 12, 8)
    assert home.due_label(None, today) == ""
    assert home.due_label("2026-12-01", today) == "Overdue"
    assert home.due_label("2026-12-08", today) == "Due today"
    assert home.due_label("2026-12-09", today) == "Due tomorrow"
    assert home.due_label("2026-12-11", today) == "Due in 3 days"
    assert home.due_label("2026-12-17", today) == "Due 17 Dec"


def test_actions_name_the_step():
    assert home.action_for(_item("release_approval")) == "Approve"
    assert home.action_for(_item("ins_premium")) == "Pay"
    assert home.action_for(_item("errand", status="ordered")) == "Upload"
    assert home.action_for(_item("escrow", status="proposed")) == "Accept"
    assert home.action_for(_item("watch_alert")) == "Choose"
    assert home.action_for(_item("something_new")) == "Open"


def test_urgent_first_then_by_date_and_refs_dropped(seeded, people):
    today = date.today()
    mine = [
        _item("case", needs=False, due=today, title="Running check"),
        _item("release_approval", title="Birth certificate copy (TSK-GH-2612-1A2B3C)"),
        _item("fee_invoice", due=today + timedelta(days=10), title="Ward bill"),
        _item("document_request", due=today + timedelta(days=2), title="Rates receipt"),
        _item("watch_alert", title="Change found on Aburi plot 12"),
        _item("event", due=today + timedelta(days=30), title="Funeral"),
    ]
    original = list(home._providers)
    home._providers[:] = [lambda person: [dict(i) for i in mine]]
    try:
        out = home.items_for(people["client"])
    finally:
        home._providers[:] = original

    ours = {i["kind"] + i["id"] for i in mine}
    out = [i for i in out if i["kind"] + i["id"] in ours]
    titles = [i["title"] for i in out]
    assert titles[:2] == ["Rates receipt", "Change found on Aburi plot 12"]  # due in 2 days, then urgent kind
    assert titles.index("Ward bill") < titles.index("Funeral") < titles.index("Birth certificate copy")
    assert titles[-1] == "Running check"  # nothing to do: last, with no verb and no due label
    assert out[-1]["action"] == "" and out[-1]["due_label"] == ""
    assert out[0]["action"] == "Send" and out[0]["due_label"] == "Due in 2 days"
