# Decision: redesign all four front ends in the style of Dusk

> **Replaced the same day** by `2026-12-03-cobalt-and-lime.md`. Kept as a record.

Date: 3 December 2026
Decided by: the founder

## Decision

Tenmina's client app, Tenmina Field, the portal and the back office are redesigned to look and feel like **Dusk**, the founder's smart-home app (repository `1SteveMens/Dusk`, design system `design/DESIGN.md` there, approved 26 November 2026), translated from a home to money. This replaces **Bloc** (chosen 12 November 2026, `docs/specs/03` sections 6.1a to 6.1d). Bloc stays in the specification as a record.

Information architecture, flows, wording, rules and accessibility requirements do not change. Only the visual design and its components change.

## The direction in one paragraph

Tenmina is mostly black. Colour is kept for meaning and kept small. **Sand is money**: anything that is money held at the bank glows sand, and only money is sand. A small **pistachio** touch marks what is proven or on: sealed evidence, a passed check, a switch, the dot on the current tab. **White marks what is selected and what needs you** (black in light mode). A light mode is offered for daytime and for Field work in the sun.

## Principles

| Principle | What it means on screen | What we avoid |
|---|---|---|
| Mostly black | Black ground, near-black cards with a 1 px line, white text | Large coloured areas, decorative gradients, photographic backgrounds |
| Money looks like money | Money held at the bank is sand: the balance glow, the set-aside fill, the money icon circle, the hold-to-approve fill when money will move | Sand for buttons, decoration, or anything that is not money |
| Proof is a small pistachio touch | A pistachio dot, tick or switch for sealed evidence, a passed check, a verified payee, the current tab | Pistachio cards, pistachio text blocks |
| Selection is white | The selected pill, tab button and preset; the main action; a "Needs you" card is the one white card on the screen | Coloured selection states |
| Calm and native | Rounded type, big light numbers, round icon circles, bottom sheets, a floating tab bar | Web-like dense layouts in the apps, hand-drawn icons |
| Verdicts stay verdicts | Green, Amber and Red appear only as verdict chips with an icon and a word (Green only on listings, RUL-12) | Verdict colours anywhere else |

## Colour tokens

| Token | Dark | Light | Role |
|---|---|---|---|
| ground | `#000000` | `#F2F2EF` | Screen background |
| card | `#141414` | `#FFFFFF` | Cards, rows, sheets |
| card2 | `#222222` | `#F1F1EE` | Readouts, icon circles and inputs inside cards |
| line | `#262626` | `#E6E6E1` | 1 px card outline (dark mode only) |
| ink | `#F5F5F3` | `#111111` | Primary text and icons |
| ink2 | `#8E8E8A` | `#77776F` | Secondary text (darker than Dusk's light value so it passes 4.5:1 on white) |
| ink3 | `#4A4A47` | `#C9C9C4` | Empty segments and tracks (never text) |
| selbg / selink | `#F5F5F3` / `#000000` | `#111111` / `#FFFFFF` | Selected pill, main action, "Needs you" card |
| navbg / navbtn | `#141414` / `#222222` | `#111111` / `#262626` | Floating tab bar and its buttons |
| sandink | `#ECC993` | `#9A6A2A` | Sand as text or a small icon (darker in light mode for contrast) |

Accents, both modes:

| Token | Hex | Means |
|---|---|---|
| sand | `#ECC993` | Money held at the bank (only) |
| sand2 / sandDeep | `#F5DFB9` / `#E6BD80` | Top and bottom of a sand fill |
| pistachio | `#CDDC8F` | Proven, verified, on; notification and current-tab dot. Text on pistachio is `#1D2210` |
| alert | `#E4574B` | A real problem: a failed payment, a payee the bank did not match, "Release blocked", offline. Never decorative |
| Verdict green / amber / red | `#CDDC8F` / `#F2A93B` / `#E4574B` | Verdict chips only, always with icon and word. Amber is deliberately more orange than sand |

## Type

- **Apps:** Nunito (bundled with `@expo-google-fonts/nunito`) stands in for SF Pro Rounded: 300 for big values, 400 body, 600 titles in rows, 700 and 800 for greetings and card titles. IBM Plex Mono stays only for references, fingerprints and codes. Numbers use tabular figures.
- **Web:** the system rounded stack `ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", sans-serif`, so there is no font download (NFR-PERF-02). The monospace stack for references.
- Scale: greeting 30 bold; card title 20 bold; big value 34 to 46 light; readout value 26 regular; row title 15 semibold; detail 13 regular; caption 11 to 13.

## Shape

Cards 28; readouts inside a card 20; pills and segmented tabs fully round, 44 to 54 tall; icon circles fully round, 40 to 56; sheets 30 at the top; the tab bar a floating capsule 70 tall with round buttons 54 (selected 58, white, pistachio dot). 16 side margins, 8 to 12 between cards.

## Components, translated from Dusk

| Dusk | Tenmina |
|---|---|
| Greeting header with round bell (pistachio dot) | Same: a line about the client's money or work ("All your money is at the bank") over "Good evening, Ama" |
| Pill tabs (Tonight / Rooms) | Pill tabs for sections (Overview / Commitments, Open / Done) |
| Bedroom tonight card with four readouts | **Account card**: "Held at the bank for you", the balance as a big light number with a soft sand glow dot, and readouts for free balance, set aside, waiting for you, next release. Seal line "Held at the bank · Released on proof". No card network logo, chip or contactless sign |
| Range and segment readouts | Progress of a case (segments), a build stage (range), a commitment funded (sand bar) |
| Lamp slider (tall sand capsule) | The **set-aside / funded** capsule on a commitment; the **hold-to-approve** button fills sand when money will move (white when nothing moves) |
| Stat cards (big number, icon circle) | Home stats: open cases, documents, next payment |
| Scene grid (active scene white) | Product lines grid (Property, Family, Projects); a "Needs you" item is the white card |
| Row with switch (pistachio) | Settings rows, checklist rows, consent switches |
| Floating tab bar | The apps' tab bar, with a pistachio dot on the current tab and an alert-red dot only for something failed |
| Bottom sheet with blur | Approvals, the payee details, filters, the in-app reader's details |
| Nightstand (always dark) | Not used. Approvals and the report reader stay in the person's chosen mode |

The ticket (tear line with notches) stays for the moment money moves, drawn in the new colours: amount above the line as a big light number with the sand dot, exactly who is paid below it.

## Appearance setting

Automatic, Dark or Light, in Account (apps) and the account menu (web). Defaults: **Dark** for the client app and the portal (as Dusk); **Automatic** for Tenmina Field (work in the sun) and the back office (long days at a desk).

## Per front end

- **Client app:** follows the Dusk app most closely: greeting, pill tabs, the account card with readouts, stat cards, tiles, floating tab bar, sheets.
- **Tenmina Field:** the same, with larger controls (Yes and No stay separate 52 × 40 blocks; one main button per screen, 60 tall). Light mode by default in daylight. My pay uses no verdict or alert colours (RUL-26).
- **Portal:** the same cards, pills and type on the web. Phone width follows the app; from 900 px a two-column grid, the floating tab bar becomes a slim top bar with pill navigation.
- **Back office:** dense but calm: a black side bar with pill navigation (the current section white with a pistachio dot), tables as rows in cards with tabular figures, the same approval pattern with the sand hold fill when money moves.

## Contrast (WCAG 2.x, to check in the audit)

ink on ground and on card above 15:1 in both modes; ink2 `#8E8E8A` on black about 6.5:1 and on `#141414` about 5.8:1; light ink2 `#77776F` on white about 4.6:1 `[TO VERIFY in the audit]`; sand `#ECC993` on black about 12:1; sandink `#9A6A2A` on white about 4.9:1 `[TO VERIFY]`; `#1D2210` on pistachio about 11:1. Colour is never the only signal: states are also written.

## Consequences

- Specs: `docs/specs/03` v0.16, new section 6.1e, which wins over 6.1a to 6.1d.
- Code: `packages/tokens` version 4, `packages/ui` (theme, fonts, tab bar, components), `packages/web-ui` (the CSS), and every screen of the four front ends. The colour audits in `scripts/ui-audit/` are rerun on both modes.
- The mockups and design canvases from November show Bloc and are not updated.
