# Tenmina client app

The **Tenmina** app for clients, family members and tenants, for iOS and Android (Apple App Store and Google Play from R2). Built with Expo SDK 58, React Native and Expo Router. Requirements: `docs/specs/01` (module APP and the client features it reuses); architecture: `docs/specs/02` ADR-22.

This first build runs on **sample data** from `@tenmina/shared` (`createSampleApi`). Nothing here moves money: approvals change sample state only, and the server will enforce every rule again.

## Design: cobalt and lime

On 3 December 2026 the founder chose **cobalt and lime** for all four front ends (`docs/decisions/2026-12-03-cobalt-and-lime.md`, `docs/specs/03` section 6.1f, prototype in `docs/specs/03-prototype-cobalt/`). It replaces Bloc (section 6.1a), kept as a record.

The shared values and components are rebuilt (step 1 of the rebuild, `packages/tokens` design version 4 and `packages/ui`). Step 2 laid this app's main screens out as in the prototype (4 December 2026): the five tabs, Approve a payment (`ApprovalSheet`) and Statement. The detail screens followed on the same day: case, report, build project, bills, receipt, care visit and plan, managed house and repairs, event, cover, errands, pay in, notifications and help. They use outlined panels, plain lists with dividers, label-and-value rows (`KV`), gold panels for what needs you, step bars (`DotStepper`, `StageBar`) and numbered stage marks (`StageMark`). The tab headers, lead card, lists and service tiles are in `src/components/rows.tsx`; bank-confirmed activity is `src/components/activity.tsx`. Two prototype pieces wait for their API: New commitment (FR-ESC-029) and the monthly statement PDFs. The Money tab keeps a Needs you card above the commitments, so nothing that needs the client is hidden behind a toggle.

- Light and flat: every screen is white, no gradients or drop shadows. The system dark setting does not change the app; only the camera keeps a dark ground.
- Cobalt for Tenmina and its actions, lime for proof and the main money action, gold for what needs the client (a border or a fill, never text), verdict colours only on a verdict.
- DM Sans for all text (`@expo-google-fonts/dm-sans`).
- Money held at the bank shows as one flat cobalt account card, with commitments listed under it. The card shape is only for money in the account.
- Approvals: a ticket with the amount and exactly who is paid, every condition ticked, the approval chain (you, two Tenmina staff, the bank), a six-box code, then **press and hold**: an ink bar fills cobalt in 1.5 seconds. With VoiceOver or TalkBack, a double tap approves.
- A white tab bar with a line on top; the current tab is cobalt. Motion only when the person acts.

Tokens live in `packages/tokens` (design version 4). Components are in `packages/ui`: `ui.tsx` (text, panels, chips, steps, buttons, hold, code field), `money.tsx` (account card, progress ring, money box, ticket), `TabBar.tsx` and `Mark.tsx`; the approval sheet is `src/components/ApprovalSheet.tsx`.

## Run it

From the repository root:

```bash
pnpm install
```

```bash
cd apps/client && npx expo start
```

Scan the QR code with Expo Go, or press `i` or `a` for a simulator. Web preview:

```bash
cd apps/client && npx expo export --platform web
```

## Checks

```bash
pnpm -r typecheck
```

```bash
pnpm -r test
```

## Screens

| Route | Screen |
|---|---|
| `/welcome`, `/sign-in`, `/sign-up` | Welcome; sign in with the authenticator code when MFA is on (SCR-PTL-03); sign up with email and phone codes (SCR-PTL-02, 37) |
| `/turn-on-notifications` | Turn on notifications? (SCR-APP-01); registers the install with `/v1/me/push-devices` |
| `/` | Money (SCR-PTL-36): the account card, Pay in, Set aside and Statements, Needs you, then Commitments or Activity |
| `/property` | Property: the check in progress, Order a land check, checks and reports, building, managed, money held for a deal, listings |
| `/family` | Family: family members as cards, payments, bills and cover, visits, checked schools and hospitals |
| `/projects` | Errands: the errand in progress, Start an errand, coming up, project funds, disputes, everything we can do at home |
| `/account` | You: security, account and money settings, help |
| `/statement` | Statement (SCR-PTL-59): bank-confirmed activity by month (`/v1/account/activity`) |
| `/order` | Order a report in four steps with the site plan (SCR-PTL-06 to 09) |
| `/pay-fee/[id]` | Pay Tenmina's fee (SCR-APP-06): in `web` mode it opens the website checkout in the browser, never an in-app purchase |
| `/case/[id]`, `/report/[id]` | Case tracker and report viewer (SCR-PTL-12, 14) |
| `/escrow/[id]` | Escrow tracker, terms acceptance and the bank's own payment details (SCR-PTL-16 to 18) |
| `/release/[id]` | Approve any release from a held account: purchase, milestone, carer, errand fee (ticket, conditions, code, press and hold) |
| `/payee-change/[id]` | Approve a payee change (SCR-MOB-23) |
| `/invoice/[id]`, `/fee-payment/[id]` | Pay an invoice by either route, then the payment and its receipt (SCR-PTL-40) |
| `/member/[id]`, `/member/new` | Family-member statement, add a family member (SCR-PTL-42, 38) |
| `/care-plan/[id]`, `/care-visit/[id]`, `/concern/[id]` | Care plan with start and code, visits, concerns (SCR-PTL-43, 44) |
| `/errand/[id]`, `/errand/new` | Errand progress and catalogue (SCR-PTL-50, 49) |
| `/event/[id]` | Event budget, vendors and vendor payment approval |
| `/policy/[id]`, `/premium/[id]` | Policy wallet and premiums paid straight to the insurer (SCR-PTL-52) |
| `/project/[id]` | Build dashboard and project fund (SCR-PTL-22, 30) |
| `/managed/[id]`, `/repair/[id]` | Property dashboard and repair quote approval (SCR-PTL-47, 48) |
| `/dispute/[id]` | Dispute with statements (SCR-PTL-29) |
| `/inbox`, `/item` | Messages; anything without its own screen yet, with a link to the website |
| `/account/security`, `/account/notifications`, `/account/representatives`, `/account/data`, `/account/delete` | Authenticator set-up, channels, representatives, my data, delete my account (FR-APP-004) |

## Next

- Unlock with Face ID or fingerprint (SCR-APP-02, SCR-APP-03, FR-APP-003) with `expo-local-authentication`.
- Real push tokens with `expo-notifications` in a development build; this build registers a development token.
- Uploading documents asked for on a case or an errand (today on the website).
- A licensed photograph for the welcome screen (03 DQ-22).
