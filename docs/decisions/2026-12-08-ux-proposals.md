# Decision: build the UX proposals from the design canvas

Date: 8 December 2026
Decided by: the founder

## Context

After approving the new account card and Money home (`2026-12-08-account-card-and-home.md`), the founder asked for the other changes from the design canvas (https://claude.ai/artifact/SznvmZvNV96SMWSXi5V2ZM, boards 1 to 14) to be built across the other pages: "Build the rest of the changes to the other pages". The proposals came from a review of the client app for things that felt slow, wordy or hidden.

No requirement in document 01 changes. Every money rule stands: Tenmina never holds money, money goes only to a verified payee, the client approves first and then two staff, silence is never approval, and evidence is tamper-evident.

## Decision

Built in the Tenmina client app and, where the same screen exists, in the portal.

1. **A plain title on Approve a payment** ("Ward bill"), the amount large, one line, and "Details" holding the references.
2. **One hold, then the second factor.** Face ID follows the hold at once. Without it, the code is texted the moment the hold ends, the phone fills it in, and six digits send it.
3. **One-line titles in lists.** Internal references come off, and a long title splits into a title and one short line.
4. **Approve from the list.** The gold "Approve" chip opens the approval as a sheet: the amount, the payee and the bank's name check, who sends the money, the same hold and second factor, and "Open full details". Anything that blocks the approval sends the person to the full screen.
5. **Tap a family member** to see only theirs ("Mum · 3 to do"), with "Add a bill for Mum".
6. **Offer Face ID after a code approval**: "Approve faster next time with Face ID".
7. **Your currency.** A GH₵ | £ switch (built just above the card; moved onto the card, in the lime band, by the founder on 9 December 2026, `2026-12-09-monthly-statements-and-currency-on-card.md`) shows amounts as "≈ £116" from the published guide rate. Approvals keep cedis large with the guide small beneath. Pay in shows "You send £500, arrives as about GH₵ 9,800" and says that the client's bank or transfer service sets the final rate. A guide, never a quote or a conversion; Tenmina moves no money across borders. The switch shows only when a guide for the client's own currency is published.
8. **First run with two front doors.** A client with nothing running sees "What do you need done at home?" once: "Pay a school or hospital bill", "Check a plot or house", and "Just looking around". The bill door is three short steps (who it is for, the school or hospital, the bill and a photo of it) and adds the family member on the way.
9. **Proof in lists.** A paid line shows a lime chip once its proof exists: "Receipt", "6 photos", "Visit note". Tapping it opens the proof.
10. **Errands and events** with All, Errands and Events.
12. **Everything paid for one person this year**: the total, split by institution, each payment with its receipt, and a PDF to share.
13. **Smooth updates.** Pull to refresh on every tab; after an approval every list reloads, with "Approved. Tenmina staff check next."
14. **"Needs you" on Notifications**: "All" and "Needs you · N", counted by the server.

## Not built yet

11. **Dark mode** (ink ground; cobalt card, gold and lime unchanged). About 140 colours in the app are set by hand rather than from the palette, so a dark mode needs every screen moved to the palette and checked in the dark first. It is its own piece of work. Until then the system's dark setting does not change the apps.

## Consequences

- `docs/specs/03-ui-ux-design.md` v0.23: change log and section 6.1f.
- `docs/specs/02` v0.17: `GET /v1/account/activity` lines carry `proof`.
- The guide rate's date and "Not a quote" show wherever "≈" does. (9 December 2026: the founder removed this line under the card; Your currency explains the guide. See `2026-12-09-face-id-in-the-browser.md`.) Figures in the sample data are working assumptions.
