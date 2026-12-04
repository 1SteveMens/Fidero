# Decision: cobalt and lime for all four front ends

Date: 3 December 2026
Decided by: the founder

## Context

Earlier the same day the founder chose a redesign in the style of Dusk, their smart-home app (`2026-12-03-dusk-redesign.md`): mostly black, sand for money, pistachio for proof. Working through mockups on the design canvas, the founder asked for two main colours, flat with no gradients, and compared several pairs. They chose **cobalt and lime**, then refined it screen by screen into the clickable prototype in `docs/specs/03-prototype-cobalt/`.

This decision replaces the Dusk direction. Dusk and Bloc stay in `docs/specs/03` as a record.

## Decision

All four front ends (the client app Tenmina, Tenmina Field, the client portal and the back office) use the **cobalt and lime** design: a light, flat look with cobalt for Tenmina and its actions, and lime for proof and the main money action. The prototype is the reference for every screen: https://claude.ai/artifact/JYMz7CRsHR6mDcfnoxVhov.

## The rules

1. **Two main colours, flat.** Cobalt and lime on a white page with light grey panels. No gradients. No drop shadows: panels are told apart by a light grey fill or a 1 px line.
2. **The card shape is only for money in the account.** The account card is the one card shaped like a bank card: flat cobalt, radius 24, a fine circle-line pattern, the balance, free to use and set aside. Nothing else takes that shape. A field job is a ticket; a commitment is a row with a progress ring; a payment is a "Where the money goes" box.
3. **Where the money goes.** Every payment approval shows a box with **From** (a small account card and the line it is paid from), a dashed line with "Sent by the bank, not Tenmina", and **To** (the payee with its bank, masked account and "name matched").
4. **Hold to approve is a bar.** A dark bar that fills cobalt while it is pressed, about 1.5 seconds, then Face ID on a phone or a code by text message on the web (FR-ACC-015). Letting go empties it. Staff release with their security key.
5. **Motion only when the person acts.** Nothing moves when a screen opens. The hold bar fills and the money line flows while it is held; a photo shows "Sealing…" when taken; the sync icon turns when tapped; a back office step ticks when approved. Amounts never count up. Reduce Motion turns all of it off.
6. **Lime never says "safe" on its own.** A land check verdict is always a badge with its word and a shield icon, in its own fixed colours (Green, Amber, Red), and appears only on a verdict.
7. **Gold means "needs you"; red means a real problem.** Gold is a dot or a badge, never a whole screen. Red is for a failed payment, a blocked release or an error.

## Colours

| Token | Hex | Use |
|---|---|---|
| cobalt | `#2A62E8` | The account card, main buttons, selected states, the hold fill |
| cobalt text | `#1E4FCC` | Cobalt as text, links, money in |
| cobalt tint | `#E8EEFD` | Cobalt chips and icon circles |
| lime | `#C6EA4B` | Fills only, always with ink text: Pay in, sealed badges, avatars |
| deep lime | `#557300` | Ticks and progress rings (track `#EAF2CF`) |
| ink | `#13141F` | Text, the hold bar base |
| muted | `#5F6274` | Secondary text |
| surface | `#F2F2F7` | Panels and inputs |
| line | `#EDEDF3`, `#E2E3EA` | Dividers and outlines |
| gold | dot `#E9B949`, badge `#FBF1D6` with text `#6B4E06` | Needs you |
| red | `#B4232A` on `#FBE9E9` | A real problem |
| verdicts | Green `#1D6B35` on `#E2F1E6`, Amber `#7A5200` on `#FFF0C2`, Red `#A3191F` on `#FCE4E4` | Verdict badges only |

Contrast (WCAG 2.x): white on cobalt 5.2:1; cobalt text on white 6.9:1; ink on lime 13.3:1; deep lime on white 5.5:1 and on its track 4.7:1; muted on white 6.0:1 and on surface 5.4:1; gold text on its badge 6.9:1; red on its tint 5.6:1; verdict texts 5.6:1 to 6.4:1. Lime on cobalt is 3.8:1, so lime is never used as text on cobalt, only as a fill with ink text.

## Type and shape

- **Font:** DM Sans, bundled in the apps and loaded once on the web. Numbers use tabular figures. 800 for amounts and titles, 600 to 700 for labels, 400 for body text.
- **Shape:** the account card 24; panels 18 to 22; buttons and pills 16 to 18, fully round for chips; icon boxes 14, round for people and payees.
- **Appearance:** light. A dark mode is not designed yet.

## Screens recorded with this decision

- **Client app tabs:** Money (the home dashboard), Property, Family, Errands (projects and errands) and You. The screens and their IDs do not change.
- **Statements:** a list of monthly PDF statements in Tenmina's design (white, the cobalt wordmark, no coloured band), each listing only what the bank has confirmed (FR-ESC-014), with a statement for dates the client chooses. Recent payments stay under Activity on the Money tab.
- **Own commitments:** a client can create one from Set aside (FR-ESC-029, `2026-12-03-own-set-aside-pots.md`).

## Rules unchanged

Tenmina never holds client money. Money goes only to verified payees, never as cash to a relative. The client approves first, then two Tenmina staff. Silence is never approval. Every piece of evidence is sealed.

## Consequences

- Specs: `docs/specs/03` v0.17, new section 6.1f, which wins over 6.1a to 6.1e; the client app map (2.3a) and the navigation model (2.4) take the new tab names; new screens SCR-PTL-58 New commitment and SCR-PTL-59 Statements.
- Code: step 1, the shared values and components, is done (3 December 2026): `packages/tokens` design version 4, `packages/ui` and `packages/web-ui/src/tenmina.css` (was `bloc.css`). The phone apps are light only; only the camera keeps a dark ground. Step 2, the client app screens, is done (4 December 2026): the five tabs, Approve a payment, Statement and the detail screens (case, report, build, bills, receipt, care, house, event, cover, errands, pay in, notifications, help), with `GET /v1/account/activity` added for bank-confirmed activity (FR-ESC-014). New commitment and the statement PDFs wait for their API. Step 3, Tenmina Field, is done (4 December 2026): jobs, inspection, check-in, capture review, queue, pay, account, errands and visits. Money is written with each currency's sign from the same day (`GH₵ 4,500`, DA-03 amended). Step 4, the portal and the back office, is done (4 December 2026): both are light, with a white side bar on a laptop; the portal has a tab bar on a phone, and its Money home and Approve a payment follow the prototype (p-home, p-approve), with press and hold first and then the code; the back office Approvals queue follows o-approvals. Amounts on the web use the same currency sign (`GH₵ 25,800`). The colour audits in `scripts/ui-audit/` are rerun.
- The Bloc and Dusk mockups stay as a record and are not updated.

All figures are working assumptions, not verified data. Names, amounts and banks in the prototype are samples.
