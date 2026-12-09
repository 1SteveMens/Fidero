"""The monthly account statement as a PDF, in Tenmina's design (03 6.1f "Statements", SCR-PTL-59).

On white with no coloured band: the cobalt wordmark and the month above a black rule; the holder, reference and
bank; for each currency a grey panel with the closing balance large, the opening balance, money in and out, and a
cobalt and ink bar of money in against money out; then every line the bank confirmed, money in in cobalt, each
with a lime tick for the bank's confirmation. Built-in fonts only, so currency signs print as ISO codes. The
stored bytes and their hash are what count, never a re-render.
"""
from datetime import datetime, timezone as dt_tz

from core.money import money_text

COBALT = (42, 98, 232)
INK = (19, 20, 31)
MUTED = (95, 98, 116)
SURFACE = (242, 242, 247)
LINE = (226, 227, 234)
LIME = (198, 234, 75)


def _l(text) -> str:
    from reports.pdf import latin

    return latin(text)


def _m(money: dict, sign: str = "") -> str:
    return _l(f"{sign}{money_text(money['amount'], money['currency'])}")


def render(summary: dict, lines: list[dict], *, account: dict, period_end=None) -> bytes:
    from fpdf import FPDF

    pdf = FPDF(format="A4")
    pdf.set_compression(True)
    pdf.set_creation_date(datetime.now(dt_tz.utc).replace(microsecond=0))
    pdf.set_title(_l(f"Tenmina account statement, {summary['label']}"))
    pdf.set_author("Tenmina")
    pdf.set_auto_page_break(True, margin=18)
    pdf.add_page()
    w = pdf.w - pdf.l_margin - pdf.r_margin

    # Wordmark and month above a black rule.
    pdf.set_text_color(*COBALT)
    pdf.set_font("Helvetica", "BI", 22)
    pdf.cell(w / 2, 11, "tenmina")
    pdf.set_text_color(*INK)
    pdf.set_font("Helvetica", "B", 13)
    when = summary["label"] if period_end is None else f"{summary['label']}, so far (to {period_end:%d %B})"
    pdf.cell(w / 2, 11, _l(when), align="R", new_x="LMARGIN", new_y="NEXT")
    pdf.set_draw_color(*INK)
    pdf.set_line_width(0.6)
    pdf.line(pdf.l_margin, pdf.get_y() + 1, pdf.l_margin + w, pdf.get_y() + 1)
    pdf.ln(5)

    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(*MUTED)
    for k, v in (("Account holder", account["holder"]), ("Reference", account["reference"]),
                 ("Held at", account["bank"])):
        pdf.cell(32, 5.5, k)
        pdf.set_text_color(*INK)
        pdf.cell(0, 5.5, _l(v), new_x="LMARGIN", new_y="NEXT")
        pdf.set_text_color(*MUTED)
    pdf.ln(4)

    # One grey panel per currency.
    for c in summary["currencies"]:
        top = pdf.get_y()
        pdf.set_fill_color(*SURFACE)
        pdf.rect(pdf.l_margin, top, w, 40, style="F", round_corners=True, corner_radius=4)
        pdf.set_xy(pdf.l_margin + 6, top + 5)
        pdf.set_font("Helvetica", "", 9)
        pdf.set_text_color(*MUTED)
        pdf.cell(0, 5, _l(f"Closing balance, {c['currency']}"), new_x="LEFT", new_y="NEXT")
        pdf.set_font("Helvetica", "B", 20)
        pdf.set_text_color(*INK)
        pdf.cell(0, 10, _m(c["closing"]), new_x="LEFT", new_y="NEXT")
        pdf.set_font("Helvetica", "", 9)
        pdf.set_text_color(*MUTED)
        pdf.cell(0, 5, _l(f"Opening {money_text(c['opening']['amount'], c['currency'])}   ·   "
                          f"In {money_text(c['money_in']['amount'], c['currency'])}   ·   "
                          f"Out {money_text(c['money_out']['amount'], c['currency'])}"), new_x="LEFT", new_y="NEXT")
        # Money in against money out: cobalt, then ink.
        i, o = float(c["money_in"]["amount"]), float(c["money_out"]["amount"])
        bar_w, y = w - 12, pdf.get_y() + 3
        pdf.set_fill_color(*LINE)
        pdf.rect(pdf.l_margin + 6, y, bar_w, 3, style="F")
        if i + o > 0:
            pdf.set_fill_color(*COBALT)
            pdf.rect(pdf.l_margin + 6, y, bar_w * i / (i + o), 3, style="F")
            pdf.set_fill_color(*INK)
            pdf.rect(pdf.l_margin + 6 + bar_w * i / (i + o), y, bar_w * o / (i + o), 3, style="F")
        pdf.set_y(top + 44)

    # Every line the bank confirmed.
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(*INK)
    pdf.cell(0, 8, "What the bank confirmed", new_x="LMARGIN", new_y="NEXT")
    if not lines:
        pdf.set_font("Helvetica", "", 9.5)
        pdf.set_text_color(*MUTED)
        pdf.cell(0, 6, "Nothing moved this month.", new_x="LMARGIN", new_y="NEXT")
    for ln in lines:
        y = pdf.get_y()
        if y > pdf.h - 30:
            pdf.add_page()
            y = pdf.get_y()
        pdf.set_fill_color(*LIME)
        pdf.ellipse(pdf.l_margin, y + 2.2, 3.4, 3.4, style="F")
        pdf.set_xy(pdf.l_margin + 6, y)
        pdf.set_font("Helvetica", "B", 9.5)
        pdf.set_text_color(*INK)
        pdf.cell(w - 6 - 42, 5, _l(ln["title"])[:70])
        sign = "+" if ln["direction"] == "in" else "-" if ln["direction"] == "out" else ""
        pdf.set_text_color(*(COBALT if ln["direction"] == "in" else MUTED if ln["direction"] == "move" else INK))
        pdf.cell(42, 5, _m(ln["amount"], sign), align="R", new_x="LMARGIN", new_y="NEXT")
        pdf.set_x(pdf.l_margin + 6)
        pdf.set_font("Helvetica", "", 8.5)
        pdf.set_text_color(*MUTED)
        day = ln["occurred_at"][:10]
        pdf.cell(0, 4.5, _l(f"{day}  ·  {ln['detail']}  ·  bank reference {ln['bank_reference']}")[:120],
                 new_x="LMARGIN", new_y="NEXT")
        pdf.set_draw_color(*LINE)
        pdf.set_line_width(0.2)
        pdf.line(pdf.l_margin + 6, pdf.get_y() + 1.5, pdf.l_margin + w, pdf.get_y() + 1.5)
        pdf.ln(3)

    pdf.ln(4)
    pdf.set_font("Helvetica", "", 8)
    pdf.set_text_color(*MUTED)
    pdf.multi_cell(0, 4, _l(
        "Only what the bank has confirmed. The bank holds this money, never Tenmina; it is released only to verified "
        "payees after you and two Tenmina staff approve. Moves between your free balance and money set aside stay "
        "inside the account. Tenmina keeps this file's SHA-256 fingerprint, so anyone holding it can check it was not changed."),
        new_x="LMARGIN", new_y="NEXT")
    return bytes(pdf.output())
