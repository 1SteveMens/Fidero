# Decision: statements as monthly PDFs, and the currency switch on the card

Date: 9 December 2026
Decided by: the founder

## Context

After the UX proposals were built (`2026-12-08-ux-proposals.md`), the founder asked for two changes: "The statement page should show monthly pdfs instead of the entire list of transactions. The currency toggle should be on the card instead of above."

The Statement screen in the client app listed every bank-confirmed line, grouped by month. Document 03 already describes SCR-PTL-59 as one PDF per month (FR-ESC-014); the list was a stand-in until the API could make the PDFs. The portal had no statement page: its Statement links opened the account page.

No requirement in document 01 changes. Every money rule stands: the statement shows only what the bank has confirmed, and Tenmina never edits those figures.

## Decision

### Statements: one PDF a month

1. **The Statement screen lists months, not lines.** One row a month, newest first, from the month the account opened to this month. Each row shows the month, the closing balance, what went in and out, and how many lines. The month in progress says "So far this month".
2. **A row opens the month's PDF.** In the client app it opens in the app's reader, with Share or save. In the portal it opens in a new tab. The portal gets its own Statement page (`/money/statements`), and its Statement buttons lead there.
3. **A closed month's PDF is made once and kept.** The first time it is opened, the API makes it, stores it in the evidence store with its SHA-256 fingerprint, and registers it as an issued document. Every later opening returns the same file. The month in progress is made fresh each time, to today.
4. **What the PDF holds** (document 03, Statements): Tenmina's wordmark and the month above a black rule; the holder, reference and bank; for each currency, the closing balance large, the opening balance, money in and money out, and a cobalt and ink bar of in against out; then every line the bank has confirmed, money in in cobalt, each with its bank reference. Moves into a commitment are shown and do not change the balance. Misdirected deposits and bank corrections are left out. The footer says the bank holds the money and gives the fingerprint.
5. **Only the holder sees it.** The client may open their own statements and no one else's. Staff in the country may open them through the evidence store's own checks (FR-EVD-003).
6. Not built yet: a statement for dates the client chooses (document 03 still offers it).

### The currency switch on the card

7. **The GH₵ | £ switch sits on the card**, in the lime band where the shield was, top right. It replaces the shield while it is shown. On a translucent ink track, the chosen currency in ink with lime text.
8. **An exception to rule 7 of the card decision** (`2026-12-08-account-card-and-home.md`, "Nothing to press on it"). The switch is the one thing on the card that is pressed besides the card itself. Pay in, Statement and Set aside stay as buttons under it.
9. **It is laid over the card, not inside it.** The card stays one button that opens the account. The switch is a separate control on top, so a screen reader reaches both and the web page never puts a button inside a link.
10. Everything else about the switch is unchanged (UX proposal 7): it shows only when a guide rate for the client's own currency is published, "≈" is a guide and never a quote or a conversion, and Tenmina moves no money across borders.

## What changes

- API: `GET /v1/account/statements` (the months and their figures) and `POST /v1/account/statements/{yyyy-mm}/pdf` (make or return the month's PDF), in `api/escrow/statements.py` and `statement_pdf.py`.
- Client app: `app/statement.tsx`; the switch moves onto `TenminaAccountCard` (`packages/ui`).
- Portal: new `money/statements` page; the switch moves onto the card in `components/account-card.tsx`.
- Document 02 v0.18, document 03 v0.24, `2026-12-08-account-card-and-home.md` rule 7 and `2026-12-08-ux-proposals.md` item 7 note the change.
