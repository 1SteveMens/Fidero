# 04 — Project Plan and Backlog

How Haily gets from the manual service to the platform: the delivery approach, roadmap, milestones, release plans, epics, the full product backlog, priorities, roles, risks, budget and governance.

Every figure in this document is a working assumption, not verified data. That includes story points, velocity, dates and costs. Unknown numbers are marked `[TO VERIFY]`.

## 1. Document control

| Item | Value |
|---|---|
| Document | 04 of 6 in `docs/specs/` |
| Version | 0.22 |
| Date | 10 December 2026 |
| Status | Draft. For review by the founder as product owner |
| Owner | Product and engineering lead (once hired). Until then, the founder |
| Approver | Founder, acting as product owner |
| Source of truth | [01 Requirements and Product Specification](01-requirements-and-product-specification.md), version 0.35, and the decision record [`docs/decisions/2026-11-01-diaspora-platform.md`](../decisions/2026-11-01-diaspora-platform.md) |
| Related | [02 Architecture](02-architecture-and-technical-design.md), [03 UI/UX](03-ui-ux-design.md), [05 Testing and Acceptance](05-testing-and-acceptance.md), [06 Deployment and Operations](06-deployment-and-operations.md), [`docs/proposal.md`](../proposal.md), [`docs/validation-plan.md`](../validation-plan.md), [`docs/partners.md`](../partners.md), [`docs/product/architecture.md`](../product/architecture.md) |

### Change log

| Version | Date | Change | By |
|---|---|---|---|
| 0.22 | 10 December 2026 | Aligned to 01 v0.35 (`docs/decisions/2026-12-10-land-watch-plans.md`): US-WCH-001 adds the monthly or yearly plan and the setup fee on the first payment; US-WCH-008 adds the lapse the day after an unpaid paid date; US-WCH-009 adds monthly reminders, switching plan and one waiting renewal order. Points unchanged. | Founder |
| 0.21 | 10 December 2026 | Aligned to 01 v0.34: US-WCH-009, the client is reminded before a watch's paid period ends and can renew without a gap (FR-WCH-009; 2 points, Should R2). EP-WCH now 9 stories, 33 points. Totals: 270 stories for 253 FRs; R2 Should 45 stories, 190 points; 1,116 story points, 1,296 in all. | Founder |
| 0.20 | 10 December 2026 | Aligned to 01 v0.33, catching up 01 v0.19 to v0.31. EP-ACC adds US-ACC-014 (approval keys: Face ID or a fingerprint in the apps, a passkey in the browser; 8, Should R2), US-ACC-015 (SMS codes for clients; 5, Must R1) and US-ACC-016 (guide currency; 2, Should R1). Registration after purchase (01 v0.29: BR-24, F-39, RUL-39): US-CASE-017 (registration case, 5), US-CASE-018 (delay alerts, 2) and US-ESC-030 (purchase release conditions, 3), all Must R1. New epic EP-WCH, Land watch (BR-25, F-40, RUL-40): US-WCH-001 to US-WCH-008, 31 points in R2 (Must 15, Should 10, Could 6). New enablers EN-85 (availability, NFR-AVL-01, 3), EN-86 (audit retention, NFR-AUD-01, 2) and EN-87 (land watch spike: registry alerts, schedule and price, Q-39, Q-40, IF-09; not pointed). EN-80 adds Q-38 (a caveat for the buyer), and Q-30 is now needed before purchase escrows go live; EN-55 now traces IF-11 and EN-78 IF-13. Risks DR-52 and DR-53. Roadmap labels, M-10, sections 5.1 and 5.2, WSJF (EP-ACC is now XL, so its rank falls), epic dependencies, go/no-go and traceability updated. Section 7.2 recounted from the backlog rows: it now also counts the stories of versions 0.13 to 0.16 and EN-83 and EN-84, which were not counted before; the EP-ESC and EP-PLAT counts in section 6 are corrected the same way. Also fixed: EP-CHT added to WSJF (8.2), epic dependencies (8.3) and traceability (13); US-ESC-025 to US-ESC-029 and US-PRO-011 to US-PRO-013 added to traceability; US-APP-003 brought in line with FR-APP-003 (01 v0.19 to v0.31): an approval in the app takes Face ID or a fingerprint through the phone's approval key, with a code only as the fallback, and a passkey in the browser. No points change. The capacity tables in sections 5 and 11 are not recounted, per the 12 November note on building with Claude. | Founder |
| 0.19 | 9 December 2026 | Aligned to 01 v0.33: two acceptance criteria on US-GEO-007 (slow clearing adds up; a change everywhere is not an alert). No estimate change. | Founder |
| 0.18 | 9 December 2026 | Founder decision `docs/decisions/2026-12-09-name-haily.md` (01 v0.32): the name is Haily. Text only; no story or estimate changes. | Founder |
| 0.17 | 3 December 2026 | 01 v0.26: US-CHT-003 acceptance adds disguised offensive words and messages that must still be sent. No points change. | Founder |
| 0.16 | 3 December 2026 | Founder decision `docs/decisions/2026-12-03-travel-allowance.md` (01 v0.25): travel allowances. EP-PRO adds US-PRO-011 (5), US-PRO-012 (3) and US-PRO-013 (3), all Should in R2: 11 points. US-PRO-004 now covers official fees, ride-hailing trips and approved costs. No R1 story moves. The capacity tables are not recounted, per the 12 November note on building with Claude. | Founder |
| 0.15 | 3 December 2026 | Founder decision `docs/decisions/2026-12-03-task-chat.md` (01 v0.24): task chat. New epic EP-CHT with US-CHT-001 to US-CHT-006, 22 points in R2 (Must 11, Should 11). No R1 story moves. The capacity tables are not recounted, per the 12 November note on building with Claude. | Founder |
| 0.14 | 3 December 2026 | Founder decision `docs/decisions/2026-12-03-own-set-aside-pots.md` (01 v0.23): clients can create their own commitments. New story US-ESC-029 (3 points, Should, R2, with the client app). No R1 story moves. The R2 Should total grows by 3 points; the capacity tables are not recounted, per the 12 November note on building with Claude. | Founder |
| 0.13 | 17 November 2026 | Founder decision `docs/decisions/2026-11-17-one-client-account.md` (01 v0.21): one Haily account per client per country, with commitments inside it. Four new stories in EP-ESC: US-ESC-025 (one account and one set of pay-in details), US-ESC-026 (commitments inside the account), US-ESC-027 (set money aside from the free balance) and US-ESC-028 (keep a cancelled commitment's money in the account), 16 points, all Must in R1 and built with S10 and S11 (the code is in the `escrow` module, migration 0004). US-ESC-003, US-ESC-014 and US-ESC-019 are read on the new structure: the client pays into the account, the free balance is the amount held for family payments, and each commitment keeps its own confirmed balance at the bank. No release, gate or other story moves. | Founder |
| 0.12 | 12 November 2026 | Founder decision `docs/decisions/2026-11-12-two-front-doors.md` (01 v0.17): R0 runs two front doors, family payments and property checks on land and houses, with a building test. EN-51 now covers family payments by verify and confirm and is Must; EN-83 (clients register) and EN-84 (building test register) added. No story changes. | Delivery lead |
| 0.11 | 12 November 2026 | Aligned to 01 v0.15: exchange rates and deposit routes (RUL-35, RUL-36, FR-ESC-021 to FR-ESC-024, IF-14, IF-15, Q-32, Q-33, FR-ADM-005). Four new stories in EP-ESC: US-ESC-021 (deposit routes with the reference rate, rate, margin, fees, limits and cedis delivered, 5), US-ESC-022 (conversion on arrival by default or held until release with a buffer, shortfall block, refund of unused money, 5) and US-ESC-023 (accepted quote recorded and checked against the bank's conversion, with a margin alert, 3), all Must R1 (13 points); and US-ESC-024 (daily rate comparison, 5), Should R1. New spike EN-82 (transfer partners and rate sources, Q-33, IF-14, IF-15, Must R1, 2 points); EN-53 now also covers the bank's programme rate (Q-33) and EN-80 the lawyer's view on foreign currency pricing (Q-32). US-ESC-021 and US-ESC-023 go in S10, before the first deposit (M-10); US-ESC-022 in S11, before the first release, with convert on arrival the only option until it ships; EN-82 in S2; US-ESC-024 in R2-C. R1 Must plan grows from 464 to 479 points against 450 to the end of S14; about 32 points spill into S15. R2 demand 734 against 795 under Option R2-A. US-ADM-005 updated for the buffer and comparison providers. Milestones M-07 and M-10, cut line, risks DR-49 to DR-51, RACI, budget, go/no-go, traceability and issues I-45 to I-48 updated. Criteria follow the 01 v0.15 review fixes (amount due, held amounts converted per payment with no buffer, the client's own bank as an estimate, partner deliveries checked against their quote, converted refunds to foreign accounts, ranking by amount delivered on a complete day, a second administrator for comparison providers); I-47 partly closed. | Delivery lead |
| 0.10 | 12 November 2026 | Aligned to 01 v0.14: the R0 checked-plots test (validation plan section 4a) may move EP-LST into R1 at the day-90 review; Q-31 on seller success fees. No story changes. | Delivery lead |
| 0.9 | 12 November 2026 | Aligned to 01 v0.13: release timing and escrow account structure (RUL-07 window, RUL-33, RUL-34, NFR-PERF-06, Q-29, Q-30). Three new stories in EP-ESC: US-ESC-018 (release clock and alerts, 3) and US-ESC-019 (each escrow's own bank-confirmed balance, and a block on any larger release or refund, 5), both Must R1 (8 points); and US-ESC-020 (held-back share released on its own later condition, 3), Could R1. No new enablers: EN-53 now covers the bank account structure (Q-29), EN-80 the held-back share (Q-30) and EN-26 the release instruction timing (NFR-PERF-06). US-ESC-019 goes in S10, before the first escrow (M-10); US-ESC-018 in S11, before the first release; US-ESC-020 in R2-D with the other R1 Coulds, after Q-30. R1 Must plan grows from 456 to 464 points against 450 to the end of S14; about 17 points spill into S15. R2 demand 714 against 795 under Option R2-A. US-ESC-006 and US-ADM-005 updated for the window (counted from the result and site check dates, checked at approval and at sending, per the 01 v0.13 review fixes) and the timing targets. Milestones M-07 and M-10, risks DR-46 to DR-48 (DR-02 and DR-09 updated), RACI, budget, go/no-go, traceability and issues I-43 and I-44 updated. | Delivery lead |
| 0.8 | 12 November 2026 | Aligned to 01 v0.12: fund and evidence protection (RUL-28 to RUL-32, Q-28). Six new stories in existing epics: US-ACC-013 (national identity checks of parties, 5), US-PAY-008 (fee refunds to the original payment method, 2), US-CASE-016 (official search record from Haily's own account, 3), US-ESC-016 (payee change flow with a cooling-off period, 5) and US-ESC-017 (refunds only to the source account, 3), all Must R1 (18 points); and US-RPT-012 (monthly random re-checks, 5), Should R1. Enablers EN-80 (legal basis for escrow, Q-28) and EN-81 (access to the national identity system), both Must R1 and not pointed. Each Must sits in the sprint of the feature it protects (S8 to S11; US-PAY-008 in S13). R1 Must plan grows from 438 to 456 points against 450 to the end of S14; about 9 points spill into S15, so the four R1 Shoulds planned in R2-A move to R2-B with US-RPT-012 (proposed, for the founder to confirm). R2 demand 703 against 795 under Option R2-A. R0 note on searches and Ghana Card checks by hand, milestones M-07, M-09, M-10 and M-12, risks DR-43 to DR-45 (DR-04, DR-09 and DR-26 updated), RACI, budget, go/no-go, traceability and issues I-36 to I-42 updated. | Delivery lead |
| 0.7 | 12 November 2026 | Founder decision `docs/decisions/2026-11-12-build-with-claude.md`: until revenue allows hiring, Claude writes the code and the founder tests on real phones. The sprint capacity plans in sections 2, 5 and 11 no longer plan the work; the order of work by dependency and priority still does. Gates and scope are unchanged. |
| 0.6 | 11 November 2026 | Founder decisions: the S14 plan (contract developer kept one more sprint for professional payments, payment runs start as the bulk file only, PRO Shoulds move to R2) and Option R2-A (contract developer kept S14 to S31 alongside one mobile developer). Budget, team, I-04 and I-29 updated. |
| 0.5 | 11 November 2026 | Aligned to 01 v0.8: professional payments. New epic EP-PRO with US-PRO-001 to US-PRO-010 (42 points: 6 Must stories, 28 points; 4 Should stories, 14 points), all R1. Enablers EN-78 (spike on the operating bank's bulk payment file, 2 points) and EN-79 (tax set-up per country with an accountant, not pointed). US-TSK-002 now pays Haily's errand charge through the payment provider and official fees into the partner bank; US-TSK-003 has the agent paid by Haily under EP-PRO. R1 Must plan grows from 408 to 438 points against 417 to the end of S13 under Option A+: 21 points short. Recommendation in 5.1: keep the six PRO Musts in R1, start payment runs as the bulk file only, build them in a new S14 with the contract developer kept one more sprint, and move the four PRO Shoulds to R2 (US-PRO-004 in R2-A; US-PRO-009 in R2-C; US-PRO-008 and US-PRO-010 in R2-D). R1 Shoulds displaced from R2-A move to R2-D. R2 demand 682 against 795 under Option R2-A. WSJF, dependencies, risks DR-41 and DR-42, budget, traceability (BR-23 to F-37 to EP-PRO) and issues I-04, I-29 and I-32 to I-35 updated. | Delivery lead |
| 0.4 | 7 November 2026 | Aligned to 01 v0.6: both app stores, React Native, client app. New epic EP-APP with US-APP-001a to US-APP-001e and US-APP-002 to US-APP-006 (61 points). US-MOB-001 and US-MOB-002 cover iOS; US-MOB-004 split into US-MOB-004a (Android) and US-MOB-004b (iOS), and US-MOB-002 re-estimated at 8. EN-33 rewritten for React Native; EN-41 superseded (Q-09 answered); enablers EN-64 to EN-77 for store accounts, signing and push credentials, test tracks, listings, privacy disclosures, the financial declaration, native-module and performance spikes, a submission rehearsal, the store payment position and a client app usability test. R2 "Android developer" becomes "mobile developer (React Native)". R2 capacity recomputed: 638 points of demand against 651 with one mobile developer (2% spare); Option R2-A, keeping the contract developer through R2, is recommended. Store review buffers, milestones M-37 to M-39, risks DR-35 to DR-40 (DR-07 closed), RACI, budget, go/no-go and traceability (F-36, EP-APP) updated. Issues I-29 to I-31 added. | Delivery lead |
| 0.3 | 1 November 2026 | Aligned to 01 v0.4: runner cash route removed (US-FEE-006 rewritten for institutions not eligible for direct payment and a paper-only runner task; estimate kept at 3 points, so EP-FEE, the R1 totals and the capacity figures are unchanged; DR-31 rewritten); fresh search scoped to purchases (US-ESC-006); standing approvals for care visits and errand steps (US-CARE-001, US-CARE-004, US-TSK-003); account-name sources and no override (US-ESC-015); 72-hour reviewer decision and code lockout (US-CARE-004); owner's written mandate (US-PMG-003); premium routes (US-INS-002); dispute withdrawal (US-DSP-002); carers and agents in the field app (US-MOB-001); "amount held at the bank" wording. Issues I-18, I-20, I-21, I-23 and I-26 resolved, I-19 partly. | Delivery lead |
| 0.2 | 1 November 2026 | Updated for 01 version 0.3 and the diaspora platform decision. Six new epics (EP-FEE, EP-CARE, EP-PMG, EP-TSK, EP-INS, EP-EVT) with 37 new stories; six stories changed (US-ACC-007, US-ACC-008, US-ACC-011, US-ESC-006, US-ESC-010, US-MOB-010) and the EP-CTY stories rewritten for R1 basic and R2 full. Country 2 manual phase from month 6, its software from month 12, country 3 manual phase in R2, events in R3. Enablers EN-47 to EN-63, milestones M-24 to M-36, gates G-C2 and G-C3, risks DR-25 to DR-34. R1 capacity recomputed (408 points against 384) with a new recommendation. Budget, RACI, traceability and the issues list refreshed | Delivery lead |
| 0.1 | 31 October 2026 | First draft against 01 version 0.1 | Delivery lead |

### How this document traces to 01

| 01 item | Becomes in 04 | Rule |
|---|---|---|
| SRS module (ACC, ORD, … CTY) | Epic `EP-<MODULE>` | One epic per module |
| `FR-<MODULE>-nnn` | User story `US-<MODULE>-nnn` | Story number equals FR number. Exactly one story per FR. A large FR is split into lettered sub-stories (`US-ESC-008a`, `US-ESC-008b`) |
| Priority and release of an FR | Priority and release of its story | Copied, never changed here. A change goes through change control (section 12.3) |
| `NFR-…` | Enabler items `EN-nn` in `EP-PLAT`, and the definition of done | Each NFR is covered by at least one enabler or a done rule |
| `RUL-…` | Acceptance criteria on the stories that enforce the rule | Plus the business-rule test suite, EN-32 |
| `Q-…`, `AS-…` | Spikes (EN items), milestones and delivery risks | Section 10 |
| Gates in 01 B4 and C-13 | Gates G0 to G3, country gates G-C2 and G-C3, and milestones `M-nn` | Section 3 |

Documents 05 and 06 reference the IDs in this document: `EP-…`, `US-…`, `EN-…` and `M-…`. These IDs are stable. They are never reused. An item that is no longer needed is marked superseded, not deleted.

## 2. Delivery approach

> **12 November 2026.** Until revenue allows hiring, Claude writes the code and the founder tests on real phones (`docs/decisions/2026-11-12-build-with-claude.md`). The team, velocity and sprint capacity figures in this document describe the deferred hiring plan. Use the backlog order, dependencies and gates; ignore the capacity totals until a team is hired.

### 2.1 Discover, build, validate

Each release runs three steps. Software is built only for a phase that has passed its gate. The same rule applies to each country: a country gets configuration on the platform only after its own manual phase and 90-day validation (C-13).

| Step | What happens | R1 example |
|---|---|---|
| Discover | Learn from real work before building. Map the service, test designs with users, run spikes on partners and data | R0 spreadsheets show time per step and where cases stall. The R0 institution payment register (EN-51) shows which schools and hospitals take direct payment. Five diaspora clients try the clickable prototype in document 03. Spikes on the bank, payment, identity and institution formats |
| Build | Two-week Scrum sprints against the backlog in section 7 | Sprints S0 to S14 in section 5.1, with the R1 tail in S15 |
| Validate | Put the increment in front of real users, measure, then decide | Staff run live cases in the back office alongside the spreadsheet (internal alpha). R0 clients move to the portal (client beta). Gate G1 at month 9. Country 2 runs its manual phase from month 6 and its own day-90 review at month 9 (G-C2) |

### 2.2 Scrum

- Two-week sprints. Sprint numbers run on from R1 to R2 (S0 to S31).
- The founder is product owner. The product and engineering lead also acts as Scrum lead. There is no separate Scrum master at this team size.
- Ceremonies, reports and change control are in section 12.
- The R1 team is one product and engineering lead, two developers (one backend-leaning, one frontend-leaning) and a part-time designer `[TO VERIFY]` (C-07). The founder has approved one contract developer from S3 to S14 (section 5.1), kept on through R2 under Option R2-A (section 5.2). R2 adds a mobile developer (React Native, for both apps on both stores) and a QA engineer `[TO VERIFY]`. One mobile developer is not enough for the R2 scope on its own; section 5.2 recommends keeping the contract developer through R2 (Option R2-A).
- The country 2 manual phase is run by a country 2 lead, an operations role, not an engineering one (EN-47, `[TO VERIFY]`). Engineering stays one team working on one codebase, because country is configuration (FR-CTY-001).

### 2.3 Definition of ready

A story can enter a sprint only when all of these hold:

1. It has an ID that traces to an FR in 01 (or is an `EN-` item that traces to an NFR, question or assumption).
2. It has 2 to 4 acceptance criteria in Given, When, Then form, and the product owner agrees them.
3. It is estimated, and the estimate is 8 points or less. Larger items are split first. US-BLD-013 is a 13-point placeholder and must be split before it is ready. US-CTY-002 was split into US-CTY-002a and US-CTY-002b in this version.
4. Its dependencies are done or planned in an earlier sprint.
5. Screens it needs are designed in document 03 and tested with users where they are client-facing.
6. Any open question (Q-) that blocks it is answered, or a safe default is agreed and recorded. For the new lines this means Q-16 (institutions) before EP-FEE, Q-19 (carer vetting) before EP-CARE, Q-17 and C-11 (insurer licence) before EP-INS, Q-18 (licences) before EP-PMG and EP-TSK, and Q-20 (pricing) before any line opens.
7. Test cases for it are outlined in document 05.

### 2.4 Definition of done

A story is done only when all of these hold:

1. Code is reviewed and approved by a developer who did not write it.
2. Automated tests pass in CI. Line coverage on the core API stays at 80% or more. Each business rule the story touches has a named test (NFR-MNT-01, EN-32).
3. Security checks in CI pass: static analysis, dependency and secret scanning, with no new high or critical findings. The OWASP ASVS level 2 items it touches are met (NFR-SEC-05).
4. Every state change it adds writes an audit entry (FR-AUD-001).
5. Client and back-office screens pass automated accessibility checks and a keyboard check against WCAG 2.2 AA (NFR-A11Y-01). Client pages stay inside the page-weight budget (NFR-PERF-02). App screens are checked on one iOS and one Android device with VoiceOver, TalkBack and the largest text size, and the app stays inside its start time and download size (NFR-PERF-05).
6. User-facing text is in translation files (NFR-LOC-01). Client status text reads at age 12 or below (NFR-USE-02).
7. Nothing about Ghana is hard-coded. Every template, price, legal text, partner and calendar the story uses comes from country configuration (FR-CTY-001, NFR-MNT-02).
8. Documentation is updated: API reference, data catalogue (NFR-PRIV-02), the store privacy labels and Data safety forms for any app story that collects or sends data (NFR-STORE-01), and any runbook change for document 06.
9. It is deployed to staging by the pipeline, with database migrations that can be rolled back.
10. Its acceptance criteria are shown working on staging, and the product owner accepts it.

### 2.5 Estimation and velocity

- Story points on the Fibonacci scale: 1, 2, 3, 5, 8, 13. All estimates in this document are assumptions made before the team exists. The team re-estimates in refinement.
- Reference stories: US-ACC-009 (account lockout) is 2. US-ACC-001 (sign-up with two one-time codes) is 5. US-ADM-001 (versioned templates) is 8.
- Planning velocity, `[TO VERIFY]` after Sprint 2:

| Period | Team | Planning velocity per sprint |
|---|---|---|
| S0 | Lead plus two developers, starting | 15 |
| S1 | As above | 18 |
| S2 | As above | 21 |
| S3 to S13 | R1 team plus one contract developer (approved, section 5.1) | 33 |
| S3 to S15 without the contract developer | R1 team at steady pace | 25 |
| S13 onward | Plus the mobile developer, React Native (ramping in S13 to S15) | 25 web plus about 10 mobile from S16 |
| S14 to S31, approved 11 November 2026 (Option R2-A, section 5.2) | Contract developer kept on shared TypeScript packages, client app screens and web work | Plus about 8 |

- Planning velocity already leaves about 10% for defects and support of live features.
- From Sprint 3 the plan uses the average of the last three sprints. If it differs from the table by more than 20%, the lead re-plans and reports the effect on milestones.

## 3. Roadmap and milestones

### 3.1 Roadmap

The chart uses month numbers. The axis shows months 0 to 36. Ghana runs on the top rows. Each further country repeats the manual phase and a 90-day validation before it gets configuration on the platform.

```mermaid
gantt
    title Haily roadmap, months 0 to 36 (axis numbers are month numbers)
    dateFormat X
    axisFormat %S
    todayMarker off
    section R0 Manual service
    Land reports by hand, fees to institutions by hand   :r0, 0, 3
    section R1 Escrow, portal, fees
    Sprint 0 and foundations                       :r1a, 3, 4
    Accounts, orders, payments, case workflow      :r1b, 4, 7
    Reports, escrow and registration, fees to institutions :r1c, 7, 9
    R1 completion, overlay checks, data rights     :r1d, 9, 10
    section Country 2
    Lead and field team set-up                     :c2a, 5, 6
    Manual service and 90-day validation           :c2b, 6, 9
    Configuration, data location, go-live          :c2c, 10, 12
    On the platform                                :c2d, 12, 36
    section Country 3
    Manual service and 90-day validation           :c3a, 15, 18
    Configuration and go-live                      :c3b, 18, 19
    On the platform                                :c3c, 19, 36
    section R2 Construction and family
    Mobile set-up, store accounts, native-module spikes, legal, bank and partner spikes :r2a, 9, 10
    Haily Field and construction core             :r2b, 10, 13
    Store review buffer, Haily Field              :r2s1, 12, 13
    Care, errands, land watch, property, off-plan, funds, listings, API :r2c, 13, 16
    Haily client app                              :r2app, 13, 16
    Store review buffer, Haily client app         :r2s2, 16, 17
    Insurer lines, track records, hardening        :r2d, 16, 18
    section R3 Scale
    Events pilot, relocation and investing discovery :r3a, 18, 21
    Records programme pilot                        :r3b, 21, 24
    Relocation, shipping, investing decided        :r3c, 24, 30
    Family listings, materials, improvements       :r3d, 27, 36
    section Gates
    G0 day-90 review                               :milestone, g0, 3, 0d
    G1 R1 targets                                  :milestone, g1, 9, 0d
    G-C2 country 2 day-90 review                   :milestone, gc2, 9, 0d
    G2 R2 targets                                  :milestone, g2, 18, 0d
    G-C3 country 3 day-90 review                   :milestone, gc3, 18, 0d
    G3 R3 review                                   :milestone, g3, 36, 0d
```

Both apps need Apple App Store and Google Play approval before each go-live (C-14). The roadmap holds a month of store review buffer before Haily Field goes live for the construction pilot and before the client app goes live. The first submission rehearsal (EN-75, M-37) measures real review times; the buffers shrink if reviews are quick. R1 completion (months 9 to 10) appears because the R1 Must scope does not fit by month 9 even with the recommended contract developer. See section 5.1. Country 2 software starts at month 10 and goes live at month 12 only if G-C2 passes (AS-13). Country 3 follows the same pattern one release later.

### 3.2 Gates

Gates come from 01 B4 and C-13. A gate is a business decision, separate from a software release go/no-go (section 12.4).

| Gate | When | Opens | Passes when (from 01 B4 and C-13) |
|---|---|---|---|
| G0 | Month 3 | R1 | Day-90 review in `docs/validation-plan.md` section 6 passes, and an escrow partner is in talks |
| G1 | Month 9 | R2 | 300 reports and 50 escrows `[TO VERIFY]`; security review passed; insurer approves the platform report process. R2 also needs a signed bank agreement, and the Act 1047 position before listings |
| G-C2 | Month 9 | Country 2 configuration work (R2-B) | Country 2 manual service passes its own day-90 review (EN-44), using the Ghana R0 criteria adapted by the country 2 lead `[TO VERIFY]`. Entry criteria from the decision record are confirmed: legal route to escrow, licensed professionals contracted, a partner bank in talks, safe field conditions |
| G2 | Month 18 | R3 | 40 active builds, one bank contract and 40% of clients with a recurring line `[TO VERIFY]`. Country 2 live on the platform (BO-08) |
| G-C3 | Month 18 | Country 3 configuration work (R3-A) | Country 3 manual service passes its own day-90 review (EN-60) |
| G3 | Month 36 | Next phase | `[TO VERIFY]` in 01 |

A country gate can fail without touching Ghana. If G-C2 fails, country 2 software waits and the R2-B capacity planned for it (21 points) goes to the family lines.

### 3.3 Milestones

Months follow the approved plan in section 5.1 (contract developer S3 to S14, then kept through R2 under Option R2-A). Under the baseline team, M-10 to M-12 and M-26 slip by about one month each.

| ID | Month | Milestone | Exit criteria | Owner |
|---|---|---|---|---|
| M-01 | Month 0 | R0 starts | Lawyer, surveyor and runner contracted (two of each where possible). Report template and scope wording final. R0 tooling EN-01 to EN-08 live; institution payment register EN-51 ready for existing clients | Founder |
| M-02 | Month 1 | First paid report delivered | Report released from the template, two-person reviewed, hash logged (EN-02) | Founder |
| M-03 | Month 2 | Engineering lead offer made | Offer conditional on G0 `[TO VERIFY]`. No engineering spend committed before G0 | Founder |
| M-04 | Month 3 | Gate G0 | Day-90 criteria met. Founder records the decision | Founder |
| M-05 | Month 3 | Sprint 0 done | Monorepo, CI, hosting decision (EN-16) recorded | Engineering lead |
| M-06 | Month 5 | Walking skeleton in staging | Sign-up, sign-in, audit log and country configuration run on infrastructure built from code | Engineering lead |
| M-07 | Month 6 | Escrow partner signed | Agreement with a bank or licensed agent (AS-02), on the legal basis the lawyer confirms in writing (Q-28, EN-80). Release instruction format and channel agreed (EN-17); account structure agreed: one escrow account per currency and country held by the bank as escrow agent, with a virtual account number or reference and a daily balance for each escrow and held amount, or one account per escrow in a pilot (EN-53, Q-29); payment time within NFR-PERF-06 written into the agreement; the bank's programme rate for Haily deals in writing, as a margin over the reference rate per currency and amount band (EN-53, Q-33) | Founder |
| M-08 | Month 7 | Internal alpha | Staff run new cases in the back office alongside the spreadsheet. Access limited to staff. Backup restore drill passed (EN-15) | Engineering lead, with operations |
| M-09 | Month 8 | Client beta | Penetration test 1 passed (EN-28), accessibility audit (EN-25) and usability test (EN-24) done. Official searches recorded as received from Haily's own registry account (US-CASE-016). New clients order and track in the portal | Product owner |
| M-10 | Month 8 | Escrow tracker live | First escrow tracked on the platform with client approval, two-person release, payee name check and payee lock (US-ESC-006, US-ESC-007, US-ESC-015, US-ESC-016), on its own virtual account number or reference, with releases and refunds only from its bank-confirmed balance (US-ESC-019). The client chose how to pay in from routes showing the rate, margin, fees and cedis delivered, and the accepted quote was recorded and checked against the bank's conversion (US-ESC-021, US-ESC-023). Seller identity checked against the national identity system (US-ACC-013). Every purchase escrow carries the signed-indenture and originals-held conditions (US-ESC-030), and a registration case opens on the bank's release confirmation (US-CASE-017). Legal basis for escrow and the lawyer's answers to Q-30 and Q-38 on file (EN-80) | Product owner |
| M-11 | Month 9 | Gate G1 review | Business targets reviewed. Insurer approval recorded (EN-31) | Founder |
| M-12 | Month 10 | R1 complete | All R1 Must stories accepted per document 05. Penetration retest passed (EN-29). Overlay checks automatic. Metrics by country live. Professional payment runs live on the platform (S14). The version 0.8 tail done in S15 | Engineering lead |
| M-13 | Month 11 | Field app beta | Haily Field on TestFlight and Play internal testing, on 2 GB Android test devices and the oldest supported iPhone. First contractors and inspectors vetted on the panel. Check-in and check-out working (US-MOB-012) | Engineering lead |
| M-14 | Month 12 | Listings and licence positions known | Act 1047 view in writing (EN-39). Insurer view on inspections and project funds (EN-40). Lawyer's view on property management and errand licences (EN-56) | Founder |
| M-15 | Month 13 | Construction pilot | Haily Field approved on both stores (M-38). First milestone paid: app evidence, inspector pass, client approval, two-person release, bank confirmation | Product owner |
| M-16 | Month 16 | Listings and partner API pilot | Developer listings live if EN-39 allows. One bank calls the partner API in a pilot | Product owner |
| M-17 | Month 16 | Off-plan and project funds pilot | First off-plan stage and first supplier payment released, if EN-40 allows | Product owner |
| M-18 | Month 18 | Gate G2 | 40 active builds, one bank contract, 40% of clients with a recurring line `[TO VERIFY]`, country 2 live. R2 penetration test passed (EN-38) | Founder |
| M-19 | Month 21 | Nigeria day-90 review | Superseded in version 0.2 by M-27. The country 2 review moves to month 9 | – |
| M-20 | Month 24 | Records pilot | One traditional authority's records captured and used in live cases | Product owner |
| M-21 | Month 27 | Nigeria on the platform | Superseded in version 0.2 by M-28. Country 2 goes live at month 12 | – |
| M-22 | Month 32 | R3 Coulds decided | Events, family and stool listings and materials ordering live, or dropped on evidence | Product owner |
| M-23 | Month 36 | Gate G3 | Criteria `[TO VERIFY]` in 01 | Founder |
| M-24 | Month 5 | Country 2 field team ready | Country 2 lead appointed (EN-47). Lawyer, surveyor and runner contracted (EN-49). Report template and scope statement adapted and approved (EN-48). Country confirmed by the founder (Q-15) | Founder |
| M-25 | Month 6 | Country 2 manual service starts | First paid country 2 case accepted. Partner bank or agent talks opened (EN-50) | Country 2 lead |
| M-26 | Month 9 | Fees to institutions live in the portal | First invoice paid direct to a verified institution with the receipt returned to the client (US-FEE-003, US-FEE-004). Prices set (EN-57) | Product owner |
| M-27 | Month 9 | Gate G-C2 | Country 2 day-90 review passes (EN-44). Founder records the decision | Founder |
| M-28 | Month 12 | Country 2 on the platform | Country 2 cases run with country 2 configuration and data stored where its law requires (US-CTY-002a, US-CTY-004, EN-59) | Engineering lead |
| M-29 | Month 15 | Family lines pilot | First care visit confirmed by the family and paid (US-CARE-004). First errand completed against the uploaded document (US-TSK-004). Field app usability test with carers passed (EN-61) | Product owner |
| M-30 | Month 15 | Country 3 manual service starts | Country chosen (Q-15), field team contracted, first case accepted (EN-60) | Founder |
| M-31 | Month 16 | Property management pilot | First rent tracked to the owner's own account (US-PMG-003). First repair paid after inspection (US-PMG-005). Licence position known (EN-56) | Product owner |
| M-32 | Month 17 | Insurer partner line live | First policy sold as the insurer's product with the premium paid to the insurer (US-INS-002), only if EN-55 allows | Founder |
| M-33 | Month 18 | Gate G-C3 | Country 3 day-90 review passes (EN-60) | Founder |
| M-34 | Month 19 | Country 3 on the platform | Country 3 configuration published by copying and editing (US-CTY-004, EN-62) | Engineering lead |
| M-35 | Month 21 | Events pilot | First vendor paid against delivery evidence (US-EVT-002), if the Could is taken | Product owner |
| M-36 | Month 30 | Later lines decided | Relocation and shipping, vehicles and investing specified in 01 or dropped (EN-63) | Founder |
| M-37 | Month 11 | First store submission rehearsal | Internal builds of both apps reviewed by Apple and Google; findings logged; review time measured and put into the release calendar (EN-75) | Engineering lead |
| M-38 | Month 13 | Haily Field approved on both stores | Approved on the App Store and Google Play, privacy disclosures matching the data catalogue, financial declaration filed (EN-68, EN-69) | Engineering lead |
| M-39 | Month 17 | Haily client app live on both stores | Approved on both stores; fees paid by the route Q-23 allows (US-APP-005); in-app deletion and minimum version working (US-APP-004, US-APP-006) | Product owner |

## 4. R0 manual service

R0 runs months 0 to 3 with no platform. The plan, targets and day-90 criteria are in [`docs/validation-plan.md`](../validation-plan.md). In short:

- A contracted lawyer, licensed surveyor and field runner deliver reports from the standard template.
- For existing clients, fees to schools, hospitals and agencies are paid by hand through the partner bank or the founder's bank, with the receipt returned (01 releases table). Every such payment goes in the register EN-51 so R1 learns which institutions take direct payment (Q-16).
- Target: 50 paid reports in 90 days, 20 from diaspora clients (assumptions).
- Go to R1 if, among other things, at least 30 paid reports, median turnaround under 25 working days, cost per report under 50% of price, and professional indemnity cover in place (validation plan section 6).

R0 also feeds R1 discovery. Every step date, cost and stall in the spreadsheets becomes evidence for the case template, target durations and status messages. Country 2 repeats this phase from month 6 with its own team (section 5.4).

### R0 tooling

R0 tooling is bought or built without developers. It is in the backlog as enabler items so its dates are tracked. It uses no engineering capacity.

| Item | Tool | Replaced in R1 by |
|---|---|---|
| EN-01 | Leads, orders and case tracker spreadsheet | EP-ORD, EP-CASE |
| EN-02 | Report template document with locked scope text, and a hash log of released PDFs | EP-RPT |
| EN-03 | Landing page with order and contact form | Client portal (EP-ORD) |
| EN-04 | Payment link for fees, card and mobile money | EP-PAY |
| EN-05 | Metrics and partner tracker for the fortnightly review | EP-ANL |
| EN-06 | Evidence folder convention with hash log | EP-EVD |
| EN-07 | Consent recording kit | US-DPR-002 |
| EN-08 | Data Protection Commission registration `[TO VERIFY]` | Stays a legal task |
| EN-51 | Family payment register: verify and confirm, the client paying the verified institution directly | EP-FEE |
| EN-83 | Clients register: active and repeat clients across all services | EP-ANL |
| EN-84 | Building-in-stages test register: builder checks, stage inspections, photos | EP-BLD |

Built so far (12 November 2026): EN-01, EN-05 and EN-51 are one workbook, `docs/operations/r0-tracker.xlsx`; EN-03 is `apps/landing/index.html`. Both use the Bloc design and need the founder's contact details and settings before use. EN-02, EN-06 and EN-07 are the case kit in `docs/operations/case-kit/`: the report template with the scope statement locked, the evidence folder rules, a fingerprint tool, and the consent form, filming script and witness sheet. The tracker gained Evidence log, Reports released and Folder access tabs. The kit also holds the client terms (CT-1) and the professional services agreement (PA-1) that validation plan sections 1 and 2 need before the first paid case. The consent kit, client terms and professional agreement wait for the lawyer's approval (EN-07 acceptance); EN-04 and EN-08 are open.

Two rules from 01 v0.12 already apply by hand in R0. Haily's office submits every official search from Haily's own Lands Commission portal account and takes the result from that channel, never from a runner, seller or agent (RUL-30). The Ghana Cards of sellers, grantors, consenting parties and payees are checked with the National Identification Authority's verification app, never from a photocopy, and the check's reference is kept with the case (RUL-31). US-CASE-016 and US-ACC-013 replace these by-hand steps in R1.

R0 cases that are still open when the portal opens finish in the spreadsheet. Closed cases, leads, reports and institution payments move to the platform in EN-30.

## 5. Release plans

### 5.1 R1: Escrow, portal and fees to institutions (months 3 to 9)

**Goal.** Clients order, pay for and track reports online. Staff run every case through a tracked workflow. Reports are built from the template, reviewed by two people and hashed. Escrows are tracked with client approval and two-person release. Clients pay school fees and hospital bills direct to verified institutions and get the receipt back. Haily pays its lawyers, surveyors and runners from its own account for accepted work, through two-person payment runs. Each land, building or listing purchase ends with the buyer's documents lodged and the registry's acknowledgement in hand (registration after purchase, F-39). Country is configuration from the first release. Overlay checks run from plot coordinates.

**Objectives served.** BO-01, BO-02, BO-03, BO-07, BO-08, BO-09, BO-10. Business requirements BR-01 to BR-07, BR-14, BR-15, BR-16, BR-17, BR-23, BR-24.

**Scope.** 133 stories in 16 epics (EP-ACC, EP-ORD, EP-PAY, EP-CASE, EP-RPT, EP-GEO, EP-ESC, EP-EVD, EP-NTF, EP-ADM, EP-AUD, EP-ANL, EP-DPR, EP-FEE, EP-CTY, EP-PRO), plus enablers EN-09 to EN-32, EN-44, EN-47 to EN-50, EN-52, EN-53, EN-57, EN-78 to EN-82, EN-85 and EN-86.

| R1 scope | Stories | Points |
|---|---|---|
| Must stories | 103 | 382 |
| Should stories | 26 | 88 |
| Could stories | 4 | 12 |
| Must enablers (EN-31, EN-44, EN-47, EN-48, EN-49, EN-57, EN-79, EN-80 and EN-81 are not pointed) | 34 | 89 |
| Should enablers (EN-21, EN-30; EN-50 is not pointed) | 3 | 5 |
| **Total** | **170** | **576** |

Version 0.1 had 97 stories and 421 points. The growth is EP-FEE (25 points), US-ESC-014 and US-ESC-015 (7), EP-CTY in R1 (14), US-ACC-012 (5), US-ESC-006 re-estimated for client approval (2), and spikes EN-52 and EN-53 (4). Version 0.5 adds EP-PRO (42: 28 Must, 14 Should) and EN-78 (2) for professional payments in 01 v0.8. Version 0.8 adds US-ACC-013, US-PAY-008, US-CASE-016, US-ESC-016 and US-ESC-017 (18 Must) and US-RPT-012 (5 Should) for fund and evidence protection in 01 v0.12, with two unpointed enablers, EN-80 and EN-81. Version 0.9 adds US-ESC-018 and US-ESC-019 (8 Must) and US-ESC-020 (3 Could) for release timing and escrow accounts in 01 v0.13. Version 0.11 adds US-ESC-021, US-ESC-022 and US-ESC-023 (13 Must), US-ESC-024 (5 Should) and the spike EN-82 (2) for exchange rates and deposit routes in 01 v0.15.

Version 0.20 adds registration after purchase (01 v0.29: BR-24, F-39, RUL-39): US-CASE-017, US-CASE-018 and US-ESC-030, 10 points, all Must. They come after the escrow release path, because the registration case opens on the bank's release confirmation. It also adds US-ACC-015 (SMS codes for clients, 5, Must) and US-ACC-016 (guide currency, 2, Should) from 01 v0.20 and v0.30, and the enablers EN-85 (availability, 3) and EN-86 (audit retention, 2). Registration after purchase was built with 01 v0.29 (02 v0.16). The table above and the sprint plan are not recounted, per the 12 November note on building with Claude. Section 7.2 has the totals counted from the backlog rows.

#### Sprint plan for the recommended team

The plan covers Must items only, plus US-ANL-001, which US-CTY-003 (Must) needs. They are ordered by dependency and by the WSJF ranking in section 8. Country configuration comes in S4 because every later table carries a country. Escrow comes before fees to institutions because fees reuse the escrow release path (US-ESC-003, US-ESC-007, US-ESC-015). Automatic overlay checks come last because staff can run them by hand meanwhile, as they do in R0. The plan assumes one contract developer from S3 to S13 (Option A+ below) and, from version 0.5, one more sprint, S14, for professional payments (recommended, not yet approved).

| Sprint | Month | Goal | Items | Points |
|---|---|---|---|---|
| S0 | 3 | Foundations: repo, CI, hosting decision, identity provider spike | EN-09, EN-10, EN-16, EN-19 | 15 |
| S1 | 3-4 | Infrastructure as code, security baseline, provider sandboxes | EN-11, EN-14, EN-18, EN-22 | 17 |
| S2 | 4 | Environments, design system, bank, institution and transfer partner spikes, business-rule test suite | EN-17, EN-12, EN-23, EN-52, EN-53, EN-82, EN-32 | 22 |
| S3 | 4-5 | Walking skeleton: sign-up, sign-in, MFA, roles, audit log, versioned configuration (contract developer joins) | US-ACC-001, US-ACC-002, US-DPR-001, US-ACC-003, US-ACC-006, US-AUD-001, US-AUD-002, US-ADM-001 | 33 |
| S4 | 5 | Prices, partners, country as configuration, access control, evidence store | US-ADM-002, US-ADM-003, US-CTY-001a, US-ACC-007, US-CTY-001b, US-EVD-001, US-EVD-002 | 33 |
| S5 | 5 | Observability, backups, safe evidence links, ordering, card payment | EN-13, EN-15, US-EVD-003, US-EVD-005, US-ORD-001, US-ORD-002, US-RPT-004, US-ORD-003, US-PAY-001a, US-PAY-002 | 33 |
| S6 | 6 | Fee separation, case creation, mobile money, case tasks | US-PAY-005, US-CASE-001, US-ORD-004, US-PAY-001b, US-CASE-002, US-CASE-003, US-CASE-004, US-NTF-001a | 32 |
| S7 | 6 | Receipts, notifications, case queue, field tasks on phone, client tracker, safety (internal alpha, M-08) | US-ACC-009, US-PAY-003, US-NTF-002, US-NTF-004, US-CASE-005, US-CASE-006, US-CASE-007, US-NTF-003, US-CASE-008, US-CASE-009, US-CASE-010 | 33 |
| S8 | 7 | Client readiness: manual identity check, licences, previews, SMS and WhatsApp, threat model, usability, accessibility, pen test 1, fresh search, official search record, consent (client beta, M-09) | US-ACC-004b, US-ACC-005, US-EVD-004, US-NTF-001b, EN-27, EN-24, EN-25, EN-28, US-CASE-014, US-CASE-016, US-DPR-002 | 36 |
| S9 | 7-8 | Report builder, two-person review, hashed PDF, national identity checks of sellers and other parties | US-RPT-001, US-RPT-002, US-RPT-003, US-RPT-005, US-RPT-006, US-RPT-007, US-RPT-009, US-RPT-010, US-ACC-013 | 37 |
| S10 | 8 | Escrow tracker with client approval, two-person release, payee name check, payee lock, each escrow's own confirmed balance, and deposit routes with recorded rate quotes (M-10) | US-ADM-005, US-ESC-001, US-ESC-002, US-ESC-003, US-ESC-004, US-ESC-019, US-ESC-021, US-ESC-023, US-ESC-005, US-ESC-006, US-ESC-007, US-ESC-015, US-ESC-016, US-ESC-008a, US-ESC-008b, US-ESC-009 | 51 |
| S11 | 8-9 | Release clock and alerts, conversion choice with the buffer and the shortfall block, cancellation, refunds only to the source account, amount held at the bank, fees to institutions (M-26), overlay layer sourcing | US-ESC-018, US-ESC-022, US-ESC-013, US-ESC-017, US-ESC-014, US-FEE-001, US-FEE-002, US-FEE-003, US-FEE-004, US-FEE-007, EN-20 | 43 |
| S12 | 9 | Overlay checks, load test, pen retest, identity provider | US-GEO-001, US-GEO-004, US-GEO-002, US-GEO-003, EN-26, EN-29, US-ACC-004a | 33 |
| S13 | 9-10 | R1 completion: scope wording control, data rights, retention and legal hold, dashboard and metrics by country, fee refunds to the original payment method | US-ADM-004, US-DPR-003, US-DPR-005, US-DPR-004a, US-DPR-004b, US-ANL-003, US-ANL-001, US-CTY-003, EN-78, US-PAY-008 | 33 |
| S14 | 10 | R1 completion 2: professional payments with the bulk file only (contract developer's extra sprint) (M-12) | US-PRO-001, US-PRO-003, US-PRO-006, US-PRO-002, US-PRO-007, US-PRO-005 | 28 |

S13 falls in months 9 to 10. The web team finishes R1 there while the mobile developer sets up R2 (section 5.2). The S13 items are the ones with the least effect before month 10: scope-wording change control, data subject export, retention and legal hold, the dashboard and metrics by country (no second country has data before month 12).

S14 is new in version 0.5. Professional payments come last in R1 because they need signed and reviewed sections (US-RPT-005, US-RPT-006), the payee registry (US-ESC-015) and country configuration (US-CTY-001a), and because professionals are already paid by hand in R0. Until S14 ships, payment runs stay manual: one person prepares the list, a second approves it, and the bank portal pays. EN-78 runs in S13 so the file format is known before the build, and EN-79 (not pointed) must deliver Ghana's tax rules by then.

Version 0.8 puts each new protection from 01 v0.12 in the sprint of the feature it protects, so nothing reaches clients on the platform without it: US-CASE-016 in S8, before client beta; US-ACC-013 in S9, before the first report release; US-ESC-016 in S10, before the first escrow (M-10); US-ESC-017 in S11, with cancellations and refunds. US-PAY-008 goes in S13: until then a fee refund is made by hand in the payment provider's dashboard, which returns it to the original payment method. EN-81 (national identity access) must be done before S9 and EN-80 (legal basis for escrow, Q-28) before M-10. S8 to S11 now hold more than planning velocity (36, 37, 38 and 35 points). Under the deferred hiring plan the extra work pushes the later sprints back, and about 9 points of the R1 Musts end in S15 instead of S14, still month 10.

Version 0.9 follows the same rule for 01 v0.13. US-ESC-019 (each escrow's own bank-confirmed balance, and the block on any larger release or refund) goes in S10, before the first escrow takes a deposit on the platform (M-10); its held-amount part is tested once US-ESC-014 lands in S11. US-ESC-018 (release clock and alerts) goes in S11, before the first release on the platform, which comes weeks after the first deposit; until it ships, the case manager checks the clock by hand from the escrow list. US-ESC-020 (held-back share, Could) waits for the lawyer's answer to Q-30 and is planned in R2-D with the other R1 Coulds. EN-53 must answer Q-29 before M-07. S10 and S11 now hold 43 and 38 points, and about 17 points of the R1 Musts end in S15, still month 10.

Version 0.11 does the same for 01 v0.15. US-ESC-021 (deposit routes with the rate, margin, fees, limits and cedis delivered) and US-ESC-023 (the accepted quote recorded and checked against the bank's conversion) go in S10, before the first deposit on the platform (M-10), because RUL-35 applies to every deposit. US-ESC-022 (the conversion choice, the buffer, the shortfall block and the refund of unused money) goes in S11, before the first release; until it ships, every foreign currency deposit converts on arrival, the default, and holding until release is not offered. EN-82 runs in S2 with the other partner spikes, and EN-53 must also bring the bank's programme rate in writing (Q-33) before M-07. US-ESC-024 (daily rate comparison, Should) is planned in R2-C with the remaining R1 Shoulds; until it ships, no screen or message says "best rate" (RUL-35). S2, S10 and S11 now hold 22, 51 and 43 points, and about 32 points of the R1 Musts end in S15, still month 10.

#### Capacity against scope

Version 0.11 figures, with exchange rates and deposit routes added, for the approved plan only:

| Measure | Option A+ and S14 (approved): contract developer S3 to S14 |
|---|---|
| Planning capacity | 450 points to the end of S14 |
| R1 Must stories and Must enablers, plus US-ANL-001 | 479 points (382 + 89 + 8) |
| Gap | 29 points short in total. With the 3 points S1, S2 and S6 leave unused, about 32 points spill into S15. Must scope ends in S15, month 10 |

Version 0.9 figures, with release timing and escrow accounts added, kept for comparison:

| Measure | Option A+ and S14 (approved): contract developer S3 to S14 |
|---|---|
| Planning capacity | 450 points to the end of S14 |
| R1 Must stories and Must enablers, plus US-ANL-001 | 464 points (369 + 87 + 8) |
| Gap | 14 points short in total. With the 3 points S1, S2 and S6 leave unused, about 17 points spill into S15. Must scope ends in S15, month 10 |

Version 0.8 figures, with the fund and evidence protections added, kept for comparison:

| Measure | Option A+ and S14 (approved): contract developer S3 to S14 |
|---|---|
| Planning capacity | 450 points to the end of S14 |
| R1 Must stories and Must enablers, plus US-ANL-001 | 456 points (361 + 87 + 8) |
| Gap | 6 points short in total. S1, S2 and S6 leave 3 points unused before the new items arrive in S8 to S11, so about 9 points spill into S15. Must scope ends in S15, month 10 |

Version 0.5 figures, with EP-PRO and EN-78 added, kept for comparison:

| Measure | Baseline team | Option A as in version 0.1: contract developer S3 to S12 | Option A+ (approved): contract developer S3 to S13 | Option A+ and S14 (approved 11 November 2026): contract developer S3 to S14 |
|---|---|---|---|---|
| Planning capacity | 304 points to the end of S12 | 384 to the end of S12 | 384 to S12; 417 to the end of S13; 442 to S14 at the web team's pace | 450 to the end of S14 |
| R1 Must stories and Must enablers, plus US-ANL-001 | 438 points (343 + 87 + 8) | 438 | 438 | 438 |
| Gap | 134 short at S12. Must scope ends in S18, about month 11 | 54 short at S12. Must scope ends in S15, month 10 to 11 | 21 short at the end of S13. S14 holds 28 points against 25 at the web team's pace, so about 3 points (part of US-PRO-005 or US-PRO-007) spill into S15 | 12 points spare at the end of S14. Must scope ends in S14, month 10 |

Version 0.4 figures, kept for comparison:

| Measure | Baseline team | Option A as in version 0.1: contract developer S3 to S12 | Option A+ (recommended): contract developer S3 to S13 |
|---|---|---|---|
| Planning capacity S0 to S12 | 304 points (15 + 18 + 21 + 10 × 25) | 384 points (15 + 18 + 21 + 10 × 33) | 384 points; 417 to the end of S13 |
| R1 Must stories and Must enablers, plus US-ANL-001 | 408 points (315 + 85 + 8) | 408 points | 408 points |
| Gap | 104 points short. Must scope ends in S17, about month 11 | 24 points short. Must scope ends in S14, month 10 | 9 points spare at the end of S13. Must scope ends in S13, months 9 to 10 |
| Should items that fit before construction work starts in S16 | None | About 25 points in S14 and S15 | About 40 points in S14 and S15: US-CASE-013, US-ACC-012, US-ORD-005, US-CASE-011, US-CASE-012, US-PAY-004, US-FEE-005, US-FEE-006, US-ANL-002, US-NTF-005, EN-30, US-ACC-008, US-ACC-010, US-CASE-015, US-RPT-008 |

What the new scope means, plainly: version 0.1 already showed the baseline team 50 points short of the R1 Musts. Version 0.3 of 01 adds 46 points of R1 Must stories and enablers, and FR-CTY-003 pulls an 8-point Should (US-ANL-001) into the Must plan: 54 points more. The baseline team now finishes the R1 Musts around month 11, two months after gate G1 and one month after the Android developer starts. That is not workable: it eats the R2 start, and it collides with the country 2 configuration work that is due at month 12. The founder has three choices. All three are assumptions until the team's real velocity is known after S2.

1. **More people. Option A+ (chosen by the founder on 1 November 2026).** Add one contract developer for S3 to S13, one sprint longer than version 0.1 proposed. All R1 Musts land by the end of S13 (months 9 to 10). Gate G1 at month 9 is judged on business numbers (reports, escrows, fees paid), which the S13 tail does not affect. Cost about $17,600 `[TO VERIFY]` (section 11). This protects the R2 start, the family lines and the month-12 country 2 date.
2. **Later R1. Option B.** Keep the baseline team and accept R1 completion at month 11 (S17). Not recommended: the mobile developer would start while the web team is still on R1, and country 2 configuration (R2-B) would slip past month 12, which breaks BO-08.
3. **Move items to R2. Option C.** Downgrade named R1 Musts through change control (section 12.3) with the product owner's written agreement. Candidates with the least effect before month 10: FR-CTY-003 (metrics by country, 3 points, no second-country data until month 12), FR-ACC-004 provider integration (US-ACC-004a, 5), FR-ADM-004 (3) and FR-DPR-003, FR-DPR-004, FR-DPR-005 (13). That is 24 points. Dropping FR-CTY-003 also lets US-ANL-001 return to the Should list, so 32 points leave the Must plan: 376 against 384 with Option A, which fits S12 with almost no slack. Moving EP-FEE or FR-CTY-001 is not recommended: fees to institutions are the first visible proof of the redefinition, R0 clients already pay them by hand, and country configuration is a data-model decision that costs far more to retrofit than to build in.

**Decision, 1 November 2026:** the founder chose Option A+. The contract developer is in the plan from S3 to S13. At the end of S2, when velocity is first measured, if it is more than 20% below the table, the Option C list is applied as well.

**What professional payments add (version 0.5).** 01 v0.8 adds six R1 Must requirements for paying Haily's own professionals (FR-PRO-001, 002, 003, 005, 006 and 007) and four Shoulds. The Musts and their spike add 30 points to the R1 Must plan: 438 against 417 under Option A+ to the end of S13, so 21 points short. R1 was already near its limit (408 against 417, 9 spare); it is now over. Recommendation, for the founder to decide:

1. **Keep the six PRO Musts in R1.** RUL-27 and the two-person payment run are the controls that keep Haily's own payments apart from client money. Moving them to R2 by change control would leave professionals paid from spreadsheets for another year, and would make cost per report (BR-16) an estimate through gate G1.
2. **Start payment runs as the bulk file only.** US-PRO-005 builds preparation, two-person approval and one bulk file format for Haily's operating bank (or its mobile money provider, if runners need it). Staff upload the file in the bank's portal. No bank API, no second format, and reconciliation (US-PRO-009) is done by hand from the bank's confirmation until it ships. This keeps US-PRO-005 at 8 points.
3. **Build them in S14 and keep the contract developer one more sprint.** S14 at 33 points holds the 28 PRO Must points with 5 spare, and the R1 Musts end in S14 (month 10) instead of S13. Gate G1 at month 9 is judged on business numbers, which S14 does not affect. S14 is also the first sprint of Option R2-A in section 5.2; if the founder approves R2-A, the extension costs nothing more. If not, it costs about $1,600 `[TO VERIFY]` (section 11). Without it, about 3 points spill into S15 and the R2-A Shoulds slip by the same amount.
4. **Move the PRO Shoulds to R2.** US-PRO-004 (expenses, 5) goes first, into R2-A in S15, because it ends the last manual money process. US-PRO-009 (reconciliation, 5) goes to R2-C. US-PRO-008 (overdue alert, 2) and US-PRO-010 (cost record, 2) go to R2-D with the R1 Shoulds that S14 displaces. Until each ships, its step stays manual and two-person, as in R0.

**Decision, 11 November 2026:** the founder approved points 1 to 4. The contract developer stays through S14, payment runs start as the bulk file only, and the four PRO Shoulds move to R2 as listed. Until each ships, its step is done by hand by two people.

Option C (moving other R1 Musts to R2) is not needed if point 3 is accepted. If velocity at the end of S2 is more than 20% below plan, the Option C list applies first and EP-PRO stays.

**What fund and evidence protection adds (version 0.8).** 01 v0.12 adds five R1 Must requirements (FR-ACC-013, FR-PAY-008, FR-CASE-016, FR-ESC-016 and FR-ESC-017) and one Should (FR-RPT-012). The Musts add 18 points to the R1 Must plan: 456 against 450 to the end of S14. Recommendation, for the founder to decide:

1. **Keep the five Musts in R1, in the sprints above.** They stop the most likely frauds against a diaspora client: new bank details sent by message, a refund sent to a new account, a forged search result and a seller using someone else's identity card. Moving them to R2 would put escrows and reports live without them.
2. **Let about 9 points spill into S15.** S15 already has the contract developer under Option R2-A, so this costs nothing more. It takes the S15 capacity that R2-A gave to the first R1 Shoulds.
3. **Move those four R1 Shoulds from R2-A to R2-B**, with US-RPT-012: US-CASE-013, US-ACC-012, US-FEE-005 and US-PRO-004 (21 points with US-RPT-012). R2-B has room under Option R2-A (section 5.2). Until US-PRO-004 ships, expenses stay manual and two-person; until US-RPT-012 ships, operations draws and logs the monthly re-check sample by hand (issue I-38).

Under the decision of 12 November 2026 (Claude writes the code), these capacity figures do not plan the work. The order stands: each protection before the feature it protects.

**What release timing and escrow accounts add (version 0.9).** 01 v0.13 adds two R1 Must requirements (FR-ESC-018 and FR-ESC-019) and one Could (FR-ESC-020). The Musts add 8 points to the R1 Must plan: 464 against 450 to the end of S14. Recommendation, for the founder to decide:

1. **Keep both Musts in R1, in S10 and S11.** FR-ESC-019 stops one client's money paying for another client's purchase in the shared escrow account. FR-ESC-018 is how Haily shows the seller is paid on time with no waiting period, which is part of the promise to clients.
2. **Let about 17 points spill into S15**, 8 more than version 0.8. S15 already has the contract developer under Option R2-A, so this costs nothing more. About 8 points of R2-A enabler work move into the first sprint of R2-B, which has room (section 5.2).
3. **Keep US-ESC-020 as a Could in R2-D.** It is built only if the lawyer says a held-back share is allowed (Q-30, EN-80). If a seller agreement needs it sooner, it moves up by backlog order, not by change control.

Under the decision of 12 November 2026, these figures do not plan the work either. The order stands.

**What exchange rates and deposit routes add (version 0.11).** 01 v0.15 adds three R1 Must requirements (FR-ESC-021 to FR-ESC-023) and one Should (FR-ESC-024). The Musts and the spike EN-82 add 15 points to the R1 Must plan: 479 against 450 to the end of S14. Recommendation, for the founder to decide:

1. **Keep the three Musts in R1, in S10 and S11.** A diaspora client's largest hidden cost is often the exchange, not Haily's fee. RUL-35 says the client sees the rate, the margin, every fee and the cedis delivered before sending money, so the first deposit on the platform needs US-ESC-021 and US-ESC-023. US-ESC-022 can follow in S11 because convert on arrival is the default and needs no buffer.
2. **Let about 32 points spill into S15**, 15 more than version 0.9. S15 already has the contract developer under Option R2-A, so this costs nothing more. About 23 points of R2-A enabler work move into the first sprint of R2-B, which has room (section 5.2).
3. **Plan US-ESC-024 in R2-C.** The daily comparison is a Should. Without it the platform never claims "best rate", which RUL-35 allows. Its data sources and any fee for them come from EN-82.

Under the decision of 12 November 2026, these figures do not plan the work either. The order stands.

#### Cut line

If R1 runs late, items drop in this order. Nothing below the line is cut without change control.

1. Coulds: US-ESC-020 (while Q-30 is open), US-GEO-008, US-RPT-011, US-ORD-006.
2. Shoulds, lowest value first: US-ACC-016, US-AUD-004, US-AUD-003, US-PRO-010, US-PRO-008, US-NTF-005, US-ACC-010, US-CASE-015, US-RPT-008, US-GEO-005, US-PAY-006, US-ANL-002, US-ESC-024, US-GEO-006 with EN-21, US-PAY-004, US-PRO-009, US-CASE-012, US-CASE-011, US-FEE-006, US-ACC-008, US-ORD-005, EN-30, US-PRO-004, US-RPT-012, US-FEE-005, US-ACC-012, US-CASE-013.
3. **Cut line.** Musts below this line are cut only with change control, in the Option C order above.

US-CASE-013 (building verification) drops last among Shoulds because it opens the second property line (F-09). US-ACC-012 (home dashboard) and US-FEE-005 (recurring fees) drop just before it because they carry BO-09, the monthly contact target. US-ANL-001 is a Should but sits in the Must plan because US-CTY-003 needs it (issue I-19). In the baseline plan, all R1 Shoulds and Coulds move to R2 phases R2-A to R2-D.

### 5.2 R2: Construction and family (months 9 to 18)

**Goal.** Release construction money only against app evidence and an inspector's pass. Put country 2 on the platform by month 12. Open care visits, paperwork and errands, property management, off-plan escrow, project funds, verified listings for developers, the partner API, track records and disputes. Open insurer partner lines only if the licence position allows. Watch land for owners abroad.

**Objectives served.** BO-04, BO-05, BO-06, BO-08, BO-09, BO-10. Business requirements BR-08 to BR-12, BR-14, BR-18 to BR-21, BR-25.

**Start conditions.** Gate G1 passed and a bank agreement signed. Country 2 configuration work starts only after G-C2 (EN-44). Listings work starts only after the Act 1047 position (EN-39). Off-plan and project funds go live only with the insurer's extension (EN-40). Care visits need the vetting standard (EN-54). Property management and errands need the licence view (EN-56). Insurer lines need an insurer agreement and the licence view (EN-55). Land watch needs the answers to Q-39 and Q-40 (EN-87). Each app goes live only after both stores approve it (C-14); store accounts (EN-64) are opened at the start of R2 because Apple's organisation enrolment can take weeks `[TO VERIFY]`.

**Scope.** 99 stories in 19 epics (EP-ACC, EP-ORD, EP-PAY, EP-GEO, EP-ESC, EP-EVD, EP-MOB, EP-APP, EP-BLD, EP-PRJ, EP-LST, EP-RAT, EP-DSP, EP-PTR, EP-CARE, EP-PMG, EP-TSK, EP-INS, EP-CTY), plus enablers EN-33 to EN-43 (EN-41 superseded), EN-45, EN-54 to EN-56, EN-58 to EN-61, EN-64 to EN-77 and EN-87. Totals: 464 story points (Must 292, Should 145, Could 27) and 75 enabler points.

Version 0.20 adds EP-WCH, land watch (01 v0.29: BR-25, F-40, RUL-40): US-WCH-001 to US-WCH-008, 31 points (Must 15, Should 10, Could 6); version 0.21 adds US-WCH-009 (renewal reminders, 2 points, Should), so 33 points (Should 12). It also adds US-ACC-014 (approval keys with Face ID, a fingerprint or a passkey, 8, Should), which goes with the client app. Land watch is planned in R2-C after care visits and errands, because it reuses Haily Field check-in and capture (US-MOB-002, US-MOB-012), official searches from Haily's own account (US-CASE-016) and the satellite comparison (US-GEO-007). The scope count above and the phase and capacity tables are not recounted, per the 12 November note on building with Claude. Section 7.2 has the totals counted from the backlog rows.

**Team.** R1 team plus a mobile developer (React Native, building both apps for iOS and Android, with native module experience on both platforms) and a QA engineer `[TO VERIFY]`. The recommendation below adds the contract developer through R2 (Option R2-A). The QA engineer adds no planned points. They own test automation, device testing and document 05 test runs, which lowers defect load on developers. The country 2 lead and field team are operations, outside this count.

**Sequence.** The new lines are ordered by what they reuse. Care visits and errands come first in R2-C because they reuse the field app check-in (US-MOB-012), the case workflow and the amount held at the bank (US-ESC-014), and because BO-09 (40% of clients with a recurring line) is a G2 target. Property management follows because it reuses inspections (US-MOB-007) and the contractor panel (US-BLD-003) for repairs. Insurer lines come last, in R2-D, because they depend on Q-17 and C-11 (EN-55) and add no engine.

| Phase | Sprints | Month | Goal | Items | Points |
|---|---|---|---|---|---|
| R2-A | S13-S15 | 9-10 | Mobile set-up (React Native, two app targets), store accounts and credentials, native-module and performance spikes; bank, legal, carer, insurer and country 2 data location spikes; R0 data migration. The web team finishes R1 Musts in S13 to S15 (professional payments in S14; the version 0.8, 0.9 and 0.11 tail in S15, 5.1) | EN-33, EN-34, EN-64, EN-65, EN-66, EN-70, EN-71, EN-74, EN-69, EN-76, EN-35, EN-45, EN-39, EN-40, EN-54, EN-55, EN-56 | 32 |
| R2-B | S16-S21 | 10-13 | Construction core: Haily Field on iOS and Android with check-in, inspections, milestone releases, disputes; App Attest and iOS background upload spikes; store listings, privacy disclosures, submission rehearsal and store approval of Haily Field (M-37, M-38); in-app deletion and minimum version for both apps. Country 2 on the platform by month 12: data location, copy configuration, publish (M-28). Organisation accounts for institutions. First R1 Shoulds, moved from R2-A in version 0.8, and monthly random re-checks | EN-72, EN-73, EN-67, EN-68, EN-75, US-MOB-001, US-MOB-002, US-MOB-003, US-MOB-004a, US-MOB-004b, US-MOB-005a, US-MOB-005b, US-MOB-006, US-MOB-007, US-MOB-008, US-MOB-009, US-MOB-011a, US-MOB-011b, US-MOB-012, US-MOB-010, US-EVD-006, US-ESC-010, US-BLD-001, US-BLD-002, US-BLD-003, US-BLD-004, US-BLD-005a, US-BLD-005b, US-BLD-006, US-BLD-007, US-BLD-008, US-BLD-009, US-BLD-010, US-BLD-012, US-DSP-001, US-DSP-002, US-DSP-003, US-DSP-004, US-ORD-007, US-CTY-002a, US-CTY-002b, US-CTY-004, EN-59, US-ACC-011, EN-61, US-PAY-006, US-GEO-005, US-APP-004, US-APP-006, US-CASE-013, US-ACC-012, US-FEE-005, US-PRO-004, US-RPT-012 | 234 |
| R2-C | S22-S27 | 13-16 | Haily client app on the shared codebase, then store review (M-39 at month 17). Family lines first: care visits and errands (reuse the field app and case workflow), then property management (reuses inspections and the contractor panel), off-plan, project funds, statement import, listings, partner API; remaining R1 Shoulds | US-CARE-002, US-CARE-003, US-CARE-004, US-CARE-005, US-CARE-006, US-CARE-001, US-TSK-002, US-TSK-003, US-TSK-004, US-TSK-001, US-TSK-005, US-PMG-002, US-PMG-003, US-PMG-005, US-PMG-001, US-PMG-004, US-PMG-006, EN-58, US-BLD-011a, US-BLD-011b, US-PRJ-005, US-PRJ-001, US-PRJ-002, US-PRJ-003, US-PRJ-004, US-ESC-011, US-DSP-005, US-LST-002, US-LST-003, US-LST-006, US-LST-008, US-LST-001, US-LST-004a, US-LST-004b, US-LST-005, US-LST-007, US-LST-010, US-PAY-007, US-PTR-002, US-PTR-001, US-PTR-004, EN-36, EN-43, EN-21, US-GEO-006, US-AUD-003, US-AUD-004, US-APP-001a, US-APP-001b, US-APP-001c, US-APP-001d, US-APP-001e, US-APP-002, US-APP-005, EN-77, US-PRO-009, US-ESC-024 | 260 |
| R2-D | S28-S31 | 16-18 | Insurer partner lines (only if EN-55 allows), track records, hardening: scale test, pen test, accessibility; client app store review and biometric unlock; country 3 manual service runs; Coulds if capacity allows | US-INS-002, US-INS-003, US-INS-001, US-INS-004, US-RAT-001, US-RAT-002, US-RAT-003, US-RAT-004, EN-37, EN-38, EN-42, EN-60, US-GEO-007, US-ESC-012, US-PTR-003, US-ORD-006, US-RPT-011, US-GEO-008, US-ESC-020 (only if Q-30 allows), US-APP-003; R1 Shoulds moved from R2-A in version 0.5: US-ORD-005, US-CASE-011, US-CASE-012, US-PAY-004, US-FEE-006, US-ANL-002, US-NTF-005, EN-30, US-ACC-008, US-ACC-010, US-CASE-015, US-RPT-008; US-PRO-008, US-PRO-010 | 110 |

R2 also carries the R1 completion in S13 to S15 and the R1 Shoulds in R2-B to R2-D. In version 0.5, S14 goes to professional payments, so 29 points of R1 Shoulds move from R2-A to R2-D, lowest on the cut line first. In version 0.8, R1 completion grows from 59 points (S13 and S14) to 75 (33 in S13, 33 in S14 and about 9 in S15), and the four R1 Shoulds left in R2-A (16 points) move to R2-B with US-RPT-012 (5). In version 0.9, R1 completion grows to 83 (33 in S13, 33 in S14 and about 17 in S15), and US-ESC-020 (3, Could) joins R2-D. In version 0.11, R1 completion grows to 98 (33 in S13, 33 in S14 and about 32 in S15), and US-ESC-024 (5, Should) joins R2-C.

| R2 capacity check | Baseline: one mobile developer | Option R2-A (approved 11 November 2026): plus the contract developer S14 to S31 | Option R2-B: plus a second mobile developer S16 to S31 |
|---|---|---|---|
| Capacity S13 to S31 | 651: web 19 × 25, contract developer 8 in S13, mobile 8 in S13 to S15 then 16 × 10 | 795: baseline plus 18 × 8 | 811: baseline plus 16 × 10 |
| Demand: R1 completion 98, R2 phases 636 | 734 | 734 | 734 |
| Unplanned capacity | short by 83 (about 13%) | 61 (about 8%) | 77 (about 9%) |
| R2-A (S13 to S15): capacity against demand 130 | 91, short by 39 | 107, short by 23 (moves into R2-B) | 91, short by 39 |
| R2-B (S16 to S21): capacity against demand 234 | 210, short by 24 | 258 (257 with the 23 from R2-A) | 270 |
| R2-C (S22 to S27): capacity against demand 260 | 210, short by 50 | 258, short by 2 (moves into R2-D) | 270 |
| R2-D (S28 to S31): capacity against demand 110 | 140 | 172 | 180 |
| Extra cost (assumption) | none | about $28,800: 18 sprints at about $1,600 `[TO VERIFY]` | a second salary for about 8 months, rate `[TO VERIFY]` |

All figures are assumptions. Version 0.3 left 114 points (18%) unplanned under the earlier plan for a single Android field app. The decision to publish both apps on both stores adds 101 points: the client app (EP-APP, 61), iOS work in the field app (US-MOB-002 re-estimated and US-MOB-004b, 8) and store and native-module enablers (EN-33 rewritten, 3 more; EN-64 to EN-77, 29). Demand rises from 537 to 638. Version 0.5 adds 44 points for professional payments (30 of R1 Must completion in S13 and S14, 14 of PRO Shoulds), so demand is 682. Version 0.8 adds 21: 16 more of R1 Must completion and US-RPT-012 (5), so demand is 703. Version 0.9 adds 11: 8 more of R1 Must completion and US-ESC-020 (3), so demand is 714. Version 0.11 adds 20: 15 more of R1 Must completion and US-ESC-024 (5), so demand is 734.

**Is one mobile developer enough?** No. With one mobile developer, R2 is about 83 points short in total (version 0.11), and R2-A to R2-C are short by about 113 points, which would push the client app past its store review buffer and into gate G2. The work that needs native skills alone (native modules on two platforms, the field app's capture, signing and queue, store set-up) is about 100 points before the construction pilot at month 13, against about 50 points of mobile capacity by then. React Native helps here: the app screens, queue logic and API client are TypeScript, which the web developers already write.

**Decision, 11 November 2026: Option R2-A, approved by the founder.** Hire one mobile developer who has shipped native modules on both iOS and Android, to own capture, signing, attestation, background upload and store releases. Keep the contract developer from S14 to S31 on the shared TypeScript packages, client app screens and web work, so the web team does not slow. This restores about 10% spare (version 0.9; about 8% in version 0.11), costs about $28,800 `[TO VERIFY]`, needs no new hire, and can stop at any sprint. Decide at the end of S15: if the native-module spikes (EN-70 to EN-74) show more native work than planned, add a second mobile developer or a native contractor for R2-B and R2-C (Option R2-B). Both options are for the founder to decide; neither is approved yet. The second lever is the cut line below. If dependencies do not bite, the team pulls R2 Coulds and R3 discovery forward.

R2 still has the most outside dependencies: the bank's file or API, the Act 1047 position, the insurer's extension, the carer vetting standard, the insurer partner and licence, store review and the store payment position (Q-23), contractor uptake and field defects on low-end phones.

**Cut line for R2.** Coulds first (US-INS-001, US-INS-004, US-ESC-012, US-GEO-007, US-PTR-003, US-WCH-004, US-WCH-007, the R1 Coulds), then Shoulds from the lines that are blocked or late: EP-INS if EN-55 fails (the whole line stays off by configuration, including its Must), EP-LST Shoulds if Act 1047 is unclear, off-plan and project funds (US-BLD-011a/b, EP-PRJ) if the insurer will not extend cover, EP-PMG if Q-18 shows a licence is needed, EP-WCH if Q-39 or Q-40 is open (the whole line waits, including its Musts), then EP-RAT and EP-PTR Shoulds, then the Should parts of the family lines (US-CARE-001, US-TSK-001, US-TSK-005, US-PMG-001, US-PMG-004, US-PMG-006), then the client app's Shoulds (US-APP-002, US-APP-003). If the client app itself slips past month 17, clients keep using the phone-first portal, which already offers every client feature; F-36 then moves to R3 by change control. Never cut: the construction Must path (EP-MOB, EP-BLD Musts, US-ESC-010, EP-DSP Musts) because gate G2 depends on it; store approval of Haily Field and the store-rule stories in both apps (US-APP-004, US-APP-006), without which neither app can be published; country 2 on the platform (US-CTY-002a, US-CTY-002b, US-CTY-004, EN-59) because BO-08 and G2 depend on it; and the EP-CARE and EP-TSK Musts because the G2 recurring-line target depends on them.

### 5.3 R3: Scale (months 18 to 36)

**Goal.** Put country 3 on the platform, run the events line, digitise traditional authority records, open family and stool listings and materials ordering, and decide the relocation, shipping and investing lines on evidence.

**Start conditions.** Gate G2 passed. For country 3, its manual service has passed its own 90-day validation (G-C3, EN-60) before any configuration work. Events open only with vendors verified the same way as institutions.

**Scope.** 9 stories in 4 epics (EP-EVT, EP-REC, EP-LST, EP-BLD) and enablers EN-46, EN-62 and EN-63: 66 points. 01 specifies R3 lightly. Most R3 work will come from R2 data and a later version of 01. Relocation and shipping, vehicles and investing have no requirements yet and get discovery only (EN-63).

**Team and budget.** R3 falls after the 18-month pre-seed. Team and funding are `[TO VERIFY]` and depend on a later round.

| Phase | Month | Goal | Items | Points |
|---|---|---|---|---|
| R3-A | 18-21 | Country 3 configuration and go-live (if gate G-C3 passed), events pilot, discovery for relocation, shipping and investing partners | EN-62, EN-46, US-EVT-001, US-EVT-002, US-EVT-003, EN-63 | 19 |
| R3-B | 21-24 | Records programme pilot | US-REC-001, US-REC-002, US-REC-003, US-REC-004 | 26 |
| R3-C | 24-30 | Relocation, shipping and investing lines specified in 01 or dropped, from EN-63; improvements from R2 data | - | 0 |
| R3-D | 27-36 | Family and stool listings, materials ordering | US-LST-009, US-BLD-013 | 21 |

**Cut line for R3.** US-EVT-001 to US-EVT-003, US-LST-009 and US-BLD-013 (Coulds) first, then EP-REC Shoulds. EN-62 (country 3 configuration) is cut only if the country 3 pilot is stopped.

### 5.4 Country 2 manual phase (months 5 to 9)

The second country repeats Ghana's R0 with its own team, inside R1's timeline. It uses no engineering capacity. Its items are enablers so their dates are tracked.

| Month | What happens | Items | Owner |
|---|---|---|---|
| 5 | Nigeria confirmed as country 2 (Q-15 answered). Country 2 lead appointed. Scope statement and report template adapted with a local lawyer and reviewed by the insurer. Lawyer, surveyor and runner contracted | EN-47, EN-48, EN-49, M-24 | Founder |
| 6 to 9 | Manual service: reports from the adapted template, two-person review, hash log, tracker spreadsheet. Fees to institutions by hand where clients ask. Partner bank or escrow agent talks and insurer shortlist | EN-44, EN-50, EN-51 pattern, M-25 | Country 2 lead |
| 9 | Day-90 review against the Ghana R0 criteria adapted for the country `[TO VERIFY]`. Gate G-C2 | EN-44, M-27 | Founder |
| 10 to 12 | If G-C2 passes: data location spike and stack (EN-45), copy and edit Ghana's configuration (US-CTY-004), publish (EN-59). Go-live M-28 | R2-B | Engineering lead, country 2 lead |

Country 3 repeats this in months 15 to 19 (EN-60, EN-62, M-30, M-33, M-34).

## 6. Epic catalogue

Size: S up to 15 points, M 16 to 30, L 31 to 55, XL over 55.

| Epic | Name | Goal | Features | FR range | Release | Priority | Stories | Points | Size |
|---|---|---|---|---|---|---|---|---|---|
| EP-ACC | Accounts and identity | Safe sign-up, sign-in, MFA (with SMS codes for clients and Face ID approvals), identity checks, role-based access, the client's home dashboard and guide currency | F-01, F-35 | FR-ACC-001 to 016 | R1, R2 | Must | 17 | 70 | XL |
| EP-ORD | Orders and leads | Clients order a report or an extra inspection online | F-02 | FR-ORD-001 to 007 | R1, R2 | Must | 7 | 19 | M |
| EP-PAY | Payments for Haily fees | Take Haily's own fees by card and mobile money; never take client money | F-02 | FR-PAY-001 to 008 | R1, R2 | Must | 9 | 27 | M |
| EP-CASE | Verification case workflow | Run every case through owned, dated tasks with required evidence, and follow each purchase's registration to the certificate | F-03, F-06, F-09, F-39 | FR-CASE-001 to 018 | R1 | Must | 18 | 66 | XL |
| EP-RPT | Report builder | Build, sign, review, hash and version reports from the template | F-04, F-09 | FR-RPT-001 to 012 | R1 | Must | 12 | 44 | L |
| EP-GEO | Geospatial checks and monitoring | Automatic overlay checks, images and later change detection | F-05, F-24 | FR-GEO-001 to 008 | R1, R2 | Must | 8 | 40 | L |
| EP-ESC | Escrow tracking | Mirror the bank's escrows and amounts held at the bank, each with its own balance; control every release instruction, payee and refund, and its timing; show every rate, margin and fee before money converts; one account per client with commitments inside it; release a purchase only once the lawyer holds the originals | F-08, F-17, F-23, F-29, F-39 | FR-ESC-001 to 030 | R1, R2 | Must | 31 | 119 | XL |
| EP-EVD | Evidence store | Tamper-evident, never-overwritten evidence served safely | F-07 | FR-EVD-001 to 006 | R1, R2 | Must | 6 | 21 | M |
| EP-MOB | Field app, Haily Field (iOS and Android) | Offline, signed, in-app capture, check-in and check-out for all field roles | F-15, F-30 | FR-MOB-001 to 012 | R2 | Must | 15 | 78 | XL |
| EP-APP | Client mobile app, Haily (iOS and Android) | The portal's client features on the App Store and Google Play, with push, biometric unlock, in-app account deletion, fees by store rules and a minimum version | F-36 | FR-APP-001 to 006 | R2 | Must | 10 | 61 | XL |
| EP-BLD | Construction, off-plan and buildings | Milestone releases, inspections, dashboard, off-plan, materials | F-16, F-17, F-27 | FR-BLD-001 to 013 | R2, R3 | Must | 15 | 78 | XL |
| EP-PRJ | Project funds | Pay checked suppliers against invoices for funded projects | F-18 | FR-PRJ-001 to 005 | R2 | Should | 5 | 22 | M |
| EP-LST | Verified listings | List only verified assets and sell them through escrow | F-19, F-26 | FR-LST-001 to 010 | R2, R3 | Should, with Must rules | 11 | 47 | L |
| EP-RAT | Track records and ratings | Public track records for sellers, contractors and professionals | F-20 | FR-RAT-001 to 004 | R2 | Should | 4 | 16 | M |
| EP-DSP | Disputes | Freeze releases and resolve disputes on fixed timelines | F-21 | FR-DSP-001 to 005 | R2 | Must | 5 | 16 | M |
| EP-PTR | Partner API | Consent-based plot status for banks and developers | F-22 | FR-PTR-001 to 004 | R2 | Should | 4 | 23 | M |
| EP-NTF | Notifications and messaging | Status, task and approval messages by email, SMS and WhatsApp | F-06, F-10 | FR-NTF-001 to 005 | R1 | Must | 6 | 17 | M |
| EP-ADM | Administration | Templates, prices, partners and rules as configuration | F-11 | FR-ADM-001 to 005 | R1 | Must | 5 | 19 | M |
| EP-AUD | Audit | Append-only, searchable, hash-chained audit log | F-12 | FR-AUD-001 to 004 | R1 | Must | 4 | 13 | S |
| EP-ANL | Analytics and reporting | Operating dashboard and exports from platform data | F-13 | FR-ANL-001 to 003 | R1 | Should | 3 | 12 | S |
| EP-DPR | Data protection and retention | Notice, consent, data rights, retention and export control under Act 843 | F-14 | FR-DPR-001 to 005 | R1 | Must | 6 | 18 | M |
| EP-FEE | Payments to institutions | Verify the institution, check the invoice, pay the institution direct, return the receipt | F-29 | FR-FEE-001 to 007 | R1 | Must | 7 | 25 | M |
| EP-CARE | Care visits | Vetted carers, check-in and check-out, family confirmation, pay only for confirmed visits | F-30 | FR-CARE-001 to 006 | R2 | Should feature, Must rules | 6 | 26 | M |
| EP-PMG | Property management | Tenants, rent to the owner's own account, repairs paid against quotes and inspection | F-31 | FR-PMG-001 to 006 | R2 | Should feature, Must rules | 6 | 28 | M |
| EP-TSK | Paperwork and errands | Catalogue per country, vetted agents, fees to the agency, completion by the document | F-32 | FR-TSK-001 to 005 | R2 | Should feature, Must rules | 5 | 18 | M |
| EP-CHT | Task chat | A chat with the errand agent or carer while the work is under way; contact details, payment requests and offensive words blocked | F-38 | FR-CHT-001 to 006 | R2 | Should | 6 | 22 | M |
| EP-INS | Insurer partner lines | Health and funeral cover sold as the insurer's product; premiums never to Haily | F-33 | FR-INS-001 to 004 | R2 | Could feature, Must rule | 4 | 14 | S |
| EP-EVT | Events and ceremonies | Verified vendors paid against invoices and delivery evidence | F-34 | FR-EVT-001 to 003 | R3 | Could | 3 | 13 | S |
| EP-REC | Records programme | Digitise authority records and use them in searches | F-25 | FR-REC-001 to 004 | R3 | Should | 4 | 26 | M |
| EP-CTY | Multi-country | Country as configuration from R1; data kept where each law requires and new countries by copying, in R2 | F-28 | FR-CTY-001 to 004 | R1 basic, R2 full | Must | 6 | 32 | L |
| EP-PRO | Professional payments | Pay the professionals Haily contracts from its own account for accepted work, never from client money, with two-person payment runs and tax per country | F-37 | FR-PRO-001 to 013 | R1; 011 to 013 in R2 | Must | 13 | 53 | L |
| EP-WCH | Land watch | Watch a plot the client owns with scheduled official searches, site visits and satellite checks, and alert the client and the case manager the same day when anything changes | F-40 | FR-WCH-001 to 009 | R2 | Should feature, Must rules | 9 | 33 | L |
| EP-PLAT | Platform and enablers | Infrastructure, CI/CD, observability, security, performance, accessibility, spikes, R0 tooling, country field teams, app store set-up | NFRs | None (NFR-…, Q-…, AS-…) | R0 to R3 | Must | 87 items | 180 | XL |

## 7. Product backlog

### 7.1 How to read the backlog

- Stories are grouped by epic and ordered by release, then priority, then number.
- Each story's number equals the FR it implements. Priority and release are copied from 01.
- Points are assumptions (section 2.5).
- "Depends on" lists stories or enablers that must be done first.
- Personas are from 01 B3 (P-01 to P-17). Where a story's user is a role from 01 C2 with no persona, the role is named.
- Acceptance criteria follow each epic's table. Document 05 turns each criterion into test cases (`TC-<MODULE>-nnn-nn`).

### 7.2 Totals

| Release | Must | Should | Could | Story points | Enabler points | Total points |
|---|---|---|---|---|---|---|
| R0 | – | – | – | – | Not pointed (EN-01 to EN-08, EN-51, EN-83, EN-84) | – |
| R1 | 111 stories, 413 points | 27 stories, 90 points | 4 stories, 12 points | 515 | 99 | 614 |
| R2 | 67 stories, 318 points | 45 stories, 190 points | 7 stories, 33 points | 541 | 75 | 616 |
| R3 | – | 4 stories, 26 points | 5 stories, 34 points | 60 | 6 | 66 |
| **All** | **178 stories, 731 points** | **76 stories, 306 points** | **16 stories, 79 points** | **1,116** | **180** | **1,296** |

These totals are counted from the story and enabler rows in this section (version 0.21). 270 user stories cover all 253 FRs in 01 version 0.34: 239 FRs have one story each, and 14 large FRs are split into lettered sub-stories (US-ACC-004a/b, US-PAY-001a/b, US-ESC-008a/b, US-MOB-004a/b, US-MOB-005a/b, US-MOB-011a/b, US-BLD-005a/b, US-BLD-011a/b, US-LST-004a/b, US-DPR-004a/b, US-NTF-001a/b, US-CTY-001a/b, US-CTY-002a/b, and US-APP-001a to US-APP-001e). There are 87 enabler items, one of them superseded (EN-41). Version 0.11 had 241 stories for 224 FRs and 82 enablers. Versions 0.12 to 0.19 kept those figures, although they added 14 stories (US-ESC-025 to US-ESC-029, EP-CHT and US-PRO-011 to US-PRO-013) and two enablers (EN-83, EN-84); version 0.20 counts them. Versions 0.9 and 0.10 had 237 stories for 220 FRs and 81 enablers. Version 0.8 had 234 stories for 217 FRs. Versions 0.5 to 0.7 had 228 stories for 211 FRs and 79 enablers. Version 0.4 had 218 stories for 201 FRs and 77 enablers. Version 0.3 had 207 stories for 195 FRs and 63 enablers; version 0.1 had 170 stories for 159 FRs and 46 enablers.

### EP-ACC: Accounts and identity

17 stories, 70 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-ACC-001 | As a diaspora buyer (P-01), I want to sign up with my email address and mobile number, each confirmed by a one-time code, so that Haily can reach me and knows the contact details are mine. | Must | R1 | 5 | EN-09, EN-22 |
| US-ACC-002 | As a client (P-01, P-02), I want to sign in with email or phone and a password, or with a one-time code, so that I can get in quickly from any device. | Must | R1 | 3 | US-ACC-001 |
| US-ACC-003 | As a reviewer (P-04), I want multi-factor authentication on my account, so that a stolen password cannot approve a report or a release. | Must | R1 | 5 | US-ACC-002 |
| US-ACC-004a | As a case manager (P-03), I want each client's identity checked through the identity check provider, so that no report is released and no escrow opened for an unverified person. | Must | R1 | 5 | US-ACC-004b, EN-19 |
| US-ACC-004b | As a case manager (P-03), I want to record a manual document check when the provider cannot decide or is unavailable, so that clients with a Ghana Card or foreign passport are never stuck. | Must | R1 | 3 | US-ACC-001, US-EVD-001 |
| US-ACC-005 | As an administrator (P-14), I want to store each professional's licence number, licence body and expiry date, so that only licensed people sign report sections (RUL-20). | Must | R1 | 3 | US-ACC-006 |
| US-ACC-006 | As an administrator (P-14), I want to invite staff, professionals, contractors and inspectors and assign their roles, so that each person gets the access their job needs and nothing more. | Must | R1 | 3 | US-ACC-001 |
| US-ACC-007 | As a reviewer (P-04), I want each user to see only the cases, projects and listings assigned to them, owned by them or within their operational scope, with staff seeing only their own country and team, so that client and seller data stays private (Act 843). | Must | R1 | 8 | US-ACC-006, EN-32 |
| US-ACC-009 | As a client (P-01, P-02), I want my account locked after 5 failed sign-in attempts for 15 minutes, and to be told, so that someone guessing my password is stopped. | Must | R1 | 2 | US-ACC-002, US-NTF-001a |
| US-ACC-013 | As a reviewer (P-04), I want every seller, grantor, consenting party and individual payee checked against the national identity system through the approved channel, never from a copy of their card, so that no report is released and no payee verified on a borrowed or forged identity (RUL-31). | Must | R1 | 5 | EN-19, EN-81, US-ACC-006, US-EVD-001 |
| US-ACC-015 | As a diaspora buyer (P-01), I want a 6-digit code sent by SMS as my second factor at sign-in and for an approval on the website, so that I can approve safely without installing an authenticator app (FR-ACC-015). | Must | R1 | 5 | US-ACC-002, US-ACC-003, EN-22 |
| US-ACC-008 | As a diaspora buyer (P-01), I want to name a representative in the home country with read-only access to one case or project, so that a relative can follow progress without being able to act for me. | Should | R1 | 3 | US-ACC-007 |
| US-ACC-010 | As a client (P-01, P-02), I want to choose my notification preferences and preferred channel, so that I hear about my case where I actually read messages. | Should | R1 | 2 | US-NTF-001a, US-NTF-001b |
| US-ACC-012 | As a family supporter (P-15), I want to add family members, properties and institutions to my account and see everything running at home in one dashboard, so that I manage my mother's care, the school fees and the house from one place (F-35). | Should | R1 | 5 | US-ACC-007, US-FEE-001 |
| US-ACC-016 | As a family supporter (P-15), I want to choose the currency amounts are shown in as a guide beside the home currency (by default the one for my country of residence, another with a published guide rate, or none), so that I understand amounts at a glance and never mistake a guide for a quote (FR-ACC-016, RUL-35). | Should | R1 | 2 | US-ADM-002, US-ADM-005, US-ACC-012 |
| US-ACC-011 | As a developer, seller, institution or insurer (P-10, roles in 01 C2), I want an organisation account with several users, so that my sales team, bursar's office or claims team can work on our account together. | Should | R2 | 3 | US-ACC-007, US-FEE-001 |
| US-ACC-014 | As a diaspora buyer (P-01), I want to approve with Face ID or a fingerprint through an approval key on my phone, or a passkey in the browser, instead of typing a code, so that each approval is quick and still needs a fresh step-up that only I can give (FR-ACC-014). | Should | R2 | 8 | US-ACC-003, US-ACC-015, EN-34, EN-71 |

Acceptance criteria:

- **US-ACC-001** (implements FR-ACC-001)
  1. Given a visitor on the sign-up page, when they submit a valid email and mobile number, then a one-time code is sent to each and the account stays unverified until both codes are entered.
  2. Given an expired or wrong code, when it is entered, then it is rejected and the user can request a new code.
  3. Given an email or number already on an account, when someone signs up with it, then sign-up is refused without revealing whose account it is.
- **US-ACC-002** (implements FR-ACC-002)
  1. Given a verified account, when the user enters the right identifier and password, then they are signed in and the sign-in is written to the audit log.
  2. Given a verified account, when the user asks for a one-time code, then the code goes only to a verified email or number on that account.
  3. Given a wrong password, when sign-in fails, then the failure counts towards the lockout in US-ACC-009.
- **US-ACC-003** (implements FR-ACC-003)
  1. Given a user with a staff, professional, administrator or release-approver role, when they sign in without completing the second factor, then access is refused.
  2. Given a client who becomes a release approver, when they try to approve for the first time, then they must enrol a second factor first.
  3. Given an administrator, when they try to switch off multi-factor authentication for a staff account, then the system refuses.
- **US-ACC-004a** (implements FR-ACC-004)
  1. Given a client with no passed identity check, when a report is about to be released or an escrow opened, then the action is blocked and the client is asked to complete the check.
  2. Given the provider returns a pass, when the result arrives, then the status becomes verified and the provider reference is stored, with no document images kept beyond what the data catalogue allows.
  3. Given the provider returns fail or inconclusive, when the result arrives, then the client goes to the manual check queue in US-ACC-004b.
- **US-ACC-004b** (implements FR-ACC-004)
  1. Given a client with no provider check, or one routed to the manual queue, when a case manager records document type, number and outcome, then the status is set to verified (manual) with the checker's name and the audit log records it.
  2. Given a manual check, when the document copy is uploaded, then it is held in the evidence store with restricted access.
- **US-ACC-005** (implements FR-ACC-005)
  1. Given a lawyer whose licence is verified and in date, when they open their section, then signing is allowed.
  2. Given a licence that is expired or not yet verified, when the professional tries to sign by screen or API, then signing is blocked with the reason shown.
  3. Given an administrator verifies a licence, when they save, then the verifier and date are stored.
- **US-ACC-006** (implements FR-ACC-006)
  1. Given an administrator, when they send an invitation with a role, then a single-use link is sent that expires after a configured time.
  2. Given an accepted invitation, when the account is created, then the role assignment is written to the audit log with the administrator's name.
- **US-ACC-007** (implements FR-ACC-007)
  1. Given a lawyer assigned to case A only, when they request case B by screen or API, then access is refused and the attempt is logged.
  2. Given a client, when they list cases, then only their own cases appear.
  3. Given a case manager scoped to Ghana, when they list or query work, then nothing from another country appears (US-CTY-001b).
  4. Given the role matrix in 01 section C2, when the automated tests run, then every role has allow and deny tests for each object type.
- **US-ACC-009** (implements FR-ACC-009)
  1. Given 5 failed attempts, when a sixth attempt is made within 15 minutes, then it is refused even with the right password.
  2. Given a lockout, when it starts, then the user is notified on their verified channel.
  3. Given 15 minutes have passed, when the right password is entered, then sign-in succeeds.
- **US-ACC-013** (implements FR-ACC-013)
  1. Given a seller, grantor, consenting party or individual payee with no passed check, when a report is about to be released or the payee is to be verified, then the action is blocked and the missing check is named.
  2. Given the national identity system confirms a match through the approved channel (IF-03), when the result arrives, then the result, its reference and time are stored with the person's record, and no biometric data is kept.
  3. Given a photocopy, scan or photo of an identity card, when a staff member tries to mark a check passed from it, then the system refuses; only a result from the approved channel passes (RUL-31).
  4. Given the identity service is down or returns no match, when a check is needed, then it stays pending or failed, the case manager is alerted, release and payee verification stay blocked, and no user can override it.
- **US-ACC-015** (implements FR-ACC-015)
  1. Given a client with a confirmed mobile number, when they sign in or step up for an approval on the website, then a random 6-digit code is sent by SMS; it works once and for 5 minutes, is stored only as a hash, and the step-up is recorded as `sms_code`.
  2. Given 5 wrong tries, or more than 3 sends in 10 minutes or 10 in a day `[TO VERIFY]`, when another try or send is asked for, then it is refused and the client is told when they can try again.
  3. Abuse: given a staff member (CM, RV, AD, AN, DPO, SUP) or anyone holding RR or PY, when an SMS code is requested or presented, then the service and the database both refuse it.
  4. Given the mobile number changed, or the network's SIM-swap check reports a recent swap `[TO VERIFY provider]`, when the client tries to approve by SMS within 72 hours, then it is refused with the reason and the end time; Face ID or an authenticator still work.
  5. Given a client whose second factor is SMS, when they reset their password, then both the email code and an SMS code are needed. The SMS text holds no amount and no account number, and says "Do not share this code. Haily will never call you for it."
- **US-ACC-008** (implements FR-ACC-008)
  1. Given a client invites a representative to a case, when the representative signs in, then they see status and documents for that case only.
  2. Given a representative, when they try to approve, pay or change anything, then the action is refused.
  3. Given a client revokes the representative, when the representative next makes a request, then access is refused.
- **US-ACC-010** (implements FR-ACC-010)
  1. Given a user sets WhatsApp as preferred, when a status message is due, then it is sent by WhatsApp and logged.
  2. Given a user turns SMS off, when a status message is due, then no SMS is sent.
- **US-ACC-012** (implements FR-ACC-012)
  1. Given my account, when I add a family member with name, relationship, address and whether they may confirm visits, then they appear on my dashboard with the lines linked to them.
  2. Given cases, payments and escrows, and from R2 visits, repairs and errands, when I open the home dashboard, then each shows its latest plain-language status and next expected date.
  3. Given a family member I remove, when I confirm, then their record is kept under retention rules and no new line can be linked to them.
- **US-ACC-016** (implements FR-ACC-016)
  1. Given a client with no choice saved, when amounts are shown, then the guide currency is the one configured for their country of residence (FR-ADM-005).
  2. Given the client picks another currency with a published guide rate, or none, when they save, then every screen shows that guide or no guide. A currency with no published guide rate is not offered.
  3. Abuse: given any approval, quote or payment, when it is shown, then the home currency comes first and the guide is marked as a guide; no payee is paid and no money converts at the guide rate (RUL-35).
- **US-ACC-011** (implements FR-ACC-011)
  1. Given an organisation administrator, when they invite a colleague, then the colleague sees the organisation's listings, estates, invoices or policies and nothing else.
  2. Given an institution's organisation account, when a user confirms an invoice, then the confirmation records both the organisation and the person.
  3. Given a user is removed from the organisation, when they next make a request, then access to its data is refused.
- **US-ACC-014** (implements FR-ACC-014)
  1. Given a person who entered their authenticator code or an SMS code in the last 5 minutes, when they register a phone or a passkey, then Haily stores only the public key, never biometric data, and the registration is audited. An SMS code is refused while SMS approvals are paused.
  2. Given an approval, when the person confirms with Face ID or a fingerprint, then the key signs a random one-time challenge that expires after 2 minutes; the step-up counts for that approval as a code step-up does, is recorded as `device_biometric`, and no code is asked for.
  3. Abuse: given a wrong signature, a used or expired challenge, a revoked key or another person's key, when it is presented, then the step-up is refused and audited.
  4. Given a password reset, a suspension, an account closure, a new mobile number or the authenticator switched off, when it happens, then every key is revoked. An account lock alone revokes none.
  5. Given a passkey in the browser, when it is made or used, then it must be a platform authenticator with user verification, on an origin Haily serves the app from. Given the biometric is unavailable, not set up or cancelled three times, then the app falls back to the authenticator code, or else an SMS code.

### EP-ORD: Orders and leads

7 stories, 19 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-ORD-001 | As a diaspora buyer (P-01), I want to order a verification by entering the plot details and seller contact and uploading the site plan, so that Haily has what it needs to start without phone calls. | Must | R1 | 5 | US-ACC-001, US-EVD-001 |
| US-ORD-002 | As a diaspora buyer (P-01), I want to choose a tier and see the price in my currency before paying, so that I know exactly what I will be charged. | Must | R1 | 3 | US-ADM-002 |
| US-ORD-003 | As a diaspora buyer (P-01), I want to read the scope statement and terms before I pay, so that I know what the report does and does not cover. | Must | R1 | 2 | US-RPT-004 |
| US-ORD-004 | As a case manager (P-03), I want a case created only after payment is confirmed or an offline payment is recorded with proof, so that we never start work that has not been paid for. | Must | R1 | 3 | US-PAY-001a, US-CASE-001 |
| US-ORD-005 | As a case manager (P-03), I want the lead source of every order recorded, so that the founder can see which channels bring paying clients. | Should | R1 | 1 | US-ORD-001 |
| US-ORD-006 | As a diaspora buyer (P-01), I want to enter a referral code, so that the person who referred me gets their reward. | Could | R1 | 3 | US-ORD-002 |
| US-ORD-007 | As a diaspora buyer (P-01), I want to order an extra inspection on my build at the configured price, so that I can check a worry without waiting for the next milestone. | Should | R2 | 2 | US-BLD-001, US-PAY-001a |

Acceptance criteria:

- **US-ORD-001** (implements FR-ORD-001)
  1. Given a signed-in client, when they submit locality, plot number, site plan reference, seller name and contact, and a site plan file, then an order is saved with Ghana Post GPS optional.
  2. Given a missing required field, when the client submits, then the field is named and the order is not saved.
  3. Given the connection drops mid-form, when the client returns, then the entered details are kept as a draft.
  4. Given a client orders for a building, when they choose building, then the building case template is used (US-CASE-013).
- **US-ORD-002** (implements FR-ORD-002)
  1. Given tiers set by an administrator, when the client reaches pricing, then diaspora standard, local standard, rush and extra plot same seller are offered as configured.
  2. Given a client in the UK, when prices are shown, then the charge currency (USD or GHS) is shown, with GBP as a guide only.
  3. Given a chosen tier, when the client pays, then the amount charged equals the amount shown.
- **US-ORD-003** (implements FR-ORD-003)
  1. Given the payment step, when the client has not ticked acceptance, then payment cannot start.
  2. Given the client accepts, when the order is saved, then the acceptance time and the version of the scope statement and terms are stored.
- **US-ORD-004** (implements FR-ORD-004)
  1. Given the provider confirms payment, when the confirmation arrives, then a case is created in the Paid state.
  2. Given a failed or abandoned payment, when the order is checked, then no case exists.
  3. Given a bank transfer, when a case manager records it, then proof of payment must be attached before the case is created.
- **US-ORD-005** (implements FR-ORD-005)
  1. Given the order form, when a client submits, then a lead source from the configured list (association, webinar, referral, remittance partner, other) is required.
- **US-ORD-006** (implements FR-ORD-006)
  1. Given a valid code, when the client pays, then the referral is linked to the referrer and the reward owed is recorded.
  2. Given an invalid or expired code, when it is entered, then the client is told and the price is unchanged.
- **US-ORD-007** (implements FR-ORD-007)
  1. Given an active construction project, when the client orders an extra inspection and pays, then an inspection task is created for a conflict-free inspector.
  2. Given the price set by an administrator, when the client orders, then that price is charged.

### EP-PAY: Payments for Haily fees

9 stories, 27 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-PAY-001a | As a diaspora buyer (P-01), I want to pay Haily's fee by international card, so that I can pay from abroad in minutes. | Must | R1 | 5 | EN-18, US-ORD-002 |
| US-PAY-001b | As a local buyer (P-02), I want to pay Haily's fee by Ghana mobile money, so that I can pay the way I pay for everything else. | Must | R1 | 5 | EN-18, US-ORD-002 |
| US-PAY-002 | As a reviewer (P-04), I want the system never to store full card numbers, so that a breach cannot leak card data. | Must | R1 | 1 | US-PAY-001a |
| US-PAY-003 | As a client (P-01, P-02), I want a receipt for every fee payment by email and in the portal, so that I have proof of what I paid. | Must | R1 | 2 | US-PAY-001a, US-NTF-001a |
| US-PAY-005 | As a reviewer (P-04), I want fee payments kept apart from escrowed money, with no way to accept purchase money, so that Haily never holds client money (RUL-01, C-01). | Must | R1 | 2 | US-PAY-001a |
| US-PAY-008 | As a diaspora buyer (P-01), I want any refund of Haily's fee paid back through the payment provider to the card or mobile money wallet I paid with, so that no one can redirect my refund to another account (RUL-29). | Must | R1 | 2 | US-PAY-001a, US-PAY-001b, US-PAY-003 |
| US-PAY-004 | As a case manager (P-03), I want to record refunds with a reason and an approver, so that refunds are controlled and visible. | Should | R1 | 2 | US-PAY-003 |
| US-PAY-006 | As a case manager (P-03), I want provider settlements reconciled against orders every day, so that I catch missing or duplicate payments early. | Should | R1 | 5 | US-PAY-001a, US-PAY-001b |
| US-PAY-007 | As a developer (P-10), I want to receive invoices for listing fees and success fees, so that my accounts team can pay Haily correctly. | Should | R2 | 3 | US-LST-001, US-LST-007 |

Acceptance criteria:

- **US-PAY-001a** (implements FR-PAY-001)
  1. Given a client on the provider's hosted card page, when the provider confirms the payment, then the order is marked paid.
  2. Given the provider sends the same callback twice, when both arrive, then only one payment is recorded.
  3. Given a declined card, when the client returns, then they see a plain reason and can retry.
- **US-PAY-001b** (implements FR-PAY-001)
  1. Given a client chooses mobile money, when they approve the prompt on their phone and the provider confirms, then the order is marked paid.
  2. Given no confirmation within the provider's timeout, when the client returns, then the order shows unpaid with a retry option.
- **US-PAY-002** (implements FR-PAY-002)
  1. Given any card payment, when it is made, then card details are entered only in the provider's hosted fields.
  2. Given the database and logs, when the automated card-number scan runs, then it finds no full card number.
- **US-PAY-003** (implements FR-PAY-003)
  1. Given a confirmed payment, when it is recorded, then a numbered receipt is emailed and shown in the portal.
  2. Given a refund, when it is recorded, then a credit note appears with the original receipt.
- **US-PAY-005** (implements FR-PAY-005)
  1. Given any payment endpoint, when a payment is created, then it must link to a Haily fee order or invoice.
  2. Given a request to take purchase, construction or project money, when it reaches the API, then it is rejected because no such payment type exists.
  3. Given the business-rule test suite, when it runs, then a test confirms no route accepts escrow money.
- **US-PAY-008** (implements FR-PAY-008)
  1. Given an approved fee refund, when it is issued, then it goes through the payment provider against the original payment, and the provider's refund reference is stored.
  2. Given a request to refund a fee to a different card, wallet, bank account or phone number, by screen or API, when it is made, then it is rejected because no such field exists.
  3. Given the provider cannot refund the original payment, when the refund fails, then it is listed for a case manager and stays open; the system offers no other route (issue I-41).
- **US-PAY-004** (implements FR-PAY-004)
  1. Given a refund, when a case manager enters it, then a reason and an approver who is a different person are required.
  2. Given an approved refund, when the provider confirms, then the order shows refunded.
- **US-PAY-006** (implements FR-PAY-006)
  1. Given the provider's daily settlement, when the job runs, then each line is matched to an order.
  2. Given an unmatched line or an order without settlement, when the job ends, then it appears in a mismatch list for a case manager.
- **US-PAY-007** (implements FR-PAY-007)
  1. Given a listing is submitted, when the fee is due, then an invoice is issued to the seller organisation.
  2. Given a listed sale's escrow releases, when release is confirmed, then a success-fee invoice is issued.

### EP-CASE: Verification case workflow

18 stories, 66 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-CASE-001 | As a case manager (P-03), I want each case created from the case template for its product line and country, so that every case follows the same agreed steps. | Must | R1 | 5 | US-ADM-001 |
| US-CASE-002 | As a case manager (P-03), I want the template's steps created as tasks with owner role, required evidence and target duration, so that nothing is forgotten and every step has a due date. | Must | R1 | 8 | US-CASE-001 |
| US-CASE-003 | As a case manager (P-03), I want to assign each task to a named person and change its due date with a reason, so that ownership is clear and slips are explained. | Must | R1 | 3 | US-CASE-002 |
| US-CASE-004 | As a reviewer (P-04), I want a task blocked from completion until its required evidence is attached, so that we never find missing evidence at review. | Must | R1 | 3 | US-CASE-002, US-EVD-001 |
| US-CASE-005 | As a case manager (P-03), I want a queue of cases and tasks sorted by due date with overdue items highlighted, so that I see what is late and who owns it at a glance. | Must | R1 | 5 | US-CASE-003 |
| US-CASE-006 | As a runner (P-07), I want to see and complete my tasks on my phone's browser, so that I can work from the field without a laptop. | Must | R1 | 5 | US-CASE-004, EN-23 |
| US-CASE-007 | As a diaspora buyer (P-01), I want a plain-language status message at each step with the date and the next expected date, so that I always know what happened and what comes next. | Must | R1 | 3 | US-CASE-002, US-NTF-002 |
| US-CASE-008 | As a case manager (P-03), I want to request documents from the client and show the request in their tracker, so that I stop chasing clients on WhatsApp. | Must | R1 | 3 | US-CASE-007 |
| US-CASE-009 | As a surveyor (P-06), I want a risk screen before any site visit, and at least two people on a disputed plot, so that no one is sent into danger (RUL-17). | Must | R1 | 3 | US-CASE-003 |
| US-CASE-010 | As a runner (P-07), I want to log a safety incident from the case, so that threats are recorded and acted on. | Must | R1 | 3 | US-CASE-002, US-ACC-007 |
| US-CASE-014 | As a case manager (P-03), I want a fresh-search case type that repeats the search and a site check on a verified asset, so that no purchase money is released on stale checks (RUL-07). | Must | R1 | 3 | US-CASE-002 |
| US-CASE-016 | As a reviewer (P-04), I want every official search requested from Haily's own registry account and its result recorded as received from the official channel, with results handed in by a runner, seller, agent or client refused as evidence, so that no forged or borrowed search result reaches a report (RUL-30). | Must | R1 | 3 | US-CASE-004, US-EVD-001 |
| US-CASE-017 | As a diaspora buyer (P-01), I want a registration case opened when the bank confirms the main release of my purchase, with Haily's lawyer lodging my documents, the registry's acknowledgement received through its official channel and each step to the certificate shown to me, so that the seller cannot sell my plot again and have it registered first (FR-CASE-017, RUL-39). | Must | R1 | 5 | US-CASE-002, US-CASE-016, US-ESC-009, US-ESC-030, EN-80 |
| US-CASE-018 | As a case manager (P-03), I want an alert when a lodgement is not acknowledged within `[5 working days, TO VERIFY]` of the release confirmation, or a registration step passes its target duration, with the client told about the delay in plain language, so that no registration stalls unseen (FR-CASE-018, RUL-39). | Must | R1 | 2 | US-CASE-017, US-NTF-003, US-ADM-005 |
| US-CASE-011 | As a case manager (P-03), I want to record the cost of each case by item, so that the founder can see cost per report (BO-02). | Should | R1 | 3 | US-CASE-002 |
| US-CASE-012 | As a case manager (P-03), I want to pause, cancel or refund a case with a reason, so that exceptions are handled the same way every time. | Should | R1 | 3 | US-CASE-002, US-PAY-004 |
| US-CASE-013 | As a diaspora buyer (P-01), I want a building case with permit, structural, occupancy and rates checks, so that I can buy an existing house safely (J-08). | Should | R1 | 3 | US-CASE-002, US-ADM-001 |
| US-CASE-015 | As a diaspora buyer (P-01), I want to message Haily inside my case, so that the conversation stays with the case, not in my WhatsApp. | Should | R1 | 3 | US-CASE-001, US-NTF-001a |

Acceptance criteria:

- **US-CASE-001** (implements FR-CASE-001)
  1. Given a paid land order in Ghana, when the case is created, then it uses the current Ghana land template and records its version.
  2. Given a template is changed, when existing cases are opened, then they keep the version they started with.
- **US-CASE-002** (implements FR-CASE-002)
  1. Given a new land case, when it is accepted, then tasks for intake, searches lodged, site visit, overlay checks, consent meeting, search results, legal review, second review and release are created.
  2. Given each task, when it is created, then its due date is set from the template's target duration.
  3. Given a step that depends on another, when the earlier step is open, then the later step shows as waiting.
- **US-CASE-003** (implements FR-CASE-003)
  1. Given an open task, when a case manager assigns a person with the right role, then that person is notified.
  2. Given a due date change, when no reason is entered, then the change is refused.
  3. Given a change, when it is saved, then the old and new dates and the reason are in the audit log.
- **US-CASE-004** (implements FR-CASE-004)
  1. Given a task needing search receipts, when the runner marks it done with no receipt attached, then the system refuses and names what is missing.
  2. Given all required evidence is attached, when the owner marks the task done, then it closes.
- **US-CASE-005** (implements FR-CASE-005)
  1. Given open tasks, when I open the queue, then they are sorted by due date and overdue ones are highlighted.
  2. Given filters, when I filter by owner, step or status, then the queue updates.
  3. Given 30 open cases, when the queue loads, then it meets the response times in NFR-PERF-03.
- **US-CASE-006** (implements FR-CASE-006)
  1. Given a runner on Android Chrome on a 2 GB device, when they open their task list, then only their assigned tasks show and the page meets NFR-PERF-02.
  2. Given a task, when the runner takes a photo of a receipt in the browser and attaches it, then it is stored as evidence and the task can close.
- **US-CASE-007** (implements FR-CASE-007)
  1. Given a step completes, when the status is recorded, then the client sees a message from the step template, such as "Searches lodged at the Lands Commission on 12 March. Results expected by 2 April."
  2. Given the status templates, when they are reviewed, then each reads at a reading age of 12 or below (NFR-USE-02).
- **US-CASE-008** (implements FR-CASE-008)
  1. Given a case, when I request a document, then the request appears in the client's tracker and the client is notified.
  2. Given the client uploads the document, when it is received, then the request closes and I am notified.
- **US-CASE-009** (implements FR-CASE-009)
  1. Given a site visit task, when no risk screen is recorded, then the visit cannot be scheduled.
  2. Given a plot flagged as disputed, when fewer than two people are assigned, then assignment is blocked.
  3. Given a completed risk screen, when it is saved, then it is linked to the task.
- **US-CASE-010** (implements FR-CASE-010)
  1. Given a case, when field staff log an incident, then it goes to a restricted incident log and the case manager is alerted.
  2. Given a user without incident-log rights, when they open the case, then they cannot see incident details.
- **US-CASE-014** (implements FR-CASE-014)
  1. Given a verified asset, when a fresh search is ordered, then a case is created with only the search and site check steps.
  2. Given the fresh search completes, when it is recorded, then its date is available to the escrow release check (US-ESC-006).
- **US-CASE-016** (implements FR-CASE-016)
  1. Given a search task, when it is lodged, then the registry channel, the Haily account, the staff member who submitted it and the registry's reference are required.
  2. Given a search result uploaded by a runner, seller, agent or client, when it is offered as the evidence for the search task, then it is refused; it may be kept only marked "not evidence" until Haily obtains the same result from the official channel.
  3. Given a result received by Haily from the official channel, when a staff member records it, then it is stored with the channel, reference and time, and the task can close.
  4. Given a registry with no remote channel in the country's configuration, when a result is recorded, then the Haily staff member who confirmed it with the registry, and the date, are required.
- **US-CASE-017** (implements FR-CASE-017)
  1. Given a land, building or listing purchase, when the bank confirms the main release, then a registration case opens with these steps: originals complete and held by Haily's lawyer, lodged for stamping and registration, registry acknowledgement, registry queries answered, certificate issued, certificate handed over. An off-plan purchase opens one on its last stage release. The case never waits for a held-back share.
  2. Given the lawyer lodges the originals, when the step is recorded, then the registry's reference and the date are required. The lawyer lodges within `[5 working days, TO VERIFY]` of the bank's confirmation of the release (RUL-39).
  3. Abuse: given an acknowledgement, a query answer or a certificate handed in by the seller, an agent, a runner or the client, when it is offered as evidence, then it is refused. Only a result Haily receives through the registry's official channel closes the step (US-CASE-016, RUL-30, IF-09).
  4. Given the escrow terms hold back a share (RUL-39, US-ESC-020), when the acknowledgement is recorded, then the held-back share's condition closes. Its release still needs the client's approval and then two staff approvals.
  5. Given the registry raises a query or refuses, when it is recorded, then the client sees it in plain language. A refusal is told to the client the same day, and the case manager and the lawyer open an incident.
  6. Given the certificate is handed to the client or their representative, when the hand-over is recorded with a signature or photo, then the registration closes and, from R2, the client is offered land watch (US-WCH-001).
  7. Given stamp duty or a registration fee, when it is paid, then it goes only to the official body that charges it (RUL-22).
- **US-CASE-018** (implements FR-CASE-018)
  1. Given a lodgement with no acknowledgement `[5 working days, TO VERIFY]` after the release confirmation, when that day passes, then the case manager is alerted and the client gets a plain-language message about the delay.
  2. Given a registration step past its target duration, when the check runs, then the case manager is alerted and the client is told which step is late, in plain language (NFR-USE-02).
- **US-CASE-011** (implements FR-CASE-011)
  1. Given a case, when I add a cost for lawyer, surveyor, runner, fees or travel, then it is saved with amount, currency and date.
  2. Given a closed case, when costs are totalled, then the total feeds the cost-per-report metric.
- **US-CASE-012** (implements FR-CASE-012)
  1. Given an open case, when I pause it, then a reason is required and the client sees an on-hold status.
  2. Given a cancellation, when it is saved, then a refund decision is required and follows US-PAY-004.
- **US-CASE-013** (implements FR-CASE-013)
  1. Given a building order, when the case is created, then it has the land steps plus building permit check, structural inspection, occupancy and tenancy check, and property rates and utility bills check.
  2. Given the building template, when the report is built, then the extra checks appear as report sections.
- **US-CASE-015** (implements FR-CASE-015)
  1. Given a case, when the client sends a message, then the case manager sees it in the case and is notified.
  2. Given a reply, when it is sent, then the client is notified without the message text in SMS or WhatsApp (US-NTF-004).

### EP-RPT: Report builder

12 stories, 44 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-RPT-001 | As a case manager (P-03), I want each report built from the versioned template with sections 1 to 14 in order, so that every report follows the standard (BR-02). | Must | R1 | 8 | US-CASE-001, US-ADM-001 |
| US-RPT-002 | As a lawyer (P-05), I want to enter findings, attach evidence and choose a red, amber or green verdict for my section, so that my section is complete and backed by evidence. | Must | R1 | 5 | US-RPT-001, US-EVD-001 |
| US-RPT-003 | As a reviewer (P-04), I want the system to block a green overall verdict if any section from 4 to 10 is red, so that no report misleads a client (RUL-02). | Must | R1 | 2 | US-RPT-002 |
| US-RPT-004 | As a reviewer (P-04), I want the scope and limitation statement inserted from a locked, versioned block, so that no one can change our liability wording (RUL-04). | Must | R1 | 2 | US-ADM-001 |
| US-RPT-005 | As a lawyer (P-05), I want to sign the legal section with my name, licence number and time, so that my professional sign-off is recorded. | Must | R1 | 3 | US-RPT-002, US-ACC-005 |
| US-RPT-006 | As a reviewer (P-04), I want release to need approval by the signing lawyer and a second, different Haily reviewer, so that two people check every report (RUL-03). | Must | R1 | 3 | US-RPT-005 |
| US-RPT-007 | As a diaspora buyer (P-01), I want a PDF of my released report with its SHA-256 hash stored, so that I have a document that can be proven unaltered. | Must | R1 | 5 | US-RPT-006, US-EVD-001 |
| US-RPT-009 | As a lawyer (P-05), I want to record release conditions in section 11 as structured items, so that they can be copied straight into an escrow. | Must | R1 | 3 | US-RPT-002 |
| US-RPT-010 | As a diaspora buyer (P-01), I want a released report never changed, with corrections issued as new versions, so that I can rely on what I was given. | Must | R1 | 3 | US-RPT-007 |
| US-RPT-008 | As a bank credit officer (P-12), I want to check that a report PDF matches its stored hash, so that I can trust a report a client shows me. | Should | R1 | 2 | US-RPT-007 |
| US-RPT-012 | As a reviewer (P-04), I want a random sample of released reports and closed release conditions re-checked each month, without notice, by a licensed professional with no link to the case, so that weak or dishonest work is found before it costs a client (RUL-32). | Should | R1 | 5 | US-RPT-010, US-ESC-005, US-ACC-005 |
| US-RPT-011 | As an administrator (P-14), I want an anonymised version of a report only when the client's written consent is on file, so that we can publish case studies lawfully. | Could | R1 | 3 | US-RPT-007, US-DPR-002 |

Acceptance criteria:

- **US-RPT-001** (implements FR-RPT-001)
  1. Given a case reaches drafting, when the report is created, then it has sections 1 to 14 from the current template version.
  2. Given a template is updated, when an existing draft is opened, then it keeps its version.
- **US-RPT-002** (implements FR-RPT-002)
  1. Given I own section 5, when I enter findings and pick a verdict, then they are saved with my name and time.
  2. Given I am not the section owner, when I try to edit it, then I am refused.
- **US-RPT-003** (implements FR-RPT-003)
  1. Given section 6 is red, when anyone sets the overall verdict to green by screen or API, then it is refused.
  2. Given no red sections from 4 to 10, when the overall verdict is set, then all three colours are allowed.
- **US-RPT-004** (implements FR-RPT-004)
  1. Given a new report, when section 12 is created, then it holds the current locked statement and its version.
  2. Given any user, when they try to edit section 12, then the edit is refused.
- **US-RPT-005** (implements FR-RPT-005)
  1. Given a verified, in-date licence, when the lawyer signs, then name, licence number and time are recorded in section 13.
  2. Given the surveyor's section, when the surveyor signs, then the same details are recorded for them.
  3. Given an expired licence, when signing is attempted, then it is blocked.
- **US-RPT-006** (implements FR-RPT-006)
  1. Given the lawyer has approved, when the same person tries to give the second approval, then it is refused.
  2. Given both approvals, when the second is recorded, then the case moves to Released.
  3. Given only one approval, when release is attempted, then it is blocked.
- **US-RPT-007** (implements FR-RPT-007)
  1. Given a released report, when the PDF is generated, then its SHA-256 hash is computed and stored with it.
  2. Given a slow connection, when the client downloads the PDF, then the download can resume.
- **US-RPT-009** (implements FR-RPT-009)
  1. Given an amber or green verdict, when conditions are entered, then each has text, the party responsible and the evidence that closes it.
  2. Given a released report, when an escrow is created, then its conditions can be copied (US-ESC-001).
- **US-RPT-010** (implements FR-RPT-010)
  1. Given a released report, when anyone tries to edit it, then the edit is refused.
  2. Given a correction, when it is issued, then a new version with a reason is created, its own hash stored, and the client notified.
- **US-RPT-008** (implements FR-RPT-008)
  1. Given a report reference and a PDF, when the hash check is run, then it says match or no match.
  2. Given a check, when it runs, then no report content is shown.
- **US-RPT-012** (implements FR-RPT-012)
  1. Given the monthly job, when it runs, then it draws at random the configured share (`[5%, TO VERIFY]`) of the reports released and the conditions closed in the month, records the selection, and does not notify the professionals who did the work.
  2. Given a re-check to assign, when a professional who worked on the case, is recorded as linked to a party, or has no verified in-date licence is chosen, then the assignment is refused.
  3. Given a failed re-check, when it is recorded, then an incident opens, releases on every affected open escrow are frozen until a reviewer clears them, and any correction follows US-RPT-010 with the client notified.
  4. Given a passed re-check, when it is recorded, then the result is stored with the case and in the month's summary.
- **US-RPT-011** (implements FR-RPT-011)
  1. Given no recorded consent, when an anonymised version is requested, then it is refused.
  2. Given consent, when the version is produced, then names, plot numbers, coordinates and contacts are removed.

### EP-GEO: Geospatial checks and monitoring

8 stories, 40 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-GEO-001 | As a surveyor (P-06), I want the plot boundary stored as a polygon from my coordinates or a digitised site plan, so that overlay checks run on the real shape of the plot. | Must | R1 | 5 | EN-11 |
| US-GEO-002 | As a case manager (P-03), I want the plot checked against every overlay layer when its polygon is saved, so that section 7 is done in seconds, not days. | Must | R1 | 8 | US-GEO-001, US-GEO-004, EN-20 |
| US-GEO-003 | As a case manager (P-03), I want each plot flagged as inside, near or clear of each layer with a proposed section 7 verdict, so that the lawyer starts from a clear picture. | Must | R1 | 3 | US-GEO-002 |
| US-GEO-004 | As an administrator (P-14), I want to upload and version overlay layers, so that checks use the latest maps and old results stay traceable. | Must | R1 | 5 | US-GEO-001 |
| US-GEO-005 | As a case manager (P-03), I want each new plot checked against all previously verified plots, so that double sales and overlaps show up early. | Should | R1 | 3 | US-GEO-002 |
| US-GEO-006 | As a diaspora buyer (P-01), I want a satellite image of my plot with the boundary drawn in my report, so that I can see the plot I am buying. | Should | R1 | 5 | US-GEO-001, EN-21 |
| US-GEO-008 | As a diaspora buyer (P-01), I want to enter a Ghana Post GPS address and get coordinates, where the service allows, so that I can describe the plot without a surveyor's file. | Could | R1 | 3 | US-GEO-001, IF-06 |
| US-GEO-007 | As a case manager (P-03), I want new satellite imagery of listed and active plots compared on a schedule, so that I am alerted when new structures or clearing appear. | Could | R2 | 8 | US-GEO-006, US-LST-002 |

Acceptance criteria:

- **US-GEO-001** (implements FR-GEO-001)
  1. Given surveyor coordinates in the agreed format, when they are uploaded, then a valid polygon is saved.
  2. Given self-intersecting or unclosed coordinates, when they are uploaded, then the error is shown and nothing is saved.
- **US-GEO-002** (implements FR-GEO-002)
  1. Given a saved polygon, when the check runs, then a result per layer is stored with the layer version.
  2. Given a saved polygon, when the check runs, then it completes within 30 seconds (NFR-PERF-04).
  3. Given a layer is updated, when a plot is re-checked, then the new result is stored next to the old one.
- **US-GEO-003** (implements FR-GEO-003)
  1. Given a plot within the configured buffer of a road reserve, when the check runs, then it is flagged near with the distance.
  2. Given any layer flags inside, when the verdict is proposed, then section 7 is proposed red.
- **US-GEO-004** (implements FR-GEO-004)
  1. Given a valid layer file, when I upload it, then a new version is created and the old one kept.
  2. Given an invalid file, when I upload it, then it is rejected with the reason.
- **US-GEO-005** (implements FR-GEO-005)
  1. Given a new polygon overlapping a verified plot, when it is saved, then an overlap flag names the other case to authorised staff only.
- **US-GEO-006** (implements FR-GEO-006)
  1. Given a saved polygon, when the report is built, then a satellite image with the boundary and image date is attached.
  2. Given no image is available, when the report is built, then the gap is stated in section 4.
- **US-GEO-008** (implements FR-GEO-008)
  1. Given a valid address and the service available, when it is entered, then coordinates are shown for confirmation.
  2. Given the service is unavailable, when an address is entered, then it is saved as text and no coordinates are guessed.
- **US-GEO-007** (implements FR-GEO-007)
  1. Given a listed plot, when new imagery shows a change above the threshold, then an alert is raised for a case manager.
  2. Given an unresolved alert on a listed plot, when it is raised, then the listing is suspended (US-LST-006).
  3. Given a plot cleared a little each week with no single step above the threshold, when the changes add up past it, then an alert is raised against the first image.
  4. Given the plot and the land around it change alike (a dry season, haze), when imagery is compared, then no alert is raised.

### EP-ESC: Escrow tracking

31 stories, 119 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-ESC-001 | As a case manager (P-03), I want to create an escrow record with parties, asset, price, currency, bank reference and conditions copied from the report, so that the escrow starts from the verified facts. | Must | R1 | 3 | US-RPT-009 |
| US-ESC-002 | As a diaspora buyer (P-01), I want each party's acceptance of the escrow terms recorded with time and terms version, so that everyone is bound to the same terms. | Must | R1 | 2 | US-ESC-001, US-ACC-004b |
| US-ESC-003 | As a diaspora buyer (P-01), I want to see only the bank's payment instructions, never Haily's account, so that I pay the bank and not Haily (RUL-01). | Must | R1 | 2 | US-ESC-002 |
| US-ESC-004 | As a case manager (P-03), I want to record the bank's deposit confirmation, so that the client sees the money is safe at the bank. | Must | R1 | 3 | US-ESC-002, US-EVD-001 |
| US-ESC-005 | As a case manager (P-03), I want to close each condition by attaching the evidence that satisfies it, so that release depends on proof. | Must | R1 | 3 | US-ESC-004 |
| US-ESC-006 | As a reviewer (P-04), I want release blocked while any condition is open, the client has not approved, the fresh search is missing or out of date (purchases only), or (from R2) a dispute is open, so that money never moves on incomplete proof or without the client's approval (RUL-06, RUL-07, RUL-11, RUL-15). | Must | R1 | 5 | US-ESC-005, US-CASE-014, US-ADM-005, US-ACC-003 |
| US-ESC-007 | As a reviewer (P-04), I want each release instruction approved by two different staff with release rights using multi-factor authentication, so that no single person can move money (RUL-05). | Must | R1 | 3 | US-ESC-006, US-ACC-003 |
| US-ESC-008a | As a reviewer (P-04), I want the release instruction generated in the format agreed with the bank and signed by both approvers, so that the bank can act on it without questions. | Must | R1 | 3 | US-ESC-007, EN-17 |
| US-ESC-008b | As a case manager (P-03), I want the instruction sent by the channel agreed with the bank and the sending recorded, so that we can prove when the bank was instructed. | Must | R1 | 3 | US-ESC-008a |
| US-ESC-009 | As a diaspora buyer (P-01), I want the bank's release confirmation recorded and shown to all parties, so that I know the seller was paid. | Must | R1 | 2 | US-ESC-008b |
| US-ESC-013 | As a reviewer (P-04), I want cancellation and refund instructions to need the same two-person approval, so that refunds are as controlled as releases. | Must | R1 | 3 | US-ESC-007, US-ESC-008b |
| US-ESC-014 | As a family supporter (P-15), I want an amount held at the partner bank from which several small payments are made over time, with a running statement built only from bank-confirmed events, so that I can top up once and pay several bills without a new deposit each time. From 01 v0.20 this is the free balance of my one Haily account (US-ESC-025). | Must | R1 | 5 | US-ESC-004, US-ESC-007, EN-53 |
| US-ESC-015 | As a reviewer (P-04), I want any release blocked when the payee's bank account name does not match the verified payee, so that money never goes to an account in someone else's name (RUL-22). | Must | R1 | 2 | US-ESC-007, US-ADM-003 |
| US-ESC-016 | As a diaspora buyer (P-01), I want the payee and account fixed when the escrow terms are agreed, and any change to need my approval, two staff with release rights, fresh identity and account-name checks of the new payee, a notice to me on a second channel and a cooling-off period, so that no one can redirect my money by sending new bank details (RUL-28). | Must | R1 | 5 | US-ESC-002, US-ESC-007, US-ESC-015, US-ACC-013, US-NTF-001b, US-ADM-005 |
| US-ESC-017 | As a diaspora buyer (P-01), I want money held at the bank refunded only to the account it came from, with any exception needing a fresh identity check of me, my approval, two staff approvals and the cooling-off period, so that a refund can never be sent to a fraudster (RUL-29). | Must | R1 | 3 | US-ESC-004, US-ESC-013, US-ESC-016, US-ACC-004b |
| US-ESC-018 | As a case manager (P-03), I want a release clock that starts when the last condition of a release closes, the instruction sent on the working day the last approval is recorded, and an alert when it is not sent that day or the bank has not confirmed payment within the target, so that the seller is paid on time and no money waits after approval (RUL-33, NFR-PERF-06). | Must | R1 | 3 | US-ESC-005, US-ESC-008b, US-ESC-009, US-ADM-005, US-NTF-003 |
| US-ESC-019 | As a diaspora buyer (P-01), I want my escrow's money kept under its own virtual account number or reference at the bank, with its own balance built only from the bank's confirmations, and no release or refund larger than that balance, so that my money can never pay for someone else's purchase in the shared escrow account (RUL-34). From 01 v0.20 the same holds for each commitment inside my one account: one commitment's money never pays another's payee. | Must | R1 | 5 | US-ESC-001, US-ESC-003, US-ESC-004, US-ESC-007, EN-53 |
| US-ESC-021 | As a diaspora buyer (P-01), I want to see each way I can pay into my escrow (the escrow's own foreign currency and cedi accounts at the bank, and each approved transfer service into the cedi account), each with the reference rate and its source, the rate, the margin, every fee, the limits and the cedis delivered for my amount, so that I choose knowing what the exchange costs me and that Haily takes nothing from it (RUL-35). | Must | R1 | 5 | US-ESC-003, US-ESC-019, US-ADM-002, US-ADM-003, EN-53, EN-82 |
| US-ESC-022 | As a diaspora buyer (P-01), I want to choose whether my dollars convert on arrival (the default) or are held until release with a buffer, any release blocked while the converted amount is short of the amount due, and anything unused refunded to where it came from, so that the seller is always paid the full amount due in cedis and I never lose money left over (RUL-36). | Must | R1 | 5 | US-ESC-021, US-ESC-006, US-ESC-017, US-ESC-019, US-ADM-005 |
| US-ESC-023 | As a case manager (P-03), I want each quote a client accepts recorded with the reference rate and its source, the rate, the margin, the fees, the time and the expected amount, and compared with the bank's confirmed conversion, or on a transfer partner route the amount delivered with the partner's quote, with an alert when the conversion is outside the agreed programme margin or the delivery is short, so that the client gets the rate they were shown and a hidden margin is caught (RUL-35). | Must | R1 | 3 | US-ESC-021, US-ESC-004, US-NTF-003, EN-53 |
| US-ESC-024 | As a diaspora buyer (P-01), I want to see each working day how the bank's programme rate compares with at least `[3, TO VERIFY]` other providers for my corridor, so that I can judge the rate myself and Haily says "best rate" only when it is true (RUL-35). | Should | R1 | 5 | US-ESC-021, US-ADM-005, EN-82 |
| US-ESC-025 | As a client abroad (P-01, P-15), I want one Haily account per country at the bank, with one set of pay-in details and one balance (a line per currency I pay in), so that I pay in once and everything at home is paid from it (FR-ESC-025). AC: one account per client and country; the pay-in details are the bank's only; the balance is derived from the bank's confirmations. | Must | R1 | 5 | US-ESC-003, US-ESC-019 |
| US-ESC-026 | As a client (P-01), I want each purchase, build, event or repair shown as a commitment inside my account, with what is set aside, paid out and still to set aside, so that I see one account and the bank still keeps each deal's money apart (FR-ESC-026, RUL-34). AC: a release uses only that commitment's money and pays only its locked payee. | Must | R1 | 3 | US-ESC-025 |
| US-ESC-027 | As a client (P-01), I want to set money aside for a commitment from my free balance with press and hold and my second factor, so that the deal's money is held for it, and I want it to count only when the bank confirms it (FR-ESC-027). AC: no staff approval; never more than the free balance or what the deal still needs; refused for a deal not agreed or being cancelled. | Must | R1 | 5 | US-ESC-025, US-ESC-026 |
| US-ESC-028 | As a client (P-01), I want a cancelled commitment's money to go back to the account it came from, unless I choose to keep it in my Haily account, so that it is never lost or moved without me (FR-ESC-028, RUL-29). AC: only the client can choose, with a second factor; refunds not yet sent are withdrawn; the money returns when the bank confirms it. | Must | R1 | 3 | US-ESC-013, US-ESC-017, US-ESC-027 |
| US-ESC-030 | As a diaspora buyer (P-01), I want every purchase escrow to carry release conditions that the indenture is signed by every party and consenting party and that Haily's lawyer holds the original documents, and the buyer's caveat once the law allows it, so that no price is released on papers the seller still controls (FR-ESC-030, RUL-39). | Must | R1 | 3 | US-ESC-001, US-ESC-005, US-ESC-006, EN-80 |
| US-ESC-029 | As a client (P-01, P-15), I want to create my own commitment with a name, a purpose and an optional target and date, set money aside for it and add verified payees later, so that money I put aside for my family is kept apart from my free balance (FR-ESC-029). AC: starts with no payee; pays only payees added to it, each verified and locked; every release needs the client then two staff; moving money back to the free balance needs the client's second factor and is refused while a release from it is waiting. | Should | R2 | 3 | US-ESC-026, US-ESC-027 |
| US-ESC-020 | As a diaspora buyer (P-01), I want part of the price held back after the main release, where the escrow terms set it, and paid only when its own later condition closes (for example my registration lodged at the Lands Commission), so that the seller still has a reason to finish the paperwork (RUL-33, Q-30). | Could | R1 | 3 | US-ESC-007, US-ESC-009, US-ESC-018, US-ESC-019, EN-80 |
| US-ESC-010 | As a contractor, carer, agent or supplier (P-08, P-17, roles in 01 C2), I want partial releases against milestones, stages, visits or tasks for construction, off-plan, project fund, care, errand, property repair and event escrows, so that every line pays for work as it is proven, not at the end. | Must | R2 | 8 | US-ESC-007, US-ESC-014, US-BLD-005a |
| US-ESC-011 | As a case manager (P-03), I want to import the bank's daily statement file and match lines to escrows, so that deposits are confirmed without typing. | Should | R2 | 5 | US-ESC-004, EN-35 |
| US-ESC-012 | As a case manager (P-03), I want deposit and release status from the bank's API where available, so that the tracker updates on its own. | Could | R2 | 8 | US-ESC-011, EN-35 |

Acceptance criteria:

- **US-ESC-001** (implements FR-ESC-001)
  1. Given a green or amber report, when I create an escrow, then the section 11 conditions are copied as open conditions.
  2. Given a red report, when I try to create an escrow, then it is refused.
- **US-ESC-002** (implements FR-ESC-002)
  1. Given the buyer and seller accept, when the last acceptance is recorded, then the escrow moves from Proposed to Agreed.
  2. Given the terms change, when parties are asked again, then the earlier acceptances stay on the old version.
- **US-ESC-003** (implements FR-ESC-003)
  1. Given an agreed escrow, when the client opens payment instructions, then only the bank's details from partner configuration are shown.
  2. Given any screen or message, when it is checked, then no Haily account details appear for escrow money.
- **US-ESC-004** (implements FR-ESC-004)
  1. Given a manual entry, when no bank confirmation is attached, then it is refused.
  2. Given a confirmation is recorded, when it is saved, then the escrow moves to Funded and all parties are notified.
  3. Given R2 sources (US-ESC-011, US-ESC-012), when they are added, then they write the same deposit record.
- **US-ESC-005** (implements FR-ESC-005)
  1. Given an open condition, when evidence is attached and saved, then the condition closes with who and when.
  2. Given no evidence, when I try to close it, then the system refuses.
- **US-ESC-006** (implements FR-ESC-006)
  1. Given one open condition, when a release instruction is requested, then it is blocked and the open condition named.
  2. Given the client has not approved the release, when a release instruction is requested, then it is blocked, the client is reminded over the configured period, and silence is never treated as approval (RUL-11).
  3. Given a land, building, off-plan or listing purchase whose fresh search or site check is missing or older than the configured window (`[14 days, TO VERIFY]`), counted from the date on the registry's result and the date of the site check, when the last approval is recorded or the instruction is sent, then it is blocked.
  4. Given a reviewer's hold on the escrow, or from R2 an open dispute (US-DSP-002), when release is requested, then it is blocked.
  5. Given a payment to an institution, a care visit or an errand step, when release is requested, then no fresh search is required (RUL-07 covers purchases only).
- **US-ESC-007** (implements FR-ESC-007)
  1. Given one approval, when the same person tries to approve again, then it is refused.
  2. Given two approvals by different people with release rights and second factor, when the second is recorded, then the escrow moves to Release approved and both names are stored.
- **US-ESC-008a** (implements FR-ESC-008)
  1. Given an approved release, when the instruction is generated, then it uses the bank's agreed template and carries both approvers' signatures.
  2. Given the generated instruction, when it is stored, then its hash is kept in the evidence store.
- **US-ESC-008b** (implements FR-ESC-008)
  1. Given a signed instruction, when it is sent, then the channel, time and recipient are recorded.
  2. Given sending fails, when the error returns, then the case manager is alerted and the escrow stays in Release approved.
- **US-ESC-009** (implements FR-ESC-009)
  1. Given the bank confirms payment, when the confirmation is attached, then the escrow moves to Released and all parties are notified.
  2. Given no confirmation is attached, when someone tries to mark it released, then it is refused.
- **US-ESC-013** (implements FR-ESC-013)
  1. Given an Agreed or Funded escrow, when cancellation is requested, then two different approvers with second factor are needed.
  2. Given the bank confirms the refund, when it is recorded, then the escrow moves to Cancelled.
- **US-ESC-014** (implements FR-ESC-014)
  1. Given a deposit confirmed by the bank, when I view the statement, then each deposit, each release and the amount still held at the bank are shown with bank references, built only from bank-confirmed events.
  2. Given a release larger than the amount held at the bank, when it is requested, then it is blocked.
  3. Given any release from the amount held at the bank, when it is prepared, then it needs the same two-person approval as any release (RUL-05) and goes only to a verified payee (US-ESC-015).
- **US-ESC-015** (implements FR-ESC-015)
  1. Given a release instruction, when the payee account name does not match the verified record, then the instruction cannot be approved and the mismatch is named.
  2. Given a payee record changed after verification, when a release is prepared, then it is treated as unverified until a second administrator confirms the change (FR-ADM-003).
  3. Given the business-rule test suite, when it runs, then a test attempts a release to a client's representative and confirms it is refused.
  4. Given an account name, when it is recorded, then its source is the bank's name check where offered, or otherwise a bank letter checked by a second staff member; any other source is refused.
  5. Given a mismatch, when any user, including an administrator, looks for a way to override it, then none exists; only new evidence from one of the two sources can clear it.
- **US-ESC-016** (implements FR-ESC-016)
  1. Given an agreed escrow or held amount, when anyone edits the payee or account directly by screen or API, including from details sent by message, email or call, then it is refused; the only route is a payee change request.
  2. Given a payee change request, when it is approved, then it needs the client's approval, two approvals by different staff with release rights and second factor, and passed fresh identity (US-ACC-013) and account-name (US-ESC-015) checks of the new payee; one person cannot give two of these approvals, and the client is notified on a second channel.
  3. Given an approved change, when a release to the new account is requested before the configured cooling-off period (`[72 hours, TO VERIFY]`) ends, then it is blocked and the end time is shown; the escrow's state does not change.
  4. Given the client has not answered, when the reminder period passes, then the change stays pending; silence is never approval (RUL-11).
- **US-ESC-017** (implements FR-ESC-017)
  1. Given a deposit, when the bank's confirmation is recorded, then the source account as the bank confirms it is stored with it; a deposit record without it is refused.
  2. Given a cancellation or refund, when the instruction is prepared, then each deposit is refunded to its own source account, and the address cannot be edited.
  3. Given a refund to any other account, when it is requested before the exception path is complete, then it is refused; the exception needs an account in the client's own name (account-name check), a fresh identity check of the client, the client's approval, two staff approvals and the cooling-off period.
- **US-ESC-018** (implements FR-ESC-018)
  1. Given the last open condition of a release closes, when it is saved, then the release clock starts at that time and shows on the escrow list and release screen, counted in working days on the country's holiday calendar.
  2. Given the last approval is recorded on a working day, when the instruction is generated, then it is sent that same day; an approval recorded on a non-working day is sent on the next working day. If it is not sent that day, the case manager and a reviewer are alerted and the release shows as overdue.
  3. Given an approved release, when anyone tries to schedule the instruction for a later day or set a waiting period, then it is refused; no such setting exists. Only a freeze (a failed re-check from R1, a dispute from R2) stops it, and the clock records the reason (RUL-33).
  4. Given a sent instruction, when the bank has not confirmed payment within the configured target (`[2 working days, TO VERIFY]`), then the case manager is alerted and the client sees a plain status line; the median time from last condition closed to bank-confirmed payment is reported each month by country against `[5 working days, TO VERIFY]` (NFR-PERF-06).
- **US-ESC-019** (implements FR-ESC-019)
  1. Given an escrow or held amount is opened, when the bank issues its virtual account number or unique reference (or, in a pilot, its own bank account), then it is stored on the record and shown on the payment instructions (US-ESC-003); no two open escrows or held amounts share one, and a Haily account is refused.
  2. Given deposits, releases and refunds, when the balance is shown, then it is built only from bank-confirmed events under that number or reference; an entry without the bank's confirmation changes nothing (US-ESC-004), and a duplicate confirmation counts once.
  3. Abuse: given a release or refund instruction larger than the escrow's or held amount's confirmed balance, including one the shared escrow account's total would cover with another client's money, when it is prepared or approved, then it is blocked with the shortfall named; no user can override it.
  4. Abuse: given a deposit the bank credited to another escrow's virtual account or reference, when it is recorded, then it counts only where the bank credited it, cannot be released from either escrow, and the escrow it was meant for stays unfunded; only the bank's correcting entry changes either balance, and Haily never instructs a move between escrows (issue I-43).
- **US-ESC-021** (implements FR-ESC-021)
  1. Given an Agreed escrow or held amount and an amount the client plans to send, when the client opens "Choose how to pay in", then each route offered in the country is shown with the reference rate and its source and time, the rate, the margin as a percentage of the reference rate, each fee by name, the limits per transfer, and the estimated local-currency amount delivered; the price and the payee's amount are in the local currency (cedis in Ghana, RUL-35, Q-32).
  2. Abuse, a hidden margin: given a route whose rate is below the reference rate, or whose fees are deducted on arrival, when it is shown, then the margin is computed from the reference rate and shown, and every fee is listed; a route with no published margin or fees is not offered; no screen, message or receipt shows a rate without its margin; the line "Haily takes no margin on the exchange" is shown and Haily's own margin is always zero.
  3. Abuse, a stale reference rate: given a reference rate older than the quote validity set in configuration (`[TO VERIFY]`), or published before today, when a quote would be built on it, then the quote cannot be accepted and the client is told the rate is being updated (issue I-45).
  4. Given an amount above a route's limit, when the route is shown, then it states how many transfers are needed or that the amount is over its limit.
  5. Given a transfer partner that pays Haily anything for deposits, when its route is shown, then the payment is disclosed on that route and on the deposit receipt; a partner with no recorded answer cannot be offered.
  6. Given a transfer from the client's own bank that converts for them, when it is shown, then its figures are worked out from the reference rate and marked as an estimate not checked by Haily.
- **US-ESC-022** (implements FR-ESC-022)
  1. Given a foreign currency route, when the client chooses, then convert on arrival is preselected; the choice is recorded with the time and the accepted quote, and cannot be changed after the bank confirms the deposit.
  2. Given hold until release, when the amount to send is shown, then it includes the configured buffer (`[TO VERIFY]`% above the local-currency amount due at the current quote, FR-ADM-005). A held amount with no price has no buffer: money kept in foreign currency converts each payment when it is made, after the client sees that payment's quote.
  3. Abuse, a release attempted while the converted amount is short: given money held in foreign currency whose value at the current quote is below the amount due, when the client approves, staff approve or the instruction is sent, then each is blocked with the shortfall named; the client is asked to top up; nobody can override it; it clears only on the bank's confirmation of the top-up.
  4. Given the bank confirms a release that leaves money unused, when it is recorded, then a refund of the unused amount to its source account is prepared through the usual two-person approval (US-ESC-017); no unused money stays in the escrow without a purpose.
  5. Given US-ESC-022 is not yet live, when a client chooses a foreign currency route, then only convert on arrival is offered.
  6. Given money converted on deposit is refunded to a foreign account, when the refund is prepared, then it converts back at a quote the client accepts (US-ESC-023); if the client asks to be paid in local currency instead, it goes only to an account in their own name through the RUL-29 exception path (US-ESC-017).
- **US-ESC-023** (implements FR-ESC-023)
  1. Given a client accepts a quote for a deposit, a release or a refund, when it is accepted, then the reference rate and its source, the rate, the margin, the fees, the time and the expected amount are stored and cannot be edited.
  2. Given the bank confirms a conversion, when it is recorded, then it is compared with the accepted quote on rate, margin, fees and amount delivered, and both are shown side by side to staff.
  3. Abuse, a hidden margin: given the bank's conversion carries a margin above the agreed programme margin (Q-33), or deducts a fee that was not in the quote, when it is recorded, then the case manager and a reviewer are alerted, the client is told plainly what differed, and the bank's answer is recorded; the conversion itself cannot be edited.
  4. Given a release or refund that converts money, when the client is asked to approve, then a fresh quote is shown and its acceptance recorded before the staff approvals open.
  5. Given a deposit through a transfer partner, when the bank confirms the local-currency amount received, then it is compared with the partner's quote, and a delivery short of the quote raises the same alert.
- **US-ESC-024** (implements FR-ESC-024)
  1. Given a working day, when the collection runs, then the bank's programme rate and at least `[3, TO VERIFY]` other providers' rates are collected for each corridor with source and time, and stored.
  2. Given the stored comparison, when a client or staff member opens it, then each provider's rate, margin, fees, source and collection time are shown with the amount the payee receives after all fees, ranked by that amount.
  3. Abuse, "best rate" shown when another provider beat it: given another provider delivered more local currency after all fees than the bank's programme rate that day, when any screen, message or receipt is generated, then it does not say "best rate" about the bank's route; given any provider in the comparison was not collected that day, then no "best rate" claim appears anywhere.
  4. Given a collection fails, when the working day ends, then staff are alerted and the comparison shows the time of the last successful collection.
- **US-ESC-030** (implements FR-ESC-030)
  1. Given a land, building, off-plan or listing purchase escrow, when it is created, then the conditions "indenture signed by every party and consenting party" and "original documents held by Haily's lawyer" are added, and no one can remove them.
  2. Abuse: given the originals are held by the seller or an agent, when anyone asks for the release, then it is blocked (RUL-06) until the lawyer's receipt of the originals is recorded as evidence.
  3. Given the lawyer's answer to Q-38 is recorded and says a caveat is allowed, when a purchase escrow is created, then "buyer's caveat on record" is added as a condition. Until then, it is not added.
  4. Given the escrow terms set a held-back share (RUL-39, US-ESC-020), when the escrow is created, then the share's release condition is the registry's acknowledgement of the lodgement (US-CASE-017).
- **US-ESC-020** (implements FR-ESC-020)
  1. Given escrow terms that set a held-back share and its condition, when the main release is approved, then the share's open condition does not block it (RUL-06), the instruction is for the price less the share, the share stays in the escrow's balance, and the escrow moves to Partly released when the bank confirms.
  2. Given the held-back share's condition is closed with evidence, when its release is requested, then it needs the client's approval and two staff approvals like any release, and the release clock starts again (US-ESC-018).
  3. Abuse: given terms with no held-back share, when anyone tries to hold back part of an approved release, then it is refused (RUL-33).
  4. Given no lawyer's answer to Q-30 is recorded for the country, when terms with a held-back share are created, then they are refused.
- **US-ESC-010** (implements FR-ESC-010)
  1. Given a construction escrow, when a milestone is release approved, then a partial instruction for that milestone amount is generated.
  2. Given a care, errand or repair escrow, when a visit, task or inspection is confirmed, then a partial instruction for that item is generated through the same two-person path.
  3. Given partial releases, when they are totalled, then they can never exceed the funded amount.
- **US-ESC-011** (implements FR-ESC-011)
  1. Given a statement file in the agreed format, when it is imported, then matched lines confirm deposits or releases.
  2. Given unmatched lines, when the import ends, then they are listed for a case manager.
  3. Given the same file imported twice, when it runs, then no line is applied twice.
- **US-ESC-012** (implements FR-ESC-012)
  1. Given the bank API reports a deposit, when the status is polled or pushed, then the escrow moves to Funded.
  2. Given the API is down, when status is needed, then manual entry with confirmation still works.

### EP-EVD: Evidence store

6 stories, 21 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-EVD-001 | As a reviewer (P-04), I want every file stored with its SHA-256 hash, uploader, device, capture and server time, position and owner record, so that any piece of evidence can be traced and proven. | Must | R1 | 5 | EN-11 |
| US-EVD-002 | As a reviewer (P-04), I want evidence never overwritten or silently deleted, so that the record cannot be quietly changed. | Must | R1 | 3 | US-EVD-001 |
| US-EVD-003 | As a client (P-01, P-02), I want evidence served only through signed links that expire within 15 minutes, so that links I forward cannot be used later. | Must | R1 | 2 | US-EVD-001 |
| US-EVD-004 | As a diaspora buyer (P-01), I want resized image previews and compressed video previews, so that I can see evidence on a slow phone (C-08). | Must | R1 | 5 | US-EVD-001 |
| US-EVD-005 | As a reviewer (P-04), I want uploads scanned for malware and unsafe files rejected, so that no one is infected by a file on the platform. | Must | R1 | 3 | US-EVD-001 |
| US-EVD-006 | As a reviewer (P-04), I want each item marked as app-captured with a verified device signature or as uploaded, so that I know which evidence can release money (RUL-08). | Must | R2 | 3 | US-MOB-011a |

Acceptance criteria:

- **US-EVD-001** (implements FR-EVD-001)
  1. Given an upload, when it is stored, then the hash, uploader, server time and owning case, project or listing are recorded.
  2. Given a file with capture time or position, when it is stored, then those are recorded too.
- **US-EVD-002** (implements FR-EVD-002)
  1. Given a stored file, when a new file with the same name is uploaded, then both versions are kept.
  2. Given a retention deletion, when it runs, then it is logged with the rule applied.
- **US-EVD-003** (implements FR-EVD-003)
  1. Given an authorised user, when they open evidence, then a signed link valid for 15 minutes or less is issued.
  2. Given an expired link, when it is used, then access is refused.
- **US-EVD-004** (implements FR-EVD-004)
  1. Given an image upload, when it is stored, then a resized preview is created and shown by default.
  2. Given a video upload, when it is stored, then a compressed preview is created and the original is available on request.
- **US-EVD-005** (implements FR-EVD-005)
  1. Given a file that fails the scan, when it is uploaded, then it is rejected and the uploader told.
  2. Given a file waiting for scan, when someone tries to open it, then access is held until the scan passes.
- **US-EVD-006** (implements FR-EVD-006)
  1. Given an item with a valid device signature, when it is stored, then it is marked app-captured.
  2. Given a milestone, when an uploaded item is offered as release evidence, then it is refused.

### EP-MOB: Field app, Haily Field (iOS and Android)

15 stories, 78 points. One React Native codebase for iOS and Android (02 ADR-22). Capture, signing, attestation and background upload are native modules on each platform.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-MOB-001 | As a field worker (contractor P-08, inspector, runner P-07, surveyor, carer or errand agent P-17), I want to sign in to Haily Field on my Android phone or iPhone and see only my assigned projects, cases and tasks, so that I go straight to my work. | Must | R2 | 5 | EN-33, EN-66, US-ACC-007 |
| US-MOB-002 | As a contractor (P-08), I want evidence captured only with the app's own camera, on Android and iOS, so that no one can submit old or borrowed photos (RUL-08). | Must | R2 | 8 | US-MOB-001, EN-70 |
| US-MOB-003 | As a contractor (P-08), I want position and accuracy recorded at capture with a warning when I am far from the plot, so that I know when the evidence will be flagged. | Must | R2 | 3 | US-MOB-002, US-GEO-001 |
| US-MOB-004a | As a reviewer (P-04), I want each file captured on an Android phone hashed and the hash, position and device time signed with a key in Android Keystore, registered with key attestation and Play Integrity, so that tampering after capture is detectable. | Must | R2 | 8 | US-MOB-002, EN-34 |
| US-MOB-004b | As a reviewer (P-04), I want each file captured on an iPhone hashed and signed the same way with a key in the Secure Enclave, registered with App Attest, so that iPhone evidence is as strong as Android evidence. | Must | R2 | 5 | US-MOB-004a, EN-71, EN-72 |
| US-MOB-005a | As a contractor (P-08), I want to capture, fill checklists and queue submissions with no signal, with the queue surviving restarts, so that I can work on sites with no network. | Must | R2 | 8 | US-MOB-004a, US-MOB-004b |
| US-MOB-005b | As a contractor (P-08), I want queued submissions uploaded automatically when a connection returns, so that I do not have to remember to send them. | Must | R2 | 5 | US-MOB-005a, EN-73 |
| US-MOB-006 | As a contractor (P-08), I want the required evidence list for the milestone with submission blocked until each item is attached, so that my submission is complete first time. | Must | R2 | 3 | US-MOB-002, US-ADM-001 |
| US-MOB-007 | As an inspector (P-09), I want the checklist for the milestone and the choice of pass, pass with defects or fail, so that my result is recorded fully on site. | Must | R2 | 8 | US-MOB-006, US-BLD-004 |
| US-MOB-008 | As a contractor (P-08), I want photos compressed and video capped, with originals kept until the server confirms, so that uploads work on my data plan. | Must | R2 | 3 | US-MOB-005b |
| US-MOB-009 | As a reviewer (P-04), I want evidence encrypted on the device and removed after the server confirms receipt, so that a lost phone does not leak evidence. | Must | R2 | 3 | US-MOB-005b |
| US-MOB-011a | As a reviewer (P-04), I want the server to verify each signature and record server time, so that only genuine app evidence is accepted. | Must | R2 | 5 | US-MOB-004a |
| US-MOB-011b | As a reviewer (P-04), I want evidence flagged for distance, time gap, early capture, reused hash and odd metadata, so that fraud reaches me before the inspector visits. | Must | R2 | 8 | US-MOB-011a |
| US-MOB-012 | As a carer or errand agent (P-17), I want to check in and check out at the registered address with my GPS position, so that there is proof I was there, for a care visit or an inspection (RUL-23). | Must | R2 | 3 | US-MOB-003, US-MOB-005a |
| US-MOB-010 | As a runner, surveyor, carer or errand agent (P-06, P-07, P-17), I want to capture evidence for case tasks, care visits and errands the same way, so that site, visit and errand evidence is as strong as milestone evidence. | Should | R2 | 3 | US-MOB-005b, US-MOB-012, US-CASE-006 |

Acceptance criteria:

- **US-MOB-001** (implements FR-MOB-001)
  1. Given a contractor on two projects, when they sign in, then only those two appear.
  2. Given a staff member removes an assignment, when the app next syncs, then that project disappears.
  3. Given a carer or errand agent, when they sign in, then they see only their assigned visits and errand steps, and no other client's data.
  4. Given the same contractor on an iPhone and on an Android phone, when they sign in on each, then both show the same assignments and both phones are registered to that person.
- **US-MOB-002** (implements FR-MOB-002)
  1. Given the evidence step, when the user tries to attach from the gallery or files, then the option is not offered.
  2. Given the in-app camera, when a photo or video is taken, then it is saved to the app's encrypted store.
  3. Given an iPhone, when the app is installed, then it never asks for photo library access and offers no photo picker, document picker or share-in for evidence.
- **US-MOB-003** (implements FR-MOB-003)
  1. Given a capture, when it is taken, then GPS position and accuracy are recorded.
  2. Given the position is beyond the configured distance from the boundary, when the photo is taken, then a warning is shown.
- **US-MOB-004a** (implements FR-MOB-004, Android)
  1. Given a capture on Android, when the file is saved, then its hash is computed and signed with a non-exportable Android Keystore key.
  2. Given a file changed after capture, when the server verifies it, then the signature check fails.
  3. Given a side-loaded or re-signed build, when it tries to register, then Play Integrity or key attestation fails and the device is not registered.
- **US-MOB-004b** (implements FR-MOB-004, iOS)
  1. Given a capture on an iPhone, when the file is saved, then its hash is computed and signed with a non-exportable Secure Enclave key.
  2. Given first sign-in on an iPhone, when the app registers, then the server checks the App Attest attestation and records the key as hardware-backed.
  3. Given a development build, when it tries to register with production, then App Attest fails and the device is not registered.
- **US-MOB-005a** (implements FR-MOB-005)
  1. Given airplane mode, when the contractor captures and submits a milestone, then it is queued.
  2. Given a queued submission, when the app is closed or the phone restarts, then the queue is still there.
  3. Given a queued submission on an iPhone, when iOS ends the app in the background, then the queue is still there at next launch.
- **US-MOB-005b** (implements FR-MOB-005)
  1. Given a queue and a returning connection, when the app syncs, then items upload in order and resume after drops.
  2. Given an upload fails, when the connection returns, then it retries without duplicating the item on the server.
- **US-MOB-006** (implements FR-MOB-006)
  1. Given the foundation milestone, when I open it, then the evidence list from the milestone schedule is shown.
  2. Given a missing item, when I press submit, then it is blocked and the item named.
- **US-MOB-007** (implements FR-MOB-007)
  1. Given an assigned inspection, when I open it, then the milestone checklist is shown.
  2. Given pass with defects, when I submit, then each defect needs a photo and a value.
  3. Given fail, when I submit, then a reason is required.
- **US-MOB-008** (implements FR-MOB-008)
  1. Given a photo, when it is queued, then a compressed copy is uploaded first.
  2. Given a video longer than the configured cap, when recording, then it stops at the cap.
  3. Given the server has not confirmed receipt, when storage is cleaned, then the original is kept.
- **US-MOB-009** (implements FR-MOB-009)
  1. Given stored evidence, when the app's files are read outside the app, then they are unreadable.
  2. Given server confirmation, when it arrives, then the local copy is deleted.
- **US-MOB-011a** (implements FR-MOB-011)
  1. Given an upload with a valid signature, when it arrives, then server time is recorded and it is accepted.
  2. Given an invalid signature, when it arrives, then it is rejected as release evidence and flagged.
- **US-MOB-011b** (implements FR-MOB-011)
  1. Given a position outside the plot buffer, when evidence is verified, then a distance flag is raised.
  2. Given a hash already seen on another project, when evidence is verified, then a reuse flag is raised.
  3. Given a capture time before the previous milestone passed, when verified, then an early-capture flag is raised.
  4. Given any flag, when it is raised, then the submission goes to a reviewer before the inspection is scheduled.
- **US-MOB-012** (implements FR-MOB-012)
  1. Given an assigned visit or inspection, when I check in, then position, accuracy and device time are recorded and signed as app evidence.
  2. Given a check-in more than the configured distance from the registered address, when it is recorded, then it is flagged for the reviewer and shown to me.
  3. Given no connection, when I check in and out, then both are queued and uploaded later with their original times.
- **US-MOB-010** (implements FR-MOB-010)
  1. Given an assigned site visit task, when I capture in the app, then items attach to the task as app-captured.
  2. Given an assigned care visit or errand, when I capture in the app, then items attach to that visit or errand as app-captured.
  3. Given offline capture, when the connection returns, then the task, visit or errand updates.

### EP-APP: Client mobile app, Haily (iOS and Android)

10 stories, 61 points. The client app reuses the field app's codebase (EN-33) and the portal's API, types and validation (02 ADR-22, 8.9). Screens follow the portal's designs (03 section 2.3a). FR-APP-001 is split into five sub-stories by area.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-APP-001a | As a diaspora client (P-01, P-15, P-16), I want to install Haily from the App Store or Google Play, sign in, and see my home dashboard with the portal's five tabs, so that I can follow everything at home from my phone. | Must | R2 | 8 | EN-33, EN-66, US-ACC-002, US-ACC-012 |
| US-APP-001b | As a client (P-01, P-02), I want to order a report, track my case, read the report and check a report's fingerprint in the app, so that I can do the core land journey without a laptop. | Must | R2 | 8 | US-APP-001a, US-ORD-001, US-CASE-007, US-RPT-007, US-RPT-008 |
| US-APP-001c | As a client (P-01, P-15, P-16), I want to approve escrow releases, invoices, milestones and repair quotes in the app with my second factor, so that I can act the moment I am asked. | Must | R2 | 8 | US-APP-001a, US-ESC-006, US-FEE-003, US-BLD-005b, US-PMG-004 |
| US-APP-001d | As a family supporter (P-15) or property owner (P-16), I want statements, held amounts, receipts, care visits and property records in the app, so that I see who was paid and what was done. | Must | R2 | 8 | US-APP-001a, US-FEE-007, US-ESC-014, US-CARE-003, US-PMG-003 |
| US-APP-001e | As a client (P-01, P-13), I want messages, document uploads, settings, projects, errands and disputes in the app, so that I never have to switch to the website for my own things. | Must | R2 | 8 | US-APP-001a, US-CASE-015, US-PRJ-002, US-TSK-002, US-DSP-001 |
| US-APP-002 | As a client (P-01, P-15), I want push notifications for status changes, requests and approvals, following my channel choices and never showing amounts or names on the lock screen, so that I hear at once without exposing my family's details. | Should | R2 | 5 | US-APP-001a, US-NTF-001b, US-NTF-004, EN-65 |
| US-APP-003 | As a client (P-01), I want to unlock the app with Face ID, Touch ID or my fingerprint, and to confirm each approval with Face ID or a fingerprint through this phone's approval key, so that the app is quick to open and every approval still needs a fresh step-up (FR-APP-003, FR-ACC-014). | Should | R2 | 3 | US-APP-001a, US-ACC-003, US-ACC-014 |
| US-APP-004 | As any app user (clients, family members, tenants and field users), I want to delete my account from inside either app and be told plainly what is kept and why, so that I control my data as the stores and the law require. | Must | R2 | 5 | US-DPR-004a, US-MOB-001 |
| US-APP-005 | As a client (P-01, P-02), I want to pay Haily's fees inside the app through the payment provider, by card or mobile money, without going to the website, and never pay purchase, construction or project money in the app, so that payment is clear and allowed. | Must | R2 | 5 | US-APP-001b, US-PAY-001a, US-PAY-005, EN-76 |
| US-APP-006 | As any app user, I want the app to tell me when my version is too old and send me to the store, without losing evidence waiting to upload, so that I always run a safe version. | Must | R2 | 3 | EN-33, US-MOB-005a |

Acceptance criteria:

- **US-APP-001a** (implements FR-APP-001)
  1. Given a client with a portal account, when they install the app from either store and sign in, then they see the same home dashboard items as on the portal.
  2. Given the app, when the client moves between tabs, then the tabs are Home, Property, Family, Projects and Account, as on the portal.
  3. Given a notification or message link to a case, when the client opens it, then the app opens that case after checking the session, or the portal if the app is not installed.
- **US-APP-001b** (implements FR-APP-001)
  1. Given a signed-in client, when they order a report in the app, then the order, terms acceptance and price match the same order made on the portal.
  2. Given a released report, when the client opens it in the app, then the verdict, reasons, conditions and PDF are shown, and checking the PDF's fingerprint gives "match".
- **US-APP-001c** (implements FR-APP-001, RUL-11)
  1. Given an escrow ready for the client's approval, when the client approves in the app with their second factor, then the approval is recorded exactly as on the portal.
  2. Given biometric unlock only, when the client tries to approve, then the second factor is still asked for and the approval is not recorded without it.
  3. Given an invoice whose payee is not verified, when the client opens it, then there is no approve button and the reason is shown (RUL-22).
- **US-APP-001d** (implements FR-APP-001)
  1. Given a family member with paid invoices, when the client opens the statement in the app, then each row names who was paid and shows the receipt.
  2. Given money held at the bank, when the client views it in the app, then it is shown as held at the partner bank, never as a Haily balance.
- **US-APP-001e** (implements FR-APP-001)
  1. Given a case thread, when the client sends a message or uploads a requested document in the app, then the case manager sees it in the back office.
  2. Given the same account on the portal and the app, when the client changes a setting in one, then the other shows the change.
- **US-APP-002** (implements FR-APP-002)
  1. Given push is on and a request needs the client, when it is raised, then a push arrives with generic lock-screen text and opens the request after unlock.
  2. Given a status change with an amount above the threshold, when the push is built, then it contains no amount, report content or third-party personal data (FR-NTF-004).
  3. Given the client turned push off in Account, when an event happens, then no push is sent and the other chosen channels still are.
- **US-APP-003** (implements FR-APP-003)
  1. Given biometric unlock is set up, when the client returns to the app, then Face ID, Touch ID or the fingerprint opens it.
  2. Given a new fingerprint or face is added to the phone, when the client next opens the app, then biometric unlock is off and they must sign in.
  3. Given an approval, when the client unlocked with biometrics, then unlocking does not count as the second factor: the approval still needs a fresh step-up.
  4. Given the phone has an approval key, when the client approves, then Face ID or a fingerprint lets the key sign the step-up (US-ACC-014); it is recorded as `device_biometric` and no code is asked for.
  5. Given the phone has no approval key, or the biometric is unavailable, not set up or cancelled three times, when the client approves, then the app asks for the authenticator code if the client has one, else an SMS code (US-ACC-015).
  6. Given the client app in a browser, when the client approves, then the same step-up uses a passkey on that device, as US-ACC-014 sets out.
- **US-APP-004** (implements FR-APP-004)
  1. Given a user in either app, when they choose to delete their account, then the app lists what will be deleted, what is kept, why and for how long, before they confirm.
  2. Given a confirmed deletion with nothing open, when it is processed, then sign-in, sessions, push tokens and device keys are revoked at once and personal data is deleted or anonymised under the retention rules.
  3. Given an open escrow or a legal hold, when the user deletes, then the request is recorded, the account closes to new orders, the user is told what remains open, and the held records are kept.
- **US-APP-005** (implements FR-APP-005, RUL-01)
  1. Given any fee payment mode, when the client pays a fee, then the payment provider's checkout opens inside the app and the app shows the result; the website is never opened (`docs/decisions/2026-11-17-in-app-everything.md`).
  2. Given the mode allows the payment provider in the app, when the client pays a fee, then the provider takes it and the receipt matches a portal payment.
  3. Given an escrow deposit, construction or project payment, when the client opens it in the app, then only the bank's payment instructions are shown, never a pay button.
- **US-APP-006** (implements FR-APP-006)
  1. Given an app below the minimum version, when it starts, then the update screen is shown with a link to the store and nothing else is usable.
  2. Given Haily Field with queued evidence below the minimum version, when the user updates, then every queued item is still there and uploads.
  3. Given evidence captured before the minimum was raised, when it uploads after the update, then the server accepts it.

### EP-BLD: Construction, off-plan and buildings

15 stories, 78 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-BLD-001 | As a diaspora buyer (P-01), I want to start a construction project on my verified plot, so that I build only on land I know is clean. | Must | R2 | 3 | US-RPT-007, US-ESC-010 |
| US-BLD-002 | As a quantity surveyor (role not yet in 01 C2), I want a quantity surveyor to upload a bill of quantities and set the milestone split, so that payments match the real cost of each stage. | Must | R2 | 5 | US-BLD-001, US-ADM-001 |
| US-BLD-003 | As an administrator (P-14), I want a panel of vetted contractors and inspectors with documents, status and track record, so that clients choose only from people we checked. | Must | R2 | 5 | US-ADM-003 |
| US-BLD-004 | As a case manager (P-03), I want an inspector assigned only when they have no recorded link to the contractor, so that inspections stay independent (RUL-10). | Must | R2 | 3 | US-BLD-003 |
| US-BLD-005a | As a case manager (P-03), I want each milestone routed through submitted, evidence checked, inspection scheduled, inspected, client approved, release approved, released, so that every payment follows the same path. | Must | R2 | 8 | US-MOB-011b, US-MOB-007 |
| US-BLD-005b | As a diaspora buyer (P-01), I want to approve each inspected milestone before release, so that I stay in control of my money (RUL-11). | Must | R2 | 3 | US-BLD-005a, US-ACC-003 |
| US-BLD-006 | As a diaspora buyer (P-01), I want the defect value held back on a pass with defects and released when the defect is closed, so that I do not pay for unfinished work (RUL-09). | Must | R2 | 3 | US-BLD-005a |
| US-BLD-007 | As a diaspora buyer (P-01), I want each milestone re-priced in cedis against the dollar guide before release with any change shown to me, so that cedi swings do not surprise me (RUL-18). | Must | R2 | 5 | US-BLD-005a, US-ADM-002 |
| US-BLD-008 | As a contractor (P-08), I want scope variations agreed in writing in the app before work starts, so that we avoid disputes about extra work (RUL-19). | Must | R2 | 3 | US-BLD-005a |
| US-BLD-009 | As a diaspora buyer (P-01), I want a build dashboard with budget against actual, milestones, photo timeline, inspector results and payments, so that I can watch my build from London. | Must | R2 | 8 | US-BLD-005a, US-EVD-004 |
| US-BLD-010 | As a reviewer (P-04), I want a contractor removed from the panel and their releases frozen when they claim work not done, so that bad actors are stopped. | Must | R2 | 3 | US-BLD-003 |
| US-BLD-012 | As a diaspora buyer (P-01), I want retention held for the defects period and released when the inspector confirms all defects closed, so that the contractor fixes defects before final payment. | Must | R2 | 3 | US-BLD-006 |
| US-BLD-011a | As a developer (P-10), I want my title, permits and company verified as an off-plan case, so that buyers trust my estate. | Should | R2 | 5 | US-CASE-001, US-ADM-001 |
| US-BLD-011b | As a diaspora buyer (P-01), I want my off-plan stage payments held at the bank and released against app evidence and an inspector, so that I pay only for stages that exist. | Should | R2 | 8 | US-BLD-011a, US-ESC-010, US-BLD-005a |
| US-BLD-013 | As a diaspora buyer (P-01), I want Haily to order bulk materials, pay suppliers from held funds through the bank, and show deliveries, so that materials are bought at a fair price and actually arrive. | Could | R3 | 13 | US-BLD-009, US-PRJ-003 |

Acceptance criteria:

- **US-BLD-001** (implements FR-BLD-001)
  1. Given a plot with a released green or amber report, when I start a project, then it is created and linked to the report.
  2. Given an unverified plot, when I try, then I am told to order verification first.
- **US-BLD-002** (implements FR-BLD-002)
  1. Given a project, when the quantity surveyor uploads the bill of quantities, then the standard schedule from mobilisation to handover and retention is proposed.
  2. Given a split, when shares do not total 100%, then it cannot be saved.
  3. Given the client approves the budget, when approval is recorded, then the split is locked.
- **US-BLD-003** (implements FR-BLD-003)
  1. Given a contractor with all documents verified, when I approve, then they become active on the panel.
  2. Given a suspended contractor, when a client chooses, then they are not offered.
- **US-BLD-004** (implements FR-BLD-004)
  1. Given an inspector with a recorded link to the contractor, when assignment is attempted, then it is blocked.
  2. Given a contractor, when they try to choose or pay the inspector, then no such function exists.
- **US-BLD-005a** (implements FR-BLD-005)
  1. Given a submitted milestone with no flags, when evidence is checked, then an inspection is scheduled.
  2. Given a fail, when it is recorded, then the milestone returns to the contractor.
  3. Given any step is skipped by API, when attempted, then it is refused.
- **US-BLD-005b** (implements FR-BLD-005)
  1. Given a passed milestone, when I approve with my second factor, then it moves to Client approved.
  2. Given the approval window lapses, when the configured rule applies, then the status changes as configured `[TO VERIFY]` and I am notified.
- **US-BLD-006** (implements FR-BLD-006)
  1. Given a pass with defects, when the release is calculated, then the total defect value is held back.
  2. Given a defect closed with evidence and inspector confirmation, when recorded, then the held value can be released.
- **US-BLD-007** (implements FR-BLD-007)
  1. Given a milestone, when release is prepared, then its cedi amount is recalculated from the current guide rate.
  2. Given a change, when it is shown, then I must approve it before release.
- **US-BLD-008** (implements FR-BLD-008)
  1. Given a variation, when both client and contractor accept in the app, then it is recorded with cost and time effect.
  2. Given an unaccepted variation, when its work is submitted, then it cannot be paid.
- **US-BLD-009** (implements FR-BLD-009)
  1. Given a project, when I open the dashboard, then I see budget against actual, each milestone's status and payments.
  2. Given a slow connection, when the photo timeline loads, then previews load first.
- **US-BLD-010** (implements FR-BLD-010)
  1. Given a confirmed finding, when I remove the contractor, then they leave the panel and all their pending releases are frozen.
  2. Given removal, when it is saved, then the reason is recorded and feeds their track record.
- **US-BLD-012** (implements FR-BLD-012)
  1. Given handover, when the defects period runs, then the retention is held.
  2. Given the inspector confirms no open defects at the end, when recorded, then retention can be release approved.
- **US-BLD-011a** (implements FR-BLD-011)
  1. Given a developer, when an off-plan case is opened, then it uses the off-plan template with title, permits and company checks.
  2. Given a failed check, when the case closes, then off-plan escrows for that estate cannot open.
- **US-BLD-011b** (implements FR-BLD-011)
  1. Given an off-plan escrow, when a stage passes inspection, then a partial release follows the milestone path.
  2. Given no app evidence, when release is requested, then it is blocked.
- **US-BLD-013** (implements FR-BLD-013)
  1. Given an order, when it is approved, then the bank is instructed to pay the supplier from the held funds.
  2. Given a delivery with app evidence, when recorded, then it shows on the dashboard.

### EP-PRJ: Project funds

5 stories, 22 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-PRJ-005 | As a project fund owner (P-13), I want every project agreement to say Haily gives no investment advice and guarantees no returns, so that I understand what Haily does. | Must | R2 | 1 | US-PRJ-001 |
| US-PRJ-001 | As a project fund owner (P-13), I want to set up a project with a budget, stages, the person running it and named suppliers, so that my money for my brother's farm has a plan. | Should | R2 | 5 | US-ADM-001, US-ACC-004a |
| US-PRJ-002 | As a case manager (P-03), I want identity and background checks on the person running the project and each supplier before money reaches the bank, so that money only goes to real, checked people. | Should | R2 | 5 | US-PRJ-001, US-ACC-004a |
| US-PRJ-003 | As a project fund owner (P-13), I want money released only to checked suppliers against an invoice once the stage is confirmed, so that no cash goes to the person running it (RUL-21). | Should | R2 | 8 | US-PRJ-002, US-ESC-010 |
| US-PRJ-004 | As a reviewer (P-04), I want enhanced anti-money-laundering checks on projects above a configured amount, so that we meet the bank's and the law's standards. | Should | R2 | 3 | US-PRJ-002 |

Acceptance criteria:

- **US-PRJ-005** (implements FR-PRJ-005)
  1. Given a project agreement, when it is shown, then the no-advice statement is included from a locked text block and acceptance recorded.
- **US-PRJ-001** (implements FR-PRJ-001)
  1. Given the form, when I save, then budget stages must total the budget.
  2. Given a supplier without contact or bank details, when I save, then it is flagged incomplete.
- **US-PRJ-002** (implements FR-PRJ-002)
  1. Given unchecked suppliers, when the client tries to fund, then funding is blocked.
  2. Given all checks pass, when recorded, then the project can be funded.
- **US-PRJ-003** (implements FR-PRJ-003)
  1. Given an invoice from a checked supplier with stage receipts and photos, when approved, then a partial release to that supplier is generated.
  2. Given a request to pay the person running the project, when made, then it is refused.
  3. Given a visit is configured for a stage, when no visit is recorded, then release is blocked.
- **US-PRJ-004** (implements FR-PRJ-004)
  1. Given a project budget above the threshold, when funding is requested, then the enhanced check must be completed and approved first.

### EP-LST: Verified listings

11 stories, 47 points. An R0 test of checked plots by hand (validation plan section 4a) decides at the day-90 review whether this epic moves into R1. If it does, the R1 plan needs re-cutting: it is already over capacity. Seller success fees wait for Q-31.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-LST-002 | As a reviewer (P-04), I want a listing published only when its report is green and within the validity period, so that the badge cannot be bought (RUL-12). | Must | R2 | 3 | US-RPT-007, US-ADM-005 |
| US-LST-003 | As a diaspora buyer (P-01), I want the badge, check date and a link to the full report on every listing, so that I judge the plot on evidence (RUL-14). | Must | R2 | 3 | US-LST-002 |
| US-LST-006 | As a diaspora buyer (P-01), I want the badge expired after the validity period and the listing suspended on an unresolved alert, so that I never rely on stale checks (RUL-13). | Must | R2 | 3 | US-LST-002, US-GEO-007 |
| US-LST-008 | As a reviewer (P-04), I want to remove a listing and its seller for misconduct with a reason, so that bad sellers leave the marketplace. | Must | R2 | 2 | US-LST-002 |
| US-LST-001 | As a developer (P-10), I want to submit a plot, building, estate or off-plan unit for listing and pay the fee, so that I can reach diaspora buyers. | Should | R2 | 5 | US-ACC-011, US-PAY-007, EN-39 |
| US-LST-004a | As a diaspora buyer (P-01), I want to search and filter listings by region, locality, price, size, type and verification date, so that I find suitable plots quickly. | Should | R2 | 5 | US-LST-003 |
| US-LST-004b | As a diaspora buyer (P-01), I want to see listings on a map, so that I understand where plots are. | Should | R2 | 5 | US-LST-004a, US-GEO-001 |
| US-LST-005 | As a diaspora buyer (P-01), I want to enquire about or reserve a listing, which starts a fresh search and an escrow, so that I buy through the safe path (J-04). | Should | R2 | 5 | US-LST-003, US-CASE-014, US-ESC-001 |
| US-LST-007 | As a developer (P-10), I want the listing marked sold when its escrow releases and the success fee invoiced, so that the sale closes cleanly. | Should | R2 | 3 | US-LST-005, US-PAY-007 |
| US-LST-010 | As a developer (P-10), I want listing pages indexable by search engines and loading in under 3 seconds on 3G, so that buyers find my plots. | Should | R2 | 5 | US-LST-003 |
| US-LST-009 | As a family head or stool secretary (P-11), I want to list our family's plots through the records module, so that we sell legitimately and visibly. | Could | R3 | 8 | US-REC-004, US-LST-002 |

Acceptance criteria:

- **US-LST-002** (implements FR-LST-002)
  1. Given an amber or red report, when publication is attempted, then it is refused.
  2. Given a green report older than the validity period, when publication is attempted, then it is refused.
- **US-LST-003** (implements FR-LST-003)
  1. Given a live listing, when I open it, then the badge, check date and full report link are shown.
  2. Given I follow the link, when the report opens, then it is the released version behind the badge.
- **US-LST-006** (implements FR-LST-006)
  1. Given a badge past validity, when the daily job runs, then the listing moves to Expired.
  2. Given an unresolved monitoring alert, when raised, then the listing moves to Suspended.
- **US-LST-008** (implements FR-LST-008)
  1. Given misconduct, when I remove a seller, then all their listings are removed and the reason recorded.
- **US-LST-001** (implements FR-LST-001)
  1. Given a submission, when the fee is paid, then the listing moves to In verification and a case opens.
  2. Given the Act 1047 position is not yet cleared (C-04), when a seller opens listings, then submission is switched off.
- **US-LST-004a** (implements FR-LST-004)
  1. Given filters, when I apply them, then only matching live listings show.
  2. Given expired or suspended listings, when I search, then they do not show.
- **US-LST-004b** (implements FR-LST-004)
  1. Given search results, when I switch to map view, then each listing shows at its location.
  2. Given a slow connection, when the map loads, then the list view stays usable.
- **US-LST-005** (implements FR-LST-005)
  1. Given a live listing, when I reserve it, then it moves to Reserved, a fresh search case opens and an escrow is proposed.
  2. Given the reservation lapses, when the window ends, then the listing returns to Live.
- **US-LST-007** (implements FR-LST-007)
  1. Given the escrow releases, when confirmation is recorded, then the listing moves to Sold and a success-fee invoice is issued.
- **US-LST-010** (implements FR-LST-010)
  1. Given a live listing, when a crawler fetches it, then the page is server-rendered with title and description.
  2. Given a simulated 3G connection, when the page loads, then useful content shows in under 3 seconds.
- **US-LST-009** (implements FR-LST-009)
  1. Given a family with confirmed records, when they submit a plot, then the listing follows the same verification and badge rules.

### EP-RAT: Track records and ratings

4 stories, 16 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-RAT-001 | As a diaspora buyer (P-01), I want a track record for each seller, developer, contractor, surveyor and inspector, so that I choose people with a proven history. | Should | R2 | 8 | US-BLD-005a, US-DSP-004 |
| US-RAT-002 | As a diaspora buyer (P-01), I want to rate a completed case, deal or milestone from 1 to 5 with a comment, so that others learn from my experience. | Should | R2 | 3 | US-RAT-001 |
| US-RAT-003 | As a diaspora buyer (P-01), I want track records shown on listings and when I choose a contractor, so that I compare like with like. | Should | R2 | 3 | US-RAT-001 |
| US-RAT-004 | As a reviewer (P-04), I want to hide an abusive comment with a reason without changing the rating, so that the record stays fair. | Should | R2 | 2 | US-RAT-002 |

Acceptance criteria:

- **US-RAT-001** (implements FR-RAT-001)
  1. Given completed deals, milestones, disputes and timeliness, when the nightly job runs, then each subject's track record is updated.
  2. Given a subject with too little history, when shown, then it says so instead of a score.
- **US-RAT-002** (implements FR-RAT-002)
  1. Given a completed deal, when I rate it, then the score and optional comment are saved once per deal.
- **US-RAT-003** (implements FR-RAT-003)
  1. Given a listing or contractor choice, when shown, then the track record summary appears.
- **US-RAT-004** (implements FR-RAT-004)
  1. Given an abusive comment, when I hide it, then the comment is hidden, the score kept and the reason logged.

### EP-DSP: Disputes

5 stories, 16 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-DSP-001 | As a diaspora buyer (P-01), I want to open a dispute on an escrow, milestone or listing with a reason and evidence, so that I can stop a payment I believe is wrong. | Must | R2 | 5 | US-ESC-005, US-EVD-001 |
| US-DSP-002 | As a diaspora buyer (P-01), I want every release linked to an open dispute frozen, so that no money moves while a dispute is open (RUL-15). | Must | R2 | 3 | US-DSP-001, US-ESC-006 |
| US-DSP-003 | As a reviewer (P-04), I want deadlines set for response, evidence and decision, so that disputes do not drag on. | Must | R2 | 3 | US-DSP-001, US-ADM-005 |
| US-DSP-004 | As a reviewer (P-04), I want to record the decision, reasons and decider and notify all parties, so that the outcome is clear and on record. | Must | R2 | 3 | US-DSP-003 |
| US-DSP-005 | As a reviewer (P-04), I want to refer a dispute to external mediation and record the outcome, so that complex disputes get a fair hearing. | Should | R2 | 2 | US-DSP-004 |

Acceptance criteria:

- **US-DSP-001** (implements FR-DSP-001)
  1. Given I am a party, when I open a dispute with a reason, then it is created and the other parties notified.
  2. Given I am not a party, when I try, then it is refused.
- **US-DSP-002** (implements FR-DSP-002)
  1. Given an open dispute, when it is created, then linked escrows move to Frozen and release is blocked.
  2. Given the dispute closes, when the decision is recorded, then the escrow returns to Funded.
  3. Given an Open, Awaiting response or Evidence dispute, when the party who raised it withdraws it, then it moves to Withdrawn and each frozen release returns to the state it came from (01 C8).
- **US-DSP-003** (implements FR-DSP-003)
  1. Given a dispute, when it opens, then deadlines are set from configuration (defaults: 5, 10 and 10 working days, assumptions).
  2. Given a deadline passes, when the job runs, then the dispute moves on and parties are notified.
- **US-DSP-004** (implements FR-DSP-004)
  1. Given a decision, when I record it, then reasons are required and all parties are notified.
- **US-DSP-005** (implements FR-DSP-005)
  1. Given a dispute, when referred, then it moves to Referred and the outcome must be recorded to close it.

### EP-PTR: Partner API

4 stories, 23 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-PTR-002 | As a bank credit officer (P-12), I want verdict and date only with the client's consent for my bank, and the full report only with specific consent, so that client data is shared lawfully (RUL-16). | Must | R2 | 5 | US-PTR-001, US-DPR-002 |
| US-PTR-001 | As a bank credit officer (P-12), I want to submit a plot reference or coordinates and get no report, in progress, or the verdict and date, so that I check collateral in minutes (J-06). | Should | R2 | 8 | EN-36, US-GEO-001 |
| US-PTR-004 | As an administrator (P-14), I want API calls metered per partner and rate limits applied, so that we bill correctly and stay stable. | Should | R2 | 5 | US-PTR-001 |
| US-PTR-003 | As a bank credit officer (P-12), I want to order a new verification for a consenting client, so that collateral checks start from our system. | Could | R2 | 5 | US-PTR-002, US-ORD-004 |

Acceptance criteria:

- **US-PTR-002** (implements FR-PTR-002)
  1. Given no consent for my bank, when I query, then I learn only whether a report exists.
  2. Given consent for verdict sharing, when I query, then I get verdict and date only.
  3. Given specific consent, when I request the full report, then it is returned and the access logged.
- **US-PTR-001** (implements FR-PTR-001)
  1. Given an authenticated partner, when it submits a reference, then one of the three statuses is returned.
  2. Given coordinates, when they match a verified polygon, then that plot's status is returned.
- **US-PTR-004** (implements FR-PTR-004)
  1. Given calls, when the month ends, then each partner's count is available for invoicing.
  2. Given calls above the limit, when they arrive, then they are refused with a retry time.
- **US-PTR-003** (implements FR-PTR-003)
  1. Given client consent, when the partner orders, then an order is created and billed to the partner.

### EP-NTF: Notifications and messaging

6 stories, 17 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-NTF-001a | As a client (P-01, P-02), I want status changes, tasks, requests and approvals sent by email, so that I have a written record. | Must | R1 | 3 | EN-22 |
| US-NTF-001b | As a client (P-01, P-02), I want the same notifications by SMS and WhatsApp, so that I see them on my phone wherever I am. | Must | R1 | 5 | US-NTF-001a, EN-22 |
| US-NTF-002 | As an administrator (P-14), I want notifications sent from editable templates per language and channel, so that we fix wording without a developer. | Must | R1 | 3 | US-NTF-001a |
| US-NTF-003 | As a case manager (P-03), I want reminders 2 working days before a due date and an alert when a task is overdue, so that fewer tasks are late. | Must | R1 | 2 | US-NTF-001a, US-CASE-003 |
| US-NTF-004 | As a reviewer (P-04), I want no report contents, large amounts or third-party personal data in SMS or WhatsApp, so that messages on a shared phone reveal nothing sensitive. | Must | R1 | 2 | US-NTF-002 |
| US-NTF-005 | As an administrator (P-14), I want every notification logged with channel and delivery status, so that we can prove a client was told. | Should | R1 | 2 | US-NTF-001a |

Acceptance criteria:

- **US-NTF-001a** (implements FR-NTF-001)
  1. Given a status change, when it occurs, then an email is sent according to my preferences.
  2. Given a task assignment, when it occurs, then the assignee is emailed.
- **US-NTF-001b** (implements FR-NTF-001)
  1. Given WhatsApp preference, when a notification is due, then an approved WhatsApp template is used.
  2. Given a WhatsApp failure, when the error returns, then the notification is retried on another allowed channel and logged.
- **US-NTF-002** (implements FR-NTF-002)
  1. Given a template, when I edit and save it, then a new version is used for the next message.
  2. Given a template with a missing variable, when I save, then it is refused.
- **US-NTF-003** (implements FR-NTF-003)
  1. Given a task due in 2 working days, when the daily job runs, then the owner is reminded.
  2. Given an overdue task, when the job runs, then the case manager is alerted.
- **US-NTF-004** (implements FR-NTF-004)
  1. Given an SMS or WhatsApp template, when it includes a blocked field, then it cannot be saved.
  2. Given an amount above the threshold, when a message is built, then the amount is left out.
- **US-NTF-005** (implements FR-NTF-005)
  1. Given a sent notification, when the provider reports status, then sent, delivered or failed is stored.

### EP-ADM: Administration

5 stories, 19 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-ADM-001 | As an administrator (P-14), I want to manage case templates, report templates, condition sets and milestone schedules as versioned configuration, so that a new product line is configuration, not code (NFR-MNT-02). | Must | R1 | 8 | EN-09 |
| US-ADM-002 | As an administrator (P-14), I want to manage prices, tiers, currencies and exchange-rate guides, so that prices change without a release. | Must | R1 | 3 | US-ADM-001 |
| US-ADM-003 | As an administrator (P-14), I want to manage banks, professionals, contractors, inspectors, suppliers and API partners, so that partner details live in one place. | Must | R1 | 3 | US-ACC-006 |
| US-ADM-004 | As an administrator (P-14), I want the scope statement changeable only by two administrators with the lawyer's and insurer's approval recorded, so that our liability wording stays controlled (C-06). | Must | R1 | 3 | US-ADM-001 |
| US-ADM-005 | As an administrator (P-14), I want to set the fresh-search window, badge validity, buffer distances, dispute deadlines, release timing targets, the foreign currency buffer and the providers in the rate comparison, so that rules change with legal advice, not code. | Must | R1 | 2 | US-ADM-001 |

Acceptance criteria:

- **US-ADM-001** (implements FR-ADM-001)
  1. Given a template, when I publish a change, then a new version is created and the old one kept.
  2. Given a draft version, when it is not published, then new cases do not use it.
- **US-ADM-002** (implements FR-ADM-002)
  1. Given a price change, when it is saved, then new orders use it and existing orders keep their price.
  2. Given an exchange-rate guide, when it is updated, then the date is shown with guide prices.
- **US-ADM-003** (implements FR-ADM-003)
  1. Given a partner, when I add or deactivate it, then the change is logged and deactivated partners cannot be assigned.
- **US-ADM-004** (implements FR-ADM-004)
  1. Given a new wording, when one administrator proposes it, then a second, different administrator must approve.
  2. Given no recorded lawyer and insurer approval, when approval is attempted, then it is refused.
- **US-ADM-005** (implements FR-ADM-005)
  1. Given a configurable value, when I change it, then the change is logged with old and new value.
  2. Given an unset value marked `[TO VERIFY]` in 01, when a dependent feature goes live, then go-live is blocked until it is set.
  3. Given a change to the foreign currency buffer (RUL-36) or to the providers in the rate comparison (FR-ESC-024), when it is saved, then a second administrator must approve it, the buffer because it affects releases and the providers because they change what clients are told; a buffer change applies to new deposits only.

### EP-AUD: Audit

4 stories, 13 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-AUD-001 | As a reviewer (P-04), I want every create, change, approval, release, export and sign-in written to an append-only audit log, so that we can show who did what, when and from where. | Must | R1 | 5 | EN-11 |
| US-AUD-002 | As an administrator (P-14), I want no application user able to edit or delete audit entries, so that the log is trustworthy. | Must | R1 | 2 | US-AUD-001 |
| US-AUD-003 | As a reviewer (P-04), I want to search the audit log by case, user, date and action, so that I can investigate quickly. | Should | R1 | 3 | US-AUD-001 |
| US-AUD-004 | As a reviewer (P-04), I want audit entries chained by hash, so that any tampering is detectable. | Should | R1 | 3 | US-AUD-001 |

Acceptance criteria:

- **US-AUD-001** (implements FR-AUD-001)
  1. Given any write action, when it completes, then an audit entry with actor, action, object, time and origin is stored.
  2. Given an export, when it is run, then it is logged.
- **US-AUD-002** (implements FR-AUD-002)
  1. Given any role, including administrator, when an edit or delete of an audit entry is attempted, then no function exists and the database role refuses it.
- **US-AUD-003** (implements FR-AUD-003)
  1. Given filters, when I search, then matching entries are returned and the search itself is logged.
- **US-AUD-004** (implements FR-AUD-004)
  1. Given the chain, when the verification job runs, then a changed or removed entry is reported.

### EP-ANL: Analytics and reporting

3 stories, 12 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-ANL-003 | As a reviewer (P-04), I want dashboards to show no personal data beyond what my role allows, so that metrics do not leak client data. | Must | R1 | 2 | US-ANL-001, US-ACC-007 |
| US-ANL-001 | As an administrator (P-14), I want an operating dashboard with the A9 metrics, filterable by date, country, product line and tier, so that the founder runs the business without hand-built spreadsheets (BR-16). | Should | R1 | 8 | US-ORD-005, US-CASE-011, US-ESC-009 |
| US-ANL-002 | As an administrator (P-14), I want to export metric tables as CSV with the export logged, so that investors and partners get clean numbers. | Should | R1 | 2 | US-ANL-001, US-AUD-001 |

Acceptance criteria:

- **US-ANL-003** (implements FR-ANL-003)
  1. Given a role without personal-data rights, when it opens the dashboard, then only aggregates show.
- **US-ANL-001** (implements FR-ANL-001)
  1. Given data for a month, when I open the dashboard, then paid reports, turnaround (median and 90th percentile), verdict mix and escrow figures are shown.
  2. Given a filter, when I apply it, then all tiles update.
- **US-ANL-002** (implements FR-ANL-002)
  1. Given a metric table, when I export, then a CSV downloads and the export is logged.

### EP-DPR: Data protection and retention

6 stories, 18 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-DPR-001 | As a client (P-01, P-02), I want a plain-language privacy notice at sign-up with my acceptance recorded, so that I know how my data is used. | Must | R1 | 2 | US-ACC-001 |
| US-DPR-002 | As a lawyer (P-05), I want the consent of every person recorded on video stored and linked to the recording, so that recordings are lawful (Act 843). | Must | R1 | 3 | US-EVD-001 |
| US-DPR-003 | As an administrator (P-14), I want to export or correct a person's data on request with the request logged, so that we meet access and correction rights. | Must | R1 | 5 | US-AUD-001 |
| US-DPR-004a | As an administrator (P-14), I want retention rules per data class with deletion or anonymisation at the end of the period, so that we keep data no longer than needed. | Must | R1 | 3 | US-EVD-002 |
| US-DPR-004b | As a lawyer (P-05), I want to place and lift a legal hold, so that data needed for a claim is never deleted. | Must | R1 | 2 | US-DPR-004a |
| US-DPR-005 | As an administrator (P-14), I want bulk exports of personal data to need two-person approval, so that no one can walk off with the client list. | Must | R1 | 3 | US-AUD-001 |

Acceptance criteria:

- **US-DPR-001** (implements FR-DPR-001)
  1. Given sign-up, when I accept, then the notice version and time are stored.
  2. Given a new notice version, when I next sign in, then I am asked to accept it.
- **US-DPR-002** (implements FR-DPR-002)
  1. Given a consent video upload, when no consent record is linked, then it cannot be attached to the case.
  2. Given a consent record, when it is saved, then the person, purpose and text version are stored.
- **US-DPR-003** (implements FR-DPR-003)
  1. Given an access request, when I run the export, then all data held about the person is produced and the request logged.
  2. Given a correction, when it is made, then the old value stays in the audit log.
- **US-DPR-004a** (implements FR-DPR-004)
  1. Given a class past its retention period, when the scheduled job runs, then records are deleted or anonymised and the job logged.
  2. Given a retention period still `[TO VERIFY]` (Q-08), when the job runs, then nothing in that class is deleted.
- **US-DPR-004b** (implements FR-DPR-004)
  1. Given a legal hold on a case, when retention runs, then nothing linked to it is deleted.
  2. Given the hold is lifted, when retention next runs, then normal rules apply.
- **US-DPR-005** (implements FR-DPR-005)
  1. Given a bulk export, when one administrator requests it, then a different administrator must approve before the file is produced.

### EP-FEE: Payments to institutions

7 stories, 25 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-FEE-001 | As a family supporter (P-15), I want to register a school, hospital, clinic, pharmacy, agency or utility, and have Haily verify its registration, its bank account in its own name and a named contact before any payment, so that my money can only ever reach the real institution (RUL-22). | Must | R1 | 5 | US-ADM-003, US-EVD-001 |
| US-FEE-002 | As a family supporter (P-15), I want to upload an invoice or fee note with its reference, or have the institution send it to Haily's reference, and have it checked against the institution and my family member, so that I only pay bills that are real and are ours. | Must | R1 | 3 | US-FEE-001, US-EVD-001 |
| US-FEE-003 | As a family supporter (P-15), I want to approve a checked invoice and pay into the partner bank, with payment instructed to the institution's account only, so that the school or hospital is paid directly and no cash passes through a relative (RUL-22). | Must | R1 | 5 | US-FEE-002, US-ESC-003, US-ESC-007, US-ESC-015 |
| US-FEE-004 | As a family supporter (P-15), I want the institution's receipt, and where it agrees a confirmation of enrolment, treatment or service, returned to my dashboard, so that I know the fee reached the school and my nephew is enrolled. | Must | R1 | 3 | US-FEE-003, US-NTF-001a |
| US-FEE-007 | As a family supporter (P-15), I want a statement per family member showing invoices, payments, receipts and the amount held at the bank, so that I can see in one place what I paid for my mother and what is still held. | Must | R1 | 3 | US-FEE-004, US-ESC-014 |
| US-FEE-005 | As a family supporter (P-15), I want a recurring fee schedule per term or per month, with a reminder and my approval before each payment, so that school fees go out on time each term without me having to remember. | Should | R1 | 3 | US-FEE-003, US-NTF-003 |
| US-FEE-006 | As a family supporter (P-15), I want an institution that cannot receive a bank transfer marked plainly as not eligible for direct payment, with no cash route offered, and a runner able to collect an invoice or deliver a receipt in person, so that I know at once which institutions Haily can pay and no cash ever moves on my behalf (AS-10, RUL-22). | Should | R1 | 3 | US-FEE-001, US-CASE-006 |

Acceptance criteria:

- **US-FEE-001** (implements FR-FEE-001)
  1. Given I submit an institution with name, type, registration number and bank account, when it is saved, then its status is Unverified and no payment can be created for it.
  2. Given a case manager records the registration check, the account name match and a named contact with evidence attached, when a second staff member confirms, then the status becomes Verified and both names are stored.
  3. Given a verified institution's bank account details change, when the change is saved, then the status returns to Unverified until re-checked (FR-ADM-003).
- **US-FEE-002** (implements FR-FEE-002)
  1. Given a verified institution and a named family member, when an invoice with reference, amount and due date is uploaded, then it is saved against both and shows Awaiting check.
  2. Given a case manager confirms the invoice with the institution's named contact, when the check is recorded, then the invoice shows Checked with the checker's name.
  3. Given an invoice naming a payee account other than the verified one, when it is checked, then it is flagged and cannot be approved for payment.
- **US-FEE-003** (implements FR-FEE-003)
  1. Given a checked invoice, when I approve it, then I see only the partner bank's payment instructions with the invoice reference, never a Haily account (RUL-01).
  2. Given the bank confirms my deposit, when the confirmation is recorded, then a payment instruction to the institution's verified account is prepared and needs two-person approval (RUL-05).
  3. Given a payee account that is not the institution's verified account, when an instruction is prepared, then it is blocked (US-ESC-015).
- **US-FEE-004** (implements FR-FEE-004)
  1. Given the bank confirms payment, when the institution's receipt is uploaded by its contact or by a case manager, then it is linked to the invoice and I am notified.
  2. Given no receipt within the configured target `[TO VERIFY]`, when the daily job runs, then the case manager is alerted to chase the institution.
  3. Given a confirmation of enrolment or treatment, when it is uploaded, then it shows with the receipt and never appears in SMS or WhatsApp text (US-NTF-004).
- **US-FEE-007** (implements FR-FEE-007)
  1. Given payments for a family member, when I open their statement, then each invoice, payment, receipt and the amount held at the bank appear in date order.
  2. Given a statement, when I download it, then a PDF is produced with its hash stored, as for reports (US-RPT-007).
- **US-FEE-005** (implements FR-FEE-005)
  1. Given a schedule, when a due date approaches, then I am reminded the configured number of days before and nothing is paid until I approve.
  2. Given I do not approve, when the due date passes, then no payment is made and I am reminded again; silence is never approval (RUL-11).
- **US-FEE-006** (implements FR-FEE-006)
  1. Given an institution that cannot receive a bank transfer into an account in its own name, when a case manager records this and a reviewer checks it, then it is marked Not eligible for direct payment with the reason, and the client sees: "This institution cannot receive a bank transfer, so Haily cannot pay it. We never pay in cash."
  2. Given an institution marked Not eligible, when anyone tries to check, approve or instruct an invoice for it, then it is refused. No cash, voucher or in-person payment option exists anywhere in the product.
  3. Given a runner task to collect an invoice or deliver a receipt, when it is created and done, then it carries no amount and no money, a collected invoice goes through the normal checks (US-FEE-002), and any attempt to make the runner a payee or name them on a release instruction is refused (RUL-22, US-ESC-015).
  Note: rewritten for 01 v0.4. The voucher flow is gone; the estimate stays at 3 points for the eligibility state, the client message and the paper-only runner task.

### EP-CARE: Care visits

6 stories, 26 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-CARE-002 | As a case manager (P-03), I want a panel of vetted carers with identity, references, background check, training and track record, and assignment only from that panel, so that no unvetted person enters a client's parent's home. | Must | R2 | 5 | US-ADM-003, US-ACC-004b, EN-54 |
| US-CARE-003 | As a carer or errand agent (P-17), I want to check in at the registered address, complete the plan items, attach the agreed photos or readings and check out, all in the field app, so that my visit is proven without anyone taking my word for it. | Must | R2 | 5 | US-MOB-012, US-MOB-010, US-CARE-002 |
| US-CARE-004 | As a family member (role in 01 C2), I want to confirm each visit with a one-tap code, a call or the app, with the carer paid only for confirmed visits, so that the carer is paid for visits that happened (RUL-23). | Must | R2 | 5 | US-CARE-003, US-ESC-010, US-NTF-001b |
| US-CARE-005 | As a family supporter (P-15), I want an alert when a visit is missed, late or unconfirmed within 24 hours, so that I know the same day that my mother was not visited. | Must | R2 | 3 | US-CARE-003, US-NTF-001a |
| US-CARE-006 | As a carer or errand agent (P-17), I want to raise a concern about health, safety or welfare that reaches the client and a Haily reviewer the same day, so that a problem I see is acted on, not lost. | Must | R2 | 3 | US-CARE-003, US-CASE-010 |
| US-CARE-001 | As a family supporter (P-15), I want to create a care plan for my mother: address, visit frequency, tasks (medicine, meals, readings, companionship, transport) and who in the family may confirm visits, so that the carer knows exactly what to do and who will confirm it. | Should | R2 | 5 | US-ACC-012, US-ADM-001 |

Acceptance criteria:

- **US-CARE-002** (implements FR-CARE-002)
  1. Given a carer with every vetting item recorded and evidence attached, when a reviewer approves, then they become active on the panel.
  2. Given a carer missing any item or with an expired check, when a visit is assigned to them, then assignment is blocked.
  3. Given a carer removed for cause, when removal is saved, then all their future visits are reassigned and the reason feeds their track record.
- **US-CARE-003** (implements FR-CARE-003)
  1. Given an assigned visit, when I check in, then today's plan items are listed and each must be marked done, not done with a reason, or not applicable.
  2. Given an item that requires a photo or reading, when I mark it done without one, then it is refused.
  3. Given I check out, when the visit is submitted, then check-in, items, evidence and check-out are stored as one app-captured visit record.
- **US-CARE-004** (implements FR-CARE-004)
  1. Given a submitted visit, when the named family member enters the one-tap code or confirms in the app, then the visit shows Confirmed with who and when.
  2. Given a confirmation by call, when a case manager records it, then a second staff member must confirm the entry before it counts for payment.
  3. Given confirmed visits in a pay period, when the carer's payment is prepared, then only confirmed visits are included and the instruction follows two-person approval.
  4. Given an unconfirmed visit, when payment is prepared, then it is excluded and shown as awaiting confirmation.
  5. Given a visit still unconfirmed 72 hours after check-out, when the job runs, then it goes to a reviewer, who decides from the check-in evidence and a call to the family; only a "confirmed" decision makes it payable.
  6. Given 5 wrong codes for a visit, when a further code is entered, then the code is locked and refused, and the family is offered the app or a call.
  7. Given an active standing approval for the care plan, when a confirmed visit's payment is prepared within the monthly amount, then no further client approval is asked, but evidence and two staff approvals are still required; above the amount, the client approves that payment (RUL-11).
- **US-CARE-005** (implements FR-CARE-005)
  1. Given a scheduled visit with no check-in by the end of its window, when the job runs, then the client and the case manager are alerted.
  2. Given a visit submitted but unconfirmed after 24 hours, when the job runs, then the client is alerted and the family member reminded.
- **US-CARE-006** (implements FR-CARE-006)
  1. Given a visit, when I raise a concern with a category and a note, then the client and a reviewer are notified at once and the concern is held in the restricted log.
  2. Given a concern, when the reviewer records the action taken, then the client sees the outcome without the carer's private notes.
- **US-CARE-001** (implements FR-CARE-001)
  1. Given a family member with an address, when I save a plan with a frequency and at least one task, then visits are scheduled from the plan and a confirmer is named.
  2. Given a plan change, when I save it, then future visits follow the new version and past visits keep theirs.
  3. Given a plan, when the price is shown, then it is the configured price for the line (Q-20) and I accept the terms before the first visit.
  4. Given a plan, when I choose, then I can give a standing approval for visit payments up to a stated amount per month, and withdraw it at any time; silence never creates or extends one (RUL-11).

### EP-PMG: Property management

6 stories, 28 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-PMG-002 | As a case manager (P-03), I want to record the tenant, the tenancy agreement, the rent and the owner's own account at the partner bank to which rent is paid, so that rent never passes through Haily (RUL-24). | Must | R2 | 5 | US-ADM-003, US-ESC-003, US-ACC-004b |
| US-PMG-003 | As a property owner abroad (P-16), I want rent due and received tracked from the bank's statement lines for my rent account only, under my written mandate allowing the bank to share them, with an alert when rent is late, so that I know the day rent is late, not when my uncle tells me. | Must | R2 | 5 | US-PMG-002, US-ESC-004 |
| US-PMG-005 | As a property owner abroad (P-16), I want the repair money held at the bank and released to the contractor only after an inspection with photos, so that I pay for repairs that were done (RUL-22). | Must | R2 | 5 | US-ESC-010, US-MOB-010, US-ESC-015 |
| US-PMG-001 | As a property owner abroad (P-16), I want to register my house and have Haily inspect it and record its condition with photos before management starts, so that there is an agreed starting point for every later repair. | Should | R2 | 5 | US-ACC-012, US-MOB-010, US-CASE-001 |
| US-PMG-004 | As a tenant (role in 01 C2), I want to report a repair, with Haily collecting at least two quotes from vetted contractors and the owner approving one, so that repairs get done at a fair price. | Should | R2 | 5 | US-PMG-002, US-BLD-003 |
| US-PMG-006 | As a property owner abroad (P-16), I want periodic inspections scheduled, and a timeline of rent, repairs and inspections, so that I can see the state of my house over time. | Should | R2 | 3 | US-PMG-003, US-PMG-001 |

Acceptance criteria:

- **US-PMG-002** (implements FR-PMG-002)
  1. Given a managed property, when I record a tenant with an identity check, the agreement and the rent, then the agreement is stored as evidence and the tenant gets a tenant account.
  2. Given rent payment details, when they are shown to the tenant, then only the owner's own account at the partner bank is shown, never a Haily account.
  3. Given an attempt to set a Haily or staff account as the rent account, when it is saved, then it is refused.
- **US-PMG-003** (implements FR-PMG-003)
  1. Given a rent schedule and the owner's written mandate on file, when the bank's statement lines for that account show a matching credit, then the rent shows Received.
  2. Given no matching credit by the end of the configured grace period, when the job runs, then the owner, the tenant and the case manager are alerted.
  3. Given a manual confirmation, when it is entered, then a second staff member checks it (as in US-ESC-004).
  4. Given no written mandate on file, when rent matching is due, then it does not start; statement lines for any other account are refused.
- **US-PMG-005** (implements FR-PMG-005)
  1. Given an approved repair, when the owner's deposit is confirmed by the bank, then the money shows as held against that repair.
  2. Given the work is reported done, when an inspector or field staff member submits app photos and a pass, then a partial release to the contractor's verified account is prepared for two-person approval.
  3. Given no inspection or a fail, when release is requested, then it is blocked.
- **US-PMG-001** (implements FR-PMG-001)
  1. Given a property with its address and ownership documents, when I register it, then an inspection task is created for a field staff member.
  2. Given the inspection, when it is submitted in the app with photos per room and a condition rating, then the property moves to Managed and I see the report.
- **US-PMG-004** (implements FR-PMG-004)
  1. Given a tenant or inspector, when they report a repair with photos, then the owner and the case manager are notified and a repair record opens.
  2. Given fewer than two quotes from vetted contractors, when the owner tries to approve, then approval is blocked unless a reviewer records an exception with a reason.
  3. Given the owner approves a quote, when approval is recorded, then the repair amount is requested into escrow.
- **US-PMG-006** (implements FR-PMG-006)
  1. Given a managed property, when the configured interval passes, then an inspection task is created and its result is added to the timeline.
  2. Given the timeline, when I open it, then rent, repairs and inspections appear in date order with photo previews.

### EP-TSK: Paperwork and errands

5 stories, 18 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-TSK-002 | As a diaspora buyer (P-01), I want to upload the checklist documents, pay the official fees into the partner bank and pay Haily's charge through the payment provider, so that my errand starts with everything in hand. | Must | R2 | 3 | US-EVD-001, US-PAY-001a, US-ESC-003 |
| US-TSK-003 | As a carer or errand agent (P-17), I want to be assigned an errand, have official fees paid to the agency's account only, record each step with the receipt or acknowledgement uploaded, and be paid by Haily for each errand I complete, so that the client sees progress and the money trail and I am paid without touching the client's money (RUL-22, RUL-23, RUL-27). | Must | R2 | 5 | US-TSK-002, US-ADM-003, US-ESC-010, US-ESC-015, US-MOB-010, US-PRO-002 |
| US-TSK-004 | As a case manager (P-03), I want completion confirmed only when the resulting document or official confirmation is uploaded and checked, so that an errand is done when the document exists, not when someone says so (RUL-23). | Must | R2 | 3 | US-TSK-003 |
| US-TSK-001 | As an administrator (P-14), I want a catalogue of errands per country, each with a document checklist, official fees, Haily's charge and a target time, so that clients see exactly what an errand needs and costs before they order. | Should | R2 | 5 | US-CTY-001a, US-ADM-002 |
| US-TSK-005 | As a carer or errand agent (P-17), I want to record handover of the document to the client's representative or courier with a signature or photo, so that no one can say the document was lost. | Should | R2 | 2 | US-TSK-004, US-ACC-008 |

Acceptance criteria:

- **US-TSK-002** (implements FR-TSK-002)
  1. Given an errand order, when a checklist item is missing, then the order cannot be submitted and the item is named.
  2. Given the fees, when I pay, then Haily's charge is taken by card or mobile money through the payment provider (US-PAY-001a), never into the partner bank, and the official fees are paid into the partner bank; the two are shown separately, each with its own receipt (RUL-01).
- **US-TSK-003** (implements FR-TSK-003)
  1. Given an errand, when a case manager assigns an agent, then only agents on the vetted panel for that country can be chosen.
  2. Given an official fee, when payment is prepared, then the payee must be the agency's verified account (US-ESC-015) and the receipt is required before the step closes.
  3. Given a step, when I mark it done without the receipt or acknowledgement, then it is refused.
  4. Given a standing approval for the errand, when a step fee within the monthly amount is prepared, then no further client approval is asked, but the receipt and two staff approvals are still required; above the amount, the client approves that fee (RUL-11).
  5. Given an errand whose resulting document Haily has checked, when the check is recorded, then a payable for the agent is created under US-PRO-002 and paid from Haily's operating account in a payment run; no instruction from the client's held funds can name the agent (RUL-27).
  Note: changed in version 0.5 for 01 v0.8. The estimate stays at 5 points, because the agent's pay is built in EP-PRO.
- **US-TSK-004** (implements FR-TSK-004)
  1. Given an errand with all steps done, when no result document is uploaded, then it cannot be marked Complete.
  2. Given the document is uploaded, when I check it against the checklist, then the errand shows Complete, the client is notified and the agent's payable is created (US-PRO-002).
- **US-TSK-001** (implements FR-TSK-001)
  1. Given a country, when I publish an errand type with checklist, official fees, charge and target days, then clients in that country can order it and clients elsewhere cannot.
  2. Given a fee change, when it is published, then new orders use it and open errands keep theirs.
- **US-TSK-005** (implements FR-TSK-005)
  1. Given a complete errand, when I record handover with the receiver's name and a signature or photo, then the client is notified and the errand closes.
  2. Given courier handover, when the tracking reference is entered, then it shows in the client's tracker.

### EP-CHT: Task chat

6 stories, 22 points. Added in version 0.15 for 01 v0.24.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-CHT-001 | As a client abroad (P-01, P-15), I want a chat with the errand agent or carer that opens when they check in and closes when the step or visit ends, so that I can sort out problems while the work is happening (FR-CHT-001). | Should | R2 | 5 | US-TSK-003, US-CARE-003 |
| US-CHT-002 | As a carer or errand agent (P-17), I want to start the chat myself while I am checked in, and be unable to message the client at any other time, so that I can ask quickly without intruding (FR-CHT-002). | Should | R2 | 3 | US-CHT-001 |
| US-CHT-003 | As a client (P-01), I want messages with phone numbers, account details, payment requests or offensive words stopped before they reach me, and to be told that Haily never asks me to pay an agent directly, so that nobody can pull me into a side deal (FR-CHT-003, RUL-37). | Must | R2 | 5 | US-CHT-001, US-CTY-001 |
| US-CHT-004 | As a client (P-01), I want to report a message and mute the chat, so that I am never stuck with someone who is rude (FR-CHT-004). | Must | R2 | 3 | US-CHT-001 |
| US-CHT-005 | As a case manager (P-03), I want to read and write in every chat on my cases and be alerted when one worker keeps having messages blocked, so that I can step in early (FR-CHT-005). | Should | R2 | 3 | US-CHT-003 |
| US-CHT-006 | As a reviewer (P-04), I want every message and blocked attempt kept and sealed with the case, so that a chat can settle a dispute (FR-CHT-006). | Must | R2 | 3 | US-CHT-001, US-EVD-001 |

Acceptance criteria:

- **US-CHT-001**: given a checked-in agent, the chat is open to the client and named family; at check-out or step done, it closes and stays readable; an inspector, surveyor or lawyer has no chat.
- **US-CHT-002**: either side can send first; a worker's message after close is refused; the client's message after close goes to the case manager.
- **US-CHT-003**: "MoMo me 024 000 0000" is blocked with the reason payment request; a bank account number is blocked; an offensive word from the country's list is blocked, including disguised forms ("f u c k", "f*ck", "sh1t", "fuuuck"); a mild word is blocked when aimed at a person but not otherwise ("the old form is useless" is sent); a real word on the allow list is sent; the sender sees why and the client sees the reminder; the attempt is kept and never delivered.
- **US-CHT-004**: a reported message reaches the case manager the same day; a muted chat sends no push but keeps the messages.
- **US-CHT-005**: the case manager can read and post in any chat on their cases and no others; `[3, TO VERIFY]` blocked messages from one worker in a month raise an alert.
- **US-CHT-006**: changing a stored message breaks its seal and the check reports it.

### EP-INS: Insurer partner lines

4 stories, 14 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-INS-002 | As an insurer partner (role in 01 C2), I want to receive each application from Haily and have premiums paid to my account, never to Haily, so that the policy is mine and the money trail is clean (RUL-25). | Must | R2 | 5 | US-ACC-011, US-ESC-003, US-ESC-015, EN-55 |
| US-INS-003 | As a family supporter (P-15), I want my policy document, renewal dates and the insurer's claim contact stored, with a reminder before renewal, so that cover does not lapse without my knowing. | Should | R2 | 3 | US-INS-002, US-NTF-003 |
| US-INS-001 | As a family supporter (P-15), I want to see health and funeral cover from licensed insurers, with the insurer's name, the policy terms and a clear statement that the policy is the insurer's, so that I can cover my mother without being misled about who insures her (RUL-25). | Could | R2 | 3 | US-ADM-003, EN-55 |
| US-INS-004 | As a family supporter (P-15), I want to start a claim and track the insurer's response, without Haily deciding the claim, so that I have one place to follow a claim. | Could | R2 | 3 | US-INS-003 |

Acceptance criteria:

- **US-INS-002** (implements FR-INS-002)
  1. Given a client completes an application, when it is submitted, then it is passed to the insurer in the agreed format and the client sees it as Sent to insurer.
  2. Given a premium, when it is paid, then the route is either the client paying the insurer directly or the bank paying the insurer from money held for that purpose; in both the payee is the insurer's verified account and no Haily account is shown.
  3. Given the business-rule test suite, when it runs, then a test confirms no route accepts a premium into a Haily account.
- **US-INS-003** (implements FR-INS-003)
  1. Given a policy returned by the insurer, when it is stored, then its renewal date and claim contact show on my dashboard.
  2. Given renewal within the configured number of days, when the job runs, then I am reminded.
- **US-INS-001** (implements FR-INS-001)
  1. Given an insurer partner configured for my country, when I open cover products, then each shows the insurer's name, its terms document and the statement that Haily is not the insurer.
  2. Given no licensed insurer partner or no intermediary licence for the country (C-11), when I open cover, then the line is not shown.
- **US-INS-004** (implements FR-INS-004)
  1. Given a policy, when I start a claim with the required documents, then it is passed to the insurer and shows Sent.
  2. Given the insurer's response, when it is recorded, then I see the insurer's decision, and no Haily user can enter a decision.

### EP-EVT: Events and ceremonies

3 stories, 13 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-EVT-001 | As a family supporter (P-15), I want to create an event with a budget, a date and a list of vendors, with each vendor's registration and bank account verified, so that the funeral is paid for through people we checked. | Could | R3 | 5 | US-ACC-012, US-ADM-003, US-FEE-001 |
| US-EVT-002 | As a case manager (P-03), I want vendor payments released against invoices and delivery evidence, with deposits allowed against a signed quote, so that vendors are paid for what they deliver (RUL-22). | Could | R3 | 5 | US-EVT-001, US-ESC-010, US-ESC-015 |
| US-EVT-003 | As a family supporter (P-15), I want budget against actual and a receipt for every payment, so that I can show the family where the money went. | Could | R3 | 3 | US-EVT-002 |

Acceptance criteria:

- **US-EVT-001** (implements FR-EVT-001)
  1. Given an event, when I add a vendor, then it is Unverified until its registration and account name are checked by two staff.
  2. Given the budget, when vendor quotes exceed it, then I am warned before I approve.
- **US-EVT-002** (implements FR-EVT-002)
  1. Given a signed quote, when the client approves a deposit, then a partial release up to the configured deposit share is prepared for two-person approval.
  2. Given delivery evidence (photos, a delivery note or a family confirmation), when it is checked, then the balance is released to the vendor's verified account.
- **US-EVT-003** (implements FR-EVT-003)
  1. Given payments, when I open the event, then budget, committed and paid are shown per vendor with each receipt.

### EP-REC: Records programme

4 stories, 26 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-REC-001 | As a family head or stool secretary (P-11), I want our allocation records captured as plots with boundaries, allottees, dates and documents, so that we have a clean register. | Should | R3 | 8 | US-GEO-001, US-EVD-001 |
| US-REC-002 | As a case manager (P-03), I want new cases checked against digitised records with the chain of ownership pre-filled on a match, so that searches are faster. | Should | R3 | 8 | US-REC-001, US-RPT-002 |
| US-REC-003 | As a family head or stool secretary (P-11), I want the revenue share owed to us computed from cases that used our records, so that we are paid fairly. | Should | R3 | 5 | US-REC-002 |
| US-REC-004 | As a family head or stool secretary (P-11), I want to view and confirm our records, so that the register is ours and correct. | Should | R3 | 5 | US-REC-001, US-ACC-006 |

Acceptance criteria:

- **US-REC-001** (implements FR-REC-001)
  1. Given a paper record, when it is captured, then a plot with boundary, allottee, date and scanned document is stored.
  2. Given an overlapping allocation, when captured, then it is flagged for review.
- **US-REC-002** (implements FR-REC-002)
  1. Given a case plot overlapping a record, when the check runs, then section 9 is pre-filled for the lawyer to confirm.
  2. Given no match, when the check runs, then nothing is pre-filled.
- **US-REC-003** (implements FR-REC-003)
  1. Given cases that used a record in a period, when the share is computed, then each authority's amount is listed.
- **US-REC-004** (implements FR-REC-004)
  1. Given an authorised representative, when they confirm a record, then it is marked confirmed with name and time.
  2. Given another authority's record, when they try to view it, then access is refused.

### EP-CTY: Multi-country

6 stories, 32 points.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-CTY-001a | As an administrator (P-14), I want country held as configuration: templates, scope statement, overlay layers, currency, partners, licence bodies, legal texts, holiday calendar, errand catalogue and data location, so that a second country is set up, not rebuilt (BR-14). | Must | R1 | 8 | US-ADM-001, US-ADM-002, US-ADM-003 |
| US-CTY-001b | As a reviewer (P-04), I want every case, payment, listing and user to belong to exactly one country, with staff seeing only their country's work, so that countries never mix data or rules. | Must | R1 | 3 | US-CTY-001a, US-ACC-007 |
| US-CTY-003 | As an administrator (P-14), I want all metrics reported by country, so that each market is judged on its own numbers. | Must | R1 | 3 | US-ANL-001, US-CTY-001b |
| US-CTY-002a | As a reviewer (P-04), I want each country's data stored in the location its law requires, with records, evidence and backups routed by country, so that we stay lawful in each market. | Must | R2 | 8 | US-CTY-001b, EN-45 |
| US-CTY-002b | As an administrator (P-14), I want a data location register per country, with cross-country reports that leave only aggregates, so that we can show a regulator where every person's data is. | Must | R2 | 5 | US-CTY-002a, US-ANL-001 |
| US-CTY-004 | As an administrator (P-14), I want to open a new country by copying another country's configuration and editing it, without code changes other than new integrations, so that country 3 opens as configuration, not as a project (NFR-MNT-02). | Must | R2 | 5 | US-CTY-001a, US-CTY-002a |

Acceptance criteria:

- **US-CTY-001a** (implements FR-CTY-001)
  1. Given Ghana configured as the first country, when a case is created, then its template, scope statement, currency and holiday calendar come from the country configuration, not from code.
  2. Given a second country configured in staging, when a case is created in it, then it uses that country's configuration and nothing from Ghana's.
  3. Given a country without a data location set, when publication is attempted, then it is refused.
- **US-CTY-001b** (implements FR-CTY-001)
  1. Given any case, payment, listing or user record, when it is created without a country, then it is refused.
  2. Given a case manager scoped to Ghana, when they query country 2 work by screen or API, then access is refused and logged.
- **US-CTY-003** (implements FR-CTY-003)
  1. Given two countries with data, when I filter the dashboard or an export by country, then every metric splits by country.
  2. Given one country only, when I open the dashboard, then the country filter still shows and defaults to it.
- **US-CTY-002a** (implements FR-CTY-002)
  1. Given a country 2 case, when data and evidence are stored, then they are written to the store set for country 2 and the backup copy stays within its allowed locations (NFR-AVL-03).
  2. Given a Ghana user, when they request a country 2 record by API, then the request never reaches the country 2 store.
- **US-CTY-002b** (implements FR-CTY-002)
  1. Given the register, when a store or backup location changes, then the register updates and the change is logged.
  2. Given a cross-country dashboard, when it runs, then only aggregates leave each country's store.
- **US-CTY-004** (implements FR-CTY-004)
  1. Given Ghana's configuration, when I copy it for a new country, then every item is copied as a draft that cannot be published until currency, data location, scope statement and legal texts are set.
  2. Given a published new country, when its first case is created, then no code change was needed beyond new integrations, or the gap is logged (EN-59).

### EP-PRO: Professional payments

13 stories, 53 points. US-PRO-011 to US-PRO-013 (travel allowances, 11 points, R2 Should) were added in version 0.16. New in version 0.5 for 01 v0.8 (BR-23, F-37, RUL-26, RUL-27). Inspector, quantity surveyor and errand agent payables arrive with EP-BLD, EP-PMG and EP-TSK in R2 and reuse US-PRO-002; they need no story of their own.

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-PRO-001 | As an administrator (P-14), I want a signed agreement and a versioned rate card for each contracted professional, by country and role and per unit (report section, site visit, inspection, bill of quantities, errand or month), with each new version approved by a second administrator, so that every professional is paid the agreed rate and no one person can change it. | Must | R1 | 5 | US-ADM-001, US-CTY-001a, US-EVD-001, US-ACC-006 |
| US-PRO-002 | As a lawyer (P-05), I want a payable created for me as soon as my signed section passes second review, so that I am paid for accepted work without chasing anyone. | Must | R1 | 5 | US-PRO-001, US-RPT-005, US-RPT-006 |
| US-PRO-003 | As a reviewer (P-04), I want the system to refuse any rate that varies by verdict, inspection outcome or any other result of the work, so that no professional has a reason to soften a finding (RUL-26). | Must | R1 | 2 | US-PRO-001 |
| US-PRO-006 | As a reviewer (P-04), I want professionals paid only from Haily's operating account, to an account verified in the professional's own name, with no link between their pay and client escrow, so that client money can never pay Haily's costs (RUL-27). | Must | R1 | 3 | US-ESC-015, US-ADM-003 |
| US-PRO-007 | As a surveyor (P-06), I want withholding tax and other deductions applied as my country requires, a remittance advice for each payment and a yearly statement, so that my tax affairs are in order. | Must | R1 | 5 | US-PRO-002, US-CTY-001a, EN-79 |
| US-PRO-005 | As a case manager (P-03), I want to group approved payables and expenses into a payment run that a different person with payment rights approves, and get a bulk payment file for Haily's bank or mobile money provider, so that professionals are paid together and no one person can pay out alone. | Must | R1 | 8 | US-PRO-002, US-PRO-006, US-ACC-003, EN-78 |
| US-PRO-004 | As a runner (P-07), I want to claim an expense such as an official search fee, a ride-hailing trip or, until R2, travel with a photo of the receipt, within the limit for my role, so that I am paid back what I spent on Haily's work. | Should | R1 | 5 | US-PRO-001, US-EVD-001 |
| US-PRO-009 | As a case manager (P-03), I want each payment run reconciled against the bank's or provider's confirmation, with failed or unconfirmed lines listed for me to resolve, so that no professional is left unpaid without anyone noticing. | Should | R1 | 5 | US-PRO-005 |
| US-PRO-008 | As a surveyor (P-06), I want accepted work paid within a set period (10 working days, assumption) and operations alerted when a payment is overdue, so that I can rely on being paid on time. | Should | R1 | 2 | US-PRO-002, US-NTF-003 |
| US-PRO-010 | As a case manager (P-03), I want each case's cost record filled from its accepted payables and expenses, so that cost per report is measured, not estimated (BR-16). | Should | R1 | 2 | US-PRO-002, US-CASE-011 |
| US-PRO-011 | As an errand agent (P-17), I want the travel for each job worked out from the fare table, measured from my last check-in that day, so that I am paid for trotro and taxi trips that have no receipt without arguing about the amount. | Should | R2 | 5 | US-PRO-001, US-MOB-012, US-CTY-001 |
| US-PRO-012 | As a surveyor (P-06), I want to claim a ride-hailing trip or a pre-approved hired taxi at cost when no public transport serves the site, so that the allowance does not leave me out of pocket. | Should | R2 | 3 | US-PRO-004, US-PRO-011 |
| US-PRO-013 | As a reviewer (P-04), I want unusual travel flagged before the payment run, so that inflated or invented trips are caught without checking every claim. | Should | R2 | 3 | US-PRO-011 |

Acceptance criteria:

- **US-PRO-001** (implements FR-PRO-001)
  1. Given a professional with no signed agreement or no verified payee account, when a case manager assigns them work, then the assignment is refused with the reason.
  2. Given an administrator drafts a rate card version with a start date, when the same administrator tries to approve it, then it is refused; when a second administrator approves it, then it applies to work assigned on or after the start date, and work assigned earlier keeps its rate.
  3. Given an approved rate card, when anyone edits its rate, then the edit is refused; a change is a new version.
- **US-PRO-002** (implements FR-PRO-002)
  1. Given a signed legal or surveyor's section, when it passes second review, then one payable is created for the signer at the rate in force when the work was assigned.
  2. Given a section that is signed but not yet reviewed, or returned with comments, then no payable exists.
  3. Given the same acceptance delivered twice, then only one payable exists for that piece of work.
  4. Given a runner's month, when a case manager closes it, then one payable for the monthly fee is created; a part month is paid pro rata by calendar days (assumption, I-34).
  5. (R2) Given an inspection checklist submitted, a bill of quantities accepted or an errand document checked, then the inspector's, quantity surveyor's or agent's payable is created in the same way.
- **US-PRO-003** (implements FR-PRO-003)
  1. Given a rate card draft, when someone tries to set a rate for a verdict, an inspection result or any other outcome, then no field exists for it and the API rejects the unknown field.
  2. Given a red report and a green report signed by the same lawyer under the same rate card, then both payables are equal.
  3. Given a request to hold a payable because of its verdict, then it is refused; a reviewer may hold a payable only for a fraud or misconduct review, with a reason.
- **US-PRO-006** (implements FR-PRO-006)
  1. Given a payment run, then its debit account is Haily's operating account and never an escrow or held-funds account.
  2. Given a professional whose payee account is not verified or whose account name does not match, then their items are left out of the run with the reason.
  3. Given any attempt to instruct a release from an escrow or held funds to a contracted professional, then it is refused; and a payment run cannot name an institution, seller, supplier, contractor, carer, vendor or agency (RUL-27).
- **US-PRO-007** (implements FR-PRO-007)
  1. Given a country's tax rules in its published configuration, when a payable is created, then withholding is calculated from those rules and the configuration version is stored with it.
  2. Given a paid line, then the professional gets a remittance advice showing gross, each deduction and net.
  3. Given the end of a tax year, then each professional gets a yearly statement that adds up to their remittance advices.
  4. Given a professional in the test country, then the test country's rules apply; no Ghana value is hard-coded.
- **US-PRO-005** (implements FR-PRO-005)
  1. Given approved payables and expenses up to a cut-off, when a case manager prepares a run, then lines are grouped per professional with gross, tax, expenses and net, and items left out are listed with reasons.
  2. Given a prepared run, when the preparer tries to approve it, then it is refused; when a different staff member with payment rights approves it with the second factor, then the bulk file is produced in the operating account's format and its SHA-256 is stored and shown.
  3. Given an approved run, when any line changes, then the approval is withdrawn and the run returns to draft.
  4. Given a staff member without payment rights, then the approve action is not available to them.
  Note: R1 builds one file format, for Haily's operating bank or its mobile money provider (EN-78). No bank API.
- **US-PRO-004** (implements FR-PRO-004)
  1. Given a claim with a receipt photo within the limit for my role and kind, when a staff member approves it, then it joins the next payment run.
  2. Given a claim above the limit or without a receipt, when one staff member approves it, then it still needs a second, different staff member's approval.
  3. Given a receipt already used on another claim, then the claim is refused.
  4. Given a staff member who is also the claimant, when they try to approve the claim, then it is refused.
- **US-PRO-009** (implements FR-PRO-009)
  1. Given an issued run, when the bank's or provider's confirmation is imported, then each line is marked confirmed, failed or unconfirmed.
  2. Given a failed line, when a staff member moves it to the next run, then its payables return to approved and are paid once only.
  3. Given an unconfirmed line resolved by a bank letter, then a second staff member checks the letter before the line is marked confirmed.
- **US-PRO-008** (implements FR-PRO-008)
  1. Given an accepted payable, then its due date is the acceptance date plus the configured working days (10, assumption), skipping the country's holidays.
  2. Given a payable past its due date and unpaid, when the daily job runs, then operations is alerted and the payable shows as overdue.
- **US-PRO-010** (implements FR-PRO-010)
  1. Given an accepted payable or an approved expense linked to a case, then the case's cost record gains an entry with its amount and source.
  2. Given the dashboard's cost per report, then it uses these entries, not an estimate.
- **US-PRO-011** (implements FR-PRO-011, RUL-38)
  1. Given a check-in at a job's site, when it is my second job of the day, then the allowance is the fare table's amount for the band between my previous check-in and this site; for my first job, it is measured from my registered base.
  2. Given the allowance shown, when I confirm it, then it joins the next run after approval; there is no field to type an amount.
  3. Given a job with no check-in at its site, then no allowance is created.
  4. Given a fare table change, then it needs a second administrator and applies only from its start date.
- **US-PRO-012** (implements FR-PRO-012)
  1. Given a ride-hailing trip receipt within the limit, when it is approved, then it is paid at cost and the allowance for that trip is replaced.
  2. Given a hired taxi, when it was not approved before the trip, then the claim cannot be sent; when it was, it still needs a second staff approval.
- **US-PRO-013** (implements FR-PRO-013)
  1. Given travel well above others' for the same bands, a base moved further from the jobs, a full trip from base for jobs next to each other, or a check-in outside the radius, then the item is flagged.
  2. Given a flagged item, then it does not join a run until a staff member clears it.

### EP-WCH: Land watch

8 stories, 31 points, all R2. From F-40 and journey J-13 in 01 v0.29. A watched plot is searched at the registry, visited and compared by satellite on a schedule. Any change is shown to the client and the case manager the same day (RUL-40). Haily does not act against anyone on the land without the client's instruction and a lawyer's advice. The line starts only after the spike on registry alerts and the watch schedule and price (EN-87: Q-39, Q-40).

| Story | As a … I want … so that … | Priority | Release | Points | Depends on |
|---|---|---|---|---|---|
| US-WCH-002 | As a property owner abroad (P-16), I want each watched plot searched at the registry on its schedule, through Haily's own account on the official channel, and compared with the last search, so that a new application, registration, caveat or dealing is found early (FR-WCH-002, RUL-40). | Must | R2 | 5 | US-WCH-001, US-CASE-016, EN-87 |
| US-WCH-003 | As a property owner abroad (P-16), I want a field professional to visit my watched plot on its schedule, after the risk screen, and capture each pillar and fixed-point views in Haily Field, compared with the starting point and the last visit, so that a missing pillar or a new building is seen although I cannot visit (FR-WCH-003, RUL-08, RUL-17). | Must | R2 | 5 | US-WCH-001, US-CASE-009, US-MOB-002, US-MOB-012 |
| US-WCH-005 | As a diaspora buyer (P-01), I want to be told the same day when anything changes on my watched plot, with the evidence, what it means and what I can do, and an incident opened by the case manager, so that I can act before a second sale or a building is finished (FR-WCH-005, RUL-40). | Must | R2 | 5 | US-WCH-002, US-WCH-003, US-CASE-010, US-NTF-003 |
| US-WCH-001 | As a diaspora buyer (P-01), I want to put a plot or building I own on watch when it was bought through Haily or verified by a recent Haily report, with its starting point recorded (the last official search, the boundary and photos of each pillar and of the land), choosing a monthly or a yearly plan, so that every later check is compared with something (FR-WCH-001). | Should | R2 | 5 | US-CASE-016, US-GEO-001, US-PAY-001a, EN-87 |
| US-WCH-006 | As a property owner abroad (P-16), I want a timeline of my plot's searches, visits and photos, each with its date, the next check due and a plain status, so that I know when my land was last checked and what was found (FR-WCH-006). | Should | R2 | 3 | US-WCH-002, US-WCH-003 |
| US-WCH-008 | As a property owner abroad (P-16), I want to be told when my watch ends or lapses unpaid that the plot is no longer watched, with the date of its last search and visit, so that I never assume it is still being checked (FR-WCH-008). | Should | R2 | 2 | US-WCH-001, US-NTF-002 |
| US-WCH-009 | As a property owner abroad (P-16), I want to be reminded before my watch's paid period ends, with the date it stops and a way to renew that runs on from that date, so that my plot is never left unwatched by mistake (FR-WCH-009). | Should | R2 | 2 | US-WCH-008, US-NTF-002 |
| US-WCH-004 | As a case manager (P-03), I want watched plots included in the satellite comparison, with an alert when new structures or clearing appear, so that changes between visits are found (FR-WCH-004, RUL-40). | Could | R2 | 3 | US-WCH-001, US-GEO-007 |
| US-WCH-007 | As a property owner abroad (P-16), I want to order protective work on my watched plot as an errand or a small build (pillars replaced by a licensed surveyor, a signboard with my name, a wall or fence), paid against evidence to a verified payee, so that my land is clearly marked as mine (FR-WCH-007, RUL-22). | Could | R2 | 3 | US-WCH-001, US-TSK-002, US-ESC-010 |

Acceptance criteria:

- **US-WCH-002** (implements FR-WCH-002)
  1. Given a watched plot whose search is due, when the schedule runs, then a search task is created for Haily's own registry account (US-CASE-016, IF-09). A result handed in by anyone else is refused as evidence (RUL-30).
  2. Given a result, when it is recorded, then it is compared with the last one, and any new application, registration, caveat or dealing raises an alert (US-WCH-005).
  3. Given no change, when the result is recorded, then the client sees the date and "No change found", and the next search is set from the country's schedule (`[6 months, TO VERIFY]`, Q-40).
- **US-WCH-003** (implements FR-WCH-003)
  1. Given a visit is due, when it is scheduled, then it cannot be assigned until the risk screen is recorded (US-CASE-009), and every visit after an alert follows RUL-17.
  2. Given the professional is at the plot, when they record the visit, then each photo at each pillar and from the fixed points is taken with the app's own camera after check-in (RUL-08), with whether each pillar is present and in place, and any new building, clearing, digging, materials or people.
  3. Given the visit is submitted, when it is compared with the starting point and the last visit, then a missing or moved pillar, or anything new on the land, raises an alert (US-WCH-005).
- **US-WCH-005** (implements FR-WCH-005)
  1. Given an alert from a search, a visit or a satellite comparison, when it is raised, then the client and the case manager are told the same day, and the case manager opens an incident with the evidence within `[1 working day, TO VERIFY]` (RUL-40).
  2. Given the client opens the alert, when it is shown, then it says in plain language what was found and what they can do (a lawyer's letter, a police report, a caveat, court action, a visit with their representative), with a way to engage a lawyer.
  3. Abuse: given an alert about people on the land, when anyone at Haily proposes action against them, then it is refused until the client's instruction and a lawyer's advice are recorded.
- **US-WCH-001** (implements FR-WCH-001)
  1. Given a plot bought through Haily, or verified by a Haily report not older than `[TO VERIFY]` days, when the client puts it on watch with a monthly or yearly plan and pays the first month or year with the one-off setup fee through the payment provider, then the watch starts and the starting point is recorded: the last official search, the boundary polygon and photos of each pillar and of the land.
  2. Given any other plot, when the client asks to watch it, then they are offered a verification case first and the watch does not start.
  3. Given the watch starts, when it is saved, then the first search and visit are scheduled from the country's configuration (Q-40).
  4. Given the plans, when the client compares them, then the yearly price is lower than twelve monthly payments, and only the first payment has the setup fee (prices `[TO VERIFY]`).
- **US-WCH-006** (implements FR-WCH-006)
  1. Given a watched plot, when the client opens it, then each search, visit and photo is listed with its date, with the next check due and the status "No change found" or "Change found".
  2. Given a change was found, when the timeline is shown, then the entry links to the alert and its evidence (US-WCH-005).
- **US-WCH-008** (implements FR-WCH-008)
  1. Given a watch ends or lapses unpaid, when it stops, then the client is told the plot is no longer watched, with the date of its last search and its last visit, and no new check is scheduled.
  2. Given the paid date passes unpaid, when the daily schedule runs the next day, then the watch lapses at once, with no grace period.
- **US-WCH-009** (implements FR-WCH-009)
  1. Given an active watch, when its paid date is `[30 and 7 days, TO VERIFY]` away (setting `watch.renewal_reminder_days`), then the client is reminded once at each step, with the date the plot stops being watched, and the watch shows Renew.
  2. Given the client renews and pays before the paid date, when the renewal is paid, then the new period starts on the old paid date, with no gap, and no further reminder is sent until the new end comes near.
  3. Given a renewal fee is unpaid, when the client opens the watch, then they are taken to the same order rather than a second one.
  4. Given a monthly plan, when its paid date is `[5 days and 1 day, TO VERIFY]` away (setting `watch.monthly_reminder_days`), then the client is reminded once at each step and can pay next month or switch to a year; switching cancels the waiting monthly order.
- **US-WCH-004** (implements FR-WCH-004)
  1. Given a watched plot, when satellite imagery is compared (US-GEO-007), then it is compared with the image taken when watching began, and new structures or clearing above the threshold raise an alert (US-WCH-005).
  2. Given the watch ends, when the next comparison runs, then the plot is no longer included.
- **US-WCH-007** (implements FR-WCH-007)
  1. Given a watched plot, when the client orders protective work, then it runs as an errand or a small build, and money is released only to a verified payee against evidence, after the client's approval and then two staff approvals (RUL-22).
  2. Given pillars are to be replaced, when the job is assigned, then only a licensed surveyor can take it.

### EP-PLAT: Platform and enablers

87 enabler items, 180 points. Items marked "not pointed" are operations, legal or bought services. They sit in the backlog so their dates are tracked, but they use no engineering capacity.

| Item | What | Release | Priority | Points | Depends on | Done when | Traces to |
|---|---|---|---|---|---|---|---|
| EN-01 | Leads, orders and case tracker spreadsheet: one row per lead and per case, with step dates | R0 | Must | not pointed | - | Every lead and case from day 1 is in the sheet with source, price offered, outcome and step dates | validation-plan s4, s5 |
| EN-02 | Report template as a locked document, scope statement as protected text, and a SHA-256 hash of each released PDF logged in the tracker | R0 | Must | not pointed | - | First report released from the template with its hash logged | BR-02, RUL-04 |
| EN-03 | Landing page with service description, prices under test, order and contact form (no-code or bought) | R0 | Must | not pointed | - | Page live; form submissions land in EN-01 | BR-01 |
| EN-04 | Payment link for Haily fees by card and mobile money from a provider's standard product | R0 | Must | not pointed | EN-03 | A test payment is received and receipted | BR-01, RUL-01 |
| EN-05 | Metrics and partner tracker sheet for the fortnightly review | R0 | Must | not pointed | EN-01 | Day-90 numbers in validation-plan s6 can be read from the sheet | BR-16 |
| EN-06 | Evidence folder convention: one restricted folder per case, file naming, hash log, access list | R0 | Should | not pointed | - | Every R0 case has a folder that follows the convention | BR-06, C-02 |
| EN-07 | Consent recording kit: consent form, video script, witness sheet | R0 | Must | not pointed | - | Lawyer approves the kit before the first consent meeting | C-02, RUL-17 |
| EN-08 | Data Protection Commission registration `[TO VERIFY]` whether required at Haily's size | R0 | Must | not pointed | - | Registration filed, or lawyer's written view that it is not yet needed | BR-15, C-02 |
| EN-09 | Monorepo set-up: Django 5 and DRF API, `portal` and `backoffice` Next.js apps, linting, formatting, decision log | R1 | Must | 5 | - | A hello-world of each app builds and runs locally from one command | NFR-MNT-01 |
| EN-10 | CI on GitHub Actions: tests, 80% line-coverage gate on the core API, static analysis, dependency and secret scanning | R1 | Must | 5 | EN-09 | A pull request with a failing test, low coverage or a leaked test secret is blocked | NFR-MNT-01, NFR-SEC-04, NFR-SEC-05 |
| EN-11 | Infrastructure as code in Terraform: network, PostgreSQL with PostGIS, Redis, versioned object storage with a second copy, container hosting as set in document 02 | R1 | Must | 8 | EN-16 | Staging is created from code with no manual console steps | NFR-AVL-03, NFR-SEC-01, C-09 |
| EN-12 | Environments dev, staging and production, with continuous delivery to staging and approved promotion to production | R1 | Must | 5 | EN-10, EN-11 | A merged change reaches staging automatically and production only after approval | Document 06 |
| EN-13 | Observability: trace ID on every request, structured logs, metrics and alerts for errors, latency, job failures and upload queue length | R1 | Must | 5 | EN-12 | A forced error in staging raises an alert with its trace ID | NFR-OBS-01 |
| EN-14 | Security baseline: secrets manager, TLS 1.2 or later, encryption at rest, adaptive password hashing, 30-minute staff idle timeout | R1 | Must | 3 | EN-11 | Configuration checks pass in staging | NFR-SEC-01, NFR-SEC-02, NFR-SEC-04 |
| EN-15 | Backup and restore: point-in-time recovery, restore drill against RPO 1 hour and RTO 4 hours, evidence copied to a second location | R1 | Must | 5 | EN-11 | A timed restore drill in staging meets both targets | NFR-AVL-02, NFR-AVL-03 |
| EN-16 | Spike: data hosting location under Act 843 and data catalogue with a purpose for each field | R1 | Must | 3 | - | Lawyer's written view on hosting (Q-07) and a first data catalogue | C-09, NFR-PRIV-01, NFR-PRIV-02 |
| EN-17 | Spike: bank release instruction format, signing, channel and deposit confirmation evidence | R1 | Must | 3 | - | Format and channel agreed in writing with the bank or agent (Q-01) | IF-01, AS-02, AS-03 |
| EN-18 | Spike and sandbox integration: payment provider for cards and Ghana mobile money | R1 | Must | 3 | - | Provider chosen (Q-02) and a sandbox payment works end to end | IF-02, AS-04 |
| EN-19 | Spike: identity check provider for the Ghana Card and foreign passports | R1 | Must | 2 | - | Provider chosen (Q-03) or manual fallback confirmed as the R1 path | IF-03, AS-05 |
| EN-20 | Overlay layer sourcing and digitisation pipeline | R1 | Must | 5 | - | At least one version of each layer type is loaded, or the gap is recorded and the check is marked partly manual | IF-04, AS-06 |
| EN-21 | Spike: satellite imagery provider for report images | R1 | Should | 2 | - | Provider, licence terms and cost per image known `[TO VERIFY]` | IF-05 |
| EN-22 | Messaging providers: email, SMS and WhatsApp Business, with WhatsApp templates submitted for approval | R1 | Must | 3 | - | A test message is delivered on each channel | IF-07 |
| EN-23 | Design system: phone-first components, translation files for all user text, page-weight budget in CI | R1 | Must | 5 | EN-09 | A page over 500 KB initial transfer fails CI | NFR-LOC-01, NFR-PERF-02, NFR-A11Y-01 |
| EN-24 | Usability test with 5 diaspora users and a reading-age review of status templates | R1 | Must | 2 | US-ORD-004 | Each tester orders on a phone in under 10 minutes without help, or the fixes are logged | NFR-USE-01, NFR-USE-02 |
| EN-25 | Accessibility audit of portal and back office against WCAG 2.2 AA | R1 | Must | 3 | EN-23 | No open level A or AA failures on R1 screens | NFR-A11Y-01 |
| EN-26 | Performance and load test: 3G profile, 10 times expected R1 load `[TO VERIFY]`, overlay timing, release instruction timing | R1 | Must | 5 | EN-13 | NFR-PERF-01 to NFR-PERF-04 met in staging, and release instructions sent on the working day of the last approval (NFR-PERF-06), or gaps logged as defects. The bank's payment time and the median are measured live from the release clock (US-ESC-018) | NFR-PERF-01, NFR-PERF-02, NFR-PERF-03, NFR-PERF-04, NFR-PERF-06 |
| EN-27 | Threat model and OWASP ASVS level 2 checklist | R1 | Must | 3 | EN-09 | Checklist complete with each gap linked to a story or defect | NFR-SEC-05 |
| EN-28 | Independent penetration test before clients get portal access (accounts, orders, payments, case tracker), and fixes | R1 | Must | 3 | EN-27 | Report shows no open high or critical findings | NFR-SEC-03 |
| EN-29 | Penetration retest of the report release, escrow and overlay scope before R1 completion, and fixes | R1 | Must | 2 | EN-28 | No open high or critical findings on the full R1 scope | NFR-SEC-03 |
| EN-30 | Migrate R0 leads, cases and released reports into the platform | R1 | Should | 3 | US-CASE-001, US-RPT-007 | Spot check of 10 migrated cases matches the R0 sheet | BR-16 |
| EN-31 | Insurer review of the platform report process | R1 | Must | not pointed | US-RPT-006 | Insurer's written approval (R1 finish gate in 01 B4) | B4, C-06 |
| EN-32 | Business-rule test suite: one automated test per rule in 01 B7 that applies to the release | R1 | Must | 3 | EN-10 | Every R1 rule has a named test that runs in CI | NFR-MNT-01 |
| EN-33 | Mobile project set-up (rewritten in version 0.4): React Native and TypeScript with two app targets, Haily and Haily Field, in the monorepo; shared API client, types and validation packages with the web apps; CI builds for iOS and Android; test devices: 2 GB Android phones and the oldest supported iPhone | R2 | Must | 8 | EN-10, EN-65 | Signed builds of both apps install from CI on a 2 GB Android phone and the oldest supported iPhone | NFR-PERF-05, C-08, C-14 |
| EN-34 | Spike: Android Keystore keys, key attestation and Play Integrity on low-end Android, as a native module | R2 | Must | 3 | EN-33 | Signing and attestation work on the oldest supported Android version `[TO VERIFY]` | FR-MOB-004 |
| EN-35 | Spike: bank statement file and API with the signed bank | R2 | Should | 3 | EN-17 | Sample file and API documentation received, or written confirmation that neither exists | AS-03, IF-01 |
| EN-36 | Partner API foundation: client-credential authentication, key rotation, versioning, documentation | R2 | Should | 5 | EN-12 | A test partner calls the sandbox with its own credentials | IF-08 |
| EN-37 | Scale test to 2,000 open cases, 500 active projects and 20,000 listings | R2 | Must | 5 | EN-26 | Response times in NFR-PERF-03 hold at that volume | NFR-SCL-01 |
| EN-38 | Penetration test before R2 go-live, including both apps on iOS and Android, the partner API, the family lines and country 2 | R2 | Must | 3 | EN-28 | No open high or critical findings | NFR-SEC-03 |
| EN-39 | Legal position on the Real Estate Agency Act 2020 (Act 1047) for listings | R2 | Must | not pointed | - | Lawyer's written view (Q-06); licence obtained if needed. Listings stay off until done | C-04 |
| EN-40 | Insurer extension of cover to building inspections and project funds | R2 | Must | not pointed | - | Written extension, or those lines stay closed | AS-09 |
| EN-41 | Superseded in version 0.4: survey of contractors' phones (Android versus iPhone). 01 v0.6 answered Q-09 and retired AS-08; both apps ship on iOS and Android | R2 | - | not pointed | - | Superseded | Q-09 (closed) |
| EN-42 | Accessibility re-audit and performance test of R2 web surfaces and both apps on iOS and Android | R2 | Must | 3 | EN-25, EN-26 | WCAG 2.2 AA on new screens, with VoiceOver and TalkBack; listing pages under 3 s on 3G; each app starts under 3 s on a 2 GB Android phone and the oldest supported iPhone | NFR-A11Y-01, NFR-PERF-05, FR-LST-010 |
| EN-43 | Configuration-only check: open the off-plan and project-fund lines through configuration | R2 | Should | 3 | US-ADM-001 | No code change was needed beyond new integrations, or the gap is logged | NFR-MNT-02 |
| EN-44 | Country 2, Nigeria (Q-15 answered), manual service and 90-day validation, repeating R0 with local professionals | R1 | Must | not pointed | EN-47, EN-48, EN-49 | Country 2 day-90 review passes (gate G-C2) before any configuration work | BR-14, C-13, AS-13 |
| EN-45 | Spike and Terraform for a second data location for country 2 | R2 | Must | 5 | EN-44, EN-16 | Lawyer's view on country 2 data location and a staging stack in that location | FR-CTY-002, Q-15 |
| EN-46 | Penetration test before R3 go-live, including country 3 and the events line | R3 | Must | 3 | EN-38 | No open high or critical findings | NFR-SEC-03 |
| EN-47 | Country 2 lead appointed (operations role, part-time or contract `[TO VERIFY]`), with a written plan and scope for the manual phase | R1 | Must | not pointed | - | Lead in place by month 5 and the country 2 manual-phase plan agreed by the founder | BO-08, C-13, Q-15 |
| EN-48 | Country 2 report template and scope statement adapted with a local lawyer and reviewed by the insurer | R1 | Must | not pointed | EN-47 | Template and wording approved in writing before the first country 2 case | BR-02, C-06 |
| EN-49 | Recruit and contract a country 2 lawyer, licensed surveyor and field runner | R1 | Must | not pointed | EN-47 | Contracts signed and licences verified before the first country 2 case | C-05, AS-13 |
| EN-50 | Country 2 partner bank or licensed escrow agent talks, and an insurer partner shortlist | R1 | Should | not pointed | EN-47 | At least one bank or agent in written talks by month 9; insurer shortlist for Q-17 | AS-02, AS-11 |
| EN-51 | R0 family payment register (verify and confirm): institution checked once, each invoice confirmed, the client pays the verified account directly, receipt returned; schools, hospitals, pharmacies, utilities and landlords | R0 | Must | not pointed | EN-01 | Every family payment made in R0 is in the register with its receipt | BR-17, AS-10 |
| EN-83 | R0 clients register: one row per client, counting property reports, family payments and building stages, to measure active and repeat clients at the day-90 review | R0 | Must | not pointed | EN-01, EN-51 | Active clients and the repeat share can be read from the tracker | BR-16 |
| EN-84 | R0 building-in-stages test: verified builder, each stage inspected and photographed before the client pays the builder's verified account | R0 | Should | not pointed | EN-06 | Each test stage is in the register with its inspection and photos | BR-08 |
| EN-52 | Spike: institution invoice references and receipt formats with three institutions (a school, a hospital, an agency) | R1 | Must | 2 | - | Reference and receipt formats known for three institutions (Q-16), or the runner path (FR-FEE-006) confirmed as the R1 default | IF-10, AS-10, Q-16 |
| EN-53 | Spike: account structure with the bank (Q-29, version 0.9): one escrow account per currency and country held by the bank as escrow agent; a virtual account number or unique reference and a daily balance for each escrow and held amount, or one bank account per escrow in a pilot; holding dollars or pounds until release; who receives any interest; how deposit insurance applies to each client's money; held balances with several small releases and a running statement. From version 0.11 also the first part of Q-33: the bank's written programme rate for Haily deals (margin over the reference rate per currency and amount band), its fees, when it converts on arrival and at release, and how it reports each conversion | R1 | Must | 2 | EN-17 | Bank confirms in writing how each escrow's and held amount's balance and releases are reported, and answers Q-29 and the programme rate part of Q-33 before M-07 | FR-ESC-014, FR-ESC-019, FR-ESC-021, FR-ESC-023, RUL-34, RUL-35, Q-29, Q-33, IF-01 |
| EN-54 | Carer and errand agent vetting standard and care plan content (Q-19), with the lawyer's view on background checks | R2 | Must | not pointed | - | Standard approved by the founder and lawyer before the first carer is vetted | FR-CARE-002, Q-19, AS-12 |
| EN-55 | Insurer partner selection and intermediary licence position per country (Q-17, C-11) | R2 | Must | not pointed | - | Insurer agreement signed and the lawyer's written view on the licence. The INS line stays off until both exist | C-11, AS-11, Q-17, IF-11 |
| EN-56 | Legal view on licences for property management and errand work (Q-18), including whether Act 1047 covers property management | R2 | Must | not pointed | - | Lawyer's written view before PMG and TSK go live | Q-18, C-04 |
| EN-57 | Pricing for each new line (Q-20), loaded as configuration | R1 | Must | not pointed | US-ADM-002 | Prices for fees to institutions set before US-FEE-003 goes live; R2 lines priced before their pilots | Q-20, FR-ADM-002 |
| EN-58 | Configuration-only check: open the care, errand and property management lines through configuration | R2 | Should | 3 | US-ADM-001, US-CTY-001a | No code change was needed beyond new integrations, or the gap is logged | NFR-MNT-02 |
| EN-59 | Country 2 configuration published by copying Ghana's and editing it; country 2 bank and identity integrations scoped | R2 | Must | 3 | US-CTY-004, EN-44, EN-45 | Country 2 cases run on the platform with country 2 data stored where required (M-28) | FR-CTY-001, FR-CTY-004, BO-08 |
| EN-60 | Country 3 manual service and 90-day validation, repeating the country 2 approach | R2 | Must | not pointed | EN-44 | Country 3 day-90 review passes (gate G-C3) before any configuration work | C-13, Q-15 |
| EN-61 | Field app usability test with carers and errand agents on 2 GB Android devices and iPhones | R2 | Must | 2 | US-MOB-012, EN-24 | 4 of 5 testers complete a check-in, the plan items and a check-out without help | NFR-USE-01, FR-CARE-003 |
| EN-62 | Country 3 configuration published | R3 | Must | 3 | US-CTY-004, EN-60 | Country 3 cases run on the platform with country 3 data stored where required | FR-CTY-004, BO-08 |
| EN-63 | Discovery for relocation and shipping, vehicles and investing partners: demand `[TO VERIFY]` and licence position per line | R3 | Could | not pointed | - | Founder decision to specify each line in 01 or drop it | Decision record, 01 B8 |
| EN-64 | Apple Developer Program and Google Play Console accounts as organisations in Haily's name, with a D-U-N-S number if Apple requires it `[TO VERIFY]`; two named administrators with hardware security keys | R2 | Must | not pointed | - | Both accounts active for Haily's legal entity, with the publishing countries set `[TO VERIFY]` | IF-12, C-14 |
| EN-65 | Signing and push credentials: Apple distribution certificate and provisioning profiles, Play App Signing with a separate upload key, APNs key and FCM project; two-person custody and a break-glass copy (document 06) | R2 | Must | 2 | EN-64 | Both apps signed in CI; custody record signed by two people | IF-12, NFR-SEC-04 |
| EN-66 | TestFlight and Play internal testing for both apps, with tester groups for staff, panel contractors and pilot clients | R2 | Must | 2 | EN-33, EN-65 | A CI build reaches testers on both stores' test tracks | C-14 |
| EN-67 | Store listings for both apps on both stores: name, description, screenshots for each required device size, support and privacy policy links, age rating | R2 | Must | 2 | EN-64 | Listings complete and approved by the founder | NFR-STORE-01 |
| EN-68 | Apple privacy labels and Play Data safety forms for both apps, generated from the data catalogue, with a CI check that fails when they drift | R2 | Must | 3 | EN-16 | Each app's disclosures match the data catalogue for every field it collects or sends | NFR-STORE-01, NFR-PRIV-02 |
| EN-69 | Financial features declaration on Google Play and review notes for Apple, with the lawyer's view on any licence or proof needed in each country (Q-24) | R2 | Must | not pointed | EN-64 | Declaration filed and the lawyer's written view on file | Q-24, C-14 |
| EN-70 | Spike: camera-only capture as a native module on iOS (no photo library, no picker) and on Android | R2 | Must | 3 | EN-33 | A capture on each platform reaches the encrypted store with no way to pick an existing file | FR-MOB-002, RUL-08 |
| EN-71 | Spike: Secure Enclave signing on iOS (ECDSA P-256) as a native module, verified by the server | R2 | Must | 3 | EN-33 | A manifest signed on the oldest supported iPhone verifies on the server | FR-MOB-004 |
| EN-72 | Spike: App Attest registration and assertions, with server verification | R2 | Must | 3 | EN-71 | A store-signed test build registers; a development build is refused by a production-like server | FR-MOB-004, NFR-STORE-01 |
| EN-73 | Spike: background upload on iOS (background URLSession from files) and a queue that survives the app being ended by iOS | R2 | Must | 3 | EN-33 | On the oldest supported iPhone, items queued offline upload after the app is suspended, after iOS ends it and after a restart | FR-MOB-005 |
| EN-74 | Spike: React Native performance on a 2 GB Android phone: cold start, download size and memory, with Hermes | R2 | Must | 3 | EN-33 | Both apps start in under 3 s and download under 30 MB on the reference phone, or the gaps and fixes are logged | NFR-PERF-05, C-08 |
| EN-75 | First store submission rehearsal: early internal builds of both apps through App Store review and Google Play review, with review notes and a demo account | R2 | Must | 3 | EN-66, EN-67, EN-68, EN-69 | Both stores have reviewed a build; findings are logged; the measured review time is in the release calendar (document 06) | C-14, NFR-STORE-01 |
| EN-76 | Store payment position (Q-23): ask both stores, with the payment provider, whether Haily's fees for real-world services can be paid in the app | R2 | Must | not pointed | EN-64 | Written answer for each store, or the web route in FR-APP-005 confirmed as the default | Q-23, AS-14 |
| EN-77 | Client app usability test with 5 diaspora users, at least 2 on iPhones and 2 on Android phones | R2 | Should | 2 | US-APP-001e, EN-24 | 4 of 5 testers find a report and approve an invoice in the app without help | NFR-USE-01, F-36 |
| EN-78 | Spike: bulk payment file of Haily's operating bank and, if runners need it, one mobile money provider: format, channel, cut-off times, dual authorisation and confirmation file (Q-26) | R1 | Must | 2 | - | A sample file accepted on the bank's test or pilot channel, or a manual-entry fallback agreed in writing | Q-26, IF-13, FR-PRO-005, FR-PRO-009 |
| EN-79 | Tax set-up per country with an accountant: withholding rates by role and tax status, registration, filing and remittance deadlines, treatment of reimbursed expenses; loaded as country configuration (Q-25). Repeated in each country's manual phase | R1 | Must | not pointed | - | The accountant's written rules for Ghana before US-PRO-007 goes live; each new country's before its first payment run | Q-25, FR-PRO-007, BR-23 |
| EN-80 | Legal basis for escrow in each country (Q-28): whether the partner bank acts as escrow agent under a three-party agreement with the client and Haily, and whether Haily's role as condition monitor needs a payments licence. From version 0.9 also Q-30: whether part of a land price may be held back after release until the buyer's registration is lodged, what share and for how long. From version 0.11 also Q-32: whether, under the Foreign Exchange Act 2006 (Act 723) and the Bank of Ghana's notice on foreign currency invoicing, a seller may price a plot in foreign currency for a non-resident buyer and be paid into a foreign currency account. From version 0.20 also Q-38: whether, under the Land Act 2020 (Act 1036), a buyer may lodge a caveat or caution against a plot once the escrow terms are agreed, whether through the Lands Commission's online portal, its cost, and how it is removed if the purchase is cancelled; and Q-30 is now needed before purchase escrows go live, because RUL-39 uses it. Repeated in each country's manual phase | R1 | Must | not pointed | - | The lawyer's written view, and the bank's agreement to the structure, before the first escrow on the platform (M-07, M-10). Q-30 and Q-38 answered before the first purchase escrow (M-10); US-ESC-020 stays off and no caveat condition is added (US-ESC-030) until they allow it. Until Q-32 is answered, prices and payments to sellers are in cedis | Q-28, Q-30, Q-32, Q-38, RUL-39, C-01, AS-02 |
| EN-81 | Access to the national identity system for checks of sellers, grantors, consenting parties and payees: in Ghana, the National Identification Authority's verification platform, directly or through a licensed provider. Agreement, access terms, consent wording and cost per check `[TO VERIFY]`. Each new country names its channel in its manual phase | R1 | Must | not pointed | EN-19 | Written access terms and test credentials before US-ACC-013 is built (S9) | RUL-31, IF-03, FR-ACC-013 |
| EN-82 | Spike: licensed money transfer partners and rate sources (version 0.11). Which transfer services can deliver into the escrow's cedi account with its reference, their limits per transfer, fees, margins, source-of-funds checks and confirmation evidence, and whether they pay Haily anything (the second part of Q-33, IF-15); the published reference rate and the providers for the daily comparison, with terms of use and any cost (IF-14) | R1 | Must | 2 | EN-17 | At least one transfer partner confirms in writing that it can deliver into the escrow's cedi account with the reference, with its limits and checks; the reference rate source and `[3, TO VERIFY]` comparison providers chosen, or the gap logged and the transfer route left off | Q-33, IF-14, IF-15, FR-ESC-021, FR-ESC-024, RUL-35 |
| EN-85 | Availability (version 0.20): synthetic uptime checks of the portal, back office and API from outside, at least two instances of each web service across two zones, health checks and deploys without downtime, and maintenance announced 48 hours ahead and logged against the 4-hour monthly cap; a monthly availability report | R1 | Must | 3 | EN-12, EN-13 | A failed uptime check raises an alert, and the monthly report shows availability against 99.5% and the maintenance hours used | NFR-AVL-01 |
| EN-86 | Audit retention (version 0.20): audit entries kept and readable for the full retention period of the data they describe, through archiving and partitions, with an automated test | R1 | Must | 2 | US-AUD-001, US-DPR-004a | A test reads the audit entries of records at the end of their retention period, and no audit entry is deleted before the data it describes | NFR-AUD-01 |
| EN-87 | Spike: land watch (version 0.20), with the lawyer and the operations lead. Whether the Lands Commission can tell an owner when a search, application or dealing is made on their parcel, and how soon a dealing shows in a search (Q-39); how often to search and visit a watched plot, and the price (Q-40); how scheduled searches are submitted and received through Haily's account on the official portal, with no API known (IF-09) | R2 | Must | not pointed | - | Written answers before EP-WCH starts, with the schedule and price loaded as country configuration. Until Q-39 is answered, land watch relies on scheduled searches | Q-39, Q-40, IF-09, FR-WCH-002, BR-25 |

## 8. Prioritisation

### 8.1 Rules

1. **Gates first.** No work for a release starts before its gate passes, whatever its score. R0 tooling and spikes that inform a gate are the only exception. The same applies to country gates: no country configuration before G-C2 or G-C3.
2. **MoSCoW from 01.** Within a release, Must comes before Should, and Should before Could. Priorities are copied from 01 and change only through change control.
3. **WSJF within MoSCoW.** Among items of the same priority, the higher weighted shortest job first (WSJF) score goes first, unless a dependency forces another order.
4. **Risk early.** Spikes that test an assumption (AS-02 to AS-06, AS-10, AS-11, AS-13) run in the first sprints of the release that needs them, so a bad answer costs least.
5. **Reuse before new.** A line that reuses the engine (a new template, condition set and schedule) goes before a line that needs a new integration or a licence.

### 8.2 WSJF by epic

Scores use the relative scale 1, 2, 3, 5, 8, 13, 20. They are the delivery lead's assumptions for the product owner to challenge. Cost of delay is business value plus time criticality plus risk reduction. Job size comes from the epic's points in section 6: S = 1, M up to 20 points = 2, M over 20 points = 3, L = 5, XL = 8. EP-CTY is scored once, in R1, where its first stories fall.

| Epic | Release | Business value | Time criticality | Risk reduction | Cost of delay | Job size | WSJF | Rank in release |
|---|---|---|---|---|---|---|---|---|
| EP-AUD | R1 | 5 | 13 | 13 | 31 | 1 | 31.0 | 1 |
| EP-ADM | R1 | 8 | 13 | 13 | 34 | 2 | 17.0 | 2 |
| EP-ORD | R1 | 13 | 13 | 5 | 31 | 2 | 15.5 | 3 |
| EP-DPR | R1 | 5 | 8 | 13 | 26 | 2 | 13.0 | 4 |
| EP-PAY | R1 | 13 | 13 | 8 | 34 | 3 | 11.3 | 5 |
| EP-EVD | R1 | 8 | 13 | 13 | 34 | 3 | 11.3 | 5 |
| EP-ANL | R1 | 5 | 3 | 3 | 11 | 1 | 11.0 | 7 (Should) |
| EP-FEE | R1 | 13 | 13 | 5 | 31 | 3 | 10.3 | 8 |
| EP-NTF | R1 | 8 | 8 | 3 | 19 | 2 | 9.5 | 9 |
| EP-RPT | R1 | 20 | 13 | 13 | 46 | 5 | 9.2 | 10 |
| EP-CTY | R1, R2 | 8 | 8 | 13 | 29 | 5 | 5.8 | 11 |
| EP-PRO | R1 | 8 | 8 | 13 | 29 | 5 | 5.8 | 11 |
| EP-PLAT | R1 | 3 | 20 | 20 | 43 | 8 | 5.4 | 13 (enabler) |
| EP-ESC | R1 | 20 | 8 | 13 | 41 | 8 | 5.1 | 14 |
| EP-CASE | R1 | 20 | 13 | 8 | 41 | 8 | 5.1 | 14 |
| EP-ACC | R1 | 8 | 13 | 13 | 34 | 8 | 4.3 | 16 |
| EP-GEO | R1 | 8 | 5 | 8 | 21 | 5 | 4.2 | 17 |
| EP-DSP | R2 | 8 | 8 | 13 | 29 | 2 | 14.5 | 1 |
| EP-CARE | R2 | 13 | 8 | 5 | 26 | 3 | 8.7 | 2 |
| EP-TSK | R2 | 8 | 5 | 3 | 16 | 2 | 8.0 | 3 |
| EP-PTR | R2 | 13 | 5 | 5 | 23 | 3 | 7.7 | 4 |
| EP-INS | R2 | 3 | 1 | 2 | 6 | 1 | 6.0 | 5 |
| EP-PMG | R2 | 8 | 3 | 5 | 16 | 3 | 5.3 | 6 |
| EP-LST | R2 | 13 | 5 | 8 | 26 | 5 | 5.2 | 7 |
| EP-RAT | R2 | 5 | 2 | 3 | 10 | 2 | 5.0 | 8 |
| EP-PRJ | R2 | 8 | 3 | 3 | 14 | 3 | 4.7 | 9 |
| EP-BLD | R2 | 20 | 8 | 8 | 36 | 8 | 4.5 | 10 |
| EP-MOB | R2 | 13 | 8 | 13 | 34 | 8 | 4.3 | 11 |
| EP-CHT | R2 | 5 | 2 | 5 | 12 | 3 | 4.0 | 12 |
| EP-WCH | R2 | 8 | 3 | 8 | 19 | 5 | 3.8 | 13 |
| EP-APP | R2 | 13 | 5 | 8 | 26 | 8 | 3.3 | 14 |
| EP-EVT | R3 | 5 | 1 | 1 | 7 | 1 | 7.0 | 1 (Could) |
| EP-REC | R3 | 8 | 2 | 5 | 15 | 3 | 5.0 | 2 |

How the scores shape the plan:

- EP-PLAT, EP-ACC, EP-CASE and now EP-ESC score low on WSJF only because they are large. Almost everything depends on them, so dependency order puts them early. EP-ESC grew to XL with the held balance and payee check, which the family lines reuse, in version 0.8 with the payee lock and refunds to source, and in version 0.9 with the release clock, each escrow's own balance and the held-back share.
- EP-FEE ranks eighth in R1 but is built after escrow because it reuses the escrow release path. It is the first line that shows the redefinition to clients.
- EP-PRO scores in the middle, with high risk reduction (money and tax). It is built last in R1, in S14, because it needs signed and reviewed sections (EP-RPT) and the payee registry (US-ESC-015). Professionals are paid by hand, two-person, until then.
- EP-CTY scores in the middle. It is built in S4 anyway, because every later table carries a country and retrofitting would cost more than the epic.
- In R2, EP-MOB and EP-BLD score lowest but carry gate G2 (40 active builds). They are planned first because they are Must and on the gate's critical path. EP-DSP is built with them because F-21 is "Must with F-16".
- EP-ACC fell from 11th to 16th in R1 in version 0.20 only because SMS codes, approval keys and the guide currency made it XL. Its R1 Musts still come first by dependency.
- EP-WCH ranks low in R2 because it is a Should feature and waits on Q-39 and Q-40 (EN-87). It is planned in R2-C after care visits and errands, because it reuses Haily Field check-in and capture, official searches from Haily's own account (US-CASE-016) and the satellite comparison (US-GEO-007).
- EP-CHT ranks low in R2 because it is a Should feature with little time pressure. It is built with care visits and errands, because the chat opens on their check-in (US-CHT-001); its Must stories are the message check, reports and the sealed record.
- EP-APP ranks last in R2 because it is large and the portal already serves clients on phones. It is planned in R2-C, after Haily Field, because it reuses that codebase and its store set-up, and it holds a store review buffer before month 17. Its store-rule stories that both apps need (US-APP-004, US-APP-006) come earlier, in R2-B, because Haily Field cannot be published without them.
- EP-CARE and EP-TSK rank second and third in R2 and are planned first in R2-C: they reuse the field app and case workflow, and they carry the G2 recurring-line target.
- EP-INS scores above EP-PMG only because it is small. It is planned last in R2 because it waits on EN-55 (Q-17, C-11) and adds no engine.
- EP-PTR scores above EP-LST because one bank contract is a G2 target and listings wait on Act 1047.
- EP-EVT outranks EP-REC in R3 only because it is small. EP-REC is Should and EP-EVT Could, so MoSCoW puts records first; events run as a pilot alongside if capacity allows.

### 8.3 Epic dependencies

An arrow means "needs". Dotted arrows are dependencies that arrive in a later release.

```mermaid
flowchart LR
    subgraph R1
        PLAT["EP-PLAT"]
        ACC["EP-ACC"]
        AUD["EP-AUD"]
        ADM["EP-ADM"]
        CTY["EP-CTY"]
        EVD["EP-EVD"]
        NTF["EP-NTF"]
        ORD["EP-ORD"]
        PAY["EP-PAY"]
        CASE["EP-CASE"]
        GEO["EP-GEO"]
        RPT["EP-RPT"]
        ESC["EP-ESC"]
        FEE["EP-FEE"]
        DPR["EP-DPR"]
        ANL["EP-ANL"]
        PRO["EP-PRO"]
    end
    subgraph R2
        MOB["EP-MOB"]
        BLD["EP-BLD"]
        DSP["EP-DSP"]
        PRJ["EP-PRJ"]
        LST["EP-LST"]
        RAT["EP-RAT"]
        PTR["EP-PTR"]
        CARE["EP-CARE"]
        TSK["EP-TSK"]
        PMG["EP-PMG"]
        INS["EP-INS"]
        APP["EP-APP"]
        WCH["EP-WCH"]
        CHT["EP-CHT"]
    end
    subgraph R3
        REC["EP-REC"]
        EVT["EP-EVT"]
    end
    ACC --> PLAT
    AUD --> PLAT
    EVD --> PLAT
    ADM --> ACC
    CTY --> ADM
    CTY --> ACC
    ORD --> ACC
    ORD --> ADM
    PAY --> ORD
    CASE --> ORD
    CASE --> EVD
    CASE --> NTF
    CASE --> CTY
    RPT --> CASE
    RPT --> GEO
    GEO --> PLAT
    ESC --> RPT
    ESC --> ACC
    FEE --> ESC
    FEE --> ADM
    FEE --> EVD
    DPR --> AUD
    ANL --> CASE
    ANL --> ESC
    ANL --> CTY
    MOB --> EVD
    BLD --> MOB
    BLD --> ESC
    DSP --> ESC
    ESC -.-> DSP
    PRJ --> ESC
    PRJ --> BLD
    LST --> RPT
    LST --> ESC
    LST --> GEO
    RAT --> BLD
    RAT --> DSP
    PTR --> RPT
    PTR --> DPR
    CARE --> MOB
    CARE --> ESC
    CARE --> ACC
    TSK --> CASE
    TSK --> ESC
    TSK --> CTY
    TSK --> MOB
    PMG --> MOB
    PMG --> ESC
    PMG --> BLD
    INS --> ACC
    INS --> ESC
    INS --> ADM
    APP --> MOB
    APP --> ACC
    APP --> NTF
    APP --> PAY
    APP --> DPR
    REC --> GEO
    REC --> CASE
    LST -.-> REC
    EVT --> ESC
    EVT --> FEE
    RPT --> ACC
    PRO --> RPT
    PRO --> ESC
    PRO --> CTY
    PRO --> ADM
    PRO --> EVD
    TSK --> PRO
    BLD --> PRO
    CASE --> ESC
    WCH --> CASE
    WCH --> GEO
    WCH --> MOB
    WCH --> PAY
    WCH --> NTF
    WCH --> TSK
    CHT --> TSK
    CHT --> CARE
    CHT --> CTY
    CHT --> EVD
```

The dotted arrow from EP-ESC to EP-DSP marks FR-ESC-006 (R1), which blocks release while a dispute is open, although disputes arrive in R2; 01 version 0.3 now says "from R2" for that clause. EP-PRO needs EP-ESC only for the payee registry (US-ESC-015), never for escrow money (RUL-27). EP-RPT needs EP-ACC because no report is released until the parties' identities are checked (US-ACC-013). EP-TSK and EP-BLD need EP-PRO to pay errand agents, inspectors and quantity surveyors. EP-ANL needs EP-CTY because every metric is reported by country (FR-CTY-003, Must) through the dashboard in FR-ANL-001 (Should); see issue I-19. EP-EVT needs EP-FEE because vendors are verified the way institutions are. EP-APP needs EP-MOB for the shared React Native codebase and store set-up, and the R1 epics whose screens it shows. EP-CASE needs EP-ESC only for registration after purchase: the registration case opens on the bank's release confirmation (US-CASE-017), so those stories come after the escrow release path. EP-CHT needs EP-TSK and EP-CARE because a chat opens on an errand agent's or carer's check-in, EP-CTY for the country's word and pattern lists, and EP-EVD to seal the record. EP-WCH needs EP-CASE for official searches and incidents, EP-GEO for the boundary and satellite comparison, EP-MOB for site visits, EP-PAY for the watch fee and EP-TSK for protective work.

## 9. RACI

R = responsible (does the work). A = accountable (one per row, signs off). C = consulted. I = informed. QA applies from R2. In R1, developers carry the QA tasks. The country 2 lead is a proposed operations role (EN-47) that runs the second country's manual phase and later its field team; the same pattern repeats for country 3.

| Activity | Founder / PO | Engineering lead | Developers | Designer | QA | Operations staff | Country 2 lead | Lawyer | Insurer | Bank partner |
|---|---|---|---|---|---|---|---|---|---|---|
| Roadmap, gates and go/no-go to the next phase | A, R | C | I | I | I | C | C | C | C | C |
| Backlog order and priorities | A, R | C | I | C | I | C | C | – | – | – |
| Change to requirements in 01 | A | R | C | C | C | C | C | C | C | I |
| Sprint planning and estimates | C | A | R | R | R | I | – | – | – | – |
| Architecture and technical decisions (document 02) | I | A | R | – | C | – | – | – | – | – |
| UX design and usability tests (document 03) | A | C | C | R | I | C | C | – | – | – |
| Build, code review and unit tests | I | A | R | C | C | – | – | – | – | – |
| Test strategy and test cases (document 05) | C | A | R | – | R | C | – | – | – | – |
| User acceptance of stories | A | C | C | C | C | R | C | C | – | – |
| Security testing and penetration tests | I | A | R | – | C | – | – | – | I | I |
| Release go/no-go (section 12.4) | A | R | C | I | C | C | C | I | C | C |
| Deployment and operations (document 06) | I | A | R | – | C | I | I | – | – | – |
| Report template and scope statement wording (C-06) | A | I | I | – | – | C | C | R | C (approval required) | – |
| Release instruction format, channel, held balance, virtual accounts, payment time, programme rate and statement file; transfer partners and rate sources (EN-53, EN-82) | A | R | C | – | I | C | C | C | – | C |
| Data protection: registration, catalogue, hosting and data locations | A | R | C | – | – | I | C | R | C | – |
| R0 manual service and its data | A | I | – | – | – | R | – | R | I | – |
| Country 2 manual service: field team, partners, day-90 review (EN-44, EN-47 to EN-50) | A | I | – | – | – | C | R | C | C | C |
| Country 2 and 3 configuration and go-live (US-CTY-004, EN-59, EN-62) | A | R | R | – | C | I | C | C | – | C |
| Institution verification and payment operations (EP-FEE) | A | I | – | – | – | R | R (country 2) | C | – | C |
| Carer and agent vetting standard and care plan content (EN-54, Q-19) | A | I | – | – | – | R | C | C | C | – |
| Insurer partner selection and intermediary licence (EN-55, C-11) | A, R | I | – | – | – | C | C | R | C | – |
| Licence position for property management and errands (EN-56, Q-18) | A | I | – | – | – | C | C | R | – | – |
| App store accounts, signing key custody, submissions and store review responses (EN-64 to EN-76) | A | R | R | C | C | I | – | C | – | – |
| Migration of R0 data (EN-30) | I | A | R | – | C | C | – | – | – | – |
| Production incident response | I | A | R | – | C | C | I | I | I | I |
| Act 1047 position and listings go-live | A | I | I | – | – | I | – | R | C | – |
| Insurer approval of the platform report process (EN-31) | A | C | – | – | – | C | – | C | R | – |
| Legal basis for escrow, foreign currency pricing (Q-32) and access to the national identity system (EN-80, EN-81) | A | C | – | – | – | C | C | R | – | C |

## 10. Delivery risk register

Likelihood and impact are H (high), M (medium) or L (low). They are assumptions, reviewed every two weeks.

| ID | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| DR-01 | No bank or licensed escrow agent signs by month 6 (AS-02) | M | H | Talk to two banks and one agent in parallel (`docs/partners.md`). Build EP-ESC behind a switch. Manual tracking continues. Escrows at the bank do not need the platform to happen. Fees to institutions (EP-FEE) also depend on this: without a bank, R0's by-hand path continues | Founder |
| DR-02 | The bank offers neither a status API nor a daily statement file (AS-03) | M | M | Manual entry with the bank's confirmation is the R1 design (US-ESC-004). Each escrow's balance (US-ESC-019) is kept from the same confirmations. EN-35 spike early in R2. US-ESC-011 and US-ESC-012 are Should and Could. Rent tracking (US-PMG-003) falls back to the same manual path | Engineering lead |
| DR-03 | No single payment provider handles international cards and Ghana mobile money (AS-04) | M | M | EN-18 in S1. Two providers if needed. R0 payment link stays as a fallback, with manual reconciliation | Engineering lead |
| DR-04 | Identity provider cannot check the Ghana Card or foreign passports (AS-05) | M | L | Manual check (US-ACC-004b) is built first. Provider integration (US-ACC-004a) comes late in R1. The manual fallback is for clients only: sellers, grantors, consenting parties and payees are checked only against the national identity system (RUL-31), see DR-44 | Engineering lead |
| DR-05 | Overlay map layers are not available in digital form (AS-06) | H | M | EN-20 digitisation pipeline. EP-GEO is scheduled late in R1 so data has time to arrive. Gaps are stated in report section 7 | Engineering lead, with operations |
| DR-06 | Lands Commission search times stay long and manual (AS-07) | H | L | No platform change. The workflow already assumes manual searches. Status messages set honest dates | Operations |
| DR-07 | Many contractors use iPhones (AS-08). **Closed in version 0.4:** 01 v0.6 puts both apps on iOS and Android, retires AS-08 and answers Q-09. Replaced by DR-35 to DR-40 | – | – | – | – |
| DR-08 | Insurer will not extend cover to building inspections and project funds (AS-09) | M | H | EN-40 at the start of R2. Off-plan and project funds are planned in R2-C, after the answer. If no, those lines stay closed. Check whether R1 building verification is also affected (issue I-11) | Founder |
| DR-09 | Team too small for R1 Must scope (C-07), now 464 points (version 0.9) against 450 with the contract developer to S14 | H | H | Capacity check in section 5.1. Option A+ adds a contract developer for S3 to S14; about 17 points spill into S15 under Option R2-A. Re-plan after S2. Cut line and the Option C list agreed in advance | Engineering lead |
| DR-10 | Hiring the engineering lead or developers takes longer than planned | M | H | Start the search in month 2 with offers conditional on G0. Keep a contract firm as fallback `[TO VERIFY]` | Founder |
| DR-11 | Key-person dependency on the engineering lead (infrastructure, security, architecture) | M | H | Everything in code (EN-11), decision log (EN-09), runbooks (document 06), pairing, break-glass access held by the founder | Engineering lead |
| DR-12 | Scope creep from R0 lessons, partner requests, sales promises and the wider positioning ("anything done at home") | H | M | Change control (section 12.3). New asks become proposed FRs in 01 first. The product owner trades scope rather than adding it. Lines without requirements (relocation, vehicles, investing) get discovery only (EN-63) | Founder |
| DR-13 | Act 1047 requires a licence for listings (C-04) | M | M | EN-39 by month 12. Listings are built in R2-C behind a switch. If blocked, R2-C capacity goes to the family lines, off-plan, project funds and the partner API | Founder, with the lawyer |
| DR-14 | Act 843 requires hosting in Ghana and the cloud region assumed is not accepted (C-09, Q-07) | M | H | EN-16 in S0, before infrastructure is built. Terraform kept portable. Cost of hosting in Ghana `[TO VERIFY]`. The same question is asked for country 2 in EN-45 | Founder, with the engineering lead |
| DR-15 | Penetration test finds high or critical issues late | M | H | Security checks in CI from S0, threat model in S8, test 1 before client beta, retest in S12, R2 test in R2-D covering the family lines and country 2 | Engineering lead |
| DR-16 | R0 fails or passes its gate late (AS-01) | M | H | No engineering spend committed before G0. R1 start moves with the gate. The country 2 manual phase also waits, because it needs G0's lessons | Founder |
| DR-17 | Open questions (Q-04 fresh-search window, Q-08 retention, Q-05 badge validity, Q-16 institutions, Q-19 carer vetting, Q-20 pricing) are not answered in time | H | M | Values are configuration (US-ADM-005, US-ADM-002). Go-live of the dependent feature is blocked until set. Each question has a due sprint in refinement | Founder |
| DR-18 | Budget overrun, or cedi and dollar swings on costs paid in dollars (C-07) | M | H | Budget view in section 11. Monthly burn review. Cut lines agreed in advance. The country 2 manual phase is costed before month 5 | Founder |
| DR-19 | Delays in WhatsApp template approval or SMS sender registration `[TO VERIFY]` | M | L | EN-22 in S1. Email works first. SMS and WhatsApp follow in S8 | Engineering lead |
| DR-20 | Offline sync, signing and check-in fail on low-end Android phones or older iPhones in the field (C-08) | M | H | EN-33 test devices with 2 GB RAM and the oldest supported iPhone, EN-34, EN-71 and EN-73 spikes, field tests with real contractors in R2-B and with carers in EN-61, QA engineer from R2 | Engineering lead |
| DR-21 | R0 data is incomplete or inconsistent when migrated | M | L | Open R0 cases finish in the spreadsheet. EN-30 spot checks closed cases and institution payments | Operations |
| DR-22 | Insurer is slow to approve the platform report process (G1) | M | M | Share the workflow design in S3 and a demo in S9. EN-31 tracked as a milestone item | Founder |
| DR-23 | Country 2 rules, partners or data location are unknown or unfavourable (Q-15, AS-13) | H | M | Country 2 repeats the manual phase first (EN-44) from month 6. EN-45 spike before any configuration. Country configuration waits for G-C2. Ghana is untouched if G-C2 fails | Founder, country 2 lead |
| DR-24 | The scope statement does not allow buyers or banks to rely on a report (issue I-06) | M | H | Lawyer and insurer review the wording before R2-C. Listings and the partner API stay off until the wording allows them | Founder, with the lawyer |
| DR-25 | Carer safety and vetting: a carer harms or is harmed in a client's home, or vetting misses a bad record (AS-12, Q-19) | M | H | Vetting standard EN-54 before the first carer. Identity, references, background check and training are blocking items (US-CARE-002). Check-in and check-out proof (US-MOB-012). Same-day concern route to a reviewer (US-CARE-006). Risk screen and two people where the family or area is flagged, reusing RUL-17. Insurance for carers `[TO VERIFY]` | Operations |
| DR-26 | Institution fraud: a fake invoice, an impersonated institution bank account, or a relative inside the institution | M | H | Institution verified by two staff with the account name checked (US-FEE-001). Payee name match block on every release (US-ESC-015). Payee lock with a cooling-off period, so bank details sent by message are never used (US-ESC-016). Invoice confirmed with the named contact (US-FEE-002). Receipt chased within a target (US-FEE-004). There is no cash path: an institution that cannot receive a bank transfer is marked not eligible (US-FEE-006) | Operations, reviewer |
| DR-27 | Insurer licence (C-11): Haily needs an intermediary licence it does not hold, or no insurer signs (AS-11) | H | M | EN-55 before any EP-INS build. EP-INS planned last, in R2-D. The line stays off by configuration until the licence and agreement exist. No premium ever reaches Haily (US-INS-002) | Founder, with the lawyer |
| DR-28 | Country 2 partner dependencies: no bank or escrow agent, no insurer, licensed professionals hard to contract, a land registry process that differs from Ghana's | H | M | Manual phase first (EN-44) proves partners before any software. EN-50 talks from month 6. Entry criteria from the decision record checked at G-C2. The gate can fail without touching Ghana | Country 2 lead |
| DR-29 | Field capacity outside Accra: care visits, errands and institution checks in Kumasi, Tema and rural areas need runners, carers and agents Haily does not have | H | M | Lines open area by area as configuration. Vetted panel per area with target times per area in the catalogue (US-TSK-001). R0 data on where clients' families live `[TO VERIFY]`. Partner agencies where the panel is thin | Operations |
| DR-30 | Team stretch across two countries: the founder, operations and one engineering team serve Ghana and country 2 at once from month 6 | H | H | Country 2 lead owns the manual phase (EN-47). Country as configuration keeps engineering to one codebase. No country 2 software before G-C2. Monthly steering reviews the stretch and can pause country 2 | Founder |
| DR-31 | Institutions not eligible for direct payment reduce the line's reach (AS-10, FR-FEE-006). The runner cash path was removed in 01 v0.4 | M | M | No cash route by design. Ask the largest schools and hospitals to accept transfers first. Track the share of requested institutions marked not eligible each month (US-FEE-006) and report it at gate G1 | Founder, with operations |
| DR-32 | Property management or errand work needs a licence (Q-18, Act 1047) | M | M | EN-56 before EP-PMG and EP-TSK go live. Both behind a switch. Property management may run through a licensed agency partner if needed | Founder, with the lawyer |
| DR-33 | Must-on-Should dependencies in 01 version 0.3 (FR-FEE-007 on FR-ACC-012, FR-CTY-003 on FR-ANL-001, FR-PMG-005 on FR-PMG-004, FR-TSK-002 on FR-TSK-001, FR-INS-002 on FR-INS-001) | H | L | This plan pulls US-ANL-001 into the R1 Must plan and builds the minimum the Must needs for the others. Issue I-19 asks the product owner for a priority decision | Engineering lead |
| DR-34 | Recurring lines create daily operations load (invoice checks, receipt chasing, visit confirmations) that the Accra team cannot absorb while running land cases | M | M | Operations headcount in the budget `[TO VERIFY]`. Automation first: institution contacts confirm in the portal (US-ACC-011), family confirms by one tap (US-CARE-004), alerts not spreadsheets (US-CARE-005, US-PMG-003). Metrics in A9 watched fortnightly | Operations |
| DR-35 | Store rejection: Apple or Google rejects an app over payment rules (fees, Q-23, AS-14), financial app rules (Q-24), privacy disclosures or account deletion (C-14) | M | H | Submission rehearsal early (EN-75, M-37). Fees on the web until EN-76 answers Q-23 (US-APP-005). Financial declaration and lawyer's view (EN-69). Disclosures generated from the data catalogue (EN-68). Review notes and a demo account. Clients keep the portal if the client app is held | Engineering lead, founder |
| DR-36 | iOS background upload limits: iOS decides when background uploads run and stops them if the user force-quits the app, so evidence reaches the server late | M | M | EN-73 spike. Background transfers from files; resume on launch; queue screen tells the user to open the app; the time-gap check allows offline time (US-MOB-011b) | Mobile developer |
| DR-37 | Attestation gaps: older Android phones fail Play Integrity, phones without Google Play cannot install the app, or an attestation service is down | M | M | EN-34 and EN-72 spikes on the oldest devices. Publish a supported phone list for the panel. Software-key flag for Android phones without hardware keys. Never accept a side-loaded build. Retry with back-off when a service is down | Engineering lead, operations |
| DR-38 | Store review delays: a slow review holds back R2 go-live or an urgent fix | M | M | A month of buffer before each app's go-live (section 3.1). Review time measured in EN-75. Expedited review requests and halt procedures in document 06. Server-side switches for features, so most fixes need no app release | Engineering lead |
| DR-39 | One mobile developer is a key person for native modules on two platforms, and is hard to hire | H | H | Hire early in R2 for both-platform native experience. Option R2-A keeps the contract developer on the TypeScript parts. Native modules documented and reviewed by the engineering lead. Option R2-B as fallback | Engineering lead, founder |
| DR-41 | Haily's operating bank or mobile money provider does not accept a bulk payment file, or its format is not known before S14 (Q-26) | M | M | EN-78 in S13. Fallback: staff key each line from the approved run in the bank's portal, each checked by a second person against the run's lines and hash | Founder, engineering lead |
| DR-42 | Withholding tax rules for contracted professionals are not known when the first R1 payment run is due (Q-25) | M | H | EN-79 with an accountant before S14. Until then, runs stay manual and the accountant signs each one | Founder |
| DR-43 | The legal basis for escrow is unclear: no Bank of Ghana directive licensing escrow agents was found (12 November 2026, Q-28), so the bank may decline to act as escrow agent, or Haily's role as condition monitor may need a payments licence | M | H | EN-80 with the lawyer and the bank before M-07. Build EP-ESC behind a switch (as DR-01). If a licence is needed, escrow stays off and money is paid direct to verified institutions only, or the bank holds funds under its own product `[TO VERIFY]`. Repeat in each country's manual phase | Founder, with the lawyer |
| DR-44 | Access to the national identity system is slow, costly or refused (in Ghana, the NIA verification platform or a licensed provider), or the service is often down | M | H | EN-81 early, in parallel with EN-19. R0 uses NIA's verification app by hand. With no access, US-ACC-013 blocks report release and payee verification; there is no photocopy fallback (RUL-31). Cost per check in the budget `[TO VERIFY]` | Founder, engineering lead |
| DR-45 | Too few licensed professionals with no link to a case are available for the monthly re-checks (RUL-32), above all in a new country with a small panel | M | M | Contract re-check professionals separately from the case panel `[TO VERIFY]`. US-RPT-012 refuses linked professionals. Until it ships, operations draws the sample by hand | Operations |
| DR-46 | The bank cannot give each escrow and held amount its own virtual account number and daily balance, or reports only the total of the shared escrow account (Q-29) | M | H | EN-53 with the bank before M-07. RUL-34 allows one bank account per escrow in a pilot. US-ESC-019 keeps each escrow's balance from the bank's confirmations either way and blocks any release or refund above it. No escrow goes live on a pooled total | Founder, engineering lead |
| DR-47 | The seller is not paid within the release timing target (NFR-PERF-06): staff approve late, the bank takes longer than `[2 working days, TO VERIFY]`, or cut-off times and holidays push payment out | M | M | US-ESC-018 alerts when an instruction is not sent on the day of the last approval and when the bank is late. Payment time written into the bank agreement (M-07) and tested in partner acceptance (document 05). The median is reviewed in the metrics review. Until US-ESC-018 ships in S11, the case manager checks the clock by hand | Operations, founder |
| DR-48 | The lawyer advises that no part of a land price may be held back after release, or only on terms sellers will not accept (Q-30) | M | L | US-ESC-020 is a Could and stays off until Q-30 is answered (EN-80). Without it, every check still happens before release (RUL-33) | Founder, with the lawyer |
| DR-49 | The lawyer's answer to Q-32 (Act 723) does not settle how sellers are paid: sellers who price in dollars refuse cedis and take the sale outside escrow, or the answer allows foreign currency only with conditions the bank cannot meet | M | M | EN-80 with the lawyer before M-07. Until Q-32 is answered, prices and payments to sellers are in cedis (RUL-35), and US-ESC-021 shows the seller's cedi amount for any dollar deposit. Country is configuration, so a later answer changes the currency rule, not the code. R0 and the escrow pilot record how often a seller asks for dollars `[TO VERIFY]` | Founder, with the lawyer |
| DR-50 | The bank will not give a written programme rate, or its margin is high or varies from deal to deal, so Haily cannot show a reliable rate before deposit or check the conversion afterwards (Q-33) | M | H | EN-53 asks for the programme rate in writing before M-07, as part of the escrow agreement. US-ESC-023 checks every conversion against the accepted quote and alerts outside the margin. US-ESC-021 shows the bank's margin even when it is high; a transfer partner into the cedi account gives the client another route. No escrow goes live without a written rate | Founder, engineering lead |
| DR-51 | No licensed transfer service can deliver into the escrow's cedi account with its reference, or limits per transfer and source-of-funds checks are too low or slow for land prices; or the reference rate and comparison sources cost more than planned or forbid display (Q-33, IF-14, IF-15) | M | M | EN-82 in S2. The bank transfer route to the escrow's own foreign currency account works without a partner, so FR-ESC-021 can go live with one route. Limits show on each route card. Without comparison sources, US-ESC-024 (Should) waits and no screen says "best rate" | Founder, engineering lead |
| DR-52 | The lawyer's answers to Q-30 (a held-back share) and Q-38 (a caveat for the buyer) are not ready before purchase escrows go live, or the registry is slow to acknowledge lodgements, so a plot can still be sold again before the buyer's registration (RUL-39) | M | H | EN-80 asks both questions before M-10. US-ESC-030 always requires the signed indenture and the originals held by Haily's lawyer; the caveat condition and the held-back share are added only once the answers allow. US-CASE-018 alerts on a slow acknowledgement and tells the client | Founder, with the lawyer |
| DR-53 | The Lands Commission offers owners no alert and a new dealing shows in a search only after a delay (Q-39), or searches and visits cost so much that land watch is too dear for clients (Q-40) | M | M | EN-87 before EP-WCH starts. Scheduled searches, site visits and satellite checks together, so a change on the land is found even when the registry is slow. The schedule and the price are configuration and change with the answers | Founder, with the operations lead |
| DR-40 | React Native misses the start time or size target on 2 GB Android phones (NFR-PERF-05) | M | M | EN-74 spike before feature work. Hermes, lazy screens, no heavy SDKs, size and start checks in CI. A slow screen can move to a native view | Mobile developer |

## 11. Budget view

The pre-seed is $400,000 for 18 months (C-07), shared with operations, marketing, insurance and legal. Engineering spend runs from month 3 to month 18, because R0 has no platform. The country 2 and country 3 manual phases are operations spend, not engineering, and are shown so the founder can see them.

The split below is a planning proposal for the founder to confirm. Every figure is an assumption. Market rates for the team in Accra or remote are `[TO VERIFY]`.

| Line | Months | Share of $400k (assumption) | Amount (assumption) | Notes |
|---|---|---|---|---|
| Product and engineering team: lead, two developers, part-time designer; mobile developer (React Native) and QA engineer from month 9 | 3 to 18 | 35% | $140,000 | Rates `[TO VERIFY]` |
| Option A+: contract developer, S3 to S13 | 4 to 10 | 4.4% | $17,600 | 11 sprints at about $1,600 `[TO VERIFY]`. Approved by the founder on 1 November 2026. Version 0.1 had $16,000 for S3 to S12 |
| Cloud hosting, tools and licences, including a second data location for country 2 from month 10, the Apple Developer Program and Google Play Console fees, and mobile build minutes from month 9 | 3 to 18 | 3% | $12,000 | Depends on the hosting decision (EN-16) and the country 2 location (EN-45) `[TO VERIFY]`. Store fees about $99 a year and $25 once; build minutes about $50 to $150 a month (assumptions, 02 section 11.7) |
| Third-party services: identity checks, including national identity checks of sellers, grantors, consenting parties and payees (RUL-31), SMS and WhatsApp, map data, satellite images, institution registry lookups, carer background checks | 3 to 18 | 3% | $12,000 | Paid per use and grows with volume `[TO VERIFY]` |
| Security and quality: two R1 penetration tests, one R2 penetration test, accessibility audits | 7 to 18 | 3% | $12,000 | Quotes `[TO VERIFY]` |
| **Engineering total, with the approved options** | | **55.6%** | **$222,400** | Was 48.4% ($193,600) before Option R2-A |
| Option R2-A (approved 11 November 2026): contract developer kept S14 to S31 | 10 to 18 | 7.2% | $28,800 | 18 sprints at about $1,600 `[TO VERIFY]` (section 5.2). Included in the engineering total above; the rest of the pre-seed is 44.4% ($177,600) |
| Option A+ extended to S14 (approved 11 November 2026): contract developer kept one more sprint for professional payments | 10 | 0.0% | $0 | S14 is the first sprint of Option R2-A, so it is already inside the $28,800 above |
| Country 2 manual phase: country 2 lead, lawyer, surveyor and runner fees, travel, template adaptation | 5 to 9 | `[TO VERIFY]` | `[TO VERIFY]` | Operations spend, inside the line below. Planning assumption: about the cost of Ghana's R0 manual phase `[TO VERIFY]` |
| Country 3 manual phase | 15 to 18 | `[TO VERIFY]` | `[TO VERIFY]` | As above |
| Rest of the pre-seed: operations team, marketing, insurance, legal, reserve, including both manual phases | 0 to 18 | 51.6% | $206,400 | Outside this document |

What this means, under these assumptions:

- The team line allows about $9,300 a month on average for the whole product team over 15 months. Whether this buys the C-07 team is `[TO VERIFY]`. Months 9 to 18 cost more than months 3 to 9, because two roles join.
- The second country costs money from month 5, not month 18 as in version 0.1. It comes out of the operations share, which also carries the new recurring-line operations load (DR-34). The founder should cost the country 2 manual phase before M-24.
- If the team costs more, the choices are: a smaller share for another line, part-time roles, a later mobile or QA start, or a smaller R2 (cut line in section 5.2).
- Publishing both apps on both stores adds about $28,800 under Option R2-A, approved on 11 November 2026, plus small store and build fees (section 5.2).
- A virtual account for each escrow and held amount may carry a bank fee, and interest on held money may belong to the client, the bank or no one (Q-29). Both are `[TO VERIFY]` with the bank (EN-53).
- The reference rate and the providers in the daily rate comparison (IF-14) may need a paid data feed, and a transfer partner may charge Haily to integrate. Both are `[TO VERIFY]` (EN-82). Exchange margins and transfer fees are paid by the client to the bank or partner, shown before deposit, and never earned by Haily (RUL-35).
- RUL-31 identity checks and RUL-32 re-checks add a cost to each case: a fee per national identity check and a professional's fee per re-check. Both are `[TO VERIFY]`; re-checks are operations spend.
- R3 (months 18 to 36) falls outside the pre-seed. Its team and budget depend on a later round `[TO VERIFY]`.
- The business plan doc and `docs/proposal.md` show the use of funds as `[TO VERIFY]`. If the founder accepts this split, both should be updated to match.

## 12. Governance

### 12.1 Ceremonies

| Ceremony | When | Who | Output |
|---|---|---|---|
| Sprint planning | Day 1 of each sprint, up to 2 hours | Team, product owner | Sprint goal and committed items |
| Daily stand-up | Daily, 15 minutes | Team | Blockers raised |
| Backlog refinement | Weekly, 1 hour | Product owner, engineering lead, designer, one developer; operations staff when their work is discussed; country 2 lead when country configuration is discussed | Next two sprints meet the definition of ready |
| Sprint review | Last day of each sprint, 1 hour | Team, product owner, operations staff; lawyer, bank or insurer when their work is shown | Increment shown on staging; stories accepted or returned |
| Retrospective | Last day of each sprint, 45 minutes | Team | One or two improvements for the next sprint |
| Metrics review | Every two weeks, matching the validation plan | Product owner, operations, engineering lead, country 2 lead from month 6 | Operating metrics (01 A9) by country and delivery metrics side by side |
| Monthly steering | Monthly | Founder, engineering lead, country 2 lead from month 5 | Milestones, risks, budget burn, team stretch, decisions |
| Gate review | G0 to G3, G-C2, G-C3 | Founder, with advisers and partners as needed | Go, pause or stop for the next phase or country |

### 12.2 Reporting

| Report | Frequency | Contents | Audience |
|---|---|---|---|
| Sprint report | Every sprint | Goal met or not, velocity, burn-up per release, escaped defects, new risks | Founder, team |
| Monthly status | Monthly | Milestones (on track, at risk, late), top risks from section 10, budget against section 11, decisions needed, one line per country | Founder, investors as agreed |
| Risk register | Every two weeks | Section 10, updated | Founder, engineering lead |
| Release report | Each go-live, including each country go-live and each new line | Scope shipped, test results from document 05, open defects, go/no-go record | Founder, partners as needed |

### 12.3 Change control for requirements

Document 01 is the source of truth. The backlog follows it, never the other way round.

1. Anyone raises a change request with the reason and the 01 IDs it touches.
2. The engineering lead and product owner assess the impact: stories, points, release, budget, tests in document 05, design in documents 02 and 03, operations in document 06.
3. The product owner decides. A change to the scope statement or report template needs the lawyer and insurer (C-06). A change to money or release rules needs the bank where the escrow agreement is affected. A change to personal data needs the lawyer (Act 843). A change that opens a new line or country needs the gate in section 3.2.
4. Document 01 is updated first, with a new version. New requirements get new IDs. Old IDs are never reused; withdrawn ones are marked withdrawn. The business plan doc is updated too where it is affected, as the repository rule requires.
5. The backlog is updated in the same change: the story with the matching number is added, changed or withdrawn, with new acceptance criteria. Document 05 test cases follow.
6. A change that touches the current sprint goes in only if the product owner and team agree. Otherwise it waits for the next refinement.
7. Downgrading a Must to Should needs the product owner's written agreement (01, priority table). The change log in section 1 records every accepted change.

### 12.4 Release go/no-go

A release go-live is R1, R2 or R3, and also any increment that opens the platform to a new group of users or a new country (internal alpha, client beta, fees to institutions, construction pilot, country 2 go-live, each family line, listings, partner API pilot, insurer line). The product owner decides after a meeting with the engineering lead, QA and operations, and with the country lead for a country go-live. The decision and its evidence are recorded.

Go needs all of these:

1. **Acceptance (document 05).** All Must stories in scope pass their acceptance tests. Every business rule in scope passes its test, including RUL-22 to RUL-25 for the new lines, RUL-28 to RUL-32 for money and evidence protection, RUL-33 and RUL-34 for release timing and escrow accounts, RUL-35 and RUL-36 for exchange rates and deposit routes, RUL-39 for registration after purchase and RUL-40 for land watch. No open critical or high defects. The product owner signs off, as 01 section C9 requires.
2. **Non-functional evidence.** Penetration test with no open high or critical findings (NFR-SEC-03). Accessibility audit (NFR-A11Y-01). Performance results (NFR-PERF-01 to 06; for NFR-PERF-06, the bank's payment time and the median come from the first live months). Restore drill within RPO and RTO (NFR-AVL-02). Uptime checks and the maintenance log live (NFR-AVL-01, EN-85). Audit entries readable for the full retention period (NFR-AUD-01, EN-86).
3. **Operations (document 06).** Deployment runbook rehearsed on staging. Rollback tested. Monitoring and alerts live (NFR-OBS-01). Support and on-call rota agreed. Data location register updated (NFR-PRIV-01), including the new country's location.
4. **App stores (each app go-live from R2).** The build is approved by both Apple App Store review and Google Play review; privacy labels and the Data safety form match the data catalogue; in-app account deletion and the minimum-version check pass their tests; the financial declaration is filed (C-14, NFR-STORE-01, NFR-STORE-02). The R2 go-live needs both stores' approval of both apps.
5. **Partners and legal.** Where in scope: the legal basis for escrow is confirmed in writing (Q-28, EN-80); access to the national identity system is in place (EN-81); bank agrees the release instruction format, channel and held-balance reporting, a virtual account and daily balance for each escrow and held amount or one account per escrow (Q-29), the payment time in NFR-PERF-06, and its programme rate in writing (Q-33); any transfer partner offered as a route has confirmed delivery into the escrow's cedi account with its limits (EN-82); the lawyer's view on foreign currency pricing is on file, or prices and payments to sellers stay in cedis (Q-32); the lawyer's answers to Q-30 and Q-38 are on file before purchase escrows go live (EN-80); the answers to Q-39 and Q-40 are on file before land watch (EN-87); insurer approves the report process; Act 1047 position cleared for listings; licence views for property management, errands and insurer lines on file (EN-55, EN-56); the country's own 90-day gate passed (C-13); configurable values marked `[TO VERIFY]` in 01 are set (US-ADM-005); prices for the line set (EN-57).

A no-go names what is missing, who fixes it and the new decision date.

## 13. Traceability summary

How business requirements in 01 flow to features, epics and stories. F-37 (professional payments) serves BR-23 through EP-PRO, and FR-PRO-010 serves BR-16. Version 0.8 adds six stories to existing epics: US-ACC-013 (BR-05), US-CASE-016 (BR-06) and US-RPT-012 (BR-02) appear below; US-ESC-016, US-ESC-017 and US-PAY-008 trace to rules (RUL-28, RUL-29) in the second table. Version 0.9 adds US-ESC-018, US-ESC-019 and US-ESC-020, which trace to RUL-33, RUL-34, NFR-PERF-06 and Q-30 in the second table. Version 0.11 adds US-ESC-021 to US-ESC-024, which trace to RUL-35 and RUL-36 in the second table. Version 0.20 adds US-ACC-014 and US-ACC-015 (BR-15, and FR-ACC-003 in the second table) and US-ACC-016 (BR-01, RUL-35); registration after purchase, F-39, which serves BR-24 through EP-CASE and EP-ESC; and land watch, F-40, which serves BR-25 through EP-WCH. Their rules, RUL-39 and RUL-40, are in the second table. Version 0.20 also adds stories left out of this section until now: US-ESC-025 to US-ESC-029 (RUL-34 and the rules they enforce), US-PRO-011 to US-PRO-013 (BR-23, RUL-38) and EP-CHT (F-38, RUL-37), all in the second table except the BR-23 row. F-36 (client mobile app) serves BR-01 through EP-APP; its own FR sources are F-36, BR-01, FR-ACC-003, C-14 and AS-14, listed in the second table. Each story implements the FR with the same number, and the FR's source in 01 decides the row. Document 05 extends this table to test cases.

| BR | Features | Epics | User stories |
|---|---|---|---|
| BR-01 | F-01, F-02, F-06, F-10, F-36 | EP-ACC, EP-ADM, EP-APP, EP-CASE, EP-NTF, EP-ORD, EP-PAY | US-ACC-001, US-ACC-002, US-ACC-008, US-ACC-010, US-ADM-002, US-CASE-007, US-CASE-015, US-NTF-001a, US-NTF-001b, US-NTF-002, US-ORD-001, US-ORD-002, US-ORD-004, US-PAY-001a, US-PAY-001b, US-PAY-003, US-PAY-004, US-APP-002, US-ACC-016 |
| BR-02 | F-04 | EP-GEO, EP-RPT | US-GEO-006, US-RPT-001, US-RPT-002, US-RPT-010, US-RPT-012 |
| BR-03 | F-03, F-11 | EP-ACC, EP-ADM, EP-CASE, EP-NTF | US-ACC-006, US-ADM-001, US-ADM-003, US-CASE-001, US-CASE-002, US-CASE-003, US-CASE-005, US-CASE-006, US-CASE-008, US-CASE-012, US-NTF-003 |
| BR-04 | F-05 | EP-GEO | US-GEO-001, US-GEO-002, US-GEO-003, US-GEO-004, US-GEO-005, US-GEO-008 |
| BR-05 | F-08, F-23 | EP-ACC, EP-ESC, EP-RPT | US-ACC-004a, US-ACC-004b, US-ACC-013, US-ESC-001, US-ESC-002, US-ESC-004, US-ESC-005, US-ESC-008a, US-ESC-008b, US-ESC-009, US-ESC-011, US-ESC-012, US-RPT-009 |
| BR-06 | F-07 | EP-CASE, EP-EVD, EP-MOB, EP-RPT | US-CASE-004, US-CASE-016, US-EVD-001, US-EVD-002, US-MOB-004a, US-MOB-004b, US-MOB-010, US-RPT-007, US-RPT-008 |
| BR-07 | F-09 | EP-CASE | US-CASE-013 |
| BR-08 | F-15, F-16, F-27 | EP-BLD, EP-ESC, EP-MOB, EP-ORD | US-BLD-001, US-BLD-002, US-BLD-003, US-BLD-005a, US-BLD-005b, US-BLD-009, US-BLD-012, US-BLD-013, US-ESC-010, US-MOB-001, US-MOB-003, US-MOB-006, US-MOB-011a, US-MOB-011b, US-ORD-007 |
| BR-09 | F-17, F-18 | EP-BLD, EP-ESC, EP-PRJ | US-BLD-011a, US-BLD-011b, US-ESC-010, US-PRJ-001, US-PRJ-002, US-PRJ-004, US-PRJ-005 |
| BR-10 | F-19 | EP-ACC, EP-LST, EP-PAY | US-ACC-011, US-LST-001, US-LST-004a, US-LST-004b, US-LST-005, US-LST-007, US-LST-010, US-PAY-007 |
| BR-11 | F-22 | EP-PTR | US-PTR-001, US-PTR-003, US-PTR-004 |
| BR-12 | F-20, F-21 | EP-BLD, EP-DSP, EP-LST, EP-RAT | US-BLD-010, US-DSP-001, US-DSP-003, US-DSP-004, US-DSP-005, US-LST-008, US-RAT-001, US-RAT-002, US-RAT-003, US-RAT-004 |
| BR-13 | F-25, F-26 | EP-LST, EP-REC | US-LST-009, US-REC-001, US-REC-002, US-REC-003, US-REC-004 |
| BR-14 | F-28 | EP-CTY | US-CTY-001a, US-CTY-001b, US-CTY-002a, US-CTY-002b, US-CTY-003, US-CTY-004 |
| BR-15 | F-01, F-12, F-14 | EP-ACC, EP-ANL, EP-AUD, EP-EVD, EP-MOB, EP-NTF, EP-PAY, EP-RPT | US-ACC-003, US-ACC-007, US-ACC-009, US-ACC-014, US-ACC-015, US-ANL-003, US-AUD-001, US-AUD-002, US-AUD-003, US-AUD-004, US-EVD-003, US-EVD-005, US-MOB-009, US-NTF-004, US-NTF-005, US-PAY-002, US-RPT-011 |
| BR-16 | F-13, F-37 | EP-ANL, EP-CASE, EP-ORD, EP-PAY, EP-PRO | US-ANL-001, US-ANL-002, US-CASE-011, US-ORD-005, US-ORD-006, US-PAY-006, US-PRO-010 |
| BR-17 | F-29, F-35 | EP-ACC, EP-ESC, EP-FEE | US-ACC-011, US-ACC-012, US-ESC-014, US-FEE-001, US-FEE-002, US-FEE-004, US-FEE-005, US-FEE-007 |
| BR-18 | F-30 | EP-CARE, EP-ESC, EP-MOB | US-CARE-001, US-CARE-002, US-CARE-005, US-CARE-006, US-ESC-010, US-MOB-010 |
| BR-19 | F-31 | EP-ESC, EP-PMG | US-ESC-010, US-PMG-001, US-PMG-003, US-PMG-004, US-PMG-006 |
| BR-20 | F-32 | EP-ESC, EP-MOB, EP-TSK | US-ESC-010, US-MOB-010, US-TSK-001, US-TSK-002, US-TSK-005 |
| BR-21 | F-33 | EP-INS | US-INS-001, US-INS-003 |
| BR-22 | F-34 | EP-EVT | US-EVT-001, US-EVT-003 |
| BR-23 | F-37 | EP-PRO | US-PRO-001, US-PRO-002, US-PRO-004, US-PRO-005, US-PRO-007, US-PRO-008, US-PRO-009, US-PRO-011, US-PRO-012, US-PRO-013 |
| BR-24 | F-39 | EP-CASE, EP-ESC | US-CASE-017, US-CASE-018, US-ESC-030 |
| BR-25 | F-40 | EP-WCH | US-WCH-001, US-WCH-006, US-WCH-007, US-WCH-008, US-WCH-009 |

Stories whose source in 01 is a business rule, constraint or assumption rather than a BR:

| Source | User stories |
|---|---|
| F-38 (feature as source) | US-CHT-001, US-CHT-002, US-CHT-006 |
| F-36 (feature as source) | US-APP-001a, US-APP-001b, US-APP-001c, US-APP-001d, US-APP-001e |
| AS-10 | US-FEE-006 |
| AS-14 | US-APP-005 |
| C-14 | US-APP-004, US-APP-006 |
| FR-ACC-003 (requirement as source) | US-APP-003, US-ACC-014, US-ACC-015 |
| FR-ACC-014, FR-ACC-015 (requirements as source) | US-APP-003 |
| FR-CTY-001 (requirement as source) | US-CHT-003 |
| C-02 | US-DPR-001, US-DPR-002, US-DPR-003, US-DPR-004a, US-DPR-004b, US-DPR-005 |
| C-08 | US-EVD-004, US-MOB-005a, US-MOB-005b, US-MOB-008 |
| RUL-01 | US-ESC-003, US-ESC-019, US-ESC-025, US-PAY-005, US-APP-005 |
| RUL-02 | US-RPT-003 |
| RUL-03 | US-RPT-006 |
| RUL-04 | US-ADM-004, US-ORD-003, US-RPT-004 |
| RUL-05 | US-ESC-007, US-ESC-013 |
| RUL-06 | US-ESC-006, US-ESC-030 |
| RUL-07 | US-ADM-005, US-CASE-014, US-ESC-006 |
| RUL-08 | US-EVD-006, US-MOB-002, US-WCH-003, US-CHT-006 |
| RUL-11 | US-ESC-027, US-ESC-029 |
| RUL-09 | US-BLD-006, US-MOB-007 |
| RUL-10 | US-BLD-004 |
| RUL-12 | US-LST-002 |
| RUL-13 | US-ADM-005, US-GEO-007, US-LST-006 |
| RUL-14 | US-LST-003 |
| RUL-15 | US-DSP-002, US-ESC-006 |
| RUL-16 | US-PTR-002 |
| RUL-17 | US-CASE-009, US-CASE-010, US-WCH-003 |
| RUL-18 | US-BLD-007 |
| RUL-19 | US-BLD-008 |
| RUL-20 | US-ACC-005, US-RPT-005 |
| RUL-21 | US-PRJ-003 |
| RUL-22 | US-ESC-015, US-ESC-016, US-EVT-002, US-FEE-001, US-FEE-003, US-FEE-006, US-PMG-005, US-TSK-003, US-PRO-006, US-WCH-007, US-ESC-029, US-CHT-003 |
| RUL-23 | US-CARE-003, US-CARE-004, US-MOB-012, US-TSK-003, US-TSK-004 |
| RUL-24 | US-PMG-002 |
| RUL-25 | US-INS-001, US-INS-002, US-INS-004 |
| RUL-26 | US-PRO-002, US-PRO-003 |
| RUL-27 | US-PRO-005, US-PRO-006 |
| RUL-28 | US-ESC-016, US-ESC-026 |
| RUL-29 | US-ESC-017, US-ESC-022, US-PAY-008, US-ESC-028 |
| RUL-30 | US-CASE-016, US-WCH-002 |
| RUL-31 | US-ACC-013 |
| RUL-32 | US-RPT-012 |
| RUL-33 | US-ESC-018, US-ESC-020 |
| RUL-34 | US-ESC-019, US-ESC-025, US-ESC-026, US-ESC-027, US-ESC-028, US-ESC-029 |
| RUL-35 | US-ESC-021, US-ESC-023, US-ESC-024, US-ACC-016 |
| RUL-36 | US-ESC-022, US-ADM-005 |
| RUL-37 | US-CHT-001, US-CHT-002, US-CHT-003, US-CHT-004, US-CHT-005 |
| RUL-38 | US-PRO-011, US-PRO-012, US-PRO-013 |
| RUL-39 | US-CASE-017, US-CASE-018, US-ESC-030 |
| RUL-40 | US-WCH-002, US-WCH-003, US-WCH-004, US-WCH-005 |
| NFR-PERF-06 (requirement as source) | US-ESC-018 |
| Q-25 (question as source) | US-PRO-007 |
| Q-30 (question as source) | US-ESC-020 |

## 14. Issues found in document 01

These were found while building the backlog against 01 version 0.3 and refreshed against version 0.6 for the app store decision, version 0.8 for professional payments, version 0.12 for fund and evidence protection, version 0.13 for release timing and escrow accounts and version 0.15 for exchange rates and deposit routes. Document 01 was not changed. Each open item needs a decision by the product owner and, where it applies, a new version of 01.

### 14.1 Closed by 01 version 0.3

| ID | Was | How version 0.3 fixed it |
|---|---|---|
| I-01 | No R1 way for a seller to get access to accept escrow terms | FR-ACC-006 now lets a case manager invite a seller for a named case. C2 has the Seller role |
| I-02 | No client approval step before a purchase release (RUL-11) | FR-ESC-006 blocks release until the client has approved. The escrow state model has Client approved. FR-ACC-003 requires MFA for any user who approves a release. US-ESC-006 updated |
| I-03 | FR-ESC-006 (R1) depended on disputes (R2) | FR-ESC-006 now says "(from R2) a dispute is open" |
| I-08 | Roles missing from C2 | C2 now lists quantity surveyor, client representative, project runner, supplier, authority representative, family member, institution contact, carer or errand agent, tenant and insurer partner |
| I-10 | NFR-PERF-03 had no expected load | It now states 2,000 client accounts, 150 open cases and 50 users at once |
| I-12 | R3 gate did not mention the second country's manual phase | B4 R3 row now needs "country 2 day-90 gate passed and its software live". C-13 makes the rule general |
| I-14 | Accessibility NFR shared the code ACC with accounts | The NFR is now NFR-A11Y-01 |

### 14.2 Open, and resolved by 01 version 0.4

Items resolved by 01 version 0.4 stay in this table, marked resolved, so their numbers remain traceable.

| ID | Where in 01 | Issue | Effect on this plan | Proposed fix |
|---|---|---|---|---|
| I-04 | C-07, B4 | C-07 still says one or two developers. R1 Must scope and enablers are now 438 points (version 0.5, with professional payments) against 304 for the baseline team, 384 with a contract developer to S12 and 417 to S13. The country 2 manual phase also starts inside R1, with no role for it in 01 | R1 Musts finish in S14 (month 10) with Option A+ and one more contract sprint, or about month 11 without the contract developer (section 5.1) | Founder decides between options A+, B and C. Record the team size and the country 2 lead in C-07 **Resolved 11 November 2026:** C-07 records the R1 team (contract developer S3 to S14) and the R2 team (Option R2-A). |
| I-05 | FR-RPT-001, FR-CASE-013, RUL-02 | The report template covers land only. Building cases add four checks, but there are no building report sections, and RUL-02 refers to land sections 4 to 10 | US-CASE-013 can create the tasks but not a full building report | Add a building report template and state how RUL-02 applies to it |
| I-06 | RUL-14, FR-LST-003, FR-PTR-002, C-06 | The scope statement in `docs/operations/verification-report-template.md` says the report is for the named client only. Listings show the full report to other buyers, and the partner API shares verdicts with banks | Listings and the partner API may conflict with the locked wording | Add to the R2 start gate: lawyer and insurer approve wording for listed and shared reports |
| I-07 | A9, FR-ANL-001, C5.1 | Two A9 metrics have no source: client satisfaction ("survey after delivery") has no FR, and "lead source and conversion" needs leads that never order, but only orders record a source (FR-ORD-005) and there is no Lead entity | US-ANL-001 cannot show these two metrics | Add FRs for a post-delivery survey and for lead capture, and a Lead entity |
| I-09 | NFR-SEC-03 | "Before each release goes live" is unclear: roadmap releases only, or every increment that opens to new users, lines or countries | This plan tests before client beta, retests before R1 completion (EN-28, EN-29) and extends the R2 test to the family lines and country 2 (EN-38) | Define "release" for NFR-SEC-03 |
| I-11 | AS-09, FR-CASE-013, F-09 | AS-09 asks whether cover extends to "building inspections". If that includes structural inspections of existing buildings, R1 building verification also depends on it, not only R2. Property management inspections (FR-PMG-001, FR-PMG-005) raise the same question | US-CASE-013 may be blocked in R1; EP-PMG in R2 | Clarify AS-09 and add the insurer's answer to the start condition of each line |
| I-13 | B9 | Q-04 and Q-08 are "needed by R1", Q-01 to Q-03 and Q-07 by "R1 start", Q-16 by R0, Q-15 by month 6, Q-17 to Q-20 by R2. R1 Must stories cannot pass acceptance without the R1 values | Release go/no-go blocks until the values are set (US-ADM-005) | Give each question a due date tied to a sprint or a milestone |
| I-15 | B4 R1 row, AS-02, BO-03 | Gate G1 needs 50 escrows by month 9, but the bank may only sign by month 6. 01 does not say whether escrows run at the bank before the tracker goes live count, or how they are tracked | Gate G1 may be judged on unclear numbers | State that escrows count from the bank's records, tracked manually until US-ESC-004 is live |
| I-16 | FR-LST-010 | The FR includes a performance target (3 seconds on 3G), which belongs in the NFRs | Tested twice under two IDs | Move the target to an NFR and keep FR-LST-010 for indexing |
| I-17 | FR-CTY-002, FR-CTY-004, releases table, B4 | Country 2 software is "from month 12 if its gate passes", which is the middle of R2 (months 9 to 18), but FR-CTY-002 and FR-CTY-004 only say "R2". Nothing says they are needed by month 12 | This plan puts them in R2-B (months 10 to 13) with EN-59 | Say "R2, by month 12" on the two FRs, or add the date to BO-08 |
| I-18 | FR-FEE-006, C-01, RUL-01, RUL-22, AS-10 | The runner draws cash from the bank against a voucher and pays the institution in person. Cash in a Haily runner's hands is close to Haily holding client money, and RUL-22 says money goes only to an account in the payee's name | US-FEE-006 is Should and planned after the direct path. DR-31 | **Resolved by 01 v0.4.** FR-FEE-006 removes the cash route: an institution that cannot receive a bank transfer is marked not eligible for direct payment, and a runner may only collect the invoice and deliver the receipt. AS-10's fallback changed to match. US-FEE-006 and DR-31 rewritten |
| I-19 | FR-FEE-007 and FR-ACC-012; FR-CTY-003 and FR-ANL-001; FR-PMG-005 and FR-PMG-004; FR-TSK-002 and FR-TSK-001; FR-INS-002 and FR-INS-001 | Must requirements depend on Should or Could requirements | US-ANL-001 is pulled into the R1 Must plan (8 points). The other Musts are built with the minimum they need. DR-33 | **Partly resolved by 01 v0.4.** The new priority note says a Must inside a Should or Could feature is required only if that feature ships, and then blocks the feature, not the release. That covers the PMG, TSK and INS pairs. FR-FEE-007 with FR-ACC-012 and FR-CTY-003 with FR-ANL-001 cross features and stay open |
| I-20 | FR-MOB-001, FR-MOB-010, FR-MOB-012, C1 | FR-MOB-001 lets contractors, inspectors, runners and surveyors sign in to the app. Carers and errand agents are not listed, yet FR-MOB-010 and FR-MOB-012 need them in the app and C1 names them as field app users | US-MOB-001 acceptance in document 05 should cover carers and agents | **Resolved by 01 v0.4.** FR-MOB-001 now lists carers and errand agents, and the module is renamed Field app (MOB). US-MOB-001 updated |
| I-21 | FR-PMG-003, RUL-24, IF-01, AS-03 | Rent is paid to the owner's own account, not to an escrow. Tracking it "from the bank's statement" needs the owner's consent and the bank to share that account's statement, which IF-01 and AS-03 do not cover | US-PMG-003 falls back to manual confirmation with a second check | **Resolved by 01 v0.4.** FR-PMG-003 now reads the bank's statement lines for that account only, under the owner's written mandate. US-PMG-003 updated. Whether the bank will share lines stays a delivery risk (DR-02) |
| I-22 | C-04, Q-18, FR-PMG | C-04 covers listing and brokering under Act 1047. Property management may also fall under the Act, but C-04 and the R2 gate do not mention it | EN-56; EP-PMG behind a switch. DR-32 | Extend C-04 to property management once the lawyer answers Q-18 |
| I-23 | FR-INS-002, C-11, AS-11, B4 | FR-INS-002 is Must R2, but the whole line depends on a licence Haily may not hold (C-11 `[TO VERIFY]`) and on an insurer signing (AS-11). A Must cannot depend on an unresolved constraint | EP-INS planned last in R2-D behind EN-55. DR-27 | **Resolved by 01 v0.4.** Under the new priority note, FR-INS-002 is required only if F-33 (Could) ships, so EP-INS stays off by configuration without blocking R2. FR-INS-002 also now names the two premium routes |
| I-24 | A4, C4.1, C4.7, C4.9, C4.28 | New IDs are inserted out of numeric order: BR-17 to BR-22 before BR-15; FR-ACC-012 before FR-ACC-009; FR-ESC-014 and FR-ESC-015 before FR-ESC-011; FR-MOB-012 before FR-MOB-011; FR-CTY-004 before FR-CTY-002 | Readers may miss them. No effect on the backlog | Sort the tables by ID in the next version |
| I-25 | A9, FR-FEE-004 | A9 asks for the share of institution payments "with receipt returned within target", but no target is set anywhere | US-FEE-004 uses a configured target `[TO VERIFY]` | Add the target to FR-FEE-004 or to the configurable values in FR-ADM-005 |
| I-26 | B5 F-35, FR-ACC-012, C4.19 | F-35 (unified home dashboard, Should R1) maps to ACC and ANL, but only FR-ACC-012 implements it. FR-ANL has no client-facing requirement | US-ACC-012 carries the whole feature | **Resolved by 01 v0.4.** F-35 now maps to ACC only |
| I-27 | FR-CARE-004, FR-ESC-010, FR-ESC-014, C5.1 | Carers are paid "only for confirmed visits", but 01 does not say where the money is held before payment or how often carers are paid. The Care plan and visit entity has no payment fields | US-CARE-004 assumes a configured pay period and a release from the held balance (FR-ESC-014) | State the carer payment cycle and the held-balance source in FR-CARE-004 |
| I-28 | B4 R2 row, BO-09 | The R2 finish gate adds "40% of clients with a recurring line", but the R2 start gate does not require the fees line (R1) to have run. If EP-FEE slips to S13 or later, the 40% target has little time | M-26 at month 9 is on the critical path for G2 | Add "fees to institutions live" to the R1 finish gate |
| I-29 | C-07, FR-APP-001, FR-MOB-001 | C-07 adds one mobile developer in R2 for both apps on both platforms. R2 demand is now 682 points (version 0.5) against 651 with that team: about 31 short, and short in R2-A to R2-C | Client app at risk of missing its store review buffer and month 17 (M-39) | Founder decides Option R2-A or R2-B (section 5.2) and records the R2 team in C-07 **Resolved 11 November 2026:** Option R2-A approved and recorded in C-07. |
| I-30 | FR-APP-004, RUL-11, C8 Escrow | 01 does not say what happens to an open escrow, money held at the bank or a standing approval when a client deletes the account in the app | US-APP-004 records the request and completes it when open items end; criteria 3 assumes this | State the rule in FR-APP-004 or FR-DPR-004 |
| I-31 | B4, C-14 | Release gates in B4 do not mention store approval, but C-14 makes every app release depend on it | Section 12.4 adds store approval to the R2 go/no-go | Add "both apps approved by both stores" to the R2 finish gate, or say C-14 applies to every gate with an app in scope |
| I-32 | C2, FR-PRO-005 | A payment run is approved by "a different one with payment rights", but C2 defines only release rights | US-PRO-005 cannot be accepted without knowing who may approve | Define payment rights in C2: held by reviewers or administrators named by two administrators, never by a contracted professional (document 02 assumes this) |
| I-33 | C2, BR-23 | C2 lets lawyers and surveyors see their own payables, expenses and statements and lets runners claim expenses, but gives runners no payables or statements and gives inspectors, quantity surveyors and errand agents nothing, although BR-23 says Haily pays all six | US-PRO-002 and US-PRO-004 serve all six roles; acceptance assumes it | Update the C2 rows for Runner, Inspector, Quantity surveyor and Carer or errand agent |
| I-34 | FR-PRO-002 | A payable is created when "a runner's month closed", but 01 does not say who closes it or what a part month pays | US-PRO-002 criterion 4 assumes a case manager closes it and a part month is paid pro rata by calendar days | State both in FR-PRO-002 |
| I-35 | FR-PRO-002 (R1) against FR-BLD, FR-PMG and FR-TSK (R2) | Three of the five acceptance events (inspection submitted, bill of quantities accepted, errand document checked) come from R2 modules, so in R1 only lawyers, surveyors and runners can be paid through the platform | None for R1; US-PRO-002 criterion 5 is tested in R2 | Say "from R2" for those three sources in FR-PRO-002 |
| I-36 | B7, C4.1, C4.5, B9 | New IDs are again inserted out of numeric order: RUL-28 to RUL-32 before RUL-27; FR-ACC-013 before FR-ACC-009; FR-RPT-012 before FR-RPT-011; Q-28 before Q-27 | Readers may miss them. No effect on the backlog | Sort the tables by ID, as I-24 asks **Closed** by 01 v0.12 review fixes: new IDs are now in numeric order. |
| I-37 | FR-ADM-005, RUL-28, RUL-32 | The cooling-off period (`[72 hours, TO VERIFY]`) and the re-check share (`[5%, TO VERIFY]`) are not in FR-ADM-005's list of configurable values | US-ESC-016 and US-RPT-012 read both as configuration through US-ADM-005, with a second administrator's approval for a change (assumption) | Add both values to FR-ADM-005 **Closed** by 01 v0.12 review fixes: FR-ADM-005 now lists both values. |
| I-38 | RUL-32, FR-RPT-012 | RUL-32 is a rule the system must enforce, but FR-RPT-012 is Should | US-RPT-012 is planned in R2-B. Until then operations draws and logs the monthly sample by hand | Make FR-RPT-012 Must, or state the manual path in RUL-32 **Closed** by 01 v0.12 review fixes: RUL-32 now says the sample is drawn and tracked by hand until FR-RPT-012 is built; FR-RPT-012 stays Should. |
| I-39 | RUL-28, FR-ESC-016, FR-ADM-003 | A payee's bank account change has two routes: FR-ADM-003 (second administrator, in the payee registry) and RUL-28 (client, two staff with release rights, fresh checks and a cooling-off period, per escrow or held amount). 01 does not say which applies when an institution, contractor or supplier paid for many clients changes its account | US-ESC-016 applies RUL-28 to every escrow or held amount that names the payee, on top of FR-ADM-003 (assumption) | State it in FR-ESC-016 **Closed** by 01 v0.12 review fixes: FR-ADM-003 now says RUL-28 and FR-ESC-016 also apply to a payee on an escrow or held amount. |
| I-40 | RUL-31, FR-ACC-013, FR-PRO-006 | "Individual payee" is not defined. It is unclear whether it covers contracted professionals paid from Haily's operating account as well as carers, agents and sellers paid from client money | US-ACC-013 covers individual payees of client money only (assumption) | Define "individual payee" in RUL-31 **Closed** by 01 v0.12 review fixes: RUL-31 now defines individual payee, including carers, errand agents and contracted professionals. |
| I-41 | FR-PAY-008 | No route is given when the provider cannot refund a fee to the original method (a closed card or wallet) | US-PAY-008 lists the failed refund for a case manager and offers no other route | State the fallback in FR-PAY-008, with the same checks as the RUL-29 exception **Closed** by 01 v0.12 review fixes: FR-PAY-008 now falls back to the RUL-29 exception path. |
| I-42 | C-01, BR-05, Q-28 | C-01 still says a licensed bank or escrow agent holds client money "under Bank of Ghana guidance", while Q-28 records that no Bank of Ghana directive licensing escrow agents was found (12 November 2026) | None on the backlog. EN-80 and DR-43 carry the open question | Reword C-01 to name the working structure (the bank as escrow agent under a three-party agreement) and point to Q-28 until the lawyer answers **Closed** by 01 v0.12 review fixes: C-01 now points to Q-28. |
| I-43 | FR-ESC-019, RUL-34, FR-ESC-004 | 01 does not say what happens to a deposit the bank credits to another escrow's virtual account or reference, or to money above an escrow's agreed price | US-ESC-019 criterion 4 assumes it counts only where the bank credited it, cannot be released from either escrow, and changes only with the bank's correcting entry; Haily never moves money between escrows | State the rule in FR-ESC-019 or FR-ESC-004 **Closed** by 01 v0.13 review fixes: RUL-34 now says misdirected deposits and money above the price cannot be released from any escrow, only the bank's correcting entry changes a balance, and excess is refunded to its source. |
| I-44 | NFR-PERF-06, RUL-33, RUL-11 | NFR-PERF-06 counts from the last approval, which is the second staff approval. No target covers the staff approvals after the client approves, so the client cannot be told when the seller will be paid from their own approval (document 03 shows "Paid within 2 working days of your approval" as a working assumption) | None on the backlog. US-ESC-018 reports the time from the client's approval to the last staff approval; document 03 puts such a release first in My work | Add a target for the staff approvals after the client's (for example the same working day, `[TO VERIFY]`) to NFR-PERF-06 **Closed** by 01 v0.13 review fixes: NFR-PERF-06 now sets a staff approval target of 1 working day, so the client line reads "Paid within 3 working days of your approval". |
| I-45 | RUL-35, FR-ESC-023, IF-14, FR-ADM-002 | 01 says what a quote shows and that the accepted quote is recorded, but not how long a quote holds or how old the reference rate may be, and does not say how the reference rate relates to the exchange-rate guides in FR-ADM-002 | US-ESC-021 criterion 3 refuses a quote built on a reference rate older than a configured validity or from before today (document 03 DA-16 uses `[15 minutes, TO VERIFY]`) | Add the quote validity to RUL-35 and to FR-ADM-005's configurable values, and say that the reference rate is the guides' source **Closed** by 01 v0.15 review fixes: FR-ESC-023 now sets quote validity and a same-day reference rate, separate from the FR-ADM-002 guides. |
| I-46 | RUL-34, FR-ESC-019, FR-ESC-021, FR-ESC-022 | RUL-34 gives one escrow account per currency, and FR-ESC-021 lets one escrow receive money in foreign currency and in cedis. 01 does not say whether such an escrow has a virtual account in each currency, or how FR-ESC-019's balance and FR-ESC-022's shortfall check add the two | US-ESC-019 keeps one confirmed balance per currency; US-ESC-022 adds them at the current quote (assumption) | State it in FR-ESC-019 or FR-ESC-022 **Closed** by 01 v0.15 review fixes: RUL-34 now gives each currency its own virtual account and balance, and checks a release against the local balance after conversion. |
| I-47 | RUL-29, FR-ESC-023, IF-15 | For a deposit through a transfer partner, the bank sees the partner's account as the source, so RUL-29 does not say whose account a refund returns to; and FR-ESC-023 compares the quote with "the bank's confirmed conversion", but on that route the partner converts | US-ESC-017 refunds through the same partner to the sender's account the partner recorded; US-ESC-023 compares the quote with the partner's confirmed rate and the cedis the bank confirms (assumptions) | Say how refund to source applies to transfer partner deposits **Partly closed** by 01 v0.15 review fixes: FR-ESC-023 now compares a partner's delivery with its quote (US-ESC-023 criterion 5); refund to source stays open. **Closed** by 01 v0.15 review fixes: FR-ESC-017 now refunds transfer partner deposits back through the partner where possible, otherwise through the exception path. |
| I-48 | FR-ESC-022, RUL-36, NFR-PERF-06, FR-ESC-018 | A shortfall found when the instruction is sent blocks a release that the client and staff have approved. 01 does not say whether the release clock keeps running, whether the approvals stand, or by when the client must top up | US-ESC-018 shows the release as waiting for the client's top-up with no overdue alert; approvals stand if no other gate changes (assumption) | State the top-up rule in FR-ESC-022 and how NFR-PERF-06 counts it **Closed** by 01 v0.15 review fixes: RUL-36 now pauses the clock and keeps approvals for a set time when a shortfall is found at sending. |

**Note on other documents.** `docs/proposal.md` (section 3) says escrow release keeps "one human approval". 01 (RUL-05) requires two Haily staff. This plan follows 01. The proposal and the business plan doc should be aligned. This document is aligned to 01 version 0.15. Documents 02, 03, 05 and 06 trace to the same IDs in their own versions.
