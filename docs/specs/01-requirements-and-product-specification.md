# 01 — Requirements and Product Specification

Business requirements (BRD), product requirements (PRD) and software requirements (SRS) for the Haily platform.

| Item | Value |
|---|---|
| Document | 01 of 6 in `docs/specs/` |
| Version | 0.36, working draft |
| Date | 9 December 2026 |
| Owner | Founder, acting as product owner |
| Status | For review. Not yet baselined |
| Sources | `README.md`, `docs/proposal.md`, `docs/validation-plan.md`, `docs/partners.md`, `docs/operations/verification-report-template.md`, `docs/operations/milestone-schedule.md`, `docs/product/architecture.md`, `docs/decisions/2026-11-01-diaspora-platform.md`, the business plan Claude doc |

Every figure in this document is a working assumption, not verified data. Unknown numbers are marked `[TO VERIFY]`.

### Change history

| Version | Date | Change |
|---|---|---|
| 0.1 | 31 October 2026 | First draft |
| 0.34 | 10 December 2026 | Founder request: a client is reminded before a watch's paid period ends, so the plot is never left unwatched by accident. Adds FR-WCH-009 (Should, R2): reminders `[30 and 7 days, TO VERIFY]` before the end, each sent once, with a renewal that runs on from the paid date. FR-WCH-008 still covers the notice after a watch ends or lapses. |
| 0.35 | 10 December 2026 | Founder decision `docs/decisions/2026-12-10-land-watch-plans.md`: land watch is a monthly or yearly plan. FR-WCH-001 adds the plan choice, a yearly price below twelve months and a setup fee on the first payment; FR-WCH-008 says a watch lapses the day after an unpaid paid date, with no grace period; FR-WCH-009 adds monthly reminders `[5 days and 1 day, TO VERIFY]` and switching plan at renewal. Q-40 records the plans; new Q-41 asks whether the payment provider can charge each month automatically. | Founder |
| 0.36 | 11 December 2026 | Founder decision: land watch costs 18.99 USD a month, and a year at 15% off twelve months (193.70 USD). FR-WCH-001 and Q-40 record it; the setup fee stays `[TO VERIFY]`. | Founder |
| 0.33 | 9 December 2026 | Founder request, after reviewing how land clearing is detected. FR-GEO-007 now says how images are compared: each new image is compared with the image taken when watching began, which moves only when a person resolves an alert, so a change made a little at a time still adds up; and the change of the plot is measured against the change of a ring of land around it (`geo.monitoring_surroundings_m`, `[100 m, TO VERIFY]`), so a dry season or haze that changes everything is not an alert. One open alert per plot at a time. No provider is chosen yet (IF-05) and the threshold stays `[TO VERIFY]` until it is tested on plots with known changes. |
| 0.32 | 9 December 2026 | Founder decision `docs/decisions/2026-12-09-name-haily.md`: the company and product name is Haily, replacing Tenmina. The apps are Haily and Haily Field. Case and escrow references start HLY- and order, deposit and job references HLR- (were TMN- and TMR-). No requirement changes. |
| 0.31 | 9 December 2026 | Founder request: once a payment is approved with Face ID or a fingerprint, no code is needed. The client app in a browser (the phone-first web app, the test server and the demo) now has Face ID too, through a passkey (WebAuthn) on that device. FR-ACC-014 restated: an approval key may be a passkey made in the browser, platform authenticator only and user verification required; the browser signs the same kind of one-time challenge, checked against the origins Haily serves the app from, and the step-up is recorded as `device_biometric`. A passkey may be synced by the device's own keychain to the client's other devices; each still needs Face ID, a fingerprint or the device passcode. FR-APP-003 is unchanged. RUL-05, RUL-11 and RUL-28 are unchanged: every approval still needs a fresh step-up. |
| 0.30 | 9 December 2026 | Founder decision `docs/decisions/2026-12-09-your-currency-from-configuration.md`. Adds FR-ACC-016: a client chooses the currency amounts are shown in as a guide beside the home currency: by default the one configured for their country of residence, another with a published guide rate, or none. FR-ADM-005 adds the currency for each country of residence. No money rule changes: a guide is never a quote or a conversion (RUL-35). |
| 0.29 | 8 December 2026 | Founder request, after reviewing how a verified plot could still be sold twice. A plot sold to a client can be sold again before the client's registration is done, granted again by a family or stool, transferred with forged papers, or occupied while nobody visits. Adds BR-24 and BR-25; F-39 Registration after purchase and F-40 Land watch; RUL-39 (a purchase is complete only when the buyer's documents are lodged and the registry acknowledges them) and RUL-40 (what happens when a watched plot changes); step 7 of J-02 and a new journey J-13; FR-CASE-017, FR-CASE-018 and FR-ESC-030; a new module C4.30 Land watch (FR-WCH-001 to FR-WCH-008); Q-38 (a caveat for the buyer), Q-39 (registry alerts) and Q-40 (how often to search and visit, and the price). Q-30 is now needed before R1 escrow go-live, because RUL-39 uses its answer. Adds the Registration and Land watch entities, a Registration state model, IF-09 lodgement and three glossary terms. Built the same day (02 v0.16, 03 v0.20): FR-CASE-017 and the Registration state model now say the registration starts on the main release, not the final one, because the held-back share waits for the registry's acknowledgement. Documents 04 to 06 and the business plan are not yet updated. |
| 0.28 | 3 December 2026 | Founder request: Ga and Ewe in the task chat check. FR-CHT-003 now matches the Ewe letters ɖ, ƒ, ɣ, ʋ and ŋ as people type them and ignores tone marks. Q-37 notes the Ga and Ewe lists are empty until native speakers write them. |
| 0.27 | 3 December 2026 | Founder request: check Twi and Fante words in the task chat. FR-CHT-003 now checks every message against all of the country's language lists, because people mix languages in one message, and matches Akan letters typed without them (ɛ as e or 3, ɔ as o). Adds Q-37 on who writes and checks each Ghanaian language list. |
| 0.26 | 3 December 2026 | Founder test of the prototype: "fuck you" was sent because the sample list held only mild words. FR-CHT-003 now says how offensive words are matched: common disguises are caught, strong words are blocked inside longer words, mild words only when aimed at someone, and an allow list keeps real words that contain a listed one. |
| 0.25 | 3 December 2026 | Founder decision `docs/decisions/2026-12-03-travel-allowance.md`: travel by trotro and shared taxi has no receipt, so it is paid as a fixed allowance per job from a fare table in the country configuration, measured from the professional's last check-in that day (or their registered base for the first job), and due only when the job has a check-in at the site. Adds RUL-38, FR-PRO-011 to FR-PRO-013 and Q-36; amends FR-PRO-004 (receipts for ride-hailing and other costs; a hired taxi approved before the trip), F-37, FR-CTY-001 and the entities in C5.1. |
| 0.24 | 3 December 2026 | Founder decision `docs/decisions/2026-12-03-task-chat.md`: a chat between the client and the errand agent or carer, open only while the step or visit is under way. Adds F-38, RUL-37, module CHT (FR-CHT-001 to FR-CHT-006) and Q-35 on calls with hidden numbers. FR-CTY-001 adds the chat lists to country configuration. B8 now names the task chat as the only direct chat. |
| 0.23 | 3 December 2026 | Founder decision `docs/decisions/2026-12-03-own-set-aside-pots.md`: a client can create a commitment of their own inside their account, with a name, a purpose, and an optional target and date. Adds FR-ESC-029. RUL-34 and FR-ESC-027 now name client-made commitments. |
| 0.22 | 18 November 2026 | Clarification, no new IDs: FR-MOB-001 also names lawyers and quantity surveyors. A lawyer's assigned case steps and a quantity surveyor's site measurement for a bill of quantities (FR-BLD-002) are field work in Haily Field; a paper document is photographed with the app's camera (RUL-08). |
| 0.21 | 17 November 2026 | Founder decision `docs/decisions/2026-11-17-one-client-account.md`: one Haily account per client per country at the licensed bank, with one set of pay-in details and one balance (a line per currency where the client pays in more than one). Everything is paid from it. Money committed to a purchase, a building contract, an event or a repair is set aside inside the account as a commitment tied to that deal; the bank still keeps each commitment apart. RUL-34 restated. FR-ESC-003, FR-ESC-014, FR-ESC-019 and FR-ESC-021 updated. Adds FR-ESC-025 (the account and its pay-in details), FR-ESC-026 (commitments inside the account), FR-ESC-027 (setting money aside: an instruction to the bank the client approves with their second factor; no staff approvals because nobody is paid; counts only when the bank confirms it) and FR-ESC-028 (a cancelled commitment goes back to source under RUL-29, or stays in the account only if the client chooses). Q-29, the data entities and the glossary updated. RUL-05, RUL-11, RUL-22, RUL-28 and RUL-29 are unchanged. |
| 0.20 | 17 November 2026 | Founder decision `docs/decisions/2026-11-17-sms-codes-for-clients.md`: clients sign in, and approve on the website, with a 6-digit code sent by SMS instead of an authenticator app; staff keep the authenticator. Adds FR-ACC-015 (SMS codes: 6 digits, 5 minutes, single use, 5 tries, sends limited to 3 in 10 minutes and 10 a day `[TO VERIFY]`, stored hashed, audited, content policy; recorded as `sms_code`; refused for staff and anyone holding RR or PY; SMS approvals pause for 72 hours after a number change or a reported SIM swap; a new number is confirmed by a code sent to it with the password; a password reset of an SMS client needs the email code and an SMS code). FR-ACC-003 restated: the second factor is the authenticator app or an approval key for staff, professionals and rights holders, and for clients also an SMS code. FR-ACC-014 restated: a client may register an approval key with an SMS code; an account lock no longer revokes approval keys (anyone who knows an email address could cause one), a new mobile number does. FR-ACC-002 and FR-APP-003 updated. RUL-05, RUL-11 and RUL-28 are unchanged. |
| 0.19 | 17 November 2026 | Founder decision `docs/decisions/2026-11-17-biometric-approvals.md`: in the two phone apps, Face ID or a fingerprint replaces typing the authenticator code at each approval. Adds FR-ACC-014 (approval keys per person and phone; a signed one-time challenge is a fresh step-up, recorded as `device_biometric` on every approval; enrolment needs the authenticator code; revocation; fallback to the code). FR-APP-003 updated: besides biometric unlock, the second factor for an approval may be the authenticator code or the phone's approval key after Face ID or a fingerprint; unlocking the app alone still never counts. FR-ACC-003, RUL-05 and RUL-11 are unchanged. The web portal and back office keep the authenticator code; WebAuthn passkeys are the later web equivalent. |
| 0.18 | 17 November 2026 | Founder decision `docs/decisions/2026-11-17-in-app-everything.md`: the client app does everything itself and never sends the person to the website to finish a task. FR-APP-005 now takes Haily's fees through the payment provider inside the app (card or mobile money), never as an in-app purchase and never on the web. AS-14 and Q-23 restated: the fee pays for real-world services (App Store Review Guideline 3.1.3(e)), to be confirmed by the lawyer. |
| 0.17 | 12 November 2026 | Founder decision `docs/decisions/2026-11-12-two-front-doors.md`: the launch has two front doors, family payments against proof and property checks on land and houses, with a test of building in stages. A1 updated. R0 family payments use a verify-and-confirm model (the client pays the verified institution directly) until a licensed partner can pay on the client's behalf. No requirement IDs change; release scope is unchanged. |
| 0.16 | 12 November 2026 | Adds Q-34 on candidate lines from diaspora habits (household bills, family pot, home watch, funeral package, trip home bundle, repeat prescriptions and NHIS renewal, inheritance and family property, religious giving against proof, farm watch), informed by the R0 survey. No requirement changes. |
| 0.15 | 12 November 2026 | Exchange rates and deposit routes. Adds RUL-35 (no Haily margin on currency exchange, full rate disclosure, prices and payments to payees in the local currency) and RUL-36 (the client chooses to convert on deposit or at release; holding foreign currency needs a buffer). Adds FR-ESC-021 to FR-ESC-024 (deposit routes with the cedis delivered by each, conversion choice and buffer, the accepted quote recorded, a daily rate comparison), IF-14 (reference rate and rate comparison sources), IF-15 (licensed money transfer partners), Q-32 (foreign currency pricing for non-resident buyers under the Foreign Exchange Act 2006, Act 723) and Q-33 (the bank's programme rate and partners' limits). FR-ADM-005 and the glossary updated. Review fixes: local currency, not cedis, in FR-ESC-021 and IF-15; buffer measured against the amount due, with held amounts converted per payment; quote checks cover transfer partners, and the client's own bank is shown as an estimate; "best rate" ranked by amount delivered on a complete day; converted refunds to foreign accounts; a second administrator for comparison providers; quote validity; escrows in more than one currency; refunds of transfer partner deposits; a shortfall found at sending. |
| 0.14 | 12 November 2026 | Founder decision `docs/decisions/2026-11-12-checked-plots-and-established-sellers.md`: an R0 test of checked plots from screened established sellers, done by hand, decides whether F-19 moves from R2 into R1; the escrow pilot mixes screened established sellers with ordinary sales. Adds Q-31 on seller success fees. No requirement changes. |
| 0.13 | 12 November 2026 | Release timing and escrow account structure. RUL-07 sets the fresh-search window to `[14 days, TO VERIFY]`. Adds RUL-33 (no waiting period after the last approval on a purchase; a held-back share only where the escrow terms set one) and RUL-34 (one escrow account per currency and country held by the bank as escrow agent, with a virtual account and its own balance for each escrow and held amount). Adds NFR-PERF-06 (release timing), FR-ESC-018 (release clock and alerts), FR-ESC-019 (per-escrow balance check), FR-ESC-020 (held-back share released on a later condition), Q-29 (bank account structure, interest, deposit insurance) and Q-30 (holding back part of a land price until registration is lodged). FR-ADM-005, J-02 and the glossary updated. Review fixes: RUL-06 and FR-ESC-006 apply to the conditions of the release being sent; RUL-07 counts from the result and site check dates, at approval and at sending; NFR-PERF-06 says the clock runs on every release and sets a staff approval target, so the client can be told the seller is paid within `[3 working days, TO VERIFY]` of their own approval; RUL-34 covers deposits credited to the wrong reference and money above the price; RUL-07 counts day 14. |
| 0.12 | 12 November 2026 | Fund and evidence protection, from the founder's review of fraud and money risks. Adds RUL-28 (payee lock with a cooling-off period), RUL-29 (refund to source), RUL-30 (official records obtained by Haily from the official channel, never handed over by a runner or seller), RUL-31 (identity verified against the national identity system, never by photocopy) and RUL-32 (random re-checks by a different professional). Adds FR-ESC-016, FR-ESC-017, FR-PAY-008, FR-CASE-016, FR-ACC-013 and FR-RPT-012, and Q-28 on the legal basis for escrow. IF-03 and IF-09 updated. J-02 and the escrow state model note the payee lock. Review fixes from aligning 02 to 06: AS-05, AS-07, P-07, the field runner row and FR-ACC-004 brought in line with RUL-30 and RUL-31; signatories of organisations covered; each affected client approves an institution's account change; a failed identity check is reported, not hidden; deposits with no source account refunded through the exception path; FR-ADM-003 and FR-ADM-005 aligned; fee refunds and unverifiable parties given a route; handed-in search copies compared with the official result; C-01 no longer cites Bank of Ghana guidance; cooling-off start, covered payees and sampling defined; FR-PAY-008 covers fees paid offline; a failed re-check freezes an escrow from R1. |
| 0.11 | 12 November 2026 | Q-27 added: compete or partner with Tulix-style spending apps in Kenya. Founder decision `docs/decisions/2026-11-12-build-with-claude.md`: until revenue allows hiring, Claude writes the code and the founder tests on real phones. C-07 updated; the hired team it described is deferred. Requirements, rules and gates are unchanged. |
| 0.10 | 11 November 2026 | Founder decisions recorded in C-07: contract developer kept to S14 for professional payments, and Option R2-A for the R2 team. |
| 0.9 | 11 November 2026 | Clarifies professional payments: payment rights defined; every contracted role sees its own pay; who closes a runner's month and what a part month pays; pay may be held only during a recorded fraud or misconduct review; withholding does not apply to reimbursed expenses unless the law says so; IF-13 for Haily's operating bank. No new requirement IDs. |
| 0.8 | 11 November 2026 | Adds module PRO, professional payments (FR-PRO-001 to FR-PRO-010): rate cards, payables only for accepted work, expenses, two-person payment runs from Haily's operating account, tax per country, reconciliation and statements. Adds BR-23, F-37, RUL-26, RUL-27, Q-25, Q-26 and a payables data class. FR-TSK-002 now takes Haily's errand charge through the payment provider; FR-TSK-003 says errand agents are paid by Haily. |
| 0.7 | 7 November 2026 | Push is a notification channel (FR-NTF-001); store approval of both apps added to the R2 finish gate (B4). |
| 0.6 | 7 November 2026 | Founder decision: the mobile apps are published on the Apple App Store and Google Play. Two apps from R2: Haily (clients and families) and Haily Field (field roles), both on iOS and Android. Adds module APP (FR-APP-001 to FR-APP-006), feature F-36, NFR-STORE-01 and NFR-STORE-02, C-14, AS-14, IF-12, Q-23 and Q-24; FR-MOB-001 and FR-MOB-004 cover iOS; AS-08 retired; Q-09 answered. |
| 0.5 | 1 November 2026 | Founder decisions: country 2 is Nigeria and country 3 is Kenya (Q-15 answered); the R1 team includes one contract developer from S3 to S13 (C-07). |
| 0.4 | 1 November 2026 | Review fixes raised while updating documents 02 to 06 to v0.3. No new requirement IDs. Removes the runner cash route (FR-FEE-006 now marks such institutions not eligible); adds sellers and developers to RUL-22 payees; defines held amounts as amounts held at the bank; names the account-name source for FR-ESC-015; adds the owner's mandate for rent statements; states the premium route; ends unconfirmed visits with a reviewer decision; scopes the fresh search to purchases; adds standing approvals for visits and errand steps; extends RUL-08 and FR-MOB-001 to carers and agents; adds a Withdrawn dispute state; adds sensitive data classes; states how Must works inside Should features; Q-21 and Q-22. |
| 0.3 | 1 November 2026 | Redefinition per `docs/decisions/2026-11-01-diaspora-platform.md`: Haily is the diaspora's trusted agent at home. Adds product families and lines (fees to institutions, care visits, property management, paperwork and errands, insurer partner lines, events), personas P-15 to P-17, features F-29 to F-35, journeys J-09 to J-12, rules RUL-22 to RUL-25, modules FEE, CARE, PMG, TSK, INS and EVT, moves country configuration to R1, and opens a second country from month 6. |
| 0.2 | 31 October 2026 | Review fixes raised while writing documents 02, 05 and 06: release rights and missing roles defined; client approval added to escrow; partial release, freeze and cancel paths added to the state models; mobilisation exception to RUL-09; second-person checks on manual bank entries, bank details and release-affecting settings; thresholds made configurable; NFR targets made measurable; questions Q-11 to Q-14 added. Each later document's "Issues found in document 01" section lists what it raised. Items not yet resolved stay open there. |

## How to read this document

- **Part A, the BRD**, says why Haily builds software and what the business needs from it.
- **Part B, the PRD**, says what the product does, for whom, and in which release.
- **Part C, the SRS**, says exactly what the system shall do. Developers build from it and testers test against it.

### Identifiers

Every requirement has a stable ID. IDs are never reused. Documents 02 to 06 trace back to these IDs.

| Prefix | Meaning | Example |
|---|---|---|
| `BO-` | Business objective | BO-01 |
| `BR-` | Business requirement | BR-04 |
| `C-` | Constraint | C-02 |
| `AS-` | Assumption | AS-03 |
| `P-` | Persona | P-01 |
| `F-` | Product feature | F-07 |
| `J-` | User journey | J-02 |
| `RUL-` | Business rule the system must enforce | RUL-05 |
| `FR-<MODULE>-nnn` | Functional requirement | FR-ESC-004 |
| `NFR-<AREA>-nn` | Non-functional requirement. A11Y is accessibility | NFR-SEC-03 |
| `IF-` | External interface | IF-02 |

### Priority

MoSCoW within each release.

| Priority | Meaning |
|---|---|
| Must | The release cannot ship without it |
| Should | Important. Ship without it only with the product owner's written agreement |
| Could | Include if time allows |
| Won't (this release) | Agreed out of the release. May return later |

A Must inside a Should or Could feature is required only if that feature ships in the release. It then blocks the feature, not the whole release.

### Releases

Releases follow the roadmap phases in `docs/proposal.md`. Each release opens only after the previous phase passes its gate.

| Release | Roadmap phase | Months | What ships |
|---|---|---|---|
| R0 | Manual service | 0-3 | No platform. Spreadsheets, templates, a landing page and a payment link. Land reports and, for existing clients, fees paid to institutions by hand |
| R1 | Escrow and portal | 3-9 | Core platform: client portal, verification case workflow, report generation, evidence store, overlay checks, escrow tracking, building verification, fees paid direct to institutions, country as configuration. Country 2 manual phase starts at month 6 |
| R2 | Construction and family | 9-18 | Milestone photo app, inspections, construction management, off-plan escrow, project funds, verified listings for developers, property management, care visits, paperwork and errands, insurer partner lines, partner API, bank integration, track records, disputes. Country 2 software if its gate passes; country 3 manual phase |
| R3 | Scale | 18-36 | Events and ceremonies, relocation and shipping, traditional authority records, family and stool listings, materials ordering, investing through partners, countries 2 and 3 live |

---

# Part A — Business Requirements (BRD)

## A1. Purpose

Haily is the trusted agent at home for people abroad. Anyone in the diaspora who needs something done in their home country, from buying land to paying a parent's hospital bill, can have it checked, paid against proof and shown to them. Ghana is the launch market. The launch has two front doors: family payments against proof (school fees, hospital and household bills) for frequent use, and property checks on land and houses for the largest sums, with a test of building in stages (`docs/decisions/2026-11-12-two-front-doors.md`). The redefinition from a land platform to a diaspora platform is recorded in `docs/decisions/2026-11-01-diaspora-platform.md`.

The 90-day manual service (R0) proves demand and the report process with no software. This BRD covers the software that lets the service grow past what a small team can run with spreadsheets, and that turns one-off reports into an escrow, construction and listings business.

## A2. Business problem

- Land in Ghana is mostly held under customary tenure. Records are scattered. Plots are sold twice, sellers lack authority, site plans do not match the ground, and plots sit inside acquisitions or road reserves.
- People abroad cannot visit, check records or watch a builder. Money sent home for land, building and projects is often diverted.
- The same problem applies to everything else sent home: school fees, hospital bills, care for parents, paperwork, projects and events. The person abroad cannot see, verify or control what happens.
- No neutral party ties payment to proof.

The full problem statement is in `docs/proposal.md` section 2.

## A3. Business objectives

| ID | Objective | Measure | Target (assumption) |
|---|---|---|---|
| BO-01 | Sell verification at volume without losing quality | Paid reports per month; reports proven wrong within scope | 300 reports by month 9; zero proven wrong |
| BO-02 | Cut the cost and time of each report | Cost per report as share of price; median turnaround | Under 40% of price; median under 15 working days by month 9 |
| BO-03 | Convert verified buyers into escrow clients | Share of green or amber reports that lead to an escrow | 30% `[TO VERIFY]`; 50 escrows by month 9 |
| BO-04 | Launch construction management with zero diverted money | Active builds; payments released without an inspector's pass | 40 active builds by month 18; zero |
| BO-05 | Earn revenue from sellers as well as buyers | Verified listings live; seller fees as share of revenue | `[TO VERIFY]` |
| BO-06 | Sell checks to banks and developers | Signed partner contracts | One bank contract by month 18 |
| BO-07 | Keep client data and money safe | Data breaches; money held by Haily | Zero reportable breaches; zero client money held by Haily |
| BO-08 | Run in more than one country | Country 2 manual phase from month 6; country 2 live on the platform by month 18; country 3 by month 36 | `[TO VERIFY]` |
| BO-09 | Create monthly contact with clients through recurring family lines | Share of clients with a recurring payment; payments to institutions per month | 40% of clients by month 18 `[TO VERIFY]` |
| BO-10 | Put money into institutions and suppliers, never into relatives' hands | Share of released money paid to a verified institution, supplier or professional | 100% |

## A4. Business requirements

| ID | Business requirement | Objectives | Release |
|---|---|---|---|
| BR-01 | Clients abroad and in Ghana must be able to order and pay for a verification report online, without visiting an office. | BO-01 | R1 |
| BR-02 | Every report must follow the standard template, pass two-person review and carry the locked scope statement. | BO-01, BO-07 | R1 |
| BR-03 | Haily staff and contracted professionals must run each case through a tracked workflow with owners, due dates and required evidence. | BO-02 | R1 |
| BR-04 | Overlay checks against acquisitions, road reserves, wetlands and flood zones must run automatically from plot coordinates. | BO-02 | R1 |
| BR-05 | Haily must show clients the state of each escrow and its release conditions, while the money stays with a licensed bank or escrow agent. | BO-03, BO-07 | R1 |
| BR-06 | Every piece of evidence must be tamper-evident and kept in a store where nothing is overwritten. | BO-01, BO-04 | R1 |
| BR-07 | Existing buildings must be verifiable with the land checks plus building-specific checks. | BO-01 | R1 |
| BR-08 | Construction payments must be released only against app-captured evidence and an independent inspector's pass. | BO-04 | R2 |
| BR-09 | Off-plan purchases and project funds must use the same verify, hold, release engine. | BO-04, BO-05 | R2 |
| BR-10 | Sellers must be able to list verified plots and properties, and buyers must be able to buy them through escrow. | BO-05 | R2 |
| BR-11 | Banks and developers must be able to check a plot's verification status through an API, with the client's consent. | BO-06 | R2 |
| BR-12 | Sellers, contractors, developers and professionals must build public track records, and disputes must follow fixed steps and timelines. | BO-04, BO-05 | R2 |
| BR-13 | Allocation records from traditional authorities must be digitised and used to speed up searches. | BO-02 | R3 |
| BR-14 | The platform must treat country as configuration from the first release, so a second country can open with its own templates, rules, currency, partners, holiday calendar and data location. | BO-08 | R1 |
| BR-17 | Clients must be able to pay school fees, hospital bills and other institution invoices directly to the institution against the invoice, with the receipt returned to them. | BO-09, BO-10 | R1 |
| BR-18 | Clients must be able to arrange and pay for care visits to a relative, with each visit proven by check-in, photos and the family's confirmation. | BO-09 | R2 |
| BR-19 | Clients who own property at home must be able to have it managed, with rent collected into their own account and repairs paid against quotes and inspection. | BO-09, BO-10 | R2 |
| BR-20 | Clients must be able to have paperwork and errands done at home by a vetted agent, with fees paid to the agency and completion proven by the resulting document. | BO-09 | R2 |
| BR-21 | Clients must be able to buy health and funeral cover for relatives from licensed insurer partners through Haily, with Haily holding no risk. | BO-09 | R2 |
| BR-22 | Clients must be able to fund events and ceremonies at home with vendors paid against invoices and delivery evidence. | BO-10 | R3 |
| BR-24 | A land, building, off-plan or listing purchase through Haily must end with the buyer's documents lodged for registration and the registry's acknowledgement in hand, so that the seller cannot sell the same plot again and have it registered first. | BO-01, BO-03, BO-07 | R1 |
| BR-25 | Owners abroad must be able to have their land watched after purchase, so that a second sale, a new dealing at the registry or someone building on it is found early and they can act. | BO-01, BO-09 | R2 |
| BR-23 | Haily must pay the professionals it contracts (lawyers, surveyors, runners, inspectors, quantity surveyors, errand agents) accurately and on time, from its own funds, with tax handled as each country requires. | BO-01, BO-02, BO-07 | R1 |
| BR-15 | The platform must meet the Data Protection Act 2012 (Act 843) and keep a full audit trail of every action. | BO-07 | R1 |
| BR-16 | Management must see the operating metrics from the validation plan without building spreadsheets by hand. | BO-01, BO-02 | R1 |

## A5. Stakeholders

| Stakeholder | Interest | Involvement |
|---|---|---|
| Founder and product owner | Product direction, priorities, gates | Approves this document and every release |
| Diaspora buyers | Safe purchase and build from abroad | Primary users; usability tests |
| Local buyers | Affordable checks before paying | Users |
| Haily operations staff | Running cases on time | Daily users of the back office |
| Haily reviewers | Report quality | Approve reports and releases |
| Contracted lawyers | Clear scope, fair fees, low admin | Sign the legal section |
| Licensed surveyors | Clear scope, safe visits | Sign the surveyor's section |
| Field runners | Simple task lists on a phone | Follow up searches Haily submitted, attend visits |
| Escrow partner bank or licensed escrow agent | Compliance, fee share, clean process | Holds money; integration partner |
| Contractors | Prompt payment for work done | Submit milestone evidence |
| Independent inspectors | Clear checklists, safety | Pass or fail milestones |
| Developers | Diaspora sales channel | List estates and units; off-plan escrow |
| Traditional authorities: stools, skins, families | Clean records, revenue share | Consent; records programme; later listings |
| Banks and mortgage lenders | Faster collateral checks | Partner API customers |
| Professional indemnity insurer | Controlled scope and process | Approves scope wording and review rules |
| Data Protection Commission | Compliance with Act 843 | Registration and breach notices |
| Investors | Growth against the plan | Read the metrics |

## A6. Scope

**In scope.**

- Client portal (web, phone first) for ordering, paying, tracking and reading reports, escrows, builds and projects.
- Back office for case management, reviews, escrow conditions, inspections, listings, disputes and configuration.
- Two mobile apps published on the Apple App Store and Google Play from R2: **Haily**, the client app for clients, family members and tenants, and **Haily Field**, the field app for contractors, inspectors, surveyors, runners, carers and errand agents. Both run on iOS and Android. The phone-first web portal serves clients in R1 and stays for laptops and public listings.
- Evidence store, audit log, notifications, payments for Haily's own fees.
- Integrations with the escrow bank, a payment provider, an identity check provider, map and satellite data, and messaging channels.
- Verified listings marketplace and partner API.
- Family lines: payments to institutions, care visits, insurer partner lines.
- Projects and errands: project funds, paperwork and errands, events.
- Property management.
- Country as configuration from R1; records module in R3.

**Out of scope.**

- Holding, pooling or moving client purchase money. A licensed bank or escrow agent does this. See C-01.
- Giving investment advice or guaranteeing returns.
- Replacing the Lands Commission register or issuing title.
- Mortgage lending, insurance underwriting or money transfer. Haily partners with licensed providers for these.
- Paying cash to a relative. Haily pays institutions, suppliers, vendors and professionals only.
- Vehicles, relocation and shipping, equipment, buying a business and investing (R3 or later candidates, not specified here).

## A7. Constraints

| ID | Constraint |
|---|---|
| C-01 | Haily never holds client money. A licensed bank holds it, as escrow agent under a three-party agreement; the legal basis is open question Q-28. Haily only records conditions and sends release instructions. |
| C-02 | The Data Protection Act 2012 (Act 843) applies to all personal data in Ghana, including video of sellers, family heads and witnesses. Each further country's data protection law applies to its data (Q-21). |
| C-03 | The Land Act 2020 (Act 1036) sets the land framework and allows electronic conveyancing. |
| C-04 | Listing or brokering property may need a licence under the Real Estate Agency Act 2020 (Act 1047) `[TO VERIFY]`. Listings do not go live until this is resolved. |
| C-05 | Only licensed lawyers and surveyors may sign their report sections. |
| C-06 | The scope and limitation statement is fixed text. It changes only with the lawyer's and insurer's approval. |
| C-07 | Budget: $400,000 pre-seed for 18 months `[TO VERIFY]`, shared with operations and marketing. **From 12 November 2026, until revenue allows hiring, Claude writes the code and the founder tests on real phones** (`docs/decisions/2026-11-12-build-with-claude.md`). The hired team that follows is deferred, not cancelled. R1 team: one product and engineering lead, two developers, a part-time designer, and one contract developer from sprint S3 to S14. R2 team: the R1 team plus one mobile developer for both apps on iOS and Android and a QA engineer `[TO VERIFY]`, with the contract developer kept from S14 to S31 (Option R2-A). Decided 1 and 11 November 2026. Engineering is about 55.6% of the pre-seed (assumption, `docs/specs/04` section 11). |
| C-08 | Many users in Ghana are on slow mobile connections and low-end Android phones. Many people abroad use iPhones. |
| C-09 | Data hosting must be where each country's data protection authority accepts. For Ghana, in Ghana or a jurisdiction the Data Protection Commission accepts `[TO VERIFY]`. |
| C-10 | The word "guard" must not appear in any product, feature or brand name. Land guards are the threat Haily protects against. |
| C-11 | Insurance is sold only as the licensed insurer's product. Haily holds no insurance risk and needs an intermediary licence `[TO VERIFY]` per country. |
| C-12 | Haily does not transfer money across borders. Clients pay the partner bank or a licensed payment provider. |
| C-13 | Each country opens only after its own manual phase and 90-day validation. |
| C-14 | Both mobile apps must pass Apple App Store review and Google Play review at every release, and meet their rules on payments, account deletion, privacy disclosures and financial apps. A release date depends on store review time `[TO VERIFY]`. |

## A8. Assumptions and dependencies

| ID | Assumption or dependency | If wrong |
|---|---|---|
| AS-01 | The R0 manual service passes its day-90 gate before R1 build starts in earnest. | Delay R1; rework pitch and channels first. |
| AS-02 | At least one bank or licensed escrow agent signs an escrow agreement by month 6. | Escrow features ship but stay off; tracker runs on manual entry. |
| AS-03 | The partner bank can provide a status API or a daily statement file `[TO VERIFY]`. | Manual entry with the bank's confirmation attached. |
| AS-04 | A payment provider supports international cards and Ghana mobile money `[TO VERIFY]`. | Bank transfer with manual reconciliation. |
| AS-05 | An identity check provider supports the Ghana Card and foreign passports `[TO VERIFY]`. | Manual document check by staff, for the client's own identity only. Sellers, grantors, consenting parties and payees are never checked from a document (RUL-31); their checks wait for the national identity system. |
| AS-06 | Map layers for acquisitions, road reserves, wetlands and flood zones can be obtained in digital form `[TO VERIFY]`. | Staff digitise from paper maps; overlay checks are partly manual. |
| AS-07 | Lands Commission searches are submitted and received by Haily staff from a Haily account through the Commission's online portal or client service unit, with no API `[TO VERIFY]` (RUL-30). | If the portal is down, staff submit at the client service unit and confirm the result with the Commission before it is used. |
| AS-08 | Retired in v0.6: both apps ship on iOS and Android, so the share of contractors on Android no longer decides the platform. | |
| AS-09 | Professional indemnity cover extends to building inspections and project funds `[TO VERIFY]`. | Those lines do not open. |
| AS-10 | Schools, hospitals and government agencies accept direct payment with an invoice or student reference `[TO VERIFY]`. | That institution is not eligible for direct payment. Haily does not pay cash on the client's behalf. |
| AS-11 | At least one licensed insurer per country will sell health and funeral cover through Haily `[TO VERIFY]`. | The insurer lines do not open in that country. |
| AS-12 | Vetted carers and errand agents can be recruited and retained at a fee clients will pay `[TO VERIFY]`. | Care visits and errands stay small or close. |
| AS-14 | Apple and Google accept that Haily's fees pay for real-world services (verification by lawyers and surveyors, errands, inspections), so they are paid through the payment provider inside the app rather than by in-app purchase (Apple guideline 3.1.3(e)) `[TO VERIFY]`. | The provider's hosted checkout opens in a sheet inside the app; the report PDF is described to reviewers as the record of the real-world work. |
| AS-13 | Nigeria (country 2) passes its day-90 gate by month 9 `[TO VERIFY]`. | Country 2 software waits; Ghana continues. |

## A9. Success metrics

The platform must report these metrics from its own data (see FR-ANL).

| Metric | Source |
|---|---|
| Paid reports per month, by tier and country | Orders |
| Turnaround, median and 90th percentile, payment to delivery | Case events |
| Time per workflow step against target | Case events |
| Cost per report | Case costs entered by operations |
| Verdict mix: red, amber, green | Reports |
| Conversion: report to escrow, report to build | Cases, escrows, projects |
| Lead source and conversion | Leads |
| Escrows opened, value held at the bank, value released | Escrow tracker |
| Milestones submitted, passed first time, failed, flagged for fraud | Field app |
| Listings live, views, enquiries, sales through escrow | Listings |
| Payments to institutions per month, value, share with receipt returned within target | Institution payments |
| Care visits scheduled, completed, confirmed by family | Care visits |
| Properties under management, rent collected, repairs completed | Property management |
| Errands completed, median days to completion | Errands |
| Policies sold through insurer partners, claims paid | Insurer lines |
| Metrics by country | All |
| Disputes opened, resolved within the timeline | Disputes |
| Client satisfaction (would recommend, yes or no) | Survey after delivery |
| Safety incidents | Incident log |

---

# Part B — Product Requirements (PRD)

## B1. Product vision

Anyone abroad can get anything done at home, from buying land to paying a parent's hospital bill, and know with evidence that it was done and the money went where it should.

**Positioning.** For people abroad who need things done at home, Haily is the trusted agent that checks the asset or the people, has the money held by a licensed partner, pays institutions and suppliers directly against proof, and shows the client every step. Unlike relatives, agents or a single lawyer, Haily gives one standard of evidence across every need. Unlike single-purpose services for health cover, funeral cover or school fees, Haily covers all of them with one field team and one account.

## B2. Product principles

1. **Evidence before money.** No release without recorded evidence that closes every condition.
2. **Haily never holds the money.** The product shows and instructs. The bank holds and pays.
3. **Plain status, always.** Every screen says what happened, when, and what comes next, in one sentence.
4. **Built for a slow phone.** Small pages, resized images, offline capture.
5. **One engine.** A new product line is a new template, condition set and milestone schedule, not new software.
6. **People stay in the loop.** Software automates checks and paperwork. Licensed people sign, and two people approve every release.
7. **Safety first.** No product feature may push field staff into a disputed site without a risk screen.
8. **Pay the institution, not the relative.** Money goes to a verified school, hospital, supplier, vendor or professional. Haily confirms it was spent as agreed; it does not judge whether the plan will succeed.
9. **Country is configuration.** Nothing about Ghana is hard-coded.

## B3. Personas

| ID | Persona | Context | Goals | Frustrations |
|---|---|---|---|---|
| P-01 | Ama, diaspora buyer | Nurse in London, 38. Buying a plot near Kasoa to build a family house. Uses her phone for everything. | Know the plot is real and the seller can sell. Pay safely. Watch the build. | A cousin took her last building money. Cannot leave work to fly home. |
| P-02 | Kwame, local buyer | Accountant in Accra, 31. Buying his first plot. Pays in cedis by mobile money. | An affordable check before he pays the family. | Does not know which lawyer or surveyor to trust. |
| P-03 | Esi, Haily case manager | Runs 30 cases at once from the Accra office. | See what is late and who owns it. Chase without spreadsheets. | Status is spread across WhatsApp, email and paper. |
| P-04 | Haily reviewer | Senior staff member who signs off reports and releases. | Catch errors before a report or a payment goes out. | Missing evidence found at the last minute. |
| P-05 | Lawyer | Partner lawyer handling searches, consent meetings and the legal section. | Clear scope, documents in one place, quick sign-off. | Chasing clients for documents. |
| P-06 | Surveyor | Licensed surveyor doing site visits. | A clear job sheet, safe visits, simple upload of coordinates and photos. | Unsafe sites; unpaid travel. |
| P-07 | Runner | Field runner following up searches that Haily's office submits, and attending visits. Never hands over a search result as evidence (RUL-30). | A task list on a basic phone. | Lost receipts; unclear priorities. |
| P-08 | Contractor | Small building contractor, Android phone or iPhone, patchy signal. | Get paid fast for work done. | Slow payments; disputes about what was done. |
| P-09 | Inspector | Independent building inspector. | A checklist per milestone, a fair fee, not chosen by the contractor. | Pressure from contractors. |
| P-10 | Developer | Estate developer selling plots and off-plan homes. | Reach diaspora buyers who trust the listing. | Buyers who do not trust developers. |
| P-11 | Family head or stool secretary | Represents the land-owning family or stool. | Sell legitimately, keep records straight, earn from the records programme. | Rogue family members selling family land. |
| P-12 | Bank credit officer | Checks land offered as loan collateral. | A fast status check on a plot. | Slow manual collateral checks. |
| P-13 | Project fund owner | Teacher in Toronto funding her brother's poultry farm. | Pay suppliers directly and see each stage done. | Money sent for projects disappears. |
| P-14 | Haily administrator | Configures templates, prices, users, partners and countries. | Change settings without a developer. | Hard-coded rules. |
| P-15 | Kwabena, family supporter | Bus driver in New Jersey, 45. Pays his mother's hospital bills and two nephews' school fees in Kumasi. | Pay the hospital and the school directly. Know his mother was visited this week. | A 2am WhatsApp asking for money with no bill. Fees that never reached the school. |
| P-16 | Akosua, property owner abroad | Pharmacist in Toronto, 52. Owns a four-bedroom house in Tema rented out through an uncle. | Rent paid into her account. Repairs done and shown. | Uncle's family lives in it rent-free. No repair ever finished. |
| P-17 | Carer or errand agent | Vetted local worker who visits an elderly parent or queues at an agency for a passport. | Clear task, fair pay, proof of work accepted. | Being accused of not showing up. |

## B4. Release plan and gates

| Release | Gate to start | Gate to finish |
|---|---|---|
| R0 | Founder decision | Day-90 review in `docs/validation-plan.md` section 6 passes |
| R1 | R0 passes; escrow partner in talks | 300 reports and 50 escrows `[TO VERIFY]`; security review passed; insurer approves the platform report process |
| R2 | R1 targets met; bank agreement signed; Act 1047 position known for listings | 40 active builds, one bank contract, 40% of clients with a recurring line `[TO VERIFY]`, both apps approved on the App Store and Google Play |
| R3 | R2 targets met; country 2 day-90 gate passed and its software live | `[TO VERIFY]` |

## B5. Feature catalogue

| ID | Feature | Personas | Release | Priority | SRS modules |
|---|---|---|---|---|---|
| F-01 | Accounts, sign-in and identity check | All | R1 | Must | ACC |
| F-02 | Order and pay for a verification report | P-01, P-02 | R1 | Must | ORD, PAY |
| F-03 | Verification case workflow with tasks, owners and due dates | P-03 to P-07 | R1 | Must | CASE |
| F-04 | Report builder, two-person review and hashed PDF | P-03, P-04, P-05, P-06 | R1 | Must | RPT |
| F-05 | Automatic overlay checks from plot coordinates | P-03 | R1 | Must | GEO |
| F-06 | Client case tracker with plain-language status | P-01, P-02 | R1 | Must | CASE, NTF |
| F-07 | Evidence store with hashing and versioning | All internal | R1 | Must | EVD |
| F-08 | Escrow tracker with release conditions and two-person release instruction | P-01, P-03, P-04 | R1 | Must | ESC |
| F-09 | Building verification (existing houses, apartments, commercial property) | P-01, P-02 | R1 | Should | CASE, RPT |
| F-10 | Notifications by email, SMS and WhatsApp | All | R1 | Must | NTF |
| F-11 | Back office administration: users, roles, templates, prices, partners | P-14 | R1 | Must | ADM |
| F-12 | Audit log | P-04, P-14 | R1 | Must | AUD |
| F-13 | Operating dashboard and exports | P-03, P-14 | R1 | Should | ANL |
| F-14 | Data subject requests and retention | P-14 | R1 | Must | DPR |
| F-15 | Field app (Haily Field, iOS and Android) with offline, tamper-evident capture for contractors, inspectors, carers and errand agents | P-08, P-09, P-17 | R2 | Must | MOB |
| F-16 | Construction projects: bill of quantities, milestones, inspections, build dashboard | P-01, P-08, P-09 | R2 | Must | BLD |
| F-17 | Off-plan purchase escrow with stage releases | P-01, P-10 | R2 | Should | BLD, ESC |
| F-18 | Project funds: budgets, suppliers, direct payment against invoices | P-13 | R2 | Should | PRJ |
| F-19 | Verified listings marketplace (developers first). An R0 checked-plots test decides whether it moves into R1 (validation plan section 4a) | P-01, P-10 | R2 | Should | LST |
| F-20 | Track records and ratings | P-01, P-10 | R2 | Should | RAT |
| F-21 | Dispute process | All | R2 | Must (with F-16) | DSP |
| F-22 | Partner API for banks and developers | P-12 | R2 | Should | PTR |
| F-23 | Bank integration: statement file or API | P-03 | R2 | Should | ESC |
| F-24 | Satellite monitoring of listed and active plots | P-03 | R2 | Could | GEO |
| F-25 | Traditional authority records module | P-11 | R3 | Should | REC |
| F-26 | Family and stool listings | P-11 | R3 | Could | LST |
| F-27 | Materials ordering for builds | P-01, P-08 | R3 | Could | BLD |
| F-28 | Country as configuration | P-14 | R1 basic, R2 full | Must | CTY |
| F-29 | Payments to institutions: school fees, hospital and clinic bills, agency fees, with receipt returned | P-15, P-01 | R1 | Must | FEE |
| F-30 | Care visits with check-in, photos and family confirmation | P-15, P-17 | R2 | Should | CARE |
| F-31 | Property management: tenants, rent collection, repairs against quotes and inspection | P-16 | R2 | Should | PMG |
| F-32 | Paperwork and errands by vetted agents | P-01, P-15, P-17 | R2 | Should | TSK |
| F-33 | Health and funeral cover through insurer partners | P-15 | R2 | Could | INS |
| F-34 | Events and ceremonies with vendors paid against evidence | P-01, P-15 | R3 | Could | EVT |
| F-35 | Unified home dashboard: everything a client has running at home in one view | All clients | R1 | Should | ACC |
| F-36 | Client mobile app on the App Store and Google Play: home dashboard, orders, tracking, reports, approvals, statements and notifications | P-01, P-02, P-13, P-15, P-16 | R2 | Must | APP |
| F-37 | Professional payments: rate cards, payables for accepted work, travel allowances, expenses, payment runs and statements | P-05, P-06, P-07, P-09, P-17, P-14 | R1 | Must | PRO |
| F-39 | Registration after purchase: the lawyer lodges the buyer's documents, the registry's acknowledgement is received through its official channel, and the registration is tracked to the certificate | P-01, P-02, P-05 | R1 | Must | CASE, ESC |
| F-40 | Land watch: scheduled official searches, site visits and satellite checks on a plot the client owns, with an alert and an incident when anything changes | P-01, P-02, P-16 | R2 | Should | WCH, GEO, MOB |
| F-38 | Task chat: the client and the errand agent or carer can message each other while a step or visit is under way, with blocked contact details, payment requests and offensive words | P-01, P-15, P-17 | R2 | Should | CHT |

## B6. Key user journeys

### J-01 Order a land verification report (R1)

1. Ama finds Haily through a diaspora association webinar and opens the portal on her phone.
2. She signs up with email and phone, and passes an identity check.
3. She enters the plot details, uploads the site plan and the seller's contact, and picks a tier.
4. She pays by card. She gets a receipt and a case reference.
5. Operations accepts the case. Tasks are created for the runner, surveyor and lawyer with due dates.
6. Ama sees each step as it happens, such as "Searches lodged at the Lands Commission on 12 March. Results expected by 2 April."
7. The report is built, reviewed by two people and released. Ama downloads the PDF and can check its hash.
8. If the verdict is green or amber, she is offered escrow.

### J-02 Buy through escrow (R1)

1. Ama chooses escrow on a green or amber report.
2. The release conditions are copied from the report's section 11. The seller's identity and account name are verified, and the seller's account is fixed as the payee (RUL-28, RUL-31). Ama, the seller and Haily accept the escrow terms. The bank opens the escrow.
3. Ama pays the purchase price to the bank, not to Haily. The tracker shows the deposit when the bank confirms it.
4. A fresh search and site check run before release.
5. Each condition is closed with evidence, such as the signed indenture and recorded family consent.
6. Ama approves the release. Then two Haily staff approve. Haily sends the release instruction the same working day, with no waiting period (RUL-33). The bank pays the seller from this escrow's own balance and confirms. Ama sees each step.
7. Haily's lawyer, who has held the signed originals since before the release, lodges them for stamping and registration. Haily receives the registry's acknowledgement through its official channel, and follows the registration until Ama's certificate is issued and handed over. Where the escrow terms hold back part of the price, it is paid to the seller when the lodgement is acknowledged (RUL-39). Ama is offered land watch (J-13).

### J-03 Build with milestone payments (R2)

1. Ama starts a construction project on her verified plot.
2. A quantity surveyor uploads the bill of quantities. The milestone split is set. Ama picks a vetted contractor and approves the budget.
3. Construction money is held at the bank against the milestone schedule.
4. The contractor captures evidence in the app on site and submits each milestone.
5. Haily checks the evidence. Fraud flags go to a reviewer.
6. An independent inspector visits and records pass, pass with defects, or fail.
7. On a pass, two Haily staff approve and the bank pays the contractor. Ama sees photos, the inspector's result and budget against actual.

### J-04 Buy a verified listing (R2)

1. A developer lists an estate. Haily verifies each plot. Only plots that pass are published with a "Haily Verified" badge and the date of the checks.
2. Ama browses listings, opens the full report, and reserves a plot.
3. A fresh search and site check run. The purchase follows J-02. The developer pays a success fee when the escrow releases.

### J-05 Fund a project at home (R2)

1. A project fund owner sets up a project with a budget, the person running it and the suppliers.
2. Haily checks the person and the suppliers.
3. Money is held at the bank. Suppliers are paid directly against invoices once each stage is confirmed by receipts, photos and visits.

### J-06 Bank collateral check (R2)

1. A bank's system calls the partner API with a plot reference.
2. If the client has consented, the API returns the verdict and date of the latest report. Otherwise it returns only whether a report exists.

### J-07 Raise and resolve a dispute (R2)

1. A buyer, seller, contractor or Haily opens a dispute against a pending release.
2. The release is frozen. Each party submits a statement and evidence by a set deadline.
3. A Haily reviewer decides, or refers to mediation. The outcome and reasons are recorded.

### J-08 Verify an existing building (R1)

As J-01, with extra checks: building permit, structural inspection, occupants and tenancies, unpaid property rates and utility bills. Release in escrow also needs keys and vacant possession.

### J-09 Pay a school or hospital directly (R1)

1. Kwabena adds his mother as a family member and Komfo Anokye Teaching Hospital as an institution. Haily verifies the institution: registration, bank account in the institution's name, a named contact.
2. The hospital sends a bill. Kwabena uploads it, or the hospital sends it to Haily's reference.
3. Haily checks the bill against the institution and the patient. Kwabena approves and pays into the partner bank.
4. The bank pays the hospital. The receipt and, where allowed, the discharge note are returned to Kwabena's dashboard.
5. For school fees, the same flow runs each term with a reminder and the school's confirmation of enrolment.

### J-10 Arrange care visits (R2)

1. Kwabena sets up a care plan for his mother: two visits a week, medicine pick-up, a blood pressure reading.
2. Haily assigns a vetted carer. The family is told who to expect.
3. The carer checks in at the house in the app, completes the plan items, takes photos agreed with the family, and checks out.
4. The mother or a family member confirms the visit with a one-tap code or a call. The carer is paid for confirmed visits only.

### J-11 Manage a property (R2)

1. Akosua registers her house in Tema. Haily inspects it and records its condition with photos.
2. Haily finds or verifies a tenant, checks the agreement, and sets rent to be paid into Akosua's own account at the partner bank. Haily never receives the rent.
3. A repair is requested. Haily gets two quotes, Akosua approves one, the money is held, the work is inspected and the contractor is paid.
4. Akosua sees rent received, repairs, inspections and the photo timeline on her dashboard.

### J-12 Get paperwork done (R2)

1. Ama needs her Ghana Card renewed and a land title application lodged. She orders both as errands.
2. Haily shows the document checklist and the official fees. Ama uploads her documents and pays the fees and Haily's charge into the partner bank.
3. A vetted agent lodges the applications. Official fees are paid to the agency and the receipts uploaded. Each step shows in plain language.
4. The finished document is handed to Ama's representative or couriered. Completion is confirmed by the uploaded document.

### J-13 Watch my land (R2)

1. Ama owns a plot she bought through Haily, or one Haily has verified. She cannot visit it, and she knows plots are sold twice and built on while owners are away.
2. She puts it on watch. Haily records the starting point: the last official search, the boundary, and photos of each pillar and of the land.
3. On a schedule, Haily searches the plot again at the Lands Commission, a field professional visits it with Haily Field, and satellite images are compared.
4. Each time, Ama sees the date, the photos and "No change found", and when the next check is due.
5. If anything changes, such as a new application at the registry, a missing pillar or a foundation dug on her land, Ama and the case manager are told the same day. Haily shows her the evidence and her options, and puts her in touch with a lawyer (RUL-40).

## B7. Business rules

The system must enforce these rules. Each is tested in document 05.

| ID | Rule |
|---|---|
| RUL-01 | Haily never receives or holds purchase, construction or project money. The system has no function to receive such money into a Haily account. |
| RUL-02 | A report's overall verdict cannot be green if any section from 4 to 10 is red. |
| RUL-03 | A report is released only after review by two different people: the lawyer who signed the legal section and one Haily reviewer. |
| RUL-04 | The scope and limitation statement is inserted from a locked text block. Users cannot edit it in a report. |
| RUL-05 | Every release instruction needs approval by two different Haily staff with release rights. Their names are recorded. |
| RUL-06 | A release instruction cannot be sent while any condition of that release is open. A held-back share's own condition (RUL-33) does not block the main release. |
| RUL-07 | Before any release on a land, building, off-plan or listing purchase, a fresh search and site check must be recorded no more than `[14 days, TO VERIFY]` before the release (day 14 counts), counted from the date on the registry's result and the date of the site check. Both must be within the window when the last approval is recorded and again when the instruction is sent. |
| RUL-08 | Milestone, inspection, care visit and errand evidence must be captured in the Haily app from R2. Gallery and file uploads are not accepted as evidence. |
| RUL-09 | A milestone payment cannot be released without an inspector's pass or pass with defects. A pass with defects holds back the defect value. The only exception is milestone 0, mobilisation, which is released when the contract is signed and a Haily staff member confirms site handover. |
| RUL-10 | The inspector on a project cannot be chosen, paid or employed by the contractor on that project. |
| RUL-11 | A client cannot release a payment alone. The client approves; two Haily staff approve; the bank pays. A client's silence is never treated as approval. For care visits and errand steps the client may give a standing approval up to a stated amount per month; each payment still needs its evidence and two staff approvals. |
| RUL-12 | A listing is published only if its verification report is green and less than `[TO VERIFY]` days old. A failed check means no listing. |
| RUL-13 | A listing badge expires after `[TO VERIFY]` days or when monitoring raises an unresolved alert. |
| RUL-14 | Buyers always see the full report behind a listing. |
| RUL-15 | An open dispute freezes every release on the escrow, milestone or listing it is raised against. |
| RUL-16 | A full report is shared with a partner only with the client's recorded consent. |
| RUL-17 | Field visits to a plot flagged as disputed need a risk screen and at least two people. |
| RUL-18 | Each milestone's cost is re-priced in cedis against the dollar guide before release, and any change is shown to the client before approval. |
| RUL-19 | Every scope variation on a build is agreed in writing in the app before work starts. |
| RUL-20 | Only licensed professionals with a verified licence on file can sign their report section. |
| RUL-21 | Project fund money goes only to named, checked suppliers against invoices, never as cash to a person running the project. |
| RUL-22 | On every line, money is released only to a verified payee with a bank account in that payee's name: an institution, supplier, vendor, professional, or the seller or developer named in a purchase escrow. Haily never releases cash to a relative or to the client's representative. |
| RUL-23 | A carer or errand agent is paid only for visits or tasks confirmed by check-in evidence and by the family or the resulting document. |
| RUL-24 | Rent on a managed property is paid by the tenant to the owner's own account at the partner bank, never to Haily. |
| RUL-25 | Insurance is sold as the named licensed insurer's policy. Haily collects no premium into its own account and pays no claim. |
| RUL-26 | A professional's pay never depends on the verdict or outcome of their work. A red report pays the same as a green one; a failed inspection pays the same as a pass. |
| RUL-27 | Haily pays the professionals it contracts from its own operating account, out of its fee income. Client money held at the bank pays only the client's own payees: sellers, institutions, contractors, carers, suppliers, vendors and agencies. No path moves money between the two. |
| RUL-28 | The payee and the payee's account on an escrow or a held amount are fixed when its terms are agreed. A change needs the client's approval, approval by two Haily staff with release rights, a fresh identity check and account-name check of the new payee, and a cooling-off period of `[72 hours, TO VERIFY]` before any release to the new account. The cooling-off counts clock hours from the moment the last approval of the change is recorded. The rule applies to every payee, including a verified institution or supplier changing its own account, and to every escrow and held amount that pays it; each client whose escrow or held amount pays that payee approves the change for their own money, and releases to the new account wait until they do. Payee and bank details are never taken from a message, email or call; only through the payee verification flow. |
| RUL-29 | Money held at the bank is refunded only to the account it came from. If that account can no longer receive it, the refund to another account in the client's own name needs a fresh identity check of the client, the client's approval, two staff approvals and the cooling-off period of RUL-28. Fee refunds go back through the payment provider to the original payment method. |
| RUL-30 | Official searches and other registry results are requested through the registry's official channel from a Haily account, and the result is received by Haily directly from that channel (in Ghana, the Lands Commission online portal or its client service unit). A result handed over by a runner, seller, agent, client or anyone else is not evidence until Haily obtains the same result from the official channel. Where a registry has no remote channel, a Haily staff member confirms the result with the registry before it is used. |
| RUL-31 | The identity of every seller, grantor, consenting party and individual payee (every person who receives money from an escrow or held amount, and every carer, errand agent and contracted professional Haily pays) is verified, as is every person who signs for an organisation that sells or is paid, against the national identity system through an approved channel (in Ghana, the National Identification Authority's verification platform, directly or through a licensed provider). A photocopy, scan or photo of an identity card is never proof of identity. A party with no record in the national identity system is reported as unverified in the report, and no money is paid to them until they are verified. |
| RUL-32 | Each month a random sample of `[5%, TO VERIFY]` of released reports and of closed release conditions is re-checked, without notice, by a licensed professional who did not work on the case and has no link to it. The sample is drawn per country, with at least one item in any month that has items to sample. Until FR-RPT-012 is built, the sample is drawn and tracked by hand. |
| RUL-33 | Once the last approval of a release is recorded, the release instruction goes to the bank without a waiting period. Money is not held after approval to give a dispute window, because every check on a purchase happens before release. A share of the price is held back after release only where the escrow terms set one, with its own release condition (FR-ESC-020). |
| RUL-34 | Escrow money sits only in the partner bank's escrow account for the programme, one per currency and country, held by the bank as escrow agent and never in an account of Haily's. Each client has one Haily account per country inside it, with one pay-in reference and one balance per currency (FR-ESC-025). Inside the account, the bank keeps the free balance and each commitment (money set aside for one purchase, build, off-plan plan, project fund, event or repair, or for a purpose the client names, FR-ESC-029) apart, each with its own sub-ledger reference and its own confirmed balance (FR-ESC-026). A release or refund draws only on the confirmed balance of the line it is made from: a commitment's money pays only that commitment's payee, and never another commitment's. Money moves between the free balance and a commitment only by an instruction the bank confirms (FR-ESC-027). A seller's three-party agreement covers the commitment for that purchase, so the agreed price stays held for it. A line that accepts more than one currency has a reference and balance in each; a release is checked against the local-currency balance after any conversion for that release. A pilot may use one bank account per escrow instead, if the bank prefers. A deposit the bank credits to the wrong reference, and any money above an escrow's price, cannot be released from any escrow: only the bank's correcting entry changes a balance, Haily never moves money between escrows or between clients (a move inside one client's account between the free balance and a commitment is the only exception, FR-ESC-027), and money above the price is refunded to its source (RUL-29). |
| RUL-35 | Haily takes no margin on currency exchange. Before a client deposits, and again before a release or refund converts money, the client sees the reference rate and its source, the rate offered, the margin as a percentage, every fee, and the amount in local currency the payee will receive. Prices and payments to payees in each country follow its currency law: in Ghana, cedis (Foreign Exchange Act 2006, Act 723; Q-32). Any payment Haily receives from an exchange or transfer partner is disclosed to the client. Haily says "best rate" only when the day's comparison (FR-ESC-024) shows it: providers are ranked by the amount the payee receives after all fees, and only on a day when every provider in the comparison was collected. |
| RUL-36 | The client chooses when foreign currency is converted: on deposit, which is the default and fixes the local-currency amount, or at release. Holding foreign currency until release needs a buffer of `[TO VERIFY]`% above the local-currency amount due. A held amount with no price converts each payment when it is made, with no buffer. A shortfall at release blocks the release until the client tops up; if it is found when the instruction is due, the instruction is not sent, the release clock pauses and shows the shortfall, and the approvals stand for `[5 working days, TO VERIFY]`, after which the release needs approving again; anything unused is refunded to its source (RUL-29). Money converted on deposit and refunded to a foreign account is converted back at a quote the client accepts (RUL-35), or, if the client asks, paid in local currency to an account in their own name through the RUL-29 exception path. |
| RUL-37 | A client and an errand agent or carer contact each other through Haily only: in the task chat while a step or visit is under way (FR-CHT-001), otherwise through the case manager. A message carrying a phone number, bank or mobile money account details, a request to pay anyone directly, or offensive words is not sent. Haily never asks a client to pay an agent or carer directly. |
| RUL-39 | A land, building, off-plan or listing purchase is complete only when the buyer's documents are lodged for stamping and registration at the registry, and Haily has received the registry's acknowledgement through its official channel (RUL-30). Before the release, every party and consenting party has signed the indenture, and Haily's lawyer holds the original documents, never the seller or an agent. The lawyer lodges them within `[5 working days, TO VERIFY]` of the bank's confirmation of the release. Haily follows the registration until the registry issues the certificate or refuses it, and shows the client each step. Where the lawyer confirms it is allowed (Q-30), the escrow terms hold back `[TO VERIFY]`% of the price, released when the lodgement is acknowledged (RUL-33, FR-ESC-020). Stamp duty and registration fees are paid only to the official body that charges them (RUL-22). Where the law allows a caveat for the buyer (Q-38), it is lodged before the release. |
| RUL-40 | On a watched plot, any change found by a search, a site visit or a satellite comparison is shown to the client and the case manager on the day it is found, and the case manager opens an incident within `[1 working day, TO VERIFY]`. A change is a new application, registration, caveat or dealing at the registry, or, on the land, a missing or moved pillar, new building, clearing, digging, materials or people. Haily explains what it found and what the client can do. It does not act against anyone on the land without the client's instruction and a lawyer's advice, and every visit after such an alert follows RUL-17. |
| RUL-38 | Travel by public transport and shared taxi, which has no receipt, is paid as a fixed allowance from the country's fare table for the distance from the professional's last check-in that day to the job's site, never as an amount the professional states. A job with no check-in at its site earns no travel allowance. A ride-hailing trip or a hired taxi is paid at cost only under FR-PRO-012. |

## B8. Out of scope for this specification

- In-app chat between buyers and sellers in listings. Enquiries go through Haily. The only direct chat is the task chat with an errand agent or carer (FR-CHT-001).
- Automated legal advice or valuation.
- Lending or credit scoring.
- Phase 4 lines: vehicles, equipment, buying a business.

## B9. Open product questions

| ID | Question | Owner | Needed by |
|---|---|---|---|
| Q-01 | Which bank or escrow agent, and can it offer an API or a daily statement? | Founder | R1 start |
| Q-02 | Which payment provider for cards and mobile money? | Founder | R1 start |
| Q-03 | Which identity check provider? | Product lead | R1 start |
| Q-04 | How many days may pass between the fresh search and a release (RUL-07)? | Lawyer | R1 |
| Q-05 | How long does a listing badge stay valid (RUL-13)? | Lawyer, insurer | R2 |
| Q-06 | Does Act 1047 require a licence for listings? | Lawyer | Before R2 listings |
| Q-07 | Where must data be hosted under Act 843? | Lawyer | R1 start |
| Q-08 | Retention period for cases and consent videos | Lawyer, insurer | R1 |
| Q-09 | Share of contractors on iPhone. **Answered 7 November 2026:** both apps ship on iOS and Android | Operations | Closed |
| Q-10 | Listing fee and success fee levels | Founder | R2 |
| Q-11 | Which second location can hold backups and evidence copies within the data location rules? | Lawyer, product lead | R1 start |
| Q-12 | How does the bank recall a payment sent in error, and how much notice does it need of a change to the instruction format? | Founder | R1 |
| Q-13 | What happens when a client does not approve a milestone within the reminder period? | Founder, lawyer | R2 |
| Q-14 | What content goes in the field risk screen, and who may flag a plot as disputed? | Operations, lawyer | R1 |
| Q-15 | Which second and third countries, and when? **Answered 1 November 2026:** Nigeria from month 6, then Kenya from month 15 | Founder | Closed |
| Q-16 | Which institutions accept direct payment with an invoice or student reference? | Operations | R0 |
| Q-17 | Which insurer partners for health and funeral cover in each country, and what intermediary licence Haily needs? | Founder, lawyer | R2 |
| Q-18 | Does property management or errand work need a licence in each country? | Lawyer | R2 |
| Q-19 | How is a carer vetted and what does a care plan contain? | Operations | R2 |
| Q-20 | Pricing for each new line | Founder | R1, R2 |
| Q-21 | What data protection law and regulator apply in each new country, and what notification duties follow? | Lawyer per country | Each country's manual phase |
| Q-22 | What duty of care does Haily owe during care visits, how is a carer's own safety protected, and what insurance covers both? | Founder, lawyer, insurer | R2 |
| Q-23 | Do Apple and Google accept payment of Haily's fees through the payment provider inside the apps, as payment for real-world services? Working answer (17 November 2026): yes under Apple guideline 3.1.3(e) and Google Play's rule for physical services; the lawyer confirms `[TO VERIFY]`. | Product lead | Before R2 app submission |
| Q-24 | Does Google Play's financial features declaration, or Apple's rules for financial apps, require any licence or proof from Haily or its bank in each country? | Lawyer | Before R2 app submission |
| Q-25 | What withholding tax, registration and reporting apply when Haily pays contracted professionals in Ghana, Nigeria and Kenya? | Accountant, lawyer | R1 start; each country's manual phase |
| Q-26 | Which bank account and mobile money provider does Haily use to pay professionals, and do they accept a bulk payment file? | Founder | R1 start |
| Q-27 | In Kenya, does Haily compete with everyday diaspora spending apps such as Tulix (wallet and merchant vouchers, Nairobi) for family payments, or partner with one for day-to-day spending and keep to verified, high-value payments with proof? | Founder | Kenya manual phase |
| Q-28 | What is the legal basis for escrow in each country? In Ghana no Bank of Ghana directive licensing escrow agents was found (12 November 2026): must the partner bank act as escrow agent under a three-party agreement with the client and Haily, and does Haily's role as condition monitor need any payments licence? | Lawyer, partner bank | Before R1 escrow go-live |
| Q-29 | Can the partner bank give each client one account reference, keep each commitment inside it on its own sub-ledger, confirm moves between the free balance and a commitment, within one escrow account per currency, report each one's balance daily, and hold dollars or pounds until release? Who receives any interest on held money, and how does deposit insurance apply to each client's money in a shared escrow account? | Founder with partner bank | Before R1 escrow go-live |
| Q-30 | May part of a land price be held back after release until the buyer's registration is lodged at the Lands Commission, and if so what share and for how long? RUL-39 uses the answer. | Lawyer | Before R1 escrow go-live |
| Q-31 | Should sellers pay a success fee when a listed or checked plot sells? A success fee gives Haily a reason to push sales, against acting only for the buyer. The R0 test uses a fixed fee per plot checked and no success fee. If FR-PAY-007 keeps success fees, they must be flat and disclosed to buyers. | Founder, lawyer | Before F-19 starts |
| Q-32 | Under the Foreign Exchange Act 2006 (Act 723) and the Bank of Ghana's 2025 notice on foreign currency invoicing, may a seller price a plot in foreign currency for a non-resident buyer and receive it into a foreign currency account? Until answered, prices and payments to sellers are in cedis. | Lawyer | Before R1 escrow go-live |
| Q-33 | What written programme rate will the partner bank give Haily deals (margin over the reference rate, per currency and amount band)? Which licensed money transfer services can deliver into the escrow's cedi account, with what limits per transfer and what source-of-funds checks? | Founder with partner bank and transfer partners | Before R1 escrow go-live |
| Q-34 | Which candidate lines from diaspora habits come next: household bills paid directly, a family pot (several relatives paying into one held amount, each refund to its own source), home watch, a funeral package, a trip home bundle, repeat prescriptions and NHIS renewal, inheritance and family property, religious giving against proof, or farm watch? The last three also suit diasporas from other countries. The R0 survey (validation plan section 4b) informs the choice; each line then follows the gates. Land watch for plots is drafted as F-40 (v0.29); home watch for houses could extend it. | Founder | Day-90 review |
| Q-35 | Should the task chat add calls through the app with hidden numbers, and which provider in each country, at what cost per minute `[TO VERIFY]`? Left out of R2 by the founder on 3 December 2026. | Founder | After R2 launch |
| Q-36 | What trotro and shared taxi fares apply to each distance band in Greater Accra and the first districts outside it, how many bands, and who reviews the table and how often (proposed: each quarter and whenever official fares change)? Every amount is `[TO VERIFY]` until checked on the routes. | Operations lead | Before R2 launch |
| Q-38 | Under the Land Act 2020 (Act 1036), can a buyer lodge a caveat or caution against a plot once the escrow terms are agreed, so that no other dealing is registered before the buyer's own registration? Can it be lodged through the Lands Commission's online portal, what does it cost, and how is it removed if the purchase is cancelled? RUL-39 and FR-ESC-030 use the answer. | Lawyer | Before R1 escrow go-live |
| Q-39 | Can an owner be told by the Lands Commission when a search, application or dealing is made on their parcel? How soon after it is made does a dealing show in a search? Until answered, land watch relies on scheduled searches (FR-WCH-002). | Lawyer, operations lead | Before F-40 starts |
| Q-40 | How often should a watched plot be searched and visited, and at what price? Proposed: an official search every `[6 months, TO VERIFY]`, a site visit every `[3 months, TO VERIFY]`, and a satellite comparison each month where imagery allows. Price decided as plans on 10 December 2026: monthly or yearly with a setup fee (`docs/decisions/2026-12-10-land-watch-plans.md`); 18.99 USD a month and 193.70 USD a year (15% off twelve months), set 11 December 2026; the setup fee is still `[TO VERIFY]`. | Founder, operations lead | Before F-40 starts |
| Q-41 | Can the payment provider charge a client's saved card or mobile money each month for land watch, with their consent, and stop on request? Until it can, the client pays each month in the app after a reminder. | Founder, payment provider | Before automatic monthly charging |
| Q-37 | Who writes and checks the task chat word lists for each Ghanaian language: Twi (Asante and Akuapem), Fante, Ga, Ewe, Hausa and Ghanaian Pidgin? Proposed: two native speakers per language, each list tested against ordinary messages so that everyday words (such as "aboa", animal, or "twe", pull) are not blocked. The prototype has a short Twi seed list `[TO VERIFY]`; its Fante, Ga and Ewe lists are empty until native speakers write them. | Operations lead | Before R2 launch |

---

# Part C — Software Requirements (SRS)

## C1. System overview

Haily is one platform with four front ends over one core API:

1. **Client portal** (web, phone first) for clients abroad and at home: buyers, owners, family supporters, sellers, developers and project fund owners.
2. **Back office** (web) for operations, reviewers, professionals and administrators.
3. **Field app, Haily Field** (iOS and Android, from R2) for contractors, inspectors, runners, surveyors, carers and errand agents.
5. **Client app, Haily** (iOS and Android, from R2) for clients, family members and tenants, on the same API as the portal.
4. **Partner API** for banks and developers.

It integrates with an escrow bank, a payment provider, an identity check provider, map and satellite data sources, insurer partners, and messaging channels. Country is configuration throughout. Architecture is in document 02.

## C2. User roles

| Role | Can do | Cannot do |
|---|---|---|
| Client | Order, pay Haily fees, track own cases, escrows, projects; approve conditions and milestones; open disputes | See other clients' data; release money |
| Seller | Accept escrow terms; supply documents; list verified assets (R2); respond to disputes | See the buyer's personal data beyond what the deal needs |
| Developer | As seller, for many units; manage estates and off-plan stages | Choose the inspector |
| Case manager (Haily operations) | Run cases, assign tasks, chase, enter bank confirmations, prepare release instructions | Approve a release; confirm their own manual bank entry; edit locked text |
| Reviewer (Haily) | Review and approve reports, releases, fraud flags, disputes. Holds release rights | Approve a release they prepared, or be both approvers |
| Lawyer | Work assigned cases; sign the legal section; see their own payables, expenses and statements | See unassigned cases or other professionals' pay |
| Surveyor | Work assigned site visits; sign the surveyor's section; see their own payables, expenses and statements | See unassigned cases or other professionals' pay |
| Runner | Work assigned tasks; capture evidence; claim expenses with receipts | Sign sections; carry client money |
| Contractor | Submit milestone evidence for assigned projects | Choose the inspector; release |
| Inspector | Complete checklists for assigned inspections; see their own payables and statements | Work on a project where they have a conflict |
| Quantity surveyor | Upload bills of quantities and milestone splits for assigned projects | Approve releases |
| Client representative | Read-only view of a case or project the client shares (FR-ACC-008) | Approve anything; see other cases |
| Project runner | The person running a funded project: upload invoices, receipts and photos | Receive money; choose suppliers alone |
| Supplier | Receive direct payment from the bank against invoices; confirm deliveries | See the client's data beyond the order |
| Authority representative | View and confirm their authority's records (R3) | See case data unrelated to their records |
| Family member | Confirm a care visit or a delivery; see the parts of a case the client shares | Receive money; approve releases |
| Institution contact | Confirm an invoice and enrolment or treatment; receive payment to the institution's account | See the client's other activity |
| Carer or errand agent | Check in and out, complete plan items, upload evidence for assigned visits and tasks; errand agents see their own payables and statements | Receive money outside confirmed work; see unrelated clients |
| Tenant | See their agreement and rent record; report a repair | See the owner's other data |
| Insurer partner | Receive applications and premiums; return policy documents and claim outcomes | See clients who did not apply |
| Partner (API) | Query plot status for consented reports | See full reports without consent |
| Administrator | Configure users, roles, templates, prices, partners, countries | Release money; edit the audit log |

Release rights are a permission, not a role. Reviewers and senior staff named by the founder hold it. The two approvers of a release must be different people, and neither may be the person who prepared the instruction.

Payment rights are a separate permission for Haily's own payment runs to contracted professionals (FR-PRO-005). Senior staff named by the founder hold it. The approver of a run must be a different person from its preparer. Nobody who holds a contracted professional role may hold payment rights, and payment rights never allow a release of client money.

Every contracted professional, including quantity surveyors, sees only their own agreement, payables, expenses and statements. A case manager closes a runner's month on the last working day; a part month pays by working days at the agreed monthly fee. Pay for accepted work may be held only while a fraud or misconduct review is recorded against that work, with the reason shown to the professional, and is released or cancelled when the review closes. Withholding tax applies to fees, not to reimbursed expenses, unless a country's law says otherwise (Q-25).

## C3. Operating environment

- Web front ends work on the last two major versions of Chrome, Safari, Firefox and Edge, and on Android Chrome on devices with 2 GB of RAM.
- Both mobile apps run on Android 8.0 or later and iOS 15 or later `[TO VERIFY]`, on Android devices with 2 GB of RAM. They are distributed only through the Apple App Store and Google Play.
- Users may be on 3G connections with frequent drops.
- Primary language is English. Times are shown in the user's time zone and in Ghana time (GMT).
- "Working days" means Monday to Friday excluding Ghana public holidays, from a holiday calendar the administrator maintains.
- Currencies: Ghana cedi (GHS) and US dollar (USD) in R1; GBP, EUR and CAD shown as guides; Nigerian naira (NGN) when Nigeria opens; Kenyan shilling (KES) when Kenya opens.

## C4. Functional requirements

Each requirement uses "shall". Priority and release follow the conventions above. "Source" points to the business requirement or rule it serves.

### C4.1 Accounts and identity (ACC)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-ACC-001 | The system shall let a person sign up with an email address and a mobile number, both verified by one-time code. | Must | R1 | BR-01 |
| FR-ACC-002 | The system shall let users sign in with email or phone and a password, or with a one-time code, then the second factor where FR-ACC-003 or FR-ACC-015 applies. A one-time code sent to the phone never signs in a client whose second factor is that phone: they use the password. A forgotten password is reset inside the apps and the portal. | Must | R1 | BR-01 |
| FR-ACC-003 | The system shall require multi-factor authentication for all Haily staff, professionals, administrators and any user who approves a release. Staff, professionals and anyone holding release or payment rights use an authenticator app (or an approval key, FR-ACC-014), never an SMS code. Clients use a code sent by SMS (FR-ACC-015), an approval key in the phone apps, or an authenticator app if they set one up. | Must | R1 | BR-15 |
| FR-ACC-004 | The system shall run an identity check on a client before a report is released or an escrow is opened, using the identity check provider or a manual document check. A manual check never replaces the national identity check of a seller, grantor, consenting party or payee (FR-ACC-013). | Must | R1 | BR-05 |
| FR-ACC-005 | The system shall store each professional's licence number, licence body and expiry date, and block signing when the licence is expired or unverified. | Must | R1 | RUL-20 |
| FR-ACC-006 | The system shall let an administrator invite staff, professionals, contractors and inspectors and assign roles, and let a case manager invite a seller to accept escrow terms and supply documents for a named case. | Must | R1 | BR-03 |
| FR-ACC-007 | The system shall enforce role-based access so each user sees only the cases, projects and listings assigned to them, owned by them, or within their operational scope. Case managers and reviewers see the work of their country and team. | Must | R1 | BR-15 |
| FR-ACC-008 | The system shall let a client name a representative in the home country with limited, read-only access to a case or project. | Should | R1 | BR-01 |
| FR-ACC-012 | The system shall let a client add family members, properties and institutions to their account and see everything running at home in one dashboard. | Should | R1 | BR-17 |
| FR-ACC-009 | The system shall lock an account after 5 failed sign-in attempts for 15 minutes and notify the user. | Must | R1 | BR-15 |
| FR-ACC-010 | The system shall let users manage notification preferences and their preferred channel. | Should | R1 | BR-01 |
| FR-ACC-011 | The system shall let a developer, seller, institution or insurer create an organisation account with several users. | Should | R2 | BR-10, BR-17 |
| FR-ACC-013 | The system shall verify the identity of each seller, grantor, consenting party and individual payee against the national identity system through IF-03, store the result, its reference and time but never biometric data, block payee verification while a check is missing or failed, and block report release while a check is missing or pending. A failed check is not hidden: it is reported as a finding in the report. | Must | R1 | RUL-31, BR-05 |
| FR-ACC-014 | The system shall let a person with an authenticator, or a client whose second factor is an SMS code (FR-ACC-015), register an approval key for each phone, so the phone apps can use Face ID or a fingerprint instead of typing a code for an approval's step-up. The phone keeps the private key, readable only after the biometric where the platform allows it; Haily stores only the public key and never biometric data. Registering a key needs the authenticator code or an SMS code, entered then or in the last 5 minutes, and never an SMS code while SMS approvals are paused. A step-up with the key signs a random one-time challenge that expires after 2 minutes; it counts exactly as a code step-up (5 minutes, every approval) and is recorded on the approval as the method `device_biometric`. The system shall refuse a wrong signature, a used or expired challenge, a revoked key and another person's key; let the person list and revoke their phones; revoke every key on a password reset, a suspension, an account closure, a new mobile number or the authenticator switched off, but not on an account lock (anyone who knows the email address could cause one); and audit each registration, revocation and step-up. When the biometric is unavailable, not set up, or cancelled three times, the app falls back to the code: the authenticator's if the person has one, else an SMS code. In a browser (the client app on the web, v0.31) the approval key is a passkey (WebAuthn) on that device: platform authenticator only, user verification required, made and used only on an origin Haily serves the app from; the browser signs the challenge and the step-up counts and is recorded exactly as above. Once an approval is confirmed with the key, no code is asked for. | Should | R2 | FR-ACC-003, BR-15 |
| FR-ACC-015 | The system shall let a client (role CL and the client side: family members, tenants, representatives) whose mobile number is confirmed use a 6-digit code sent by SMS as the second factor, at sign-in and for an approval's step-up on the website or where no approval key is available. A code is random, works for 5 minutes and once, allows 5 tries before a new code is needed, and is stored only as a hash; at most 3 codes are sent in 10 minutes and 10 a day `[TO VERIFY]`. The text follows the content policy (no amounts, no account numbers) and says "Do not share this code. Haily will never call you for it." A step-up with an SMS code counts as any other (5 minutes, every approval) and is recorded as the method `sms_code`. The system shall refuse SMS codes for staff (CM, RV, AD, AN, DPO, SUP) and anyone holding RR or PY, in the service and in the database; pause SMS approvals for 72 hours after the mobile number changes and when the SIM-swap check of the mobile network reports a recent swap `[TO VERIFY provider]`, telling the client why and until when (Face ID or an authenticator still work); confirm a new number with the password and a code sent to it; require both the email code and an SMS code to reset the password of a client whose second factor is SMS; and audit every send, step-up and refusal. The authenticator app stays available to any client who prefers it. | Must | R1 | BR-15, FR-ACC-003 |
| FR-ACC-016 | The system shall let a client choose the currency in which amounts are shown as a guide beside the home currency: by default the currency configured for their country of residence (FR-ADM-005), or another currency with a published guide rate (FR-ADM-002), or none. A currency with no published guide rate is not offered. A guide is never a quote or a conversion (RUL-35): payees are paid, and approvals are shown first, in the home currency. | Should | R1 | BR-01, RUL-35 |

### C4.2 Orders and leads (ORD)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-ORD-001 | The system shall let a client order a verification for a plot or building by entering locality, plot number, site plan reference, Ghana Post GPS address if known, seller name and contact, and uploading the site plan and any documents. | Must | R1 | BR-01 |
| FR-ORD-002 | The system shall offer the tiers configured by an administrator (diaspora standard, local standard, rush, extra plot same seller) and show the price before payment. Card payments are charged in USD and mobile money in GHS; GBP, EUR and CAD are shown as guides only. | Must | R1 | BR-01 |
| FR-ORD-003 | The system shall show the scope statement and terms before payment and record the client's acceptance with time and version. | Must | R1 | RUL-04 |
| FR-ORD-004 | The system shall create a case only after payment is confirmed, or after a case manager records an offline payment with proof. | Must | R1 | BR-01 |
| FR-ORD-005 | The system shall record the lead source of every order (association, webinar, referral, remittance partner, other). | Should | R1 | BR-16 |
| FR-ORD-006 | The system shall apply referral codes and record the referral reward owed. | Could | R1 | BR-16 |
| FR-ORD-007 | The system shall let a client order an extra inspection on a project at the configured price. | Should | R2 | BR-08 |

### C4.3 Payments for Haily fees (PAY)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-PAY-001 | The system shall take payment of Haily's own fees by international card and Ghana mobile money through the payment provider. | Must | R1 | BR-01 |
| FR-PAY-002 | The system shall never store full card numbers. | Must | R1 | BR-15 |
| FR-PAY-003 | The system shall issue a receipt for every fee payment, by email and in the portal. | Must | R1 | BR-01 |
| FR-PAY-004 | The system shall record refunds with a reason and an approver. | Should | R1 | BR-01 |
| FR-PAY-005 | The system shall keep fee payments completely separate from escrowed money, and shall offer no function to accept purchase, construction or project money. | Must | R1 | RUL-01 |
| FR-PAY-006 | The system shall reconcile provider settlements against orders daily and list mismatches for a case manager. | Should | R1 | BR-16 |
| FR-PAY-007 | The system shall invoice sellers for listing fees and, if Q-31 allows them, success fees. | Should | R2 | BR-10, Q-31 |
| FR-PAY-008 | The system shall refund fees only through the payment provider to the original payment method. A fee recorded as paid offline (FR-ORD-004) or by bank transfer is refunded only to the account it came from. If the original method or account can no longer receive it, the refund follows the RUL-29 exception path. | Must | R1 | RUL-29 |

### C4.4 Verification case workflow (CASE)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-CASE-001 | The system shall create each case from a case template for the product line (land, building) and country. | Must | R1 | BR-03 |
| FR-CASE-002 | The system shall create the template's steps as tasks, each with an owner role, required evidence and a target duration. Land steps: intake, searches lodged, site visit, overlay checks, consent meeting, search results, legal review, second review, release. | Must | R1 | BR-03 |
| FR-CASE-003 | The system shall let a case manager assign each task to a named person and set or change its due date with a reason. | Must | R1 | BR-03 |
| FR-CASE-004 | The system shall not let a task be marked done until its required evidence is attached. | Must | R1 | BR-06 |
| FR-CASE-005 | The system shall show case managers a queue of cases and tasks sorted by due date, with overdue items highlighted. | Must | R1 | BR-03 |
| FR-CASE-006 | The system shall let assigned professionals and runners see and complete their tasks on a phone browser. | Must | R1 | BR-03 |
| FR-CASE-007 | The system shall record a client-facing status message at each step, written in plain language from a template, with the date and the next expected date. | Must | R1 | BR-01 |
| FR-CASE-008 | The system shall let a case manager request documents from the client and show the request in the client's tracker. | Must | R1 | BR-03 |
| FR-CASE-009 | The system shall require a risk screen before any site visit and block assignment of fewer than two people to a plot flagged as disputed. | Must | R1 | RUL-17 |
| FR-CASE-010 | The system shall let field staff log a safety incident from the case, held in a restricted incident log. | Must | R1 | RUL-17 |
| FR-CASE-011 | The system shall record the cost of each case by item (lawyer, surveyor, runner, fees, travel). | Should | R1 | BR-16 |
| FR-CASE-012 | The system shall support case pause, cancellation and refund with reasons. | Should | R1 | BR-03 |
| FR-CASE-013 | The system shall support a building case template with extra steps: building permit check, structural inspection, occupancy and tenancy check, property rates and utility bills check. | Should | R1 | BR-07 |
| FR-CASE-014 | The system shall support a fresh-search case type that repeats the Lands Commission search and a site check on a previously verified asset. | Must | R1 | RUL-07 |
| FR-CASE-015 | The system shall let a client message Haily inside a case and keep the thread with the case. | Should | R1 | BR-01 |
| FR-CASE-017 | The system shall open a registration case when the bank confirms the main release of a land, building or listing purchase (the price paid to the seller; a held-back share follows the registry's acknowledgement), or the last stage release of an off-plan purchase. Its steps are: originals complete and held by Haily's lawyer, lodged for stamping and registration, registry acknowledgement, registry queries answered, certificate issued, and certificate handed over. Each registry result follows FR-CASE-016. | Must | R1 | RUL-39, BR-24 |
| FR-CASE-018 | The system shall alert the case manager when the lodgement is not acknowledged within `[5 working days, TO VERIFY]` of the release confirmation, or a registration step passes its target duration, and shall tell the client about the delay in plain language. | Must | R1 | RUL-39, BR-24 |
| FR-CASE-016 | The system shall record for each official search the registry channel, the Haily account and staff member that submitted it, the registry's reference, and the result as received from that channel; and shall not accept a result uploaded by a runner, seller, agent or client as the evidence for a search task. A copy handed in by anyone is kept marked unverified and compared with the official result; any difference opens an incident. | Must | R1 | RUL-30, BR-06 |

### C4.5 Report builder (RPT)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-RPT-001 | The system shall build each report from the versioned template in `docs/operations/verification-report-template.md`, with sections 1 to 14 in order. | Must | R1 | BR-02 |
| FR-RPT-002 | The system shall let the owner of each section enter findings, attach evidence and choose a section verdict of red, amber or green. | Must | R1 | BR-02 |
| FR-RPT-003 | The system shall compute the allowed overall verdict and block green if any section from 4 to 10 is red. | Must | R1 | RUL-02 |
| FR-RPT-004 | The system shall insert the scope and limitation statement from a locked, versioned text block. | Must | R1 | RUL-04 |
| FR-RPT-005 | The system shall let the lawyer sign the legal section and the surveyor sign the surveyor's section, each with name, licence number and time. | Must | R1 | RUL-20 |
| FR-RPT-006 | The system shall require approval by the signing lawyer and by a second Haily reviewer who is a different person before release. | Must | R1 | RUL-03 |
| FR-RPT-007 | The system shall generate a PDF of the released report, compute its SHA-256 hash and store both. | Must | R1 | BR-06 |
| FR-RPT-008 | The system shall let anyone with a report reference and PDF check that the PDF matches the stored hash. | Should | R1 | BR-06 |
| FR-RPT-009 | The system shall record release conditions in section 11 as structured items that can be copied into an escrow. | Must | R1 | BR-05 |
| FR-RPT-010 | The system shall never change a released report. A correction creates a new version with a reason, and the client is notified. | Must | R1 | BR-02 |
| FR-RPT-011 | The system shall produce an anonymised version of a report for case studies only when the client's written consent is on file. | Could | R1 | BR-15 |
| FR-RPT-012 | The system shall each month select at random the share of released reports and closed release conditions set in RUL-32, assign each re-check to a licensed professional with no link to the case, and record the result. A failed re-check opens an incident, notifies the client of any correction, and freezes releases on affected open escrows. | Should | R1 | RUL-32, BR-02 |

### C4.6 Geospatial checks and monitoring (GEO)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-GEO-001 | The system shall store plot boundaries as polygons from surveyor coordinates or a digitised site plan. | Must | R1 | BR-04 |
| FR-GEO-002 | The system shall check a plot polygon against overlay layers (government acquisitions, road reserves, wetlands, flood zones, known dispute areas, planning zones) when the polygon is saved, and record each result with the layer version. | Must | R1 | BR-04 |
| FR-GEO-003 | The system shall flag a plot as inside, near (within a configurable buffer) or clear of each layer, and propose the section 7 verdict. | Must | R1 | BR-04 |
| FR-GEO-004 | The system shall let an administrator upload and version overlay layers. | Must | R1 | BR-04 |
| FR-GEO-005 | The system shall check a new plot against all previously verified plots and flag overlaps. | Should | R1 | BR-04 |
| FR-GEO-006 | The system shall attach a satellite image of the plot with the boundary drawn to each report. | Should | R1 | BR-02 |
| FR-GEO-007 | The system shall compare new satellite imagery of listed and active plots on a schedule and alert when new structures or clearing appear. Each new image is compared with the image taken when watching began, which moves only when a person resolves an alert, so a change made a little at a time still adds up. The change of the plot is measured against the change of a ring of land around it, so a change of season or haze across the whole area is not an alert. A plot has at most one open alert at a time. | Could | R2 | RUL-13 |
| FR-GEO-008 | The system shall convert between Ghana Post GPS addresses and coordinates where the service allows `[TO VERIFY]`. | Could | R1 | BR-04 |

### C4.7 Escrow tracking (ESC)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-ESC-001 | The system shall create an escrow record with parties, asset, agreed price, currency, bank reference and the release conditions copied from the report. | Must | R1 | BR-05 |
| FR-ESC-002 | The system shall record each party's acceptance of the escrow terms with time and terms version. | Must | R1 | BR-05 |
| FR-ESC-003 | The system shall show the client the bank's payment instructions for their one Haily account (FR-ESC-025) and never Haily's own account details. A commitment has no pay-in details of its own. | Must | R1 | RUL-01 |
| FR-ESC-004 | The system shall record deposit and release confirmation from the bank's API, statement file or a manual entry. A manual entry needs the bank's confirmation attached and a check by a second staff member. | Must | R1 | BR-05 |
| FR-ESC-005 | The system shall let a case manager close each condition by attaching the evidence that satisfies it. | Must | R1 | BR-05 |
| FR-ESC-006 | The system shall block a release instruction while any condition of that release is open, the client has not approved, the fresh search is missing or out of date (purchases only, RUL-07), or (from R2) a dispute is open. | Must | R1 | RUL-06, RUL-07, RUL-15 |
| FR-ESC-007 | The system shall require approval of a release instruction by two different staff with release rights, using multi-factor authentication. | Must | R1 | RUL-05 |
| FR-ESC-008 | The system shall generate the release instruction in the format agreed with the bank, record both approvers in it, sign it with a key held in a key management service, and send it by the channel agreed with the bank `[TO VERIFY]`. | Must | R1 | BR-05 |
| FR-ESC-009 | The system shall record the bank's release confirmation and show it to all parties. | Must | R1 | BR-05 |
| FR-ESC-010 | The system shall support partial releases against milestones, stages, visits or tasks for construction, off-plan, project fund, care, errand, property repair and event escrows. | Must | R2 | BR-08, BR-09, BR-18, BR-19, BR-20 |
| FR-ESC-014 | The system shall support the free balance of the client's account (FR-ESC-025), from which several small releases are made over time, with a running statement to the client built only from bank-confirmed events, for institution payments, care visits, errands and insurance premiums. Each release names a verified payee; the client approves first, then two staff. | Must | R1 | BR-17 |
| FR-ESC-015 | The system shall block any release to a payee whose bank account name does not match the verified payee. The account name comes from the bank's name check where offered `[TO VERIFY]`, otherwise from a bank letter checked by a second staff member. No user may override a mismatch. | Must | R1 | RUL-22 |
| FR-ESC-011 | The system shall import the bank's daily statement file and match lines to escrows, listing unmatched lines. | Should | R2 | BR-05 |
| FR-ESC-012 | The system shall integrate with the bank's API for deposit and release status where available. | Could | R2 | BR-05 |
| FR-ESC-013 | The system shall support cancellation and refund instructions with the same two-person approval. | Must | R1 | RUL-05 |
| FR-ESC-016 | The system shall change a payee or payee account on an agreed escrow or held amount only through the payee verification flow: client approval, two staff approvals with release rights, fresh identity and account-name checks of the new payee, and a notice to the client on a second channel; and shall block any release to the new account until the cooling-off period ends. | Must | R1 | RUL-28, RUL-22 |
| FR-ESC-017 | The system shall record the source account of every deposit from the bank's confirmation, and shall address refund instructions only to that account unless the RUL-29 exception path is complete. A deposit whose confirmation shows no source account (for example cash at a branch or some remittance routes) is refunded only through that exception path. A deposit through a transfer partner is refunded back through that partner to the sender where the partner supports returns, otherwise through the exception path to an account in the client's own name. | Must | R1 | RUL-29, IF-15 |
| FR-ESC-018 | The system shall start a release clock when the last condition of a release closes, show it to case managers, send the release instruction on the working day the last approval is recorded, and alert when the instruction is not sent that day or the bank has not confirmed payment within the target in NFR-PERF-06. | Must | R1 | RUL-33, NFR-PERF-06 |
| FR-ESC-019 | The system shall keep the balance of each line of a client's account (the free balance and each commitment) from bank-confirmed events only, under its reference at the bank, and shall block any release, refund or move larger than that line's confirmed balance. The account's balance is the sum of its lines. | Must | R1 | RUL-34, RUL-01 |
| FR-ESC-020 | The system shall support a held-back share of a release, set in the escrow terms, released on its own later condition with the same approvals as any release. | Could | R1 | RUL-33, Q-30 |
| FR-ESC-021 | The system shall show the client the deposit routes into their Haily account (its foreign currency and local-currency accounts at the bank, and approved transfer partners into the local-currency account; in Ghana, cedis), each with its rate, margin, fees, limits and the estimated local-currency amount delivered for the client's amount. For a transfer from the client's own bank, whose rate Haily cannot know, the figures are shown as an estimate and marked as not checked by Haily. | Must | R1 | RUL-35, IF-15 |
| FR-ESC-022 | The system shall record the client's conversion choice (on deposit or at release) and, for conversion at release, the buffer required; block a release while the converted amount is short of the amount due; and refund any unused amount to its source. | Must | R1 | RUL-36, RUL-29 |
| FR-ESC-023 | The system shall record each quote the client accepts, with the reference rate and its source, the rate, the margin, the fees, the time and the expected amount, and compare it with the bank's confirmed conversion, or, on a transfer partner route, the amount delivered with the partner's quote; a conversion outside the agreed programme margin, or a delivery short of the quote, raises an alert. A quote holds for `[15 minutes, TO VERIFY]` and uses a reference rate published that working day. Reference rates for quotes are separate from the exchange-rate guides used for prices and milestone costs (FR-ADM-002, RUL-18). | Must | R1 | RUL-35 |
| FR-ESC-025 | The system shall keep one Haily account per client per country at the partner bank, with one set of pay-in details (the bank's programme account for each currency and the client's one reference) and one balance shown as "Held at the bank for you", with a line per currency where the client pays in more than one. Every deposit lands in the account's free balance. The balance is a mirror of what the bank reports and is never edited. | Must | R1 | RUL-34, RUL-01, decision 2026-11-17 |
| FR-ESC-026 | The system shall hold every purchase, construction, off-plan, project fund, event and repair escrow as a commitment inside the client's account, keeping its parties, terms, acceptances, conditions, locked payees, freezes and releases, and showing the client what is set aside for it, what is paid out and what is still to set aside. | Must | R1 | RUL-34, RUL-28, decision 2026-11-17 |
| FR-ESC-027 | The system shall let the client set money aside for a commitment from the free balance by an instruction to the bank. The client approves it with their second factor (RUL-11); no staff approve it because nobody is paid. It may not exceed the free balance's confirmed money or what the commitment still needs, where it has a price or a target. The commitment counts it only when the bank confirms the move. | Must | R1 | RUL-34, RUL-11, decision 2026-11-17 |
| FR-ESC-028 | The system shall refund a cancelled commitment's money to the source account of the client's deposits (RUL-29) with two staff approvals, unless the client chooses, with their second factor, to keep it in their account's free balance. Nobody else can make that choice. | Must | R1 | RUL-29, decision 2026-11-17 |
| FR-ESC-029 | The system shall let the client create a commitment of their own inside their account, with a name they choose, a purpose from the country's list (for example household bills, school fees, medical, event, building, emergencies) and an optional target amount and date. It starts with no payee. Its money pays only payees the client adds to it, each verified (RUL-22) and locked once added (RUL-28), and every release needs the client's approval and two staff approvals (RUL-11). The client may move its money back to the free balance with their second factor while no release from it is waiting; no staff approve the move because nobody is paid. Closing it follows FR-ESC-028. | Should | R2 | RUL-34, RUL-22, decision 2026-12-03 |
| FR-ESC-030 | The system shall add these release conditions to every land, building, off-plan or listing purchase escrow: the indenture is signed by every party and consenting party, and Haily's lawyer holds the original documents. Once Q-38 confirms a caveat is allowed, a further condition is that the buyer's caveat is on record. Where the escrow terms set a held-back share under RUL-39, its release condition is the registry's acknowledgement of the lodgement. | Must | R1 | RUL-39, RUL-06, BR-24 |
| FR-ESC-024 | The system shall collect each working day the rates of the bank's programme rate and at least `[3, TO VERIFY]` other providers for the client's corridors, store them, and show the comparison to clients and staff. | Should | R1 | RUL-35, IF-14 |

### C4.8 Evidence store (EVD)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-EVD-001 | The system shall store every uploaded file with its SHA-256 hash, uploader, device if any, capture time, server time, position if any, and the case, project or listing it belongs to. | Must | R1 | BR-06 |
| FR-EVD-002 | The system shall never overwrite or silently delete evidence. Deletions follow retention rules and are logged. | Must | R1 | BR-06 |
| FR-EVD-003 | The system shall serve evidence only through signed links that expire within 15 minutes. | Must | R1 | BR-15 |
| FR-EVD-004 | The system shall create resized previews of images and compressed previews of video for slow connections. | Must | R1 | C-08 |
| FR-EVD-005 | The system shall scan uploads for malware and reject unsafe files. | Must | R1 | BR-15 |
| FR-EVD-006 | The system shall mark each item as app-captured (with a verified device signature) or uploaded. | Must | R2 | RUL-08 |

### C4.9 Field app (MOB)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-MOB-001 | The field app, on iOS and Android, shall let contractors, inspectors, runners, surveyors, lawyers, quantity surveyors, carers and errand agents sign in and see only their assigned projects, cases and tasks. | Must | R2 | BR-08 |
| FR-MOB-002 | The app shall capture photos and video with its own camera only, and block gallery and file uploads for evidence. | Must | R2 | RUL-08 |
| FR-MOB-003 | The app shall record GPS position and accuracy at capture and warn when the position is more than a configured distance from the plot boundary. | Must | R2 | BR-08 |
| FR-MOB-004 | The app shall hash each file at capture and sign the hash, position and device time with a key held in the phone's hardware-backed keystore (Android Keystore or the iOS Secure Enclave), registered with the platform's attestation service (Play Integrity or App Attest). | Must | R2 | BR-06 |
| FR-MOB-005 | The app shall work offline: capture, fill checklists and queue submissions, and upload when a connection returns. The queue shall survive the app being closed or the phone restarting. | Must | R2 | C-08 |
| FR-MOB-006 | The app shall show the required evidence list for the chosen milestone and block submission until each item is attached. | Must | R2 | BR-08 |
| FR-MOB-007 | The app shall give inspectors the checklist for the milestone and let them record pass, pass with defects (each defect with photos and a value) or fail. | Must | R2 | RUL-09 |
| FR-MOB-008 | The app shall compress photos and cap video length and resolution, keeping originals on the device until the server confirms receipt. | Must | R2 | C-08 |
| FR-MOB-009 | The app shall encrypt stored evidence on the device and remove it after the server confirms receipt. | Must | R2 | BR-15 |
| FR-MOB-010 | The app shall let runners, surveyors, carers and errand agents capture evidence for case tasks, visits and errands the same way. | Should | R2 | BR-06, BR-18, BR-20 |
| FR-MOB-012 | The app shall support check-in and check-out at a registered address with GPS position, for care visits and inspections. | Must | R2 | RUL-23 |
| FR-MOB-011 | The server shall verify each signature, record the server time and flag: position outside the plot buffer, a device-to-server time gap above the configured value, capture before the previous milestone passed, a hash already seen on another project, and image metadata that does not match the registered device. A reviewer shall be able to revoke a device key, which re-flags all evidence it signed for review. | Must | R2 | BR-08 |

### C4.9a Client mobile app (APP)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-APP-001 | The client app, on iOS and Android, shall offer the client features of the portal: home dashboard, orders, case tracking, reports and fingerprint check, escrow and invoice approvals, statements, messages and settings, on the same API and rules. | Must | R2 | F-36 |
| FR-APP-002 | The client app shall send push notifications for status changes, requests and approvals, following the user's channel preferences and FR-NTF-004's limits on content. | Should | R2 | BR-01, FR-NTF-004 |
| FR-APP-003 | The client app shall allow biometric unlock, and Face ID or a fingerprint as the second factor for approvals through this phone's approval key (FR-ACC-014). Unlocking the app alone is never the second factor: every approval still needs a fresh step-up, with the approval key after the biometric, or with an SMS code (FR-ACC-015) or the authenticator code. | Should | R2 | FR-ACC-003, FR-ACC-014, FR-ACC-015 |
| FR-APP-004 | Both apps shall let a user delete their account from inside the app, subject to legal holds and the retention rules in C5.2, and say plainly what is kept and why. | Must | R2 | C-14, FR-DPR-004 |
| FR-APP-005 | The client app shall take Haily's fees through the payment provider inside the app (card or mobile money), as payment for real-world services. It shall never offer an in-app purchase for them, never send the user to the web to pay, and never take purchase, construction or project money. | Must | R2 | AS-14, RUL-01, `docs/decisions/2026-11-17-in-app-everything.md` |
| FR-APP-006 | Both apps shall check for a minimum supported version at start and ask the user to update when theirs is too old, without losing queued evidence. | Must | R2 | C-14, FR-MOB-005 |

### C4.10 Construction, off-plan and buildings (BLD)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-BLD-001 | The system shall let a client create a construction project on a verified plot. | Must | R2 | BR-08 |
| FR-BLD-002 | The system shall let a quantity surveyor upload a bill of quantities and set the milestone split from the standard schedule (mobilisation, foundation, blocks, lintel, roof, finishing, handover and retention). | Must | R2 | BR-08 |
| FR-BLD-003 | The system shall keep a panel of vetted contractors and inspectors with their documents, status and track record. | Must | R2 | BR-08 |
| FR-BLD-004 | The system shall assign an inspector who has no recorded link to the contractor, and block a conflicted assignment. | Must | R2 | RUL-10 |
| FR-BLD-005 | The system shall route each milestone through: submitted, evidence checked, inspection scheduled, inspected, client approved, release approved, released. | Must | R2 | BR-08 |
| FR-BLD-006 | The system shall hold back the defect value on a pass with defects and release it when the defect is closed with evidence. | Must | R2 | RUL-09 |
| FR-BLD-007 | The system shall re-price each milestone in cedis against the dollar guide before release and show any change to the client for approval. | Must | R2 | RUL-18 |
| FR-BLD-008 | The system shall record scope variations agreed in writing by client and contractor before the work. | Must | R2 | RUL-19 |
| FR-BLD-009 | The system shall show the client a build dashboard: budget against actual, milestone status, photo timeline, inspector results and payments. | Must | R2 | BR-08 |
| FR-BLD-010 | The system shall remove a contractor from the panel and freeze their releases when they submit evidence for work not done, after a reviewer confirms. | Must | R2 | BR-12 |
| FR-BLD-011 | The system shall support off-plan purchases: verify the developer's title, permits and company; hold stage payments; release each stage against app evidence and an inspector. | Should | R2 | BR-09 |
| FR-BLD-012 | The system shall hold the retention for the defects period and release it when the inspector confirms all defects closed. | Must | R2 | BR-08 |
| FR-BLD-013 | The system shall let Haily order bulk materials for a build, pay suppliers from the held funds through the bank, and show deliveries on the dashboard. | Could | R3 | BR-08 |

### C4.11 Project funds (PRJ)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-PRJ-001 | The system shall let a client create a project with a budget, stages, the person running it and named suppliers. | Should | R2 | BR-09 |
| FR-PRJ-002 | The system shall run identity and background checks on the person running the project and on each supplier before money is accepted at the bank. | Should | R2 | BR-09 |
| FR-PRJ-003 | The system shall release money only to checked suppliers against an invoice, with the stage confirmed by receipts, photos and, where configured, a visit. | Should | R2 | RUL-21 |
| FR-PRJ-004 | The system shall apply enhanced anti-money-laundering checks to project funds above a configurable amount. | Should | R2 | BR-09 |
| FR-PRJ-005 | The system shall show in every project agreement that Haily gives no investment advice and guarantees no returns. | Must | R2 | BR-09 |

### C4.12 Verified listings (LST)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-LST-001 | The system shall let a seller or developer submit a plot, building, estate or off-plan unit for listing and pay the listing fee. | Should | R2 | BR-10 |
| FR-LST-002 | The system shall publish a listing only when its verification report is green and within the validity period. | Must | R2 | RUL-12 |
| FR-LST-003 | The system shall show on each listing the "Haily Verified" badge, the date of the checks and a link to the full report. | Must | R2 | RUL-14 |
| FR-LST-004 | The system shall let buyers search and filter listings by region, locality, price, size, type and verification date, and view them on a map. | Should | R2 | BR-10 |
| FR-LST-005 | The system shall let a buyer enquire about or reserve a listing, which starts a fresh search and an escrow. | Should | R2 | BR-10 |
| FR-LST-006 | The system shall expire the badge after the validity period and suspend the listing on an unresolved monitoring alert. | Must | R2 | RUL-13 |
| FR-LST-007 | The system shall mark a listing as sold when its escrow releases and invoice the success fee. | Should | R2 | BR-10 |
| FR-LST-008 | The system shall let a reviewer remove a listing and its seller for misconduct, with a reason. | Must | R2 | BR-12 |
| FR-LST-009 | The system shall let families and stools list plots through the records module. | Could | R3 | BR-13 |
| FR-LST-010 | Listing pages shall be indexable by search engines and load in under 3 seconds on 3G. | Should | R2 | BR-10 |

### C4.13 Track records and ratings (RAT)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-RAT-001 | The system shall compute a track record for each seller, developer, contractor, surveyor and inspector from completed deals, milestone outcomes, disputes and timeliness. | Should | R2 | BR-12 |
| FR-RAT-002 | The system shall let a client rate a completed case, deal or milestone from 1 to 5 with an optional comment. | Should | R2 | BR-12 |
| FR-RAT-003 | The system shall show track records on listings and when a client chooses a contractor. | Should | R2 | BR-12 |
| FR-RAT-004 | The system shall let a reviewer hide an abusive comment with a reason, without changing the rating. | Should | R2 | BR-12 |

### C4.14 Disputes (DSP)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-DSP-001 | The system shall let a party to an escrow, milestone or listing open a dispute with a reason and evidence. | Must | R2 | BR-12 |
| FR-DSP-002 | The system shall freeze every release linked to an open dispute. | Must | R2 | RUL-15 |
| FR-DSP-003 | The system shall set deadlines for each step: response 5 working days, evidence 10 working days, decision 10 working days (assumptions). | Must | R2 | BR-12 |
| FR-DSP-004 | The system shall record the decision, reasons and decider, and notify all parties. | Must | R2 | BR-12 |
| FR-DSP-005 | The system shall let a reviewer refer a dispute to external mediation and record the outcome. | Should | R2 | BR-12 |

### C4.15 Partner API (PTR)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-PTR-001 | The API shall let an authenticated partner submit a plot reference or coordinates and receive: no report, report in progress, or the verdict and date of the latest report. | Should | R2 | BR-11 |
| FR-PTR-002 | The API shall return the verdict and date only if the client has consented to sharing with that partner, and the full report only with specific consent. | Must | R2 | RUL-16 |
| FR-PTR-003 | The API shall let a partner order a new verification on behalf of a consenting client. | Could | R2 | BR-11 |
| FR-PTR-004 | The system shall meter API calls per partner for billing and apply rate limits. | Should | R2 | BR-11 |

### C4.16 Notifications and messaging (NTF)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-NTF-001 | The system shall notify users of status changes, tasks, requests and approvals by email, SMS, WhatsApp and, from R2, push notifications in the apps, according to their preferences. | Must | R1 | BR-01 |
| FR-NTF-002 | The system shall send notifications from editable templates per language and channel. | Must | R1 | BR-01 |
| FR-NTF-003 | The system shall remind task owners 2 working days before a due date and alert the case manager when a task is overdue. | Must | R1 | BR-03 |
| FR-NTF-004 | The system shall never include report contents, money amounts above the configured threshold or personal data of third parties in SMS or WhatsApp messages. | Must | R1 | BR-15 |
| FR-NTF-005 | The system shall log every notification sent, its channel and delivery status. | Should | R1 | BR-15 |

### C4.17 Administration (ADM)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-ADM-001 | The system shall let an administrator manage case templates, report templates, condition sets and milestone schedules as versioned configuration. | Must | R1 | BR-03 |
| FR-ADM-002 | The system shall let an administrator manage prices, tiers, currencies and exchange-rate guides. | Must | R1 | BR-01 |
| FR-ADM-003 | The system shall let an administrator manage partners: banks, professionals, contractors, inspectors, suppliers, API partners. A change to any bank account details needs approval by a second administrator. For a payee on an escrow or held amount, RUL-28 also applies: the change follows the payee verification flow (FR-ESC-016) and takes effect for each client's money only after that client approves and the cooling-off ends. | Must | R1 | BR-03, RUL-28 |
| FR-ADM-004 | The system shall keep the locked scope statement versioned and changeable only by two administrators with the lawyer's and insurer's approval recorded. | Must | R1 | RUL-04 |
| FR-ADM-005 | The system shall let an administrator set configurable values: fresh-search window, listing report age, badge validity, plot buffer distances, device-to-server time gap, dispute deadlines, client approval reminder period, the money threshold for SMS and WhatsApp, the project fund amount that triggers enhanced checks, the payee-change cooling-off period (RUL-28), the monthly re-check share (RUL-32), the release timing targets (NFR-PERF-06), the foreign currency buffer (RUL-36), the providers in the rate comparison (FR-ESC-024) and the currency a client living in each country thinks in (FR-ACC-016). A change to the comparison providers also needs a second administrator, because it changes what clients are told. A change to any value that affects a release needs approval by a second administrator. | Must | R1 | RUL-07, RUL-13 |

### C4.18 Audit (AUD)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-AUD-001 | The system shall write every create, change, approval, release, export and sign-in to an append-only audit log with who, when, what and from where. | Must | R1 | BR-15 |
| FR-AUD-002 | No application user, including administrators, shall be able to edit or delete audit entries. | Must | R1 | BR-15 |
| FR-AUD-003 | The system shall let reviewers and administrators search the audit log by case, user, date and action. | Should | R1 | BR-15 |
| FR-AUD-004 | The system shall chain audit entries by hash so any tampering is detectable. | Should | R1 | BR-15 |

### C4.19 Analytics and reporting (ANL)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-ANL-001 | The system shall show an operating dashboard with the metrics in A9, filterable by date, country, product line and tier. | Should | R1 | BR-16 |
| FR-ANL-002 | The system shall export metric tables as CSV for reviewers and administrators, with the export logged. | Should | R1 | BR-16 |
| FR-ANL-003 | Dashboards shall show no personal data beyond what the viewer's role allows. | Must | R1 | BR-15 |

### C4.20 Data protection and retention (DPR)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-DPR-001 | The system shall show a plain-language privacy notice at sign-up and record acceptance with its version. | Must | R1 | C-02 |
| FR-DPR-002 | The system shall record the consent of every person recorded on video, linked to the recording. | Must | R1 | C-02 |
| FR-DPR-003 | The system shall let an administrator respond to access and correction requests by exporting or correcting a person's data, with the request logged. | Must | R1 | C-02 |
| FR-DPR-004 | The system shall apply retention rules per data class and delete or anonymise data at the end of the period, unless a legal hold applies. | Must | R1 | C-02 |
| FR-DPR-005 | The system shall require two-person approval for any bulk export of personal data. | Must | R1 | C-02 |

### C4.20a Professional payments (PRO)

Haily's own contracted professionals are paid by Haily, from its fee income, through this module. It never touches client money held at the bank (RUL-27).

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-PRO-001 | The system shall hold a signed agreement and a rate card for each contracted professional, by country and role: per report, per site visit, per inspection, per bill of quantities, per errand, or a monthly fee. Rate cards are versioned with a start date, and a change needs a second administrator. | Must | R1 | BR-23 |
| FR-PRO-002 | The system shall create a payable only when the work is accepted: a legal or surveyor's section signed and passed second review, an inspection checklist submitted, a bill of quantities accepted, an errand document checked, or a runner's month closed. | Must | R1 | BR-23, RUL-26 |
| FR-PRO-003 | The system shall not allow a rate that varies by verdict, inspection outcome or any other result of the professional's work. | Must | R1 | RUL-26 |
| FR-PRO-004 | The system shall let professionals claim expenses (official search fees, ride-hailing trips under FR-PRO-012, approved costs) with a receipt photo or the provider's trip receipt, within limits set per country and role. A claim above the limit or without a receipt needs a second staff approval. Travel by public transport and shared taxi is paid as an allowance under FR-PRO-011, not claimed; until Haily Field records check-ins (R2), it is claimed here within the limit. | Should | R1 | BR-23 |
| FR-PRO-005 | The system shall group approved payables and expenses into a payment run, prepared by one staff member and approved by a different one with payment rights, and produce a bulk payment file for Haily's bank or mobile money provider. | Must | R1 | BR-23, RUL-27 |
| FR-PRO-006 | The system shall pay professionals only from Haily's operating account, to an account verified in the professional's own name. Professional payables and client escrow are kept in separate records with no transfer between them. | Must | R1 | RUL-27, RUL-22 |
| FR-PRO-007 | The system shall apply withholding tax and other deductions set in each country's configuration, and produce a remittance advice per payment and a yearly statement per professional. | Must | R1 | BR-23, Q-25 |
| FR-PRO-008 | The system shall pay accepted work within a configurable period (10 working days, assumption) and alert operations when a payable is overdue. | Should | R1 | BR-23 |
| FR-PRO-009 | The system shall reconcile each payment run against the bank's or provider's confirmation and list failed or unconfirmed lines for a staff member to resolve. | Should | R1 | BR-23 |
| FR-PRO-010 | The system shall fill each case's cost record (FR-CASE-011) from its accepted payables and expenses, so cost per report is measured, not estimated. | Should | R1 | BR-16 |
| FR-PRO-011 | The system shall pay each field professional a travel allowance for each job from the country's fare table: the amount for the distance band between the job's site and the professional's last check-in that day, or their registered base for the first job of the day. It is due only when the job has a check-in at its site (FR-MOB-012). The app shows the band, where it was measured from and the amount; the professional confirms it and does not type an amount. The fare table is versioned country configuration with a start date, and a change needs a second administrator. A registered base is checked by staff when it changes. Travel is part of the job's quoted fee and is never charged to the client on top. | Should | R2 | BR-23, RUL-38 |
| FR-PRO-012 | The system shall let a professional claim travel above the band at cost where the job needs it (no public transport on the route, a late finish, a load to carry): a ride-hailing trip with the trip receipt from the provider's app, up to a limit per country, or a hired taxi approved by the case manager before the trip. A hired taxi, and any trip above the limit, needs a second staff approval (FR-PRO-004). A claim at cost replaces the allowance for that trip. | Should | R2 | BR-23, RUL-38 |
| FR-PRO-013 | The system shall flag travel for review before the payment run: a professional whose travel runs well above others' for the same bands `[threshold TO VERIFY]`, a registered base that moves further from the jobs, a full trip from base claimed for jobs next to each other, and a site check-in outside the radius. Staff clear or reject each flagged item; nothing flagged joins a run until cleared. | Should | R2 | BR-23, RUL-38 |

### C4.21 Payments to institutions (FEE)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-FEE-001 | The system shall let a client register an institution (school, hospital, clinic, pharmacy, government agency, utility) and shall verify its registration, its bank account in the institution's name and a named contact before any payment. | Must | R1 | BR-17, RUL-22 |
| FR-FEE-002 | The system shall let a client or the institution submit an invoice or fee note with a reference, and shall check it against the institution and the named family member. | Must | R1 | BR-17 |
| FR-FEE-003 | The system shall let the client approve the invoice and pay into the partner bank, and shall instruct payment to the institution's account only. | Must | R1 | RUL-22 |
| FR-FEE-004 | The system shall return the institution's receipt and, where the institution agrees, a confirmation of enrolment, treatment or service to the client's dashboard. | Must | R1 | BR-17 |
| FR-FEE-005 | The system shall support recurring fee schedules (per term, per month) with reminders and the client's approval before each payment. | Should | R1 | BR-17 |
| FR-FEE-006 | The system shall mark an institution that cannot receive a bank transfer as not eligible for direct payment and shall offer no cash route. A runner may collect the invoice and deliver the receipt in person. | Should | R1 | AS-10, RUL-22 |
| FR-FEE-007 | The system shall show the client a statement per family member: invoices, payments, receipts and the amount held at the bank. | Must | R1 | BR-17 |

### C4.22 Care visits (CARE)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-CARE-001 | The system shall let a client create a care plan for a family member: address, visit frequency, tasks (medicine, meals, readings, companionship, transport), and who in the family may confirm visits. | Should | R2 | BR-18 |
| FR-CARE-002 | The system shall keep a panel of vetted carers with identity, references, background check, training and track record, and shall assign only vetted carers. | Must | R2 | BR-18 |
| FR-CARE-003 | The carer shall check in at the registered address, complete the plan items, attach the agreed photos or readings, and check out, all in the field app. | Must | R2 | RUL-23 |
| FR-CARE-004 | The system shall ask the family member to confirm each visit by a one-tap code, a call or the app, and shall pay the carer only for confirmed visits. A visit unconfirmed after 72 hours goes to a reviewer, who decides from the check-in evidence and a call to the family. Confirmation by call is recorded by the staff member and checked by a second. Codes lock after 5 wrong attempts. | Must | R2 | RUL-23 |
| FR-CARE-005 | The system shall alert the client and Haily when a visit is missed, late or unconfirmed within 24 hours. | Must | R2 | BR-18 |
| FR-CARE-006 | The system shall let the carer raise a concern (health, safety, welfare) that goes to the client and a Haily reviewer the same day. | Must | R2 | BR-18 |

### C4.23 Property management (PMG)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-PMG-001 | The system shall let an owner register a property and shall record an inspection of its condition with photos before management starts. | Should | R2 | BR-19 |
| FR-PMG-002 | The system shall record the tenant, the tenancy agreement, the rent and the owner's own account at the partner bank to which rent is paid. | Must | R2 | RUL-24 |
| FR-PMG-003 | The system shall track rent due and received from the bank's statement lines for that account only, under the owner's written mandate allowing the bank to share them, and shall alert the owner and Haily when rent is late. | Must | R2 | BR-19 |
| FR-PMG-004 | The system shall let a tenant or inspector report a repair, shall collect at least two quotes from vetted contractors, and shall let the owner approve one. | Should | R2 | BR-19 |
| FR-PMG-005 | The system shall hold the repair money at the bank and release it to the contractor only after inspection with photos. | Must | R2 | RUL-22 |
| FR-PMG-006 | The system shall schedule periodic inspections and show the owner a timeline of rent, repairs and inspections. | Should | R2 | BR-19 |

### C4.24 Paperwork and errands (TSK)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-TSK-001 | The system shall offer a catalogue of errands per country (identity documents, passports, land title steps, probate, company registration, tax filings, utility connections), each with a document checklist, official fees, Haily's charge and a target time. | Should | R2 | BR-20 |
| FR-TSK-002 | The system shall let the client upload the checklist documents and pay the official fees into the partner bank and Haily's charge through the payment provider. | Must | R2 | BR-20 |
| FR-TSK-003 | The system shall assign a vetted agent, paid by Haily under FR-PRO for completed errands, shall pay official fees to the agency's account only, and shall record each step with the receipt or acknowledgement uploaded. | Must | R2 | RUL-22, RUL-23 |
| FR-TSK-004 | The system shall confirm completion only when the resulting document or official confirmation is uploaded and checked by Haily. | Must | R2 | RUL-23 |
| FR-TSK-005 | The system shall record handover of the document to the client's representative or courier, with a signature or photo. | Should | R2 | BR-20 |

### C4.25 Insurer partner lines (INS)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-INS-001 | The system shall present health and funeral cover products from licensed insurer partners, showing the insurer's name, the policy terms and that the policy is the insurer's. | Could | R2 | BR-21, RUL-25 |
| FR-INS-002 | The system shall collect the application and pass it to the insurer, and shall direct premium payment to the insurer's account, never to Haily: either the client pays the insurer directly, or the bank pays the insurer from money held for that purpose. | Must | R2 | RUL-25 |
| FR-INS-003 | The system shall store the policy document, renewal dates and the insurer's claim contact, and shall remind the client before renewal. | Should | R2 | BR-21 |
| FR-INS-004 | The system shall let a client start a claim and shall track the insurer's response, without Haily deciding the claim. | Could | R2 | RUL-25 |

### C4.26 Events and ceremonies (EVT)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-EVT-001 | The system shall let a client create an event with a budget, a date and a list of vendors, and shall verify each vendor's registration and bank account. | Could | R3 | BR-22 |
| FR-EVT-002 | The system shall release vendor payments against invoices and delivery evidence (photos, delivery notes, a family confirmation), with deposits allowed against a signed quote. | Could | R3 | RUL-22 |
| FR-EVT-003 | The system shall show the client budget against actual and a receipt for every payment. | Could | R3 | BR-22 |

### C4.27 Records programme (REC)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-REC-001 | The system shall let a traditional authority's allocation records be captured as plots with boundaries, allottees, dates and supporting documents. | Should | R3 | BR-13 |
| FR-REC-002 | The system shall check new verification cases against digitised records and pre-fill the chain of ownership where a match is found. | Should | R3 | BR-13 |
| FR-REC-003 | The system shall compute the revenue share owed to each authority from cases that used their records. | Should | R3 | BR-13 |
| FR-REC-004 | The system shall let an authorised representative of the authority view and confirm their records. | Should | R3 | BR-13 |

### C4.28 Multi-country (CTY)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-CTY-001 | The system shall hold country as configuration: templates, scope statement, overlay layers, currency, partners, professional licence bodies, legal texts, holiday calendar, errand catalogue, task chat lists (FR-CHT-003), fare table for travel (FR-PRO-011) and data location. Every case, payment, listing and user belongs to one country. | Must | R1 | BR-14 |
| FR-CTY-004 | The system shall let an administrator open a new country by copying another country's configuration and editing it, without code changes other than new integrations. | Must | R2 | BR-14 |
| FR-CTY-002 | The system shall keep each country's data in the location its law requires. | Must | R2 | BR-14 |
| FR-CTY-003 | The system shall report all metrics by country. | Must | R1 | BR-14 |

### C4.29 Task chat (CHT)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-CHT-001 | The system shall open a chat for an errand step or a care visit when the errand agent or carer checks in, between that worker and the client and the family members named on the care plan, and close it to new messages when the step or visit is checked out or done. A closed chat stays readable with the case. Chat is offered only to errand agents and carers. | Should | R2 | F-38, RUL-37 |
| FR-CHT-002 | The system shall let either side start the chat while it is open, with no request to accept. A worker cannot send a message outside the open window; outside it, the client's messages go to the case manager (FR-CASE-015). | Should | R2 | F-38, RUL-37 |
| FR-CHT-003 | The system shall check each message before it is sent against the country's lists: phone numbers, bank and mobile money account details, requests to pay anyone directly, and offensive words in each supported language. Offensive words are matched through common disguises (spaced or dotted letters, symbols or digits for letters, repeated letters); strong words are blocked anywhere in a word, mild words only when aimed at a person ("you are useless", not "the old form is useless"); an allow list keeps real words that contain a listed one. Every message is checked against all of the country's language lists, since people mix languages in one message, and Ghanaian letters match how people type them, without tone marks: ɛ as e or 3, ɔ as o, and in Ewe ɖ as d, ƒ as f, ɣ as g or gh, ʋ as v, ŋ as n or ng. A matching message is not sent; the sender is told why, and a client is told that Haily never asks them to pay an agent directly. Attempts are kept with the thread. | Must | R2 | RUL-37, RUL-22, FR-CTY-001 |
| FR-CHT-004 | The system shall let anyone in the chat report a message, with a reason, and let the client mute the chat. A report reaches the case manager the same day. | Must | R2 | RUL-37 |
| FR-CHT-005 | The system shall let the case manager and reviewers read every chat on their cases and write in it, and shall alert the case manager when one worker has `[3, TO VERIFY]` messages blocked in a month. | Should | R2 | RUL-37 |
| FR-CHT-006 | The system shall keep every message and blocked attempt with the case, with sender, time and delivery status, sealed so that a change can be detected, under the case's retention rules (C5.2). | Must | R2 | RUL-08, F-38 |

### C4.30 Land watch (WCH)

| ID | Requirement | Priority | Release | Source |
|---|---|---|---|---|
| FR-WCH-001 | The system shall let a client put on watch a plot or building they own that was bought through Haily or verified by a Haily report not older than `[TO VERIFY]` days; any other plot needs a verification case first. It shall record the starting point: the last official search, the boundary polygon, and photos of each pillar and of the land. The client shall choose a monthly or a yearly plan; the yearly price shall be lower than twelve monthly payments, and the first payment shall add a one-off setup fee for the starting point. Prices are country configuration: the founder set 18.99 USD a month and a year at 15% off twelve months (193.70 USD); the setup fee is `[TO VERIFY]`. | Should | R2 | BR-25 |
| FR-WCH-002 | The system shall run an official search on each watched plot on its schedule, through the registry's official channel (RUL-30), and compare it with the last one. Any new application, registration, caveat or dealing raises an alert. | Must | R2 | RUL-40, RUL-30 |
| FR-WCH-003 | The system shall schedule a site visit to each watched plot by a field professional, after the risk screen of FR-CASE-009, captured in Haily Field (RUL-08): photos at each pillar and from fixed points, whether each pillar is present and in place, and any new building, clearing, digging, materials or people on the land. Each visit is compared with the starting point and the last visit. | Must | R2 | RUL-40, RUL-08, RUL-17 |
| FR-WCH-004 | The system shall include watched plots in the satellite comparison of FR-GEO-007 and raise an alert when new structures or clearing appear. | Could | R2 | RUL-40 |
| FR-WCH-005 | The system shall, on an alert, notify the client and the case manager the same day and open an incident with the evidence. It shall show the client in plain language what was found and what they can do (a lawyer's letter, a police report, a caveat, court action, a visit with their representative), with a way to engage a lawyer. | Must | R2 | RUL-40 |
| FR-WCH-006 | The system shall show the client a timeline of the plot's searches, visits and photos, each with its date, the next check due, and a plain status: "No change found" or "Change found". | Should | R2 | BR-25 |
| FR-WCH-007 | The system shall offer protective work on a watched plot as errands or small builds, paid against evidence to a verified payee: pillars replaced by a licensed surveyor, a signboard with the owner's name, a wall or fence. | Could | R2 | BR-25, RUL-22 |
| FR-WCH-008 | The system shall tell the client when a watch ends or lapses unpaid that the plot is no longer watched, with the date of its last search and visit. A watch not paid by its paid date shall lapse the next day, with no grace period. | Should | R2 | BR-25 |
| FR-WCH-009 | The system shall remind the client before a watch's paid period ends, `[30 and 7 days, TO VERIFY]` before for a yearly plan and `[5 days and 1 day, TO VERIFY]` before for a monthly plan, with the date the plot stops being watched and a way to renew that runs on from that date without a gap. A reminder is sent once for each step and stops once the renewal is paid. The client may switch plan when renewing, and only one renewal fee waits at a time. | Should | R2 | BR-25 |

## C5. Data requirements

### C5.1 Main entities

| Entity | Key attributes |
|---|---|
| Person | Name, email, phone, country, identity check status, roles |
| Organisation | Name, type (developer, bank, contractor, supplier, law firm, authority), registration number, users |
| Professional licence | Person, body, number, expiry, verified by, verified on |
| Asset | Type (plot, building, off-plan unit), locality, plot number, Ghana Post GPS, boundary polygon, country |
| Order | Client, asset, tier, price, currency, lead source, payment status |
| Case | Template and version, asset, client, status, steps, costs, risk flag |
| Task | Case, step, owner, due date, required evidence, status |
| Report | Case, version, sections, verdicts, conditions, signatures, PDF hash, released at |
| Overlay layer | Name, type, version, source, polygons |
| Overlay result | Asset, layer version, inside, near or clear, distance |
| Client account | Client, country, bank, pay-in reference, status; balances derived from its lines (FR-ESC-025) |
| Escrow | A line of a client account: the free balance, or a commitment with parties, asset, price, currency, bank sub-ledger reference, terms version, status |
| Condition | Escrow, text, evidence, status, closed by |
| Release instruction | Escrow, amount, approvers, sent at, bank confirmation |
| Registration | Escrow, asset, lawyer, original documents, lodgement reference, acknowledgement, queries, certificate, handed over, status (RUL-39) |
| Land watch | Client, asset, starting point, schedule, searches, visits, satellite comparisons, alerts, status (FR-WCH-001) |
| Chat thread | Case, errand step or care visit, members, opened at, closed at, muted by (FR-CHT-001) |
| Chat message | Thread, sender, text, sent or blocked with the reason, reported, seal (FR-CHT-003, FR-CHT-006) |
| Project | Type (construction, off-plan, funds), asset, budget, stages or milestones, contractor or person running it |
| Milestone | Project, share, amount, status, submissions, inspection |
| Submission | Milestone, items, device, signatures, flags |
| Inspection | Milestone, inspector, checklist results, outcome, defects |
| Evidence | File, hash, uploader, device, times, position, links |
| Listing | Asset, seller, price, report, badge expiry, status |
| Dispute | Subject, parties, statements, deadlines, decision |
| Rating | Subject, rater, score, comment |
| Audit event | Actor, action, object, time, origin, previous hash |
| Consent | Person, purpose, text version, time, linked recording |
| Family member | Client, person, relationship, address, may confirm visits |
| Institution | Country, type, registration, verified bank account, contact, status |
| Institution payment | Client, family member, institution, invoice, amount, status, receipt |
| Care plan and visit | Family member, carer, schedule, tasks, check-in and out, confirmation, outcome |
| Managed property | Owner, property, tenant, agreement, rent, owner's bank account, inspections |
| Repair | Property, quotes, approved quote, contractor, inspection, payment |
| Errand | Client, catalogue item, country, agent, checklist, steps, fees, result document |
| Policy | Client, insured, insurer, product, premium schedule, documents, claims |
| Event | Client, budget, vendors, payments |
| Rate card | Professional, country, role, unit, rate, currency, start date, version |
| Payable | Professional, case or project, work item, amount, tax, status, payment run |
| Expense claim | Professional, case, kind, amount, receipt, approver, status |
| Fare table | Country, version, start date, distance bands with an amount each, approvers |
| Travel allowance | Professional, job, site check-in, measured from (last check-in or registered base), distance, band, amount, flags, status |
| Payment run | Payables, preparer, approver, file, bank confirmation, status |
| Country | Code, currency, configuration version, data location, holiday calendar |

### C5.2 Data classes and retention

| Class | Examples | Retention (assumption) |
|---|---|---|
| Case and report | Reports, evidence, signatures | `[TO VERIFY]` by lawyer and insurer; at least the limitation period |
| Consent recordings | Videos of sellers, family heads, witnesses | Same as case |
| Escrow and payment | Escrow records, instructions, receipts | As tax and banking law requires `[TO VERIFY]` |
| Professional payables and tax | Rate cards, payables, expenses, payment runs, tax deductions | As tax law requires in each country `[TO VERIFY]` |
| Account | Profile, preferences | Life of account plus `[TO VERIFY]` |
| Safety | Incident and threat logs | `[TO VERIFY]`; restricted access |
| Health and care | Hospital invoices, care plans, visit records, readings, carer concerns | `[TO VERIFY]`; restricted access, own encryption key |
| Tenancy | Tenant identity, agreements, rent records | Tenancy plus `[TO VERIFY]` |
| Identity documents | Passports, ID cards and certificates handled in errands | Deleted from Haily storage `[TO VERIFY]` days after handover |
| Insurance | Applications and policy documents | Policy life plus `[TO VERIFY]` |
| Audit | Audit log | At least as long as the longest class it covers |
| Marketing | Leads | 24 months from last contact (assumption) |

## C6. External interfaces

| ID | Interface | Purpose | Release | Notes |
|---|---|---|---|---|
| IF-01 | Escrow bank or agent | Deposit confirmation, release instructions and confirmation | R1 manual; R2 file or API | Format agreed with the bank `[TO VERIFY]` |
| IF-02 | Payment provider | Card and mobile money for Haily fees | R1 | Provider `[TO VERIFY]` |
| IF-03 | Identity check provider | Client passport and identity card checks; national identity system checks for sellers, grantors, consenting parties and payees (RUL-31). In Ghana, the National Identification Authority's verification platform, directly or through a licensed provider | R1 | Provider and access terms `[TO VERIFY]` |
| IF-04 | Map layers | Acquisitions, road reserves, wetlands, flood zones, zoning | R1 | Sources `[TO VERIFY]` |
| IF-05 | Satellite imagery | Images for reports; change detection | R1 images; R2 monitoring | Provider `[TO VERIFY]` |
| IF-06 | Ghana Post GPS | Address to coordinates | R1 | Availability `[TO VERIFY]` |
| IF-07 | Email, SMS, WhatsApp | Notifications | R1 | Providers `[TO VERIFY]` |
| IF-08 | Partner API consumers | Banks and developers | R2 | Defined in document 02 |
| IF-09 | Lands Commission | Searches, submitted and received by Haily through the official online portal or client service unit (RUL-30); lodgement and registration of the buyer's documents and the registry's acknowledgement (RUL-39); scheduled searches on watched plots (FR-WCH-002) | Manual through the portal in all releases; no API known `[TO VERIFY]` | A Haily account, never a runner's |
| IF-10 | Institutions: schools, hospitals, agencies | Invoice references and receipts | R1 manual upload; R2 portal or file | Per institution `[TO VERIFY]` |
| IF-11 | Insurer partners | Applications, premiums, policies, claims | R2 | Per insurer `[TO VERIFY]` |
| IF-13 | Haily's operating bank or mobile money provider | Bulk payment files for professional pay and their confirmations | R1 | Haily's own account, separate from the escrow bank relationship (Q-26) |
| IF-12 | Apple App Store and Google Play | App distribution and review, push notification services, device attestation | R2 | Store accounts held by Haily |
| IF-14 | Reference rate and rate comparison | A published reference rate and providers' rates for the comparison (FR-ESC-024) | R1 | Sources `[TO VERIFY]` |
| IF-15 | Licensed money transfer partners | Deliver clients' money into an escrow's local-currency account (in Ghana, cedis) with its reference | R1 | Partners and limits `[TO VERIFY]` (Q-33) |

## C7. Non-functional requirements

| ID | Requirement | Release |
|---|---|---|
| NFR-PERF-01 | Portal pages shall show useful content within 3 seconds at the 75th percentile on a simulated 3G connection (1.6 Mbps, 300 ms latency). | R1 |
| NFR-PERF-02 | A portal page's initial transfer shall be under 500 KB, excluding images the user opens. | R1 |
| NFR-PERF-03 | API reads shall respond within 500 ms and writes within 1 second at the 95th percentile, at 10 times the expected R1 load. Expected R1 load (assumption): 2,000 client accounts, 150 open cases and 50 users at once. | R1 |
| NFR-PERF-04 | Overlay checks shall complete within 30 seconds of saving a plot polygon. | R1 |
| NFR-PERF-05 | Both apps shall cold-start in under 3 seconds on a 2 GB RAM Android device and on the oldest supported iPhone, and its download size shall be under 30 MB. | R2 |
| NFR-PERF-06 | On a purchase escrow, both Haily staff approvals shall be recorded within `[1 working day, TO VERIFY]` of the client's approval, the release instruction shall be sent on the working day the last approval is recorded, the bank shall pay within `[2 working days, TO VERIFY]` of the instruction, and the time from the last condition closed to the seller paid shall be `[5 working days, TO VERIFY]` or less at the median. The release clock and its alerts (FR-ESC-018) run on every release; the median target applies to purchase escrows. | R1 |
| NFR-AVL-01 | The portal and API shall be available 99.5% of each month, excluding maintenance announced 48 hours ahead and limited to 4 hours a month. | R1 |
| NFR-AVL-02 | Recovery point objective: no more than 1 hour of data loss. Recovery time objective: 4 hours. | R1 |
| NFR-AVL-03 | Evidence shall be stored with at least two copies in separate data centres, both within the data locations allowed under NFR-PRIV-01. | R1 |
| NFR-SEC-01 | All traffic shall use TLS 1.2 or later. Data at rest shall be encrypted. | R1 |
| NFR-SEC-02 | Passwords shall be hashed with a modern adaptive algorithm. Staff sessions shall time out after 30 minutes idle. | R1 |
| NFR-SEC-03 | The system shall pass an independent penetration test with no open high or critical findings before each release goes live. | R1 |
| NFR-SEC-04 | Secrets shall live in a secrets manager, never in code or configuration files. | R1 |
| NFR-SEC-05 | The system shall follow the OWASP Application Security Verification Standard level 2 for the portal, back office and API. | R1 |
| NFR-PRIV-01 | Personal data shall be hosted where each country's data protection authority accepts (in Ghana, the Data Protection Commission) `[TO VERIFY]`, and every data location recorded. | R1 |
| NFR-PRIV-02 | Personal data shall be minimised: each field must have a stated purpose in the data catalogue. | R1 |
| NFR-USE-01 | In usability tests with 5 diaspora users, at least 4 shall order a report on a phone without help, with a median time under 10 minutes. | R1 |
| NFR-USE-02 | Status messages shall be in plain English, with a Flesch-Kincaid grade of 7 or lower. | R1 |
| NFR-A11Y-01 | The portal and back office shall meet WCAG 2.2 level AA from R1. Both mobile apps shall meet the same level from R2, using Android's and Apple's accessibility guidance. | R1 |
| NFR-OBS-01 | Every request shall carry a trace ID. Errors, latency, upload queue length and job failures shall be monitored with alerts. | R1 |
| NFR-MNT-01 | Automated tests shall cover at least 80% of lines in the core API and every business rule in B7. | R1 |
| NFR-MNT-02 | A new product line or country shall be added through configuration, with code changes only for new integrations. | R1 for country, R2 for lines |
| NFR-SCL-01 | The platform shall handle 2,000 open cases, 500 active projects and 20,000 listings without redesign. | R2 |
| NFR-LOC-01 | All user-facing text shall be held in translation files, ready for other languages. | R1 |
| NFR-AUD-01 | Audit entries shall be retained and readable for the full retention period of the data they describe. | R1 |
| NFR-STORE-01 | Both apps shall meet the Apple App Store Review Guidelines and the Google Play Developer Program Policies at each release. Store privacy labels and the Play Data safety form shall match the data catalogue (NFR-PRIV-02). | R2 |
| NFR-STORE-02 | Both apps shall support the iOS and Android versions used by at least 95% of active users in each launch country, reviewed every six months `[TO VERIFY]`. | R2 |

## C8. State models

### Case

A case starts once its order is paid (FR-ORD-004). Before that, only the order exists.

| From | To | Trigger |
|---|---|---|
| Paid | In progress | Case manager accepts |
| In progress | On hold | Waiting on client or third party, with reason |
| On hold | In progress | Blocker cleared |
| In progress | In review | All tasks done, report drafted |
| In review | In progress | Reviewer returns with comments |
| In review | Released | Two-person approval (RUL-03) |
| Any before Released | Cancelled | Cancellation with reason and refund decision |

### Escrow

| From | To | Trigger |
|---|---|---|
| Proposed | Agreed | All parties accept terms |
| Agreed | Funded | Bank confirms deposit |
| Funded | Ready to release | All conditions for the next release closed and fresh search in date |
| Ready to release | Client approved | Client approves the release (RUL-11) |
| Client approved | Release approved | Two-person approval (RUL-05) |
| Release approved | Partly released | Bank confirms a stage or milestone payment, and money remains |
| Partly released | Ready to release | Conditions for the next stage closed |
| Release approved | Released | Bank confirms the final payment |
| Funded, Ready to release, Client approved, Release approved, Partly released | Frozen | Dispute opened (R2). A release approved but not yet confirmed by the bank is recalled `[TO VERIFY]` with the bank (Q-12) |
| Funded, Ready to release, Client approved, Release approved, Partly released | Frozen | A failed re-check on the escrow's case (FR-RPT-012, R1). A release approved but not yet confirmed is recalled as for a dispute |
| Frozen | The state it came from | Dispute resolved in favour of continuing, or the failed re-check's finding resolved and the unfreeze approved by two staff |
| Frozen | Cancelled | Dispute resolved in favour of a refund |
| Agreed, Funded, Ready to release or Partly released | Cancelled | Two-person approved cancellation; bank confirms refund to the source account (RUL-29) |

A payee change (RUL-28) does not change the escrow's state. It blocks any release to the new account until the change is approved and the cooling-off period has ended.

### Registration

A registration starts when the bank confirms the main release of a land, building or listing purchase, or the last stage release of an off-plan purchase (FR-CASE-017). It cannot wait for a held-back share, because that share waits for the registry's acknowledgement.

| From | To | Trigger |
|---|---|---|
| Documents held | Lodged | Haily's lawyer lodges the originals for stamping and registration; the registry's reference is recorded |
| Lodged | Acknowledged | The registry's acknowledgement is received through its official channel (RUL-30). A held-back share's condition closes (RUL-39) |
| Acknowledged | Query | The registry raises a query |
| Query | Acknowledged | The query is answered and the registry accepts the answer |
| Acknowledged | Registered | The registry issues the certificate |
| Registered | Handed over | The certificate is handed to the client or their representative, with a signature or photo |
| Documents held, Lodged, Acknowledged or Query | Refused | The registry refuses. The client is told the same day, and the case manager and lawyer open an incident |

### Milestone

| From | To | Trigger |
|---|---|---|
| Not started | Submitted | Contractor submits evidence |
| Submitted | Returned | Evidence incomplete, or flagged and rejected by a reviewer |
| Returned | Submitted | Contractor resubmits |
| Submitted | Evidence checked | Haily accepts evidence (flags cleared by a reviewer) |
| Evidence checked | Inspection scheduled | Inspector assigned with a visit date |
| Inspection scheduled | Inspected | Inspector records outcome |
| Inspected (fail) | Returned | Contractor must fix and resubmit |
| Inspected (pass or pass with defects) | Client approved | Client approves. Reminders follow the configured period; silence is never approval (Q-13) |
| Client approved | Release approved | Two-person approval |
| Release approved | Paid | Bank confirms. Any defect value stays held (FR-BLD-006) |
| Any before Paid | Frozen | Dispute opened |
| Frozen | The state it came from | Dispute resolved |

Milestone 0, mobilisation, skips evidence and inspection: it moves from Not started to Client approved when the contract is signed and site handover is confirmed (RUL-09).

### Listing

| From | To | Trigger |
|---|---|---|
| Draft | In verification | Listing fee paid |
| In verification | Rejected | Report not green |
| In verification | Live | Report green and in date |
| Live or Reserved | Suspended | Monitoring alert, dispute, failed fresh search or misconduct |
| Suspended | Live | Issue resolved |
| Live or Reserved | Expired | Badge validity ends |
| Expired | In verification | Seller orders re-verification |
| Live | Reserved | Buyer reserves; fresh search starts |
| Reserved | Sold | Escrow released |
| Reserved | Live | Buyer withdraws or the reservation lapses, with the fresh search passed |

### Dispute

| From | To | Trigger |
|---|---|---|
| Open | Awaiting response | Notified to other party |
| Awaiting response | Evidence | Response received or deadline passed |
| Evidence | Decision | Evidence deadline passed, or all parties confirm their evidence is complete |
| Decision | Closed | Decision recorded and notified |
| Open, Awaiting response, Evidence or Decision | Referred | Referred to mediation |
| Referred | Closed | Mediation outcome recorded |
| Open, Awaiting response or Evidence | Withdrawn | The party who raised it withdraws; frozen releases return to the state they came from |

A dispute that passes its decision deadline is escalated to the founder and stays in Decision until decided.

## C9. Acceptance

Each functional requirement and business rule has acceptance criteria and test cases in document 05, with a traceability matrix from BR to F, FR, user story and test. A release is accepted when all its Must requirements pass, no critical or high defects are open, and the product owner signs off.

## Glossary

| Term | Meaning |
|---|---|
| Stool, skin | The seat of a chief, standing for the traditional authority that holds customary land |
| Indenture | The deed transferring an interest in land |
| Site plan | The seller's drawing of the plot, usually from a surveyor |
| Pillars | Concrete markers at the corners of a plot |
| Ghana Post GPS | Ghana's digital address system |
| Overlay check | Checking a plot boundary against map layers such as acquisitions and road reserves |
| Fresh search | A repeat search and site check just before money is released |
| Lodgement | Handing the buyer's signed documents to the registry for stamping and registration. The registry's acknowledgement is the proof (RUL-39) |
| Caveat | A notice at the registry that someone claims an interest in a plot, which stops other dealings being registered while it stands (Q-38) |
| Land watch | Scheduled official searches, site visits and satellite checks on a plot the client owns, to find a second sale or someone building on it early (F-40) |
| Bill of quantities | The quantity surveyor's list of materials, labour and costs for a build |
| Retention | Part of the build value held back until the defects period ends |
| Release instruction | Haily's signed instruction to the bank to pay out escrowed money |
| Payee lock | The rule that an escrow's payee and account cannot change without the client, two staff, fresh checks and a cooling-off period (RUL-28) |
| Cooling-off period | The wait after a payee change before any money can go to the new account |
| Haily account | The client's one account per country at the partner bank, with one set of pay-in details; everything at home is paid from it (FR-ESC-025) |
| Free balance | Money in the client's Haily account that is not set aside for a deal |
| Commitment | Money set aside inside the client's Haily account for one deal; released only to that deal's verified payee on its conditions (FR-ESC-026) |
| Virtual account | A number or reference the bank gives inside its shared escrow account: the client's pay-in reference for their account, and a sub-ledger for each commitment, so each line's money and balance stay separate (RUL-34) |
| Held-back share | Part of a price kept in escrow after the main release, paid on a later condition set in the escrow terms |
| Source account | The account a deposit came from; refunds go only there (RUL-29) |
| Reference rate | The published market exchange rate a quote is measured against (RUL-35) |
| Margin | The difference between the reference rate and the rate offered, shown as a percentage |
| Programme rate | The rate the partner bank agrees in writing for all Haily deals: a fixed margin over the reference rate (Q-33) |
| Badge | The "Haily Verified" mark on a listing, valid for a set period |
| Institution | A school, hospital, clinic, pharmacy, agency or utility that Haily has verified and pays directly |
| Care plan | The agreed schedule and tasks for visits to a family member |
| Errand | A paperwork or in-person task done at home by a vetted agent |
