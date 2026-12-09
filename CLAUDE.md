# Haily: context for Claude sessions

Haily (to hail someone is to call them over: you call, someone trusted at home answers and gets it done) is the trusted agent at home for people abroad. Anyone in the diaspora who needs something done in their home country can have it checked, paid against proof and shown to them. The engine is the same for every line: verify the asset or the people, a licensed partner holds the money, release only against evidence. Ghana is the launch market. The launch has two front doors: family payments against proof (school fees, hospital and household bills) and property checks on land and houses, with a test of building in stages (`docs/decisions/2026-11-12-two-front-doors.md`). Other lines and countries follow.

Product families: Property (land, buildings, construction, off-plan, listings, property management), Family (payments direct to institutions, care visits, insurer partner cover), Projects and errands (project funds, paperwork and errands, events). The redefinition from a land platform to a diaspora platform is recorded in `docs/decisions/2026-11-01-diaspora-platform.md`. Read it first.

Front ends: a phone-first web portal for clients (from R1), a back office for staff, and two mobile apps on the Apple App Store and Google Play from R2: **Haily** for clients and families, and **Haily Field** for field roles. Both apps are built from one React Native codebase for iOS and Android.

Name: Haily was called Tenmina until 9 December 2026 (`docs/decisions/2026-12-09-name-haily.md`) and Fidero before 12 November 2026 (`docs/decisions/2026-11-12-name-tenmina.md`). Names inside the code (the `@tenmina/*` packages, `TENMINA_*` settings, database and API field names, signing formats, the test server on Render) still say tenmina, and the GitHub repository, older artifact titles and some links still say Fidero or Tenmina; it is the same company.

Who builds: until revenue allows hiring, Claude writes all the code (API, portal, back office, both apps) and the founder tests on an iPhone; field users test on Android and iPhone. See `docs/decisions/2026-11-12-build-with-claude.md` and `docs/operations/testing-the-apps.md`. Hand over only what typechecks, passes its tests and has been checked in a phone-sized browser.

The founder is in Ghana and runs three ventures. This repository is only for Haily. FarmPrint (cocoa traceability) and Kestrels (illegal-mining monitoring) have their own repositories and sessions. Do not work on them here.

## Where things are

- Business plan, the formal document: Claude doc at https://claude.ai/artifact/Mofu9Bu722tegJofEMTQ1H. Edit it with the Claude Docs tools, not by copying it into the repository.
- Original business proposal: private Claude doc at https://claude.ai/artifact/6Ubez2eMb24wnnHU8Gh93a. It may not be readable from the cloud.
- Clickable prototype: https://claude.ai/artifact/JYMz7CRsHR6mDcfnoxVhov, built from `docs/specs/03-prototype-cobalt/` (`index.html` and `app.js`). All four front ends in the current design. The earlier prototype is https://claude.ai/artifact/FzGbi543d8uvhyXpDDasLK, from `docs/specs/03-prototype/index.html`.
- Test server on Render: `render.yaml` and `docs/operations/test-server.md`. The client app in Safari and the back office on sample data, sign-in code 000000. Each push to the branch redeploys it.
- App mockups canvas: https://claude.ai/artifact/6ph4AuXZ6ciW7QpK91EE14. Client app, field app, back office and how money moves, with sample data.
- Design: on 3 December 2026 the founder chose **cobalt and lime** for all four front ends: light and flat, no gradients or drop shadows, cobalt for Haily and its actions, lime for proof and the main money action, gold for what needs you, DM Sans. The card shape is only for money in the account; a hold bar fills cobalt to approve; motion only when the person acts. Rules in `docs/decisions/2026-12-03-cobalt-and-lime.md` and `docs/specs/03` section 6.1f, which win over the earlier **Bloc** (6.1a to 6.1d, canvas https://claude.ai/artifact/5EPmPiRm2cBuJKmy3AJb3K) and **Dusk** (6.1e) directions, kept as a record. Design canvas with the cobalt and lime mockups: https://claude.ai/artifact/Y4FW1QVYKnEeKwjAXFFTx9. The rebuild runs in four steps: (1) shared values and components, done 3 December 2026 (`packages/tokens` design version 4, `packages/ui`, `packages/web-ui/src/tenmina.css`); (2) the Haily client app screens, done 4 December 2026 (the five tabs, Approve a payment, Statement and every detail screen laid out as in the prototype: case, report, build, bills, receipt, care visit, house, event, cover, errands, pay in, notifications and help; own commitments wait for their API); (3) Haily Field, done 4 December 2026 (jobs, inspection, check-in, capture review, queue, pay, account, errands and visits; the camera alone stays dark); (4) the portal and the back office, done 4 December 2026 (light frames with a white side bar, the portal's Money home and Approve a payment as in p-home and p-approve, the back office Approvals queue as in o-approvals; no dark panels remain). On 8 December 2026 the founder chose a two-tone account card (lime over ink, soft rings, no shadow, never a payment card) and a new Money home in the client app and the portal (greeting with the name, card, Pay in, Statement, Set aside, four tiles with one gold at most, progress); see `docs/decisions/2026-12-08-account-card-and-home.md` and mockups board 21 at https://claude.ai/artifact/SznvmZvNV96SMWSXi5V2ZM. The same day the founder asked for the canvas's UX proposals to be built (`docs/decisions/2026-12-08-ux-proposals.md`): approve in one hold and from a list, one-line titles, a family filter and a per-person page, a GH₵ | £ guide switch (on the card, in the lime band, since 9 December 2026), a first run with the two front doors, proof chips on paid lines, Errands and events, and a Needs you filter on notifications. On 9 December 2026 the Statement screen became one PDF a month in the app and the portal (`docs/decisions/2026-12-09-monthly-statements-and-currency-on-card.md`). The guide currency comes from configuration (setting `display.residence_currencies`, read only by the API) and the client may choose it under You (`docs/decisions/2026-12-09-your-currency-from-configuration.md`). The same day the line "≈ is a guide at the rate of …" under the card was removed, and the client app in a browser got Face ID through a passkey: one hold, then Face ID, and no code (`docs/decisions/2026-12-09-face-id-in-the-browser.md`). Dark mode is not built yet.
- Nigeria launch plan: Claude doc at https://claude.ai/artifact/X1r2egGWXyAH6dhLpy6QiJ. Lagos manual phase months 6 to 9, gate at month 9, platform by month 12.
- Escrow pilot proposal for partner banks: Claude doc at https://claude.ai/artifact/FZFBcp6pAToDwRyfH6vcB9. Ten land escrows with the bank as escrow agent under a three-party agreement.
- Repository documents: see the map in `README.md`. The specification set in `docs/specs/` is the source of truth for the product; document 01 holds every requirement ID.

## Writing rules

- Plain English, short sentences, no filler.
- Every figure is a working assumption, not verified data. Say so.
- Never invent statistics. Where a number is needed and unknown, write `[TO VERIFY]`.
- Never use the word "guard" in branding or product names. Land guards are the threat Haily protects against.
- Keep the business plan doc, the repository documents and the specification set consistent. A change to one usually needs the same change in the others. A requirement change goes into `docs/specs/01` first; documents 02 to 06 trace to its IDs.

## Core design rules

- Haily never holds client money. A licensed bank or escrow agent does, under Bank of Ghana guidance and the equivalent in each country.
- Money is released only to a verified institution, supplier, vendor or professional. Never as cash to a relative.
- Two Haily staff approve every release. The client approves first. Silence is never approval.
- Every piece of evidence is tamper-evident.
- Each new product line or country opens only after the previous phase passes its gate.
- Country is configuration. Nothing about Ghana is hard-coded. Each new country repeats the manual verification phase and a 90-day validation before any software is localised.
- Insurance is sold only as a licensed insurer's product. Haily does not transfer money across borders.

## Git

- The repository was created empty. The first branch pushed, `claude/quirky-wozniak-an94wx`, is currently its only branch. Check the default branch on GitHub before starting new work.
- Do not open pull requests unless the founder asks.
