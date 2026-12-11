# 06 — Deployment and Operations

How Haily builds, ships, runs, watches, recovers and secures the platform. This is the operations specification for site reliability, DevOps, support and data operations.

## 0. Document control

| Item | Value |
|---|---|
| Document | 06 of 6 in `docs/specs/` |
| Title | Deployment and Operations |
| Version | 0.18 |
| Date | 10 December 2026 |
| Status | Draft. For review. Not yet baselined |
| Owner | Product and engineering lead |
| Approver | Founder, acting as product owner |
| Source of truth | `docs/specs/01-requirements-and-product-specification.md` (document 01), version 0.36 |
| Other sources | `docs/decisions/2026-11-01-diaspora-platform.md`; `docs/product/architecture.md` sections 9 and 10; documents 02 to 05 of this set |
| Review cycle | Before each release gate (R1, R2, R3) and after every SEV1 or SEV2 incident |

Every figure in this document is a working assumption, not verified data. Unknown values are marked `[TO VERIFY]`. Tool and vendor names are candidates until the founder signs a contract or the lead records a decision in document 02.

### 0.1 Change history

| Version | Date | Author | Change |
|---|---|---|---|
| 0.18 | 11 December 2026 | Founder | Aligned to 01 v0.36: land watch prices set by the founder, 18.99 USD a month and a year at 15% off twelve months (193.70 USD), with a 50 USD setup fee, in 6.9. |
| 0.17 | 10 December 2026 | Founder | Aligned to 01 v0.35 (`docs/decisions/2026-12-10-land-watch-plans.md`): land watch is a monthly or yearly plan, with a setup fee on the first payment and no grace period. Prices in the country configuration `order_catalogue.land_watch` `[TO VERIFY]`. New setting `watch.monthly_reminder_days` (`[5 days and 1 day, TO VERIFY]`); `watch.period_months` removed; the settings `lines.watch` needs are now the search, visit, incident and report-age settings and the two reminder lists. AL-65 lists watches ending soon for yearly plans only. 6.9 and 2.6 updated. |
| 0.16 | 10 December 2026 | Founder | Aligned to 01 v0.34: FR-WCH-009, clients reminded before a land watch's paid period ends, once at each step of the new setting `watch.renewal_reminder_days` (`[30 and 7 days, TO VERIFY]`, whole days 1 to 90), sent by `ownership.watch_followups`. 6.9 settings, end and lapse, and job rows updated. Source of truth now 01 v0.34. |
| 0.15 | 10 December 2026 | Founder | AL-65 built: the daily job `ownership.watch_followups` (06:10) reports a land watch search or visit still open `watch.check_overdue_working_days` (`[5, TO VERIFY]`) after its due date to the case manager on its case, once; and sends the country's case managers one list of watches whose paid period ends within `watch.expiry_notice_days` (`[30, TO VERIFY]`) and of watches that lapsed unpaid, each listed once per paid period. The platform has no operations lead role yet, so the lead reads the case managers' list. |
| 0.14 | 10 December 2026 | Founder | Aligned to 01 v0.29 to v0.33: registration after purchase (BR-24, F-39, RUL-39, FR-CASE-017, FR-CASE-018, FR-ESC-030, Q-30, Q-38, IF-09 lodgement) and land watch (BR-25, F-40, RUL-40, J-13, FR-WCH-001 to FR-WCH-008, Q-39, Q-40), as built in module OWN/WCH (02 v0.16). New 6.9 with the operations rules, the `registration_lodge_working_days`, `registration.caveat_allowed` and `watch.*` settings and the three `ownership.*` scheduled jobs. Flag `lines.watch` (2.6); `escrow.enabled` also waits for Q-30 and Q-38. Escalation rows (6.5). Alerts AL-63 (registration late or refused), AL-64 (change on a watched plot with no incident by its due time) and AL-65 (watch checks overdue, watches lapsing); AL-32 covers the new jobs. Business monitoring row (8.6). DR-E Lands Commission row covers lodgements and watch searches (10.5). Runbooks RB-49 (registration late, queried or refused) and RB-50 (a change found on a watched plot). Retention of registration and watch records (13.1), data location row for IF-09 (13.4), IF-09 vendor row (15), readiness items (16.1, 16.2). Source of truth now 01 v0.33. |
| 0.13 | 9 December 2026 | Founder | Aligned to 01 v0.33: setting `geo.monitoring_surroundings_m` (width of the ring of land compared with a plot, `[100 m, TO VERIFY]`) beside `geo.imagery_max_cloud_pct` and `geo.monitoring_change_threshold`. Before `geo.satellite_monitoring` is switched on, the threshold and the ring width are set from a trial on plots where a field visit recorded a change and plots where nothing changed. |
| 0.12 | 9 December 2026 | Founder | Founder decision `docs/decisions/2026-12-09-name-haily.md` (01 v0.32): the name is Haily. The test server keeps its names on Render (`tenmina-test`, its database and disk) and its `TENMINA_*` settings until it is rebuilt; app store listings will use Haily and Haily Field. |
| 0.11 | 8 December 2026 | Product and engineering lead (draft) | Founder decision: a test server on Render for testing on a phone before the AWS environments exist (2.1a, `render.yaml`, `docs/operations/test-server.md`). Synthetic data only. It does not replace dev or staging on AWS. |
| 0.10 | 3 December 2026 | Product and engineering lead (draft) | Aligned to 01 v0.25, founder decision `docs/decisions/2026-12-03-travel-allowance.md`: travel allowances from a fare table (FR-PRO-011 to FR-PRO-013, RUL-38). Payment runs (6.7) add a travel row: the operations lead reviews the fare table each quarter and whenever official fares change, and flagged travel is cleared before the cut-off. |
| 0.9 | 17 November 2026 | Product and engineering lead (draft) | Aligned to 01 v0.21, founder decision `docs/decisions/2026-11-17-one-client-account.md`: one Haily account per client per country with commitments inside it. The RUL-34 row, the escrow accounts row in 8.x and the go-live checklist item now describe one account per client, one pay-in reference, and a sub-ledger and daily figure per commitment; release `escrow.0004_client_account` migrates existing escrows into accounts without touching any bank event. Runbooks keep working per line (free balance or commitment). |
| 0.8 | 12 November 2026 | Product and engineering lead (draft) | Aligned to 01 v0.15: exchange rates and deposit routes (RUL-35, RUL-36, FR-ESC-021 to FR-ESC-024, FR-ADM-005, IF-14, IF-15, Q-32, Q-33). Exchange rows in 6.8: no Haily margin and full disclosure before any deposit, conversion or converting refund; prices and payments to payees in the country's currency (cedis in Ghana until Q-32 is answered); deposit routes, including licensed transfer partners whose deposits are refunded through the exception path; conversion on deposit by default or at release with a buffer `[TO VERIFY]`; each accepted quote checked against the bank's conversion; the daily rate comparison and when "best rate" may be said; "Never" list entries. `escrow.enabled` also waits for the bank's written programme rate (Q-33) (2.6); bank calendars cover the new alerts (2.7). The operations lead checks the daily rate comparison (6.1); a contact row for transfer partners (6.6). Alerts AL-61 (a conversion outside the agreed programme margin, or a partner delivery short of its quote) and AL-62 (the daily rate comparison failed or a source is stale). Business monitoring row and invariant check 11 (8.6). Bank notification row for a conversion outside the margin (9.7). Runbook RB-48 (a client queries the rate, or a conversion breached the margin); RB-43 covers unused money, refunds that convert and partner deposits. IF-14 and IF-15 vendor rows (15). R1 readiness items: programme rate agreed in writing, Q-32 and Q-33 answered, transfer partners chosen, rate sources agreed (16.1). Issues 47 to 51 added. |
| 0.7 | 12 November 2026 | Product and engineering lead (draft) | Aligned to 01 v0.13: release timing and escrow account structure (RUL-07, RUL-33, RUL-34, NFR-PERF-06, FR-ESC-018 to FR-ESC-020, FR-ADM-005, Q-29, Q-30). Release timing and account structure in 6.8: no waiting period after the last approval, the instruction sent that working day, the bank's payment target, the fresh-search window of `[14 days, TO VERIFY]` from the date on the registry's result, one programme escrow account per currency and country held by the bank as escrow agent, a virtual account and confirmed funds per escrow, a daily per-escrow reconciliation and a held-back share only where the terms set one. `escrow.enabled` also waits for Q-29 (2.6); bank calendars cover the new alerts and SLO (2.7). The operations lead enters the bank's daily per-escrow figures in R1 and watches the release clock (6.1). SLO-27 (release timing, figures `[TO VERIFY]`) with its error budget. Alerts AL-58 (release instruction not sent on the day of the last approval), AL-59 (bank has not confirmed payment within the target; AL-09 hands over to it) and AL-60 (escrow balance mismatch). Business monitoring row and invariant check 10; invariant check 1 counts the fresh search from the registry result and leaves out a held-back share's condition (8.6). Bank notification rows (9.7). RB-08 gains AL-58, AL-59 and a no-waiting step; runbook RB-47 (daily per-escrow balance reconciliation and a balance mismatch). IF-01 vendor row (15). R1 readiness items for virtual accounts, daily per-escrow figures and release timing (16.1). Issue 2 partly resolved by NFR-PERF-06; issues 45 and 46 added. |
| 0.6 | 12 November 2026 | Product and engineering lead (draft) | Aligned to 01 v0.12: fund and evidence protection (RUL-28 to RUL-32, FR-ESC-016, FR-ESC-017, FR-PAY-008, FR-CASE-016, FR-ACC-013, FR-RPT-012, IF-03, IF-09, Q-28). Operations rules for the payee lock and cooling-off, refunds to source, official searches from Haily's registry account, national identity checks and monthly random re-checks (6.8), with a "Never" list. Roles for the registry account custodian and the re-check coordinator (6.1); escalation and contact rows (6.5, 6.6). `escrow.enabled` also waits for Q-28 (2.6). SLO-25 (payee lock and refund to source, no budget) and SLO-26 (re-check sample completed). Alerts AL-53 to AL-57: release or refund against the payee lock or source account, payee change activity, national identity service, official search record integrity and registry account sign-ins, re-check sample and failed re-checks. Invariant checks 8 and 9 (8.6). SEV examples, a client warning and a correction notice (9.1, 9.4), bank notification rows (9.7). DR-E rows for the national identity service and the registry portal (10.5). Runbooks RB-42 to RB-46: payee or bank-detail change asked by phone, email or WhatsApp; refund to source and the exception path; official searches from the Haily registry account; national identity service outage; monthly re-check sample and a failed re-check. Access, secrets and audit rules for the Lands Commission portal account and the identity service (12.1, 12.4, 12.7). Identity check records keep no biometric data (13.1, 13.4). IF-03 and IF-09 vendor rows (15). R1 readiness items (16.1). Issues 32, 33 and 36 resolved by 01 v0.9 (the operating bank row in 15 now carries IF-13); issues 37 to 44 added. |
| 0.5 | 11 November 2026 | Product and engineering lead (draft) | Aligned to 01 v0.8: professional payments (BR-23, F-37, FR-PRO-001 to FR-PRO-010, RUL-26, RUL-27). Payment run operations (6.7): weekly schedule and cut-off, preparer and a different approver with payment rights, upload in the operating bank's portal, reconciliation, holidays and a manual fallback. Roles for payment run preparer and approver (6.1). Kill switch `pro.payment_runs_paused` (2.6). SLO-24 (professional pay on time). Alerts AL-48 to AL-52: overdue payables, failed payment lines, rate card change in production, unusual expense volume, payment run integrity. Invariant check 7 (no path between client money and professional pay). Runbooks RB-40 (failed or wrong payment run) and RB-41 (a professional disputes pay). Bank notification for a wrong bulk file. Access rules: operating account credentials and keys kept apart from release instruction keys (12.1, 12.4, 12.5). Data operations for the professional payables and tax class (13.1, 13.6). Haily's operating bank in the vendor table (15). R1 readiness items (16.1). Errand line: agents paid by Haily; Haily's charge through the payment provider (0.3). Issues 32 to 36. |
| 0.4 | 7 November 2026 | Product and engineering lead (draft) | Aligned to 01 v0.6: both app stores, React Native, client app. Mobile release pipeline for both apps on both stores (4.8): CI builds for iOS and Android, signing key and certificate custody for Apple and Google, TestFlight to App Store phased release, Play internal to closed to staged rollout, store review lead time, expedited review and halt procedures. Over-the-air JavaScript update policy (4.10). App version support for both apps and platforms with minimum-version enforcement (3.5, FR-APP-006). Push credentials (APNs, FCM) in custody and rotation. SLO-15 widened and SLO-23 added; AL-31 widened and AL-43 to AL-47 added (crash and ANR rates per platform, store ratings, attestation failures, push credentials, store notices). RB-19 updated; RB-35 to RB-39 added (store rejection, emergency halt on each store, rotate push credentials, revoke a signing certificate, raise the minimum app version). Data location register, vendors (IF-12), security operations, cost and R2 readiness (both stores' approval) updated. Issues 7 and 13 resolved by 01 v0.6; issues 28 to 31 added. |
| 0.3 | 1 November 2026 | Product and engineering lead (draft) | Aligned to 01 v0.4: runner cash route removed (the runner cash flag and the runner-pays step in RB-27 removed; IF-10 row updated; RB-27 marks institutions not eligible for direct payment); account-name sources for FR-ESC-015 with no override (RB-27, RB-28, DR-E fallback in 10.5, checklists); 72-hour reviewer decision, second-person check of call confirmations and code lockout (AL-35, RB-30); owner's written mandate for rent statement lines (`lines.pmg`, RB-31); both premium routes (`lines.ins`, DR-E fallback in 10.5, checklist); fresh search scoped to purchases (invariant check 1); retention classes aligned to 01 C5.2 (13.1); data protection authority per country and Q-21; field app naming; issues 16, 17, 19, 21 and 27 resolved, 22 and 26 partly. |
| 0.2 | 1 November 2026 | Product and engineering lead (draft) | Updated for document 01 v0.3 and `docs/decisions/2026-11-01-diaspora-platform.md`: multi-country operations (2.7); flags per product line and per country; SLO-17 to SLO-22; AL-33 to AL-42; RB-26 to RB-34; SEV examples for the new lines and a people-first welfare process (9.8); sensitive data classes and a per-country data location register (13); A9 metrics by country (8.6); IF-10 and IF-11 vendor operations (15); readiness checklists R1 to R3 updated and an "open a country" checklist added (16.4); second-country cost assumption (14.4); issues list for document 01 refreshed (17). Also reflects document 01 v0.2 fixes: maintenance cap, two data centres within allowed locations, KMS-signed instruction, second administrator, device key revocation |
| 0.1 | 31 October 2026 | Product and engineering lead (draft) | First draft |

### 0.2 Identifiers used in this document

| Prefix | Meaning | Defined in |
|---|---|---|
| `SLO-nn` | Service level objective | Section 7 |
| `AL-nn` | Alert | Section 8 |
| `RB-nn` | Runbook | Section 11 |
| SEV1 to SEV4 | Incident severity | Section 9 |
| `FR-`, `NFR-`, `RUL-`, `C-`, `AS-`, `IF-`, `Q-` | Requirements, rules, constraints, assumptions, interfaces, open questions | Document 01 |
| `US-<MODULE>-nnn`, `EN-nn` | User stories and enablers | Document 04 |
| `TC-…`, `UAT-nn` | Test cases and user acceptance scenarios | Document 05 |

This document creates no new functional requirement IDs. Where operations needs a capability that document 01 does not state, it is listed in section 17 as an issue for document 01, and the build work is expected as an enabler (`EN-nn`) in document 04.

### 0.3 Traceability to document 01

| Document 01 item | What it asks | Where this document meets it |
|---|---|---|
| C-01, RUL-01, RUL-05, RUL-06 | Haily never holds money; two-person release; no release with open conditions | 4.6, 5.5, 8.3 (AL-08 to AL-11), 9.1, RB-08, RB-24 |
| C-04, AS-02 | Listings off until Act 1047 is resolved; escrow off until a bank signs | 2.6 feature flags |
| C-07 | Small team and tight budget | 6.1, 14 |
| C-08 | Slow connections, low-end Android phones; many clients on iPhones | 4.3 stage 15 (performance smoke), 4.8 step 1 size and start checks, SLO-04, SLO-07, SLO-15 |
| C-09, NFR-PRIV-01 | Data hosting location accepted by each country's data protection authority (in Ghana, the Data Protection Commission) | 2.1, 10.1, 13.4 |
| C-10 | Banned word in product, feature and brand names | All names in this document (alerts, runbooks, components) |
| FR-ESC-008, FR-ESC-009, IF-01 | Release instruction in the bank's format, by the agreed channel; bank confirmation | 5.7, SLO-08, AL-08, AL-09, RB-08, RB-09 |
| FR-EVD-001, FR-EVD-002, BR-06, NFR-AVL-03 | Evidence hashed, never overwritten, two copies | 10.2, SLO-11, AL-16, RB-05 |
| FR-AUD-001 to FR-AUD-004, NFR-AUD-01 | Append-only, hash-chained audit log, kept for full retention | 8.5, 12.7, AL-20 to AL-23 |
| FR-DPR-003, FR-DPR-004, FR-DPR-005 | Data subject requests, retention, two-person bulk export | 13, RB-16, RB-17, RB-25 |
| FR-PAY-006 | Daily payment reconciliation | AL-12, RB-10 |
| FR-ESC-011 | Bank statement import and matching | AL-10, RB-09 |
| FR-MOB-004, FR-MOB-005, FR-MOB-011 | Device-signed evidence on Android and iOS, offline queue, server verification | 3.5, 4.8, AL-17, AL-45, RB-07, RB-19, RB-36 |
| C-14, IF-12, NFR-STORE-01, NFR-STORE-02 | Both apps pass App Store and Google Play review at every release; store accounts held by Haily; privacy disclosures match the data catalogue; supported OS versions reviewed | 3.5, 4.8, 4.10, 5.1, 12.1, 12.4, 15, AL-43 to AL-47, RB-35 to RB-39, 16.2 |
| FR-APP-001 to FR-APP-006 | Client app on the same API; push; biometric unlock; in-app account deletion; fees by store rules; minimum version | 2.5, 2.6, 3.5, 4.8, 13.5, SLO-23, AL-46, RB-37, RB-39 |
| FR-GEO-002, FR-GEO-004, NFR-PERF-04 | Overlay checks within 30 seconds; versioned layers | SLO-05, AL-14, RB-11 |
| FR-NTF-005 | Notification delivery logged | SLO-06, AL-15 |
| NFR-PERF-01 to NFR-PERF-03 | Page speed and API latency | SLO-02 to SLO-04, 4.4 |
| NFR-AVL-01 | 99.5% monthly availability | SLO-01, 7.2 |
| NFR-AVL-02 | RPO 1 hour, RTO 4 hours | 10.4, 10.5, 10.7 |
| NFR-SEC-01 to NFR-SEC-05 | TLS, hashing, pen test, secrets manager, ASVS L2 | 4, 12 |
| NFR-OBS-01 | Trace IDs; alerts on errors, latency, upload queue, job failures | 8 |
| NFR-MNT-01 | 80% line coverage; every rule in B7 tested | 4.3 quality gates |
| NFR-A11Y-01 | WCAG 2.2 AA | 4.3 accessibility stage |
| A9 | Operating metrics | 8.6 business monitoring |
| C5.2 | Data classes and retention | 8.5, 10.3, 13.1 |
| IF-01 to IF-15 | External interfaces | 15 |
| C9 | Release acceptance | 5.2, 16 |
| C-11, AS-11, RUL-25, FR-INS-002 | Insurance is the insurer's product; no premium to Haily; licence first | 2.6 (`lines.ins`), 8.6 invariant check 4, 9.1, RB-32, RB-34 |
| C-12 | Haily moves no money across borders; clients pay the partner bank or a licensed provider | 2.7, 15 |
| C-13, AS-13, BR-14, FR-CTY-001 to FR-CTY-004 | Country as configuration; manual phase and 90-day gate before a country opens; data in the location its law requires | 2.6 (`country.<code>`), 2.7, 13.4, RB-26, RB-33, 16.4 |
| BR-17, FR-FEE-001 to FR-FEE-007, FR-ESC-014, IF-10 | Payments to verified institutions against invoices; receipts returned; amount held at the bank with a running statement; no cash route (FR-FEE-006) | 2.6 (`lines.fee`), SLO-17, AL-34, RB-27, 15 |
| RUL-22, FR-ESC-015 | Release only to a payee whose account name matches the verified payee | SLO-20, AL-33, RB-28, 8.6 invariant check 3 |
| BR-18, RUL-23, FR-CARE-001 to FR-CARE-006 | Care visits confirmed by check-in and the family; missed visits and concerns raised the same day | 2.6 (`lines.care`), SLO-18, AL-35, AL-36, 9.1, 9.8, RB-29, RB-30 |
| BR-19, RUL-24, FR-PMG-002, FR-PMG-003 | Rent to the owner's own account, never Haily; late rent alerts | 2.6 (`lines.pmg`), SLO-19, AL-37, RB-31, 8.6 invariant check 4 |
| BR-20, FR-TSK-001 to FR-TSK-005 | Errands by vetted agents; fees to the agency; completion proven by the document; Haily's charge through the payment provider (FR-TSK-002); agents paid by Haily under PRO, never from client money (FR-TSK-003) | 2.6 (`lines.tsk`), AL-38, 6.7, 13.1 |
| BR-23, RUL-26, RUL-27, RUL-38, FR-PRO-001 to FR-PRO-013 | Haily pays the professionals it contracts from its own operating account, for accepted work, in two-person payment runs, with tax per country; never from client money; pay never depends on the verdict | 2.6 (`pro.payment_runs_paused`), 6.1, 6.7, SLO-24, AL-48 to AL-52, 8.6 invariant check 7, 9.7, RB-40, RB-41, 12.1, 12.4, 12.5, 13.1, 13.6, 15, 16.1 |
| RUL-28, FR-ESC-016 | Payee lock: a payee or account changes only through the payee verification flow, with the client's approval, two staff with release rights, fresh identity and account-name checks, a second-channel notice and a cooling-off `[72 hours, TO VERIFY]`; never from a message, email or call | 6.5, 6.8, SLO-25, AL-53, AL-54, 8.6 invariant check 8, 9.1, 9.4, 9.7, RB-42, 12.7 |
| RUL-29, FR-ESC-017, FR-PAY-008 | Held money refunded only to its source account, with an exception path; fee refunds through the payment provider to the original method | 6.8, SLO-25, AL-53, 8.6 invariant check 8, 9.7, RB-10, RB-43 |
| RUL-30, FR-CASE-016, IF-09 | Official searches requested and received by Haily through the registry's official channel from a Haily account; a result handed over by anyone else is not evidence | 6.1, 6.5, 6.6, 6.8, AL-56, 8.6 invariant check 9, 10.5, RB-44, 12.1, 12.4, 12.7, 13.4, 15, 16.1 |
| RUL-31, FR-ACC-013, IF-03 | Sellers, grantors, consenting parties and individual payees checked against the national identity system; never by a copy; no biometric data stored; release blocked while a check is missing | 2.6, 6.8, AL-30, AL-55, 8.6 invariant check 9, 10.5, RB-45, 13.1, 13.4, 15, 16.1 |
| RUL-32, FR-RPT-012 | Monthly random re-checks by an unlinked licensed professional; a failed re-check opens an incident, tells the client and freezes releases | 6.1, 6.8, SLO-26, AL-57, 9.1, 9.4, RB-46, 16.1 |
| RUL-07 | Fresh search and site check within `[14 days, TO VERIFY]` of a purchase release, counted from the date on the registry's result | 6.8, 8.6 invariant check 1, RB-08 |
| RUL-33, NFR-PERF-06, FR-ESC-018 | No waiting period after the last approval; instruction sent that working day; bank pays within `[2 working days, TO VERIFY]`; last condition closed to seller paid `[5 working days, TO VERIFY]` or less at the median; release clock and alerts | 6.8, SLO-08, SLO-10, SLO-27, AL-08, AL-09, AL-58, AL-59, RB-08, 16.1, 17 (issue 46) |
| RUL-34, FR-ESC-019, FR-ESC-025 to 028 | One escrow account per currency and country held by the bank as escrow agent; one Haily account per client per country inside it, with one pay-in reference; a sub-ledger and its own balance per commitment and for the free balance; releases and refunds only from the confirmed balance of their own line; moves between the free balance and a commitment only on the bank's confirmation | 2.6 (`escrow.enabled`), 6.8, 8.6 invariant check 10, 9.7, RB-47, 15, 16.1 |
| FR-ESC-020, Q-30 | A held-back share released on its own later condition with the same approvals (Could); Q-30 now needed before R1 escrow go-live because RUL-39 uses it | 2.6 (`escrow.enabled`), 6.8, 6.9, 17 (issue 45) |
| BR-24, F-39, RUL-39, FR-CASE-017, FR-CASE-018, FR-ESC-030, Q-38, IF-09 (lodgement) | A purchase is complete only when Haily's lawyer has lodged the buyer's documents and Haily has the registry's acknowledgement through its official channel; indenture signed by every party and originals with Haily's lawyer before the release; a caveat for the buyer where the law allows; the registration tracked to the certificate; an alert and a plain client notice when the lodgement is late | 2.6 (`escrow.enabled`), 6.5, 6.9, AL-32, AL-63, 8.6, 10.5, RB-49, 13.1, 13.4, 15, 16.1 |
| BR-25, F-40, RUL-40, J-13, FR-WCH-001 to FR-WCH-009, Q-39, Q-40 | Land watch (R2): scheduled official searches, site visits and satellite checks on a plot the client owns; any change shown to the client and the case manager the same day and an incident within `[1 working day, TO VERIFY]`; no action against anyone on the land without the client's instruction and a lawyer's advice; visits after an alert follow RUL-17; reminders to renew before the paid date; a notice when a watch ends or lapses | 2.6 (`lines.watch`), 6.5, 6.9, AL-32, AL-64, AL-65, 8.6, 10.5, RB-44, RB-50, 13.1, 13.4, 15, 16.2 |
| Q-29 | Bank account structure: virtual accounts, daily balances, holding dollars or pounds, interest, deposit insurance per client | 2.6 (`escrow.enabled`), 6.8, 15, 16.1 |
| Q-28 | Legal basis for escrow in each country | 2.6 (`escrow.enabled`), 16.1, 17 |
| BR-21, IF-11, FR-INS-001 to FR-INS-004 | Insurer partner lines | 2.6 (`lines.ins`), SLO-22, AL-39, RB-32, RB-34, 15 |
| BR-22, FR-EVT-001 to FR-EVT-003 | Events and ceremonies (R3) | 2.6 (`lines.evt`), 16.3 |
| FR-ADM-003, FR-ADM-005 | Second administrator for bank details and release-affecting settings, including the release timing targets (v0.13), the foreign currency buffer and the providers in the rate comparison (v0.15) | 2.5, 6.8, AL-23, AL-34, RB-27 |
| RUL-35, FR-ESC-021, FR-ESC-023 | No Haily margin on exchange; before a deposit and before a conversion or converting refund the client sees the reference rate and source, the rate, the margin, every fee and the local amount; partner payments to Haily disclosed; each accepted quote compared with the bank's confirmed conversion, alert outside the programme margin | 2.6 (`escrow.enabled`), 6.8, AL-61, 8.6 invariant check 11, 9.7, RB-48, 16.1, 17 (issues 47, 49) |
| RUL-36, FR-ESC-022 | Client chooses conversion on deposit (default) or at release; buffer `[TO VERIFY]`% for holding foreign currency; a shortfall blocks the release until topped up; unused money refunded to source | 6.8, 8.6 invariant check 11, RB-43, RB-48, 17 (issues 48, 51) |
| FR-ESC-024, IF-14 | Daily rate collection from the bank's programme rate and at least `[3, TO VERIFY]` other providers, shown to clients and staff; "best rate" only when that day's comparison shows it | 6.1, 6.8, AL-62, 8.6, 15, 16.1, 17 (issue 50) |
| IF-15, Q-33 | Licensed money transfer partners delivering into the escrow's local-currency account; the bank's programme rate; partners' limits and source-of-funds checks | 2.6 (`escrow.enabled`), 6.8, AL-61, RB-43, RB-48, 15, 16.1 |
| Q-32 | Whether a seller may price in foreign currency for a non-resident buyer (Act 723); until answered, prices and payments to sellers in cedis | 6.8, 16.1 |
| NFR-AVL-01 (v0.2) | Maintenance limited to 4 hours a month, announced 48 hours ahead | 5.1, SLO-01, SLO-21 |
| FR-CTY-003, A9 "Metrics by country" | Every metric reported by country | 8.6 |
| Q-15 to Q-20 | Open questions on countries, institutions, insurers, licences, carers and pricing | 2.6, 2.7, 17 |

---

## 1. Scope and principles

### 1.1 In scope

- Environments, configuration and feature flags.
- Source control, versioning, database migrations and API versions.
- The CI/CD pipeline for the backend, the two web apps and the two mobile apps, Haily and Haily Field, built for iOS and Android from one React Native codebase and released through the Apple App Store and Google Play (C-14, IF-12).
- Release and change procedures.
- The operations model, on call and support.
- Service level objectives, monitoring, alerting and incident management.
- Backup, recovery and disaster recovery.
- Runbooks, security operations, data operations, capacity, cost and vendor operations.
- Operational readiness for R1, R2 and R3.
- Multi-country operations: how a second and a third country are stood up, configured, supported and kept within their data location rules (2.7, RB-26, 16.4).

### 1.2 Out of scope

- R0 (months 0 to 3). R0 has no platform. It runs on spreadsheets, templates, a landing page and a payment link. Fees paid to institutions by hand for existing clients in R0 follow the same rule as everything else: the client pays the institution or the bank directly, never Haily, and the receipt is filed. The only R0 operations duties are: keep the spreadsheets backed up, protect the shared drive with multi-factor sign-in, and record where personal data sits. These carry into the data location register in 13.4. The same duties apply to the manual phase of every later country (2.7): no platform in that country until its gate passes, and its spreadsheets are in the register from the first client.
- Application design. That is document 02.
- Test design. That is document 05. This document uses document 05 results as release gates.

### 1.3 Operating principles

1. **Money safety beats uptime.** If the platform is unsure whether a release instruction is right, it stops and asks a person. A delayed release is an inconvenience. A wrong release is a loss.
2. **Evidence is never lost and never changed.** Every evidence object has two copies and an immutable version history.
3. **No direct changes in production.** Every change goes through Git, review and the pipeline. The only exception is a recorded break-glass action (12.1).
4. **Two people for anything dangerous.** Production deploys, release instructions, bulk exports, key changes and restores need two people.
5. **Boring and managed.** Use managed AWS services so a three-person team does not run servers.
6. **Write it down once.** Every repeatable action has a runbook. Every alert links to one.
7. **Realistic on call.** Page people only for things that need a person now. Everything else waits for working hours.
8. **People before records.** In a welfare incident during a care visit, the first calls go to emergency services and the family (9.8). The platform record comes after.
9. **A country is configuration, never a fork.** One codebase, one pipeline, one incident process for every country (2.7). What differs is data, partners, people and, where the law requires it, where the data sits.

---

## 2. Environments

### 2.1 Environment summary

| Environment | Purpose | Hosting | Data | Who has access | Deploys |
|---|---|---|---|---|---|
| Local | Developer work and unit tests | Developer laptop with Docker Compose (PostgreSQL 16 + PostGIS 3, Redis 7, MinIO or LocalStack for S3) | Synthetic only | The developer | Any time |
| dev | Shared integration of trunk; demo of work in progress | AWS account `tenmina-dev`, primary region af-south-1 `[TO VERIFY]` | Synthetic only | Engineering; product owner read access | Automatically on every merge to `main` |
| staging | Release candidate testing, E2E, DAST, performance smoke, UAT, restore drills | AWS account `tenmina-staging`, same region as production | Synthetic only; anonymised overlay layers and public map data allowed | Engineering; operations staff and testers for UAT; partner bank sandbox | Automatically for each release candidate |
| production | Live service | AWS account `tenmina-prod`, af-south-1 as a working assumption pending Q-07 `[TO VERIFY]` | Real personal and financial data | Pipeline role only for changes; engineers read-only through SSO; break-glass for emergencies | Through the pipeline with two-person approval |
| DR (recovery) | Restore target if the primary region is lost | Second region `[TO VERIFY]`, in AWS account `tenmina-prod` or a separate `tenmina-dr` account `[TO VERIFY]` | Encrypted backup copies and replicated evidence only. No running application in R1 | Break-glass and pipeline only | Only during a DR test or a real recovery |

### 2.1a Interim test server (Render)

Until the AWS accounts above exist, the founder and field testers use one test server on Render (`render.yaml`, `docs/operations/test-server.md`): the API with the client app's web build at the same address, the back office, and PostgreSQL 16 with PostGIS, in Render's Frankfurt region `[TO VERIFY]`. It runs with `TENMINA_ENV=staging` and test codes on (000000 for sign-in and approvals), fake adapters for payments, messages and banks, and synthetic data only. It has no scheduled job runner, no malware scanning and no object storage with Object Lock: evidence sits on one disk. It is not an environment for real data and is retired when AWS staging is live.

Supporting AWS accounts under one AWS Organization:

| Account | Holds |
|---|---|
| `tenmina-management` | AWS Organization, consolidated billing, IAM Identity Center (SSO). No workloads |
| `tenmina-security` | CloudTrail organisation trail, AWS Config aggregator, security findings, log archive bucket with Object Lock |
| `tenmina-shared` | Amazon ECR image registry, Terraform state bucket and lock table, CI role trust |
| `tenmina-dev`, `tenmina-staging`, `tenmina-prod` | Workloads, one per environment |
| `tenmina-backup` | AWS Backup vault copies for production, with vault lock. Second region `[TO VERIFY]` |
| `tenmina-prod-<code>`, `tenmina-backup-<code>` (R2, only if needed) | A separate production and backup pair for a country whose law requires its data to stay in its own location (2.7, hosting pattern B) `[TO VERIFY]` per country |

Separate accounts stop a mistake in dev from touching production and give a clean boundary for access reviews.

### 2.2 Production topology

| Layer | Service | Notes |
|---|---|---|
| DNS | Route 53 | Health-checked records; low TTL (60 seconds) on the API and portal names for failover |
| Edge | CloudFront + AWS WAF + AWS Shield Standard | Serves both Next.js apps' static assets; caches public pages; TLS 1.2 or later (NFR-SEC-01) |
| Web apps | ECS Fargate services `portal` and `backoffice` (Next.js server rendering) | At least 2 tasks each across 2 Availability Zones |
| API | ECS Fargate service `api` (Django 5 + DRF, Python 3.12, Gunicorn) behind an Application Load Balancer | At least 2 tasks across 2 Availability Zones |
| Workers | ECS Fargate services `worker-default`, `worker-geo`, `worker-media`, `worker-integrations` (Celery), serving the queues `default`, `geo`, `media`, `integrations` and `notifications` listed in document 02 section 7.9 | Separate queues so a stuck media job cannot block release instructions |
| Scheduler | ECS Fargate service `beat` (Celery beat) | Exactly one task. Schedule held in the database so a restart does not double-run jobs |
| Database | Amazon RDS for PostgreSQL 16 with PostGIS 3, Multi-AZ | Encrypted with a customer-managed KMS key; automated backups and point-in-time recovery |
| Cache and broker | Amazon ElastiCache for Redis 7, Multi-AZ with automatic failover | Broker for Celery and short-lived cache. Holds no data of record |
| Evidence | S3 bucket `evidence` with versioning, Object Lock and cross-region replication | Access only through 15-minute signed links (FR-EVD-003) |
| Other storage | S3 buckets for reports (PDFs), exports (short-lived), overlay layers, static assets, logs | Each bucket has its own KMS key policy and lifecycle rules |
| Secrets | AWS Secrets Manager | Injected into ECS tasks at start. Never in code or images (NFR-SEC-04) |
| Keys | AWS KMS | Separate keys per data class (13.1; document 02, 10.6). Health and care data has its own key (01 C5.2) |
| Email | Amazon SES | Region choice `[TO VERIFY]` against the data location ruling |
| Network | VPC with public subnets (load balancer, NAT) and private subnets (tasks, RDS, Redis); VPC endpoints for S3, ECR, Secrets Manager, KMS, CloudWatch | No task has a public IP |

af-south-1 is an opt-in region. Before R1 build starts, the lead confirms every service above is available there `[TO VERIFY]`.

A country on hosting pattern B (2.7) repeats this topology in its own account and region from the same Terraform modules and the same signed images. A country on pattern A shares it, with its own KMS keys, evidence prefix or bucket, synthetics and backup tags.

### 2.3 Parity

Staging matches production in shape, not size.

| Aspect | Same as production | Different from production |
|---|---|---|
| Terraform modules | Same modules and versions | Different variable files (sizes, counts) |
| Container images | The exact image digest that will go to production | None |
| Database engine | Same PostgreSQL and PostGIS versions, same extensions, same parameter group settings | Smaller instance class; single-AZ allowed in dev only |
| Services | Same ECS services, queues and schedules | One task per service in dev |
| Integrations | Same client code | Vendor sandboxes (payment, identity, SMS, WhatsApp test numbers, bank sandbox or file drop) |
| Security | Same WAF rules, TLS policy, IAM policies, KMS usage | WAF in count mode allowed in dev only |
| Feature flags | Same flag definitions, including the per-country values (2.6) | Values may differ; differences are listed in the release notes |
| Country configuration | Same bundle version as production for each live country, or the next version under test (RB-33) | A bundle under test is listed in the release notes |

A difference not in this table is a defect in the infrastructure code.

### 2.4 Test data

No real personal data leaves production. This applies to dev, staging, local machines, CI logs, Sentry, screenshots and bug reports.

| Data type | How it is created in non-production |
|---|---|
| People and organisations | A seed command (`manage.py seed_synthetic`) builds people with generated names, emails on a reserved test domain, and phone numbers from a reserved test range `[TO VERIFY]` with the SMS vendor |
| Identity documents | Vendor sandbox test identities only. No real Ghana Card or passport images |
| Plots and polygons | Generated polygons placed over public map areas, plus a fixed set of "golden" plots that sit inside, near and clear of each overlay layer for overlay tests |
| Overlay layers | Real public layers where the licence allows `[TO VERIFY]`; otherwise simplified synthetic layers |
| Evidence files | A library of synthetic photos, videos and PDFs with known hashes, including an EICAR test file for malware scanning |
| Escrows and release instructions | Synthetic escrows linked to the bank sandbox or a staging file drop. Release instructions in staging carry a `TEST — DO NOT PAY` marker in every field the bank format allows `[TO VERIFY]` |
| Payments | Payment provider test mode keys and test cards or mobile money test numbers |
| Mobile devices | Staging device keys from test devices enrolled in the staging environment only. TestFlight and Play testing builds point at staging, with the APNs sandbox and a test FCM project |
| Institutions, carers, tenants, insurers (R1 institutions; R2 the rest) | Synthetic institutions and agencies with test accounts in the bank sandbox, so the account-name check (FR-ESC-015) can pass and fail on purpose; a synthetic insurer endpoint; synthetic care plans, visits and tenancies. No real health, tenancy or policy data |
| Countries | Every configured country has a synthetic bundle (`CFG-<country>-vN`, 2.7) in dev and staging. Country 2's bundle exists in staging before its manual phase ends, so RB-26 is rehearsed, not improvised |

Rules:

- Production snapshots are never restored into dev or staging. Restore drills (10.6) use an isolated, short-lived restore account or VPC inside production controls and are destroyed after the drill.
- A defect that needs production data to reproduce is investigated in production read-only by an engineer with a recorded reason, or reproduced with synthetic data.
- Sentry and logs scrub email, phone, names, national ID numbers, coordinates of plots, and tokens before sending (8.5).

### 2.5 Configuration management

| Type | Where it lives | How it changes |
|---|---|---|
| Infrastructure | Terraform in the `infra/` directory of the monorepo; remote state in S3 with a DynamoDB lock in `tenmina-shared` | Pull request, plan output attached, review, apply by the pipeline |
| Application settings (non-secret) | Environment variables defined in Terraform per environment, loaded by Django settings and Next.js runtime config | Pull request |
| Secrets | AWS Secrets Manager, one secret per credential, named `/<env>/<service>/<name>` | Created by Terraform with a placeholder; value set by a named person through SSO; rotation per 12.4 |
| Business configuration | Database, through the back office (FR-ADM-001 to FR-ADM-005): templates, prices, condition sets, buffers, deadlines, fresh-search window | Back office with audit log. Bank account details (FR-ADM-003) and any value that affects a release (FR-ADM-005) need a second administrator. Other high-risk items per 5.5 |
| Country configuration | Database, one versioned bundle per country (FR-CTY-001): templates, scope statement, overlay layers, currency, partners, licence bodies, legal texts, holiday calendar, errand catalogue, data location. Exported as JSON (`CFG-<country>-vN`, 3.2) | Edited in dev or staging, promoted to production by import under two-person approval (2.7, RB-33). Any production change raises AL-40 |
| Feature flags | Database flag table, read through a small flag service in the API, cached for 30 seconds | Back office administrators, audited; safety flags need two people (2.6) |
| Mobile app config | Fetched from the API at start (`/v1/app-config`): minimum supported version per app and platform (3.5, FR-APP-006) and the fee payment mode per country and platform (FR-APP-005) | Same as feature flags; raising the minimum version needs two administrators (RB-39) |

Configuration drift check: a nightly pipeline job runs `terraform plan` against each environment. Any difference raises AL-27.

### 2.6 Feature flags

Flags let code ship before a business dependency is met. A flag is a switch, not a branch of code that lives forever. Each flag has an owner, a reason and a removal date.

| Flag | Default in production | Turns on when | Who may switch it on | Linked items |
|---|---|---|---|---|
| `escrow.enabled` | Off | An escrow agreement with a licensed bank or escrow agent is signed and the release instruction format and channel are agreed and tested (AS-02, Q-01); the lawyer has recorded the legal basis for escrow in the country, including whether the bank acts as escrow agent under a three-party agreement and whether Haily's role needs a payments licence (Q-28); the bank reports each deposit's source account (FR-ESC-017) and the payee lock and cooling-off pass UAT (FR-ESC-016); the bank has answered Q-29 in writing, gives each escrow and held amount its own virtual account number or unique reference in the programme escrow account (or one account per escrow for a pilot, RUL-34), and reports each one's figure daily, and the per-escrow balance check and RB-47 reconciliation pass UAT (FR-ESC-019); the bank has given its programme rate in writing per currency and amount band, and its conversion advice states the rate and fees applied (Q-33, RUL-35), and the quote check and AL-61 pass UAT (FR-ESC-023); the lawyer has answered Q-30 (a held-back share until the lodgement is acknowledged) and Q-38 (a caveat for the buyer), and the FR-ESC-030 purchase conditions pass UAT (6.9) | Founder plus one other administrator | C-01, FR-ESC-001 to FR-ESC-009, FR-ESC-019, FR-ESC-023, FR-ESC-030, Q-28, Q-29, Q-30, Q-33, Q-38 |
| `escrow.manual_confirmation` | On when `escrow.enabled` is on | Default R1 channel | Two administrators | FR-ESC-004, IF-01 |
| `escrow.bank_statement_import` | Off | The bank provides a daily statement file and the mapping passes UAT (AS-03) | Two administrators | FR-ESC-011 |
| `escrow.bank_api` | Off | The bank API passes contract and UAT tests | Two administrators | FR-ESC-012 |
| `escrow.partial_release` | Off | R2 construction and project escrows go live | Two administrators | FR-ESC-010 |
| `listings.enabled` | Off | The lawyer confirms the Act 1047 position and any licence is in place (C-04, Q-06) | Founder plus one other administrator | FR-LST-001 to FR-LST-010 |
| `listings.family_and_stool` | Off | R3 gate | Founder plus one other administrator | FR-LST-009 |
| `payments.mobile_money` | Off until the provider is live | Provider contract and test transactions pass (AS-04, Q-02) | Administrator | FR-PAY-001 |
| `identity.provider_check` | Off until the provider is live; manual check otherwise, for the client's own check only | Provider contract signed (AS-05, Q-03). Checks of sellers, grantors, consenting parties and individual payees against the national identity system (FR-ACC-013, RUL-31) have no manual fallback: while they cannot run, report release and payee verification wait (RB-45) | Administrator | FR-ACC-004, FR-ACC-013 |
| `geo.satellite_monitoring` | Off | R2, provider contract signed, and the threshold (`geo.monitoring_change_threshold`) and ring width (`geo.monitoring_surroundings_m`) set from a trial on plots with known changes `[TO VERIFY]` | Administrator | FR-GEO-007 |
| `geo.ghana_post_gps` | Off | Service access confirmed (IF-06) | Administrator | FR-GEO-008 |
| `partner_api.enabled` | Off | R2, first partner contract and consent flow tested | Founder plus one other administrator | FR-PTR-001 to FR-PTR-004 |
| `mobile.capture` | Off | R2 field app goes live on both stores | Two administrators | FR-MOB-001 to FR-MOB-012 |
| `app.fee_payment_mode` (a per-country, per-platform setting) | `web` | The store's position on paying Haily's fees through the payment provider in the app is known for that platform and country (Q-23, AS-14, EN-76) | Founder plus one other administrator | FR-APP-005 |
| `projects.funds` | Off | R2 and insurer confirms cover (AS-09) | Founder plus one other administrator | FR-PRJ-001 to FR-PRJ-005 |
| `building.construction` | Off | R2 gate and insurer confirms cover (AS-09) | Founder plus one other administrator | FR-BLD-001 to FR-BLD-012 |
| `lines.fee` | Off | The first institutions are verified (FR-FEE-001, RB-27), the payee account-name check works with the bank (FR-ESC-015), and the amount held at the bank and the running statement pass UAT (FR-ESC-014). An institution that cannot receive a bank transfer is marked not eligible for direct payment; there is no cash route (FR-FEE-006) | Founder plus one other administrator | BR-17, RUL-22, FR-FEE-001 to FR-FEE-007 |
| `lines.care` | Off | R2; carer vetting and care plan content defined (Q-19); welfare escalation drilled (9.8, RB-29); missed-visit alerts proven to reach a person out of hours (AL-35); the 72-hour reviewer queue and the second-person check of call confirmations working (FR-CARE-004); duty of care and carer cover answered (Q-22) | Founder plus one other administrator | BR-18, RUL-23, FR-CARE-001 to FR-CARE-006 |
| `lines.pmg` | Off | R2; licence position known for the country (Q-18); the owner's written mandate process agreed with the bank; rent matching tested against the bank's statement lines for the owner's rent account only, including a misrouted test line (FR-PMG-003, RB-31) | Founder plus one other administrator | BR-19, RUL-24, FR-PMG-001 to FR-PMG-006 |
| `lines.tsk` | Off | R2; errand catalogue loaded for the country (FR-TSK-001); first agencies verified (RB-27); licence position known (Q-18); errand document deletion tested (13.1) | Founder plus one other administrator | BR-20, FR-TSK-001 to FR-TSK-005 |
| `lines.ins` | Off | A licensed insurer is contracted for the country (AS-11, Q-17) and Haily holds any intermediary licence the country requires (C-11); premium routing to the insurer's account tested end to end, for each route the insurer uses (the client pays the insurer directly, or the bank pays from money held for that purpose; FR-INS-002), with a test premium that appeared in no Haily or escrow account (RUL-25, RB-32) | Founder plus one other administrator | BR-21, C-11, RUL-25, FR-INS-001 to FR-INS-004 |
| `lines.evt` | Off | R3 gate; first vendors verified (RB-27); event escrows use partial releases (FR-ESC-010) | Founder plus one other administrator | BR-22, FR-EVT-001 to FR-EVT-003 |
| `lines.watch` | Off | R2; Q-39 and Q-40 answered; the plan prices and setup fee confirmed in the country configuration (defaults 18.99 USD a month, 193.70 USD a year, 50 USD setup); the six required `watch.*` settings set for the country (6.9; the platform refuses the switch without them); Haily Field live (`mobile.capture`, RUL-08) and field professionals covering the areas where watches are sold; scheduled searches working from the registry account (RB-44); AL-64 proven to reach a case manager the same day; RB-50 walked through with a case manager and the lawyer | Founder plus one other administrator | BR-25, RUL-40, FR-WCH-001 to FR-WCH-009, Q-39, Q-40 |
| `records.enabled` | Off | R3 gate; a signed records agreement with the first traditional authority, its representatives named with their letters of authority (FR-REC-004), the revenue share per case agreed `[TO VERIFY]` (FR-REC-003), and matches confirmed only by the lawyer on the case (FR-REC-002) | Founder plus one other administrator | BR-13, FR-REC-001 to FR-REC-004 |
| `country.<code>` (`country.ng` first, then `country.ke` `[TO VERIFY]` order, Q-15) | Off | The country has passed its manual phase and 90-day validation (C-13, AS-13); its data location ruling is recorded and met (FR-CTY-002); its partners are contracted; RB-26 and the 16.4 checklist are complete. Assumed from month 12 for country 2 | Founder plus one other administrator | BR-14, FR-CTY-001 to FR-CTY-004, 2.7 |
| `maintenance.read_only` | Off | Planned maintenance or an incident needs writes stopped | Any on-call engineer (a kill switch) | 5.8, 9 |
| `escrow.instructions_paused` | Off | A suspected wrong instruction, a bank channel fault or a security incident | Any on-call engineer or reviewer (a kill switch) | RB-08, RB-24 |
| `pro.payment_runs_paused` | Off | A suspected wrong payment run, a fault in the bulk file or its channel, or a suspected compromise of the operating account | Operations lead, any reviewer or any on-call engineer (a kill switch); switching it back on needs the founder | 6.7, RB-40, AL-52 |

Flag rules:

- **Safety flags** are those that enable money flows, listings, partner access, a new product line or a new country. Switching one on needs two people, both named in the audit log. Switching one off (a kill switch) needs one person, because stopping is always safe.
- **Country scope.** Every `lines.*` flag has a value per country as well as a platform value. A line is on in a country only when the platform value is on, `country.<code>` is on, and the country's own value for that line is on. So `lines.fee` can be on for Ghana and off for country 2 until country 2 has verified institutions and a bank. Each country value is a safety flag in its own right and needs two people to switch on.
- **Insurer lines stay off** in every country until that country's insurer contract and any licence exist (C-11). No exception is made for a pilot, because a premium collected by Haily is a SEV1 (9.1).
- **One stop button.** `escrow.instructions_paused` and `maintenance.read_only` cover every line and every country. There is no per-line pause, so nobody has to remember which switch to pull.
- **Professional pay has its own stop.** `pro.payment_runs_paused` stops preparing, approving and issuing payment runs. It is separate on purpose: payment runs are Haily's own money, kept apart from client money (RUL-27). `escrow.instructions_paused` does not stop payment runs, and `pro.payment_runs_paused` does not stop releases. In a security incident that may touch both, pull both.
- **Registration after purchase has no flag.** It is part of every purchase escrow from R1 (FR-CASE-017, FR-ESC-030) and runs whenever `escrow.enabled` is on. The buyer's caveat condition is the setting `registration.caveat_allowed`, off until the lawyer's answer to Q-38 is recorded; switching it on needs a second administrator because it affects releases (FR-ADM-005).
- Flags are tested both on and off in CI. Document 05 holds the test cases.
- A flag that has been on in production for 90 days is removed from the code in the next release, unless it is a kill switch.
- The flag state is shown on the "Platform health" dashboard (8.4), with the per-country values on the "Country" dashboard.

### 2.7 Multi-country operations

Country is configuration from R1 (BR-14, FR-CTY-001). One codebase, one pipeline and one engineering team serve every country. What differs per country is data, configuration, partners, people and, where the law requires it, where the data sits. Country 2 starts its manual phase at about month 6 and its software at about month 12 if its gate passes (AS-13, C-13). Country 3 starts its manual phase in R2 and goes live in R3. The assumed order is Ghana, Nigeria, Kenya `[TO VERIFY]` (Q-15). Every figure in this section is an assumption.

**Hosting patterns.** The choice per country is made by the lawyer in that country before RB-26 starts (FR-CTY-002; the country's equivalent of Q-07). Both patterns use the same Terraform modules and the same signed images.

| Pattern | When | What it means | Cost and effort |
|---|---|---|---|
| A. Shared | The country's law accepts the primary hosting location `[TO VERIFY]` | One production account and region. Every row carries a country code (FR-CTY-001). Access is scoped by country (FR-ACC-007). The country has its own KMS keys (`kms/<class>-<code>`, 12.5), its own evidence bucket prefix or bucket, and its own backup plan tags so its retention and deletion can run on their own | Low. Adds keys, synthetics, dashboards and vendor contracts (14.4) |
| B. Separate | The country's law requires local hosting, or a transfer basis Haily cannot meet `[TO VERIFY]` | A separate `tenmina-prod-<code>` account in an allowed region, with its own RDS, evidence bucket, KMS, backups and DR region. The application stack is deployed there from the same images. Portal and API are reached on a country hostname `[TO VERIFY]`. SSO, CI, ECR and the security account stay shared. No personal data crosses accounts | High. Roughly a second production estate and a second DR plan (14.4) |

The cautious planning assumption for Nigeria is pattern B until its lawyer says otherwise `[TO VERIFY]`. Nothing in the code may depend on the pattern: the country configuration holds the data location, and the application reads storage endpoints and keys from configuration per country.

**The manual phase of a new country.** From about month 6, country 2 runs by hand, as Ghana did in R0. There is no platform in that country. Its spreadsheets and documents live in a location its law allows `[TO VERIFY]`, protected as in 1.2, and are in the data location register (13.4) from the first client. They are migrated into the platform, or deleted, when the country's flag is turned on (RB-26 step 9). Ghana production holds no personal data of country-2 clients during the manual phase unless the country's lawyer confirms the shared pattern in writing.

**Configuration promotion per country.** Each country's configuration is a versioned bundle (`CFG-<country>-vN`, 3.2). Promotion follows the same path as code:

```mermaid
flowchart LR
    A["Edit the bundle in the dev back office"] --> B["Export CFG-country-vN as JSON with a hash"]
    B --> C["Import to staging"]
    C --> D["UAT by the country team on synthetic cases"]
    D --> E{"Diff reviewed and signed by two administrators?"}
    E -- "No" --> A
    E -- "Yes" --> F["Import to production in the deploy window"]
    F --> G["AL-40 fires and the lead acknowledges it"]
    G --> H["Smoke case in production. Version shown on the Country dashboard"]
```

Rules: the import shows a field-by-field diff before it applies; a bundle is imported whole, never edited field by field in production except through RB-33; legal texts and the locked scope statement in a bundle still need the lawyer's and insurer's recorded approval (FR-ADM-004); bank details and money-affecting values in a bundle need a second administrator (FR-ADM-003, FR-ADM-005); the copy-and-edit step for a new country is FR-CTY-004. A CI test fails any code change that hard-codes a country name, currency code, holiday or phone prefix outside the configuration layer (NFR-MNT-02).

**Feature flags per country and per line.** See 2.6. A new country goes live with every line off. Lines are turned on one at a time as that country's partners and licences arrive.

**Support hours and time zones.** Each live country has a Tier 1 team in its own time zone with the hours in 6.4. Ghana Tier 1 covers overflow for every country during Ghana hours. Bank working hours, holiday calendars and "working day" deadlines are evaluated per country, so AL-08, AL-09, AL-10, AL-58, AL-59, AL-62, SLO-08 to SLO-10 and SLO-27 use the country's bank calendar, not Ghana's.

**On call.** Engineering on call stays one rotation for one platform. When a country east of Ghana goes live, the P2 paging window (6.2) is widened to start at 07:00 local time in the easternmost live country: 06:00 GMT for Nigeria, 04:00 GMT for Kenya `[TO VERIFY]` whether the team accepts that or the window is held at 06:00 GMT with P2 alerts queued until then. SEV1 pages at any hour in any country, as now. The load limit in 6.2 still applies: more than 2 out-of-hours pages in a week means work to remove the cause, and if a second country keeps breaking the limit, the founder decides on a fourth engineer or a follow-the-sun support contract `[TO VERIFY]`. The daily check adds one line per country: reconciliation, pending instructions, receipts outstanding, unconfirmed visits, calendar coverage.

**Vendor contacts per country.** Every live country has its own set for IF-01 (bank), IF-02 (payment provider), IF-03 (identity), IF-07 (SMS and WhatsApp), IF-10 (institutions) and IF-11 (insurer), plus its data protection regulator, emergency services numbers and licence bodies. They are kept in the contact list (6.6) with a country column and in `ops/vendors/<code>.md`. A country's vendor outage follows RB-22 with that country's fallbacks. Haily itself moves no money across borders (C-12): the client pays the partner bank or a licensed provider in the country concerned.

**Holiday calendars.** One per country, maintained a year ahead by an administrator (FR-CTY-001, C3). They drive working-day deadlines, bank hours, reminders, the no-deploy days in 5.1 (the union of every live country's holidays) and the maintenance window check. AL-42 fires when a live country's calendar covers less than 90 days ahead.

**What stays single.** One pipeline, one set of images, one SLO catalogue (measured per country from SLO-21), one incident process, one audit log design, one data classification, one contact list. A country is never a fork.

---

## 3. Branching, versioning and change compatibility

### 3.1 Trunk-based development

- One monorepo holds the backend (`api/`), the web apps (`web/portal`, `web/backoffice`), the two React Native apps with shared packages and native modules (`mobile/apps/client`, `mobile/apps/field`, `mobile/packages`, `mobile/native`), infrastructure (`infra/`), and shared contracts (`contracts/`: OpenAPI specification, release instruction schema, event schemas).
- `main` is the trunk. It is always releasable.
- Developers use short-lived branches (less than 2 working days) and merge through pull requests.
- Every pull request needs one approving review from a person who is not the author, and green CI.
- Changes to the paths in 5.5 (high-risk paths) need two approving reviews, one of them the product and engineering lead. A `CODEOWNERS` file enforces this.
- Branch protection on `main`: no force pushes, no direct pushes, linear history, signed commits `[TO VERIFY]`.
- Unfinished features merge behind a feature flag that is off.
- Release candidates are tags on `main`, not long-lived release branches. A hotfix branch is cut from the production tag only when `main` holds unreleased changes that cannot ship (5.3).

### 3.2 Semantic versioning

| Artefact | Version format | Bumped when |
|---|---|---|
| Platform release (API, workers, web apps together) | `MAJOR.MINOR.PATCH`, for example `1.4.2` | MAJOR: a breaking change to a public API or the release instruction format. MINOR: a new feature or a backward-compatible change. PATCH: fixes only |
| Container images | Tagged with the Git commit SHA and the platform version; deployed by digest | Every build |
| Partner API | URL major version, `/partner/v1/` | Breaking change only |
| Client API (used by the web apps and both mobile apps) | URL major version, `/v1/` (document 02); additive changes within a major version | Breaking change only |
| Release instruction format | `RI-<bank>-vN`, held in `contracts/` | Any change to fields, order, encoding or signature (5.7) |
| Mobile apps (Haily, Haily Field) | `MAJOR.MINOR.PATCH` per app, the same on iOS and Android; build number (iOS `CFBundleVersion`, Android `versionCode`) an increasing integer | Every store upload |
| Over-the-air JavaScript bundle | `<app version>+ota.N`, valid for one native build only | Every over-the-air update (4.10) |
| Report template, scope statement, case templates | Versioned in the database (FR-ADM-001, FR-ADM-004) | Business change, through the back office, not through a deploy |
| Country configuration bundle | `CFG-<country>-vN`, exported from the database with a hash (2.7) | Any promoted change to a country's configuration (RB-33). Old versions are kept for rollback |

The platform version is shown in the back office footer and in every API response header (`X-Haily-Version`).

### 3.3 Database migrations

The database holds escrow state, audit chains and evidence records. Migrations are treated as high-risk changes.

Rules:

1. **Expand, then contract.** A change that removes or renames anything happens over at least two releases. Release N adds the new column or table and writes to both. Release N+1 reads the new one. Release N+2 removes the old one once nothing reads it.
2. **Backward compatible.** Every migration must work with the code version currently running in production, because the migration runs before the new code takes traffic and the old code keeps running during a blue/green switch.
3. **Reversible.** Every Django migration has a tested reverse. A migration that cannot be reversed (for example, dropping a column with data) is allowed only in a contract step, after a fresh snapshot, with the change advisory's agreement (5.5).
4. **No long locks.** Migrations set `lock_timeout` (5 seconds) and `statement_timeout` (assumption: 60 seconds). Indexes are created concurrently. Large backfills run as batched Celery jobs after the deploy, not inside the migration.
5. **Audit and evidence tables are append-only.** Migrations never update or delete rows in the audit log or evidence record tables. A migration linter in CI fails any migration that touches them with `UPDATE`, `DELETE` or `TRUNCATE`.
6. **Tested on a copy.** In staging, each migration runs against a synthetic database sized at the NFR-SCL-01 volume (2,000 open cases, 500 active projects, 20,000 listings) and its run time is recorded in the release record.
7. **Separate step.** Migrations run as a one-off ECS task in the pipeline before the new service version starts (4.6). The deploy stops if the migration fails.
8. **Snapshot first.** The pipeline takes a manual RDS snapshot before any migration that the linter marks as destructive or that touches escrow, release instruction, evidence or audit tables.

### 3.4 API versioning and deprecation

| Topic | Policy |
|---|---|
| Additive changes | New fields, endpoints and optional parameters may be added at any time. Clients must ignore unknown fields |
| Breaking changes | Only in a new major version (`/v2/`). The old version runs in parallel |
| Client API deprecation | The old major version stays at least until every supported app version on both platforms (3.5) has moved off it, and at least 90 days `[TO VERIFY]` |
| Partner API deprecation | At least 6 months' written notice `[TO VERIFY]` to each partner, or the period in the partner contract if longer |
| Deprecation signals | `Deprecation` and `Sunset` HTTP headers; a notice in the partner portal and by email; usage of the old version tracked on the integrations dashboard |
| Contracts | The OpenAPI specification in `contracts/` is the source of truth. CI fails if the code and the specification disagree, or if a change to a published version is breaking (4.3) |
| Release instruction format | Never changed without the bank's written agreement and a parallel test (5.7). Old and new formats are not both active for one bank at once |

### 3.5 Mobile app version support window (R2)

Applies to both apps, Haily and Haily Field, on iOS and Android (02 ADR-22, 8.10).

| Topic | Policy |
|---|---|
| Supported versions | The latest version and the one before it, per app and platform. Older versions are supported for 60 days after a new release `[TO VERIFY]` |
| Minimum version | The API serves `min_app_version` per app and platform (`/v1/app-config`) and checks the `Tenmina-App` header on every call. An older app shows a plain-language "Please update" screen with the store link (FR-APP-006). Haily Field stops new capture but keeps and uploads any queued evidence first |
| Raising the minimum | Two administrators (RB-39). Only after the new version is fully rolled out on that store and approved, and never on a Friday or before a holiday (5.1) |
| Forced update | Used for security fixes, signature format changes, attestation changes and device key changes. Queued evidence is never deleted by a forced update |
| Queue compatibility | The server accepts uploads of items captured before the minimum was raised for 30 days after the raise `[TO VERIFY]`, so a contractor offline for days does not lose work. Items captured more than 7 days before upload carry the time-gap flag (02 section 8.7) |
| OS support | Android 8.0 or later and iOS 15 or later `[TO VERIFY]` (C3). Reviewed every six months against the share of active users per launch country; the minimum OS moves only while at least 95% stay supported (NFR-STORE-02). Store rules on target SDK levels may force earlier moves `[TO VERIFY]` |
| Device key format | Versioned. A change to the signature format needs a new app version, a server that accepts both formats for the support window, and an entry in the change advisory |

---

## 4. CI/CD pipeline

### 4.1 Tooling

| Purpose | Tool (candidate unless stated) |
|---|---|
| Source control and CI/CD | GitHub and GitHub Actions (fixed decision) |
| Infrastructure as code | Terraform (fixed decision), with `tflint` and an IaC policy scanner (Checkov or similar) |
| Python quality | `ruff` (lint and format), `mypy` (types), `pytest` with coverage |
| TypeScript quality | ESLint, `tsc`, Vitest or Jest |
| Mobile quality | ESLint, `tsc` and Jest for the React Native apps; `ktlint` and JUnit for Android native modules; SwiftLint and XCTest for iOS native modules; end-to-end tests on Android emulators and iOS simulators with Detox or Maestro `[TO VERIFY]` |
| Mobile build and signing | EAS Build, or fastlane on GitHub-hosted macOS runners `[TO VERIFY]` (02 TQ-23); builds both apps for both platforms from the tagged commit |
| Over-the-air updates | EAS Update or an equivalent service `[TO VERIFY]`, only under the policy in 4.10 |
| Static application security testing (SAST) | Semgrep and Bandit for Python; CodeQL for Python, TypeScript and the Android and iOS native module code `[TO VERIFY]` licence terms |
| Secret scanning | GitHub secret scanning plus `gitleaks` in CI |
| Dependency scanning | `pip-audit`, `npm audit`, Gradle and CocoaPods or Swift package checks; Dependabot for update pull requests |
| Container scanning | Trivy, plus Amazon ECR enhanced scanning |
| Contract tests | OpenAPI diff for breaking changes; schema tests against the specification (Schemathesis or similar); release instruction format tests against `contracts/` samples |
| End-to-end tests | Playwright against staging |
| Dynamic application security testing (DAST) | OWASP ZAP baseline scan against staging; authenticated full scan weekly |
| Accessibility | axe-core in Playwright; Lighthouse accessibility score |
| Performance smoke | k6 API smoke; Lighthouse CI with 3G throttling (1.6 Mbps, 300 ms) for NFR-PERF-01 and NFR-PERF-02 |
| Artefact signing and provenance | Sigstore `cosign` keyless signing from GitHub Actions; build provenance attestation (SLSA level 2 or higher target) |
| Deployment | ECS blue/green through AWS CodeDeploy, with CloudWatch alarm rollback |

### 4.2 Pipeline overview

```mermaid
flowchart LR
    PR["Pull request"] --> L["Lint, format, types"]
    L --> U["Unit tests and coverage"]
    U --> S["SAST and secret scan"]
    S --> D["Dependency scan"]
    D --> M["Merge to main"]
    M --> B["Build images and web bundles"]
    B --> C["Container scan"]
    C --> SG["Sign image and attach provenance"]
    SG --> I["Integration tests with PostgreSQL, PostGIS and Redis"]
    I --> K["Contract tests: OpenAPI and release instruction format"]
    K --> DEV["Deploy to dev"]
    DEV --> RC{"Release candidate tag?"}
    RC -- "No" --> END1["Stop: stays on dev"]
    RC -- "Yes" --> STG["Deploy to staging with migration step"]
    STG --> E2E["E2E tests"]
    E2E --> DAST["DAST scan"]
    DAST --> A11Y["Accessibility checks"]
    A11Y --> PERF["Performance smoke"]
    PERF --> GNG{"Go or no-go with document 05 acceptance"}
    GNG -- "No-go" --> FIX["Fix and new candidate"]
    GNG -- "Go" --> APP["Two-person approval"]
    APP --> SNAP["Pre-deploy snapshot if migration is risky"]
    SNAP --> MIG["Run migration task in production"]
    MIG --> BG["Blue/green deploy on ECS"]
    BG --> HC{"Health checks and alarms green?"}
    HC -- "No" --> RB["Automatic rollback to blue"]
    HC -- "Yes" --> VER["Post-deploy verification"]
    VER --> DONE["Release recorded and notes published"]
```

### 4.3 Stages and quality gates

| Stage | Runs on | What it does | Fails the build when |
|---|---|---|---|
| 1. Lint and types | Every push | `ruff`, `mypy`, ESLint, `tsc`, `ktlint`, SwiftLint, Terraform `fmt` and `validate`, migration linter, country constant check (2.7) | Any error |
| 2. Unit tests | Every push | Backend, web and mobile unit tests (both apps, and native modules on both platforms); business rule tests for RUL-01 to RUL-25 | Any failure; backend line coverage below 80% (NFR-MNT-01); any rule in B7 of document 01 without a tagged test |
| 3. SAST and secret scan | Every push | Semgrep, Bandit, CodeQL, gitleaks | Any new high or critical finding; any secret |
| 4. Dependency scan | Every push and nightly | `pip-audit`, `npm audit`, Gradle and CocoaPods checks; licence check | A known exploitable high or critical vulnerability without a recorded exception (12.3) |
| 5. IaC scan | Pull requests touching `infra/` | `tflint`, Checkov, `terraform plan` posted to the pull request | Any high finding; a plan that deletes a stateful resource (RDS, evidence bucket, KMS key) without the `allow-destroy` label approved by the lead |
| 6. Build | Merge to `main` | Docker images for `api`, `worker`, `portal`, `backoffice`; one image per service, built once and promoted unchanged | Build error |
| 7. Container scan | After build | Trivy scan of each image | Critical or high fixable vulnerability in the OS or language packages |
| 8. Sign and attest | After scan | `cosign` signature and provenance attestation pushed to ECR next to the image; software bill of materials (SBOM) generated and stored | Signing fails |
| 9. Integration | After build | API tests against real PostgreSQL 16 + PostGIS 3 and Redis 7 containers; Celery tasks; S3 against LocalStack; malware scan with EICAR | Any failure |
| 10. Contract | After build | OpenAPI breaking-change diff; schema tests; release instruction samples generated and compared with the agreed bank samples byte for byte where the format allows; partner API consumer tests (R2); institution and insurer file formats against `contracts/` samples (R2) | Any breaking change without a major version; any change to release instruction output without a format version bump |
| 11. Deploy to dev | After stage 10 | Automatic | Deploy fails |
| 12. E2E on staging | Release candidate | Playwright journeys J-01, J-02, J-08, J-09 (R1) and J-03 to J-07, J-10 to J-12 (R2) with synthetic data, in each configured country; feature flags on and off, including a line on in one country and off in another | Any failure in a Must journey |
| 13. DAST | Release candidate | ZAP baseline on portal, back office and API | New high or medium finding not triaged |
| 14. Accessibility | Release candidate | axe-core on key pages; WCAG 2.2 AA checks (NFR-A11Y-01) | Any serious or critical axe violation on a key page |
| 15. Performance smoke | Release candidate | k6 at 10 times the expected R1 load `[TO VERIFY]` for 5 minutes; Lighthouse CI on 3G profile | API p95 reads over 500 ms or writes over 1 second (NFR-PERF-03); page useful content over 3 seconds at p75 (NFR-PERF-01); initial transfer over 500 KB (NFR-PERF-02); overlay check over 30 seconds (NFR-PERF-04) |
| 16. Production deploy | After go decision | Two-person approval, migration task, blue/green deploy | See 4.6 |

Time budget: stages 1 to 5 under 10 minutes for a normal pull request, so developers keep merging small changes.

### 4.4 Artefact signing and provenance

- Images are built once, signed once, and promoted by digest through dev, staging and production. Production never builds code.
- ECR repositories use immutable tags.
- The production deploy role verifies the `cosign` signature and the provenance attestation before it registers a task definition. An unsigned image, or one built outside the `main` workflow, is refused.
- The SBOM for each release is kept for the life of the release plus 2 years `[TO VERIFY]`, so a new vulnerability can be traced to affected releases.
- GitHub Actions use pinned commit SHAs for third-party actions. CI authenticates to AWS with OpenID Connect and short-lived roles. There are no long-lived AWS keys in GitHub.
- Web bundles are uploaded to S3 with content hashes in file names; the HTML is served by the Next.js servers and never cached at the edge for authenticated pages.

### 4.5 Approvals

| Change | Approvals needed |
|---|---|
| Pull request, normal code | One reviewer who is not the author |
| Pull request touching high-risk paths (5.5) | Two reviewers, one of them the lead; change advisory record |
| Deploy to dev | None (automatic) |
| Deploy to staging | None (automatic for a release candidate tag) |
| Deploy to production | Two people: the person who starts the deploy and a second approver who is not the author of any change in the release. GitHub environment protection enforces this. In a three-person team, if all three authored changes, the founder approves as the second person after reading the release notes and the go/no-go record |
| Terraform apply to production | Same as a production deploy; the plan output is attached to the approval |
| Mobile store submission and production release, on each store | Two people (4.8) |
| Over-the-air update to production | Two people (4.10) |
| Raise the minimum app version | Two administrators (3.5, RB-39) |
| Feature flag safety switch-on | Two administrators (2.6) |

### 4.6 Deployment strategy

The backend and web apps use **blue/green deployment on ECS through AWS CodeDeploy**.

1. The pipeline registers new task definitions for `api`, `portal` and `backoffice` with the new image digests.
2. The migration task runs (3.3). If it fails, the deploy stops and nothing switches.
3. CodeDeploy starts the green task set next to blue. Green must pass the load balancer health checks (`/healthz` for liveness; `/readyz` checks the database, Redis, S3 and KMS reachability).
4. A test listener on the load balancer sends the post-deploy smoke tests to green before any user traffic.
5. Traffic shifts in steps: 10% for 10 minutes, then 100% (`Linear` or `Canary` configuration `[TO VERIFY]` after first use).
6. During the shift and for 15 minutes after, CloudWatch alarms on the green target group watch: 5xx rate over 2%, p95 latency over twice the SLO, failed health checks, and a spike in release instruction errors. Any alarm triggers **automatic rollback** to blue.
7. Blue is kept for 60 minutes after the full shift so a manual rollback (RB-02) is a traffic switch, not a redeploy.

With a pattern B country (2.7), the production stage deploys to Ghana first and to the country stack after Ghana's 30-minute verification, under the same two-person approval. A failure in one stack rolls back that stack only. Both stacks run the same image digest; a country is never left on an older version for more than one release.

Celery workers and beat use a **rolling deployment**:

- Workers are drained with a warm shutdown (`SIGTERM`, wait for running tasks up to 5 minutes) before old tasks stop.
- `beat` is replaced with a stop-then-start so two schedulers never run together.
- Tasks are idempotent, so a task retried on the new version after a stop does no harm. The release instruction task uses an idempotency key per instruction, so it cannot send twice (5.7).
- The `worker-integrations` queue (which sends release instructions) is paused for the deploy window by switching the `escrow.instructions_paused` flag on for the duration of the worker roll, then off again. Approved instructions wait and are sent after the roll. The step is skipped when no instruction is pending.

### 4.7 Database migration step in production

| Step | Action |
|---|---|
| 1 | The pipeline checks the migration plan (`manage.py migrate --plan`) matches what ran in staging |
| 2 | If the linter marks a migration as risky, the pipeline takes a manual RDS snapshot named `pre-<version>` and waits for it to finish |
| 3 | A one-off ECS task with the new image runs `manage.py migrate` as the `tenmina_migrate` database role (the only role with DDL rights, document 02), with the lock and statement timeouts in 3.3 |
| 4 | The task writes its result and run time to the release record and the audit log |
| 5 | If it fails, the pipeline stops. The on-call engineer follows RB-23 |

### 4.8 Mobile release pipeline, both apps on both stores (R2)

Both apps, Haily and Haily Field, are built for iOS and Android from one tagged commit (02 ADR-22). Each app is released on each store separately, so a store problem never blocks the other store. Store review time is part of the release calendar (5.1, C-14).

| Step | iOS (App Store) | Android (Google Play) | Gate |
|---|---|---|---|
| 1. Build | CI builds the `.ipa` for each app on a macOS runner (EAS Build or fastlane `[TO VERIFY]`) | CI builds the `.aab` for each app; R8 shrinking on | Unit, native module and end-to-end tests pass; download size under 30 MB and cold start under 3 s on the reference devices (NFR-PERF-05); privacy disclosures regenerated and unchanged, or the change reviewed (NFR-STORE-01) |
| 2. Sign | Apple distribution certificate and provisioning profile, read only by the release workflow role | Play upload key, read only by the release workflow role; Google re-signs with the app signing key | Key custody below |
| 3. Internal test | Upload to **TestFlight**, internal testers (Haily staff devices) | Upload to the **internal testing** track | Smoke test against staging: sign-in, capture, offline queue, signature, upload, push, deletion, minimum-version screen (document 05 TC-STORE-01, TC-STORE-02) |
| 4. Wider test | TestFlight external testers: pilot contractors, inspectors, carers and clients `[TO VERIFY]` group sizes. External testing needs Apple's beta review | **Closed testing** track with the same pilot groups | At least 3 working days; crash-free sessions at least 99% `[TO VERIFY]`; no evidence upload regression on the dashboard |
| 5. Submit for review | Submit to **App Store review** with review notes, the demo account (02 section 8.10) and any changed privacy label | Submit the production release for **Play review**, with the Data safety form and the financial features declaration current | Two-person approval of the submission; store review checklist done (document 05 TC-STORE-03) |
| 6. Release | **Phased release** over 7 days on Apple's standard schedule (about 1%, 2%, 5%, 10%, 20%, 50%, 100% of automatic updates) | **Staged rollout**: 5% → 20% → 50% → 100%, at least 24 hours per step | Two-person approval to release once approved. Start Monday to Wednesday (5.1) |
| 7. Watch | Crash-free sessions, hangs, upload success (SLO-07), signature and attestation failures (AL-17, AL-45), ratings (AL-44) | Crash-free sessions, ANR rate, the same upload, signature, attestation and rating checks | A breach pauses the phased release or halts the staged rollout (RB-19, RB-36) |
| 8. Minimum version | Raise `min_app_version` for iOS only after 100% release and the support window in 3.5 (RB-39) | The same for Android | Two administrators |

**Store review lead time.** Submit at least 5 working days `[TO VERIFY]` before the planned release date. The first submission rehearsal (document 04 EN-75) measures the real time for each store and replaces this figure. Release dates in the calendar count from approval, not from submission. Before R2 go-live the roadmap holds a month of buffer for each app's first approval (document 04 section 3.1).

**Expedited review.** For a fix to a SEV1 or SEV2 that needs a new build (for example lost evidence, a broken signature, a security flaw), the release manager requests Apple's expedited review with a short factual reason, and submits to Google Play at once (Play review times vary `[TO VERIFY]`). Meanwhile server-side measures limit harm: feature flags, the minimum version, a capture stop for the faulty version (RB-36). Expedited review is a request, never a promise; the incident plan must not depend on it.

**Halt and rollback.** Neither store can roll users back to an older build. On the App Store, pause the phased release (users who already updated keep the version); in an emergency remove the version or the app from sale for new installs (RB-36). On Google Play, halt the staged rollout (RB-19); in an emergency unpublish or roll out a fixed build with a higher version code. The fix is always a new build with a higher build number through steps 1 to 6, using expedited review where justified.

**Signing key, certificate and credential custody.**

| Key or credential | Where it is held | Who can use it | Backup and break-glass |
|---|---|---|---|
| Google Play app signing key | Google Play App Signing (held by Google) | Google Play only | Managed by Google |
| Play upload key | Encrypted keystore in AWS Secrets Manager in `tenmina-shared`, read only by the mobile release workflow role | The pipeline. No person uses it day to day | Two encrypted offline copies on hardware-encrypted USB drives in two separate locked places, one held by the founder and one by the lead `[TO VERIFY]` locations |
| Apple distribution certificate and private key, provisioning profiles | Secrets Manager in `tenmina-shared` (or the build service's credential store `[TO VERIFY]`), read only by the release workflow role. The certificate expires yearly | The pipeline | Re-issued from the Apple Developer account by the account holder or an admin; two offline encrypted copies of the private key as for the upload key |
| App Store Connect API key (for uploads and phased release control) | Secrets Manager, release workflow role only; role limited to app management | The pipeline | Revoked and re-issued in App Store Connect (RB-38) |
| APNs authentication key (`.p8`) | Secrets Manager, read only by `worker-integrations` (02 section 10.5) | Push sending only | Revoked and re-created in the Apple Developer account (RB-37) |
| FCM service account key | Secrets Manager, read only by `worker-integrations` | Push sending only | Rotated in the Firebase project (RB-37) |
| Apple Developer and App Store Connect accounts | Organisation account in Haily's name. Account holder: the founder. Admin: the lead. App manager: the release manager. Hardware-key two-step sign-in for everyone | As listed | Founder holds the account holder role and the recovery details; reviewed quarterly (12.1) |
| Google Play Console account | Organisation account in Haily's name. Owner: the founder. Admin: the lead. Release manager role for one developer. Hardware-key two-step sign-in | As listed | Founder holds a sealed break-glass account |

Two people are needed for every production submission and release on either store (4.5). No person signs a build on a laptop. If the Play upload key is lost or exposed, the lead asks Google Play to reset it (RB-38); users are not affected because the app signing key does not change. If the Apple distribution certificate is exposed, it is revoked and re-issued (RB-38); apps already installed from the App Store keep working `[TO VERIFY]`.

**Store-only distribution.** Haily Field accepts registrations only from store builds (02 section 8.2). There is no side-loaded or direct APK route for field users. Internal staff test only through TestFlight and the Play testing tracks.

### 4.9 Infrastructure pipeline

- Terraform runs from GitHub Actions only, with one workspace per environment.
- Pull requests show the plan. The apply job uses the saved plan file, so what was reviewed is what is applied.
- Stateful resources (RDS, evidence bucket, KMS keys, backup vaults) carry `prevent_destroy`. Deleting one needs a separate, approved pull request that removes the protection first.
- State is encrypted, versioned and locked. State bucket access is limited to the CI role and break-glass.

### 4.10 Over-the-air JavaScript updates (R2)

React Native allows the JavaScript bundle to be updated without a store release. Haily uses this narrowly, within both stores' rules `[TO VERIFY]` against the current App Store Review Guidelines and Google Play policies before first use (02 TQ-23).

| Rule | Policy |
|---|---|
| Allowed | Fixes to text, layout, screens and client-side bugs that change no native code and no permission, and keep the app's purpose as reviewed |
| Never over the air | Anything that changes money, approval, evidence capture, signing, attestation, the offline queue format, account deletion, fee payment, data collected (which would change the privacy disclosures), or the app's main purpose. These ship only as a store release through 4.8 `[TO VERIFY]` that the list matches both stores' rules |
| Scope | An update targets one native build (`<app version>+ota.N`). It never reaches an app below the minimum version |
| Approval | Two people, as a production deploy (4.5), with document 05 smoke tests run on both platforms against the update first |
| Rollout | To staff first, then 10% of users for 24 hours, then all `[TO VERIFY]` the tool's support for staged updates |
| Rollback | The previous bundle is re-published at once; the app falls back to the embedded bundle if an update fails to load |
| Record | Every update is in the release record with its bundle hash and the store build it applies to |

---

## 5. Release procedures

### 5.1 Release calendar and cadence

| Item | Rule (assumption) |
|---|---|
| Production deploy cadence | Weekly, plus hotfixes. Smaller and more frequent is safer than large and rare |
| Deploy days | Tuesday to Thursday |
| Deploy window | 10:00 to 14:00 Ghana time (GMT). This is after the Accra office opens, before UK afternoon peak and before US East Coast morning. For a second country the window is also checked against its local hours and bank cut-off (2.7) |
| No deploys | Fridays, weekends, public holidays in any live country and the day before one (from each country's holiday calendar, 2.7), and 15 December to 5 January except hotfixes `[TO VERIFY]` |
| High-risk changes (5.5) | Tuesday or Wednesday only, so there are working days left to watch them |
| Release instruction format changes | On a date agreed in writing with the bank (5.7) |
| Mobile apps (both stores) | Every 2 to 4 weeks once R2 is live. Submission at least 5 working days `[TO VERIFY]` before the planned release date (4.8). Phased release and staged rollout start Monday to Wednesday so the steps land on working days. The calendar shows each submission, expected approval, release start and the date the minimum version may be raised |
| Store review buffer before R2 go-live | One month before each app's first production release (document 04 section 3.1, M-38, M-39) |
| Planned maintenance needing downtime | Saturday 22:00 to 02:00 GMT `[TO VERIFY]`, announced at least 5 working days ahead (5.8). NFR-AVL-01 allows at most 4 hours a month announced 48 hours ahead; Haily holds itself to the longer notice. The cap is counted per country once a second country is live (SLO-21), and the window must fall outside every live country's bank hours |
| Release calendar | A shared calendar owned by the lead shows planned releases, freezes, bank dates and pen test windows |

### 5.2 Release checklist

The release manager is whoever starts the deploy. The release record is a GitHub release entry with the checklist attached.

**Pre-release (staging, the day before or earlier)**

- [ ] Release candidate tag created on `main`; release notes drafted (5.6).
- [ ] All pipeline stages 1 to 15 green for the candidate image digests.
- [ ] Document 05 test results attached: `TC-…` cases for changed requirements passed; `UAT-nn` scenarios signed off where the release touches a client or staff journey.
- [ ] No open critical or high defects (document 01, C9).
- [ ] Migrations run in staging; run time recorded; reverse migration tested.
- [ ] Feature flag changes listed with owners, including per-country values (2.6).
- [ ] Country configuration bundle changes listed with versions, diffs and approvals (RB-33).
- [ ] High-risk change? If yes, change advisory record approved (5.5).
- [ ] Release instruction output unchanged, or bank agreement attached (5.7).
- [ ] Runbook or alert changes merged with the release.
- [ ] Client communication drafted if there is any downtime or visible change (5.8).
- [ ] Mobile release only: both apps' store submissions approved for the exact builds tested; privacy labels and Data safety forms match the data catalogue; review notes and demo account current; phased release and staged rollout plan and halt owner named; minimum version decision recorded (3.5, 4.8).

**Go/no-go (on the day, before approval)**

| Question | Who answers |
|---|---|
| Are document 05 acceptance results complete and passed for this release? | Release manager |
| Is anything else changing today (vendor maintenance, bank holiday, pen test)? | Release manager |
| Is production healthy now (no open SEV1 or SEV2, error budget not exhausted, 7.3)? | On-call engineer |
| Are there approved release instructions waiting to be sent? If yes, send or pause them first | Operations lead |
| Is the second approver available for the next 2 hours? | Second approver |

Any "no" means no-go. The decision is recorded in the release record.

**Deploy**

- [ ] Second person approves in GitHub.
- [ ] Pipeline runs the migration and blue/green deploy (4.6, 4.7).
- [ ] Release manager watches the "Deploy" dashboard during the traffic shift.

**Verify (within 30 minutes)**

- [ ] Automated post-deploy smoke tests passed.
- [ ] Manual checks: sign in to portal and back office; open a synthetic case in production marked as internal test `[TO VERIFY]` whether a production test tenant is allowed; check an evidence signed link opens; check the version header.
- [ ] Error rate and latency within SLO on the dashboard for 30 minutes.
- [ ] Celery queues draining; no new failed jobs.
- [ ] If `escrow.instructions_paused` was used, it is off again and pending instructions have been sent.

**Communicate**

- [ ] Release notes published to staff (5.6).
- [ ] Client-facing changes announced if any.
- [ ] Release record closed with the outcome.

### 5.3 Hotfix procedure

A hotfix is a fix that cannot wait for the next weekly release because it causes or risks a SEV1 or SEV2 (9.1). RB-03 has the steps.

- Fix on `main` first if `main` is releasable. If `main` has unreleased changes that cannot ship, cut `hotfix/<version>` from the production tag, fix there, and merge the fix back to `main` the same day.
- The full pipeline still runs. Stages 13 to 15 may be cut to the smoke subset if the incident commander agrees in writing. Stages 1 to 10 are never skipped.
- Two-person approval still applies. Out of hours, the second approver may approve by phone and confirm in GitHub when they reach a laptop `[TO VERIFY]` whether the GitHub mobile app is enough.
- A hotfix to a high-risk path still needs the change advisory, which may meet by phone in 15 minutes.
- Every hotfix is reviewed at the next post-incident review.

### 5.4 Rollback procedure

| Situation | Action | Runbook |
|---|---|---|
| Health or alarm failure during the traffic shift | Automatic rollback by CodeDeploy | None needed; on-call checks the result |
| Problem found within 60 minutes after the shift | Manual traffic switch back to blue | RB-02 |
| Problem found after blue is gone | Redeploy the previous signed image digest through the pipeline | RB-02 |
| A migration caused the problem | Run the reverse migration if safe; otherwise roll forward with a fix. Never restore the database just to undo a migration if data was written since, unless the incident commander and the lead agree | RB-23, RB-04 |
| Feature behaviour is the problem | Switch the feature flag off | 2.6 |
| App problem on Google Play | Halt the staged rollout; release a fixed version with a higher `versionCode` (Play cannot roll back to a lower version code) | RB-19, RB-36 |
| App problem on the App Store | Pause the phased release; in an emergency remove the version from sale; fixed build through expedited review | RB-36 |
| JavaScript-only fault after an over-the-air update | Re-publish the previous bundle (4.10) | 4.10 |

Rule: code rolls back; data rolls forward. The audit log and evidence store are never rolled back.

### 5.5 Change advisory for high-risk changes

In a three-person team, a formal board is too heavy. The change advisory is a short, written review by two people, recorded in the pull request.

**What counts as high risk**

| Area | Examples | Paths (indicative) |
|---|---|---|
| Escrow release | Release conditions logic, approval rules, release instruction generation, signing, sending, bank confirmation, statement import matching | `api/escrow/`, `contracts/release-instruction/` |
| Evidence | Upload, hashing, storage class, Object Lock settings, replication, signed links, malware scanning, device signature verification | `api/evidence/`, `infra/modules/evidence/` |
| Audit | Audit write path, hash chain, retention, search access | `api/audit/` |
| Report hashing | PDF generation, hash computation, verification endpoint, locked scope statement | `api/reports/` |
| Permissions | Roles, object-level access, MFA, session rules, partner consent checks | `api/accounts/`, `api/permissions/` |
| Money-adjacent | Fee payments, refunds, reconciliation | `api/payments/` |
| Payee verification | Account-name matching (FR-ESC-015), institution, agency and vendor verification status, payee bank details | `api/payees/`, `api/fee/` |
| Family and property lines money paths | Amount held at the bank and running statement (FR-ESC-014), carer and agent payment rules (RUL-23), rent matching (RUL-24), premium routing (RUL-25) | `api/fee/`, `api/care/`, `api/pmg/`, `api/tsk/`, `api/ins/` |
| Country configuration | Bundle import, data location settings, country scoping of access, holiday calendars | `api/countries/`, `api/permissions/` |
| Data protection | Retention jobs, anonymisation, exports, data subject requests, legal holds | `api/dpr/` |
| Infrastructure | KMS keys, IAM, network, backup and replication settings, WAF rules | `infra/` |
| Mobile | Device key handling, signature format, attestation, capture restrictions, offline queue format, account deletion, fee payment route | `mobile/native/*/evidence/`, `mobile/packages/queue/`, `mobile/apps/*/account/`, `mobile/apps/client/payments/` |

**What the change advisory record holds**

1. What changes and why.
2. Which rules and requirements it touches (`RUL-`, `FR-`).
3. Test evidence from document 05 (`TC-…`).
4. Rollback plan, and whether data changes can be undone.
5. Effect on the bank, partners or clients.
6. Approval by the lead and one other person who did not write the change. For changes to release instruction generation or report hashing, the founder also approves.

### 5.6 Release notes

| Audience | Content | Channel |
|---|---|---|
| Engineering | Full list of merged pull requests, migrations, flags, image digests | GitHub release |
| Operations staff | What changes on their screens, new steps, known issues, in plain language | Back office "What's new" page and a short email |
| Clients | Only changes they can see, in plain English at reading age 12 (NFR-USE-02) | Portal banner or email, when relevant |
| Partner bank | Changes to the release instruction format, channel or confirmation handling | Formal letter or email to the named bank contact (5.7) |
| Partner API consumers (R2) | New fields, deprecations, sunset dates | Partner portal and email |
| Institutions and insurer partners (R2) | Changes to invoice, receipt, application or premium file formats or channels | Email to the named contact, with the notice period in the partner agreement `[TO VERIFY]` |

### 5.7 Partner bank coordination

The release instruction is the most sensitive output of the platform. Its format and channel are agreed with the bank in writing (FR-ESC-008, IF-01).

| Step | Action |
|---|---|
| 1 | Any change to the release instruction format, signature, channel, or confirmation handling is raised with the bank at least 30 days `[TO VERIFY]` before the planned date, or the notice period in the bank agreement |
| 2 | The new format gets a new version (`RI-<bank>-vN+1`) in `contracts/` with sample files |
| 3 | The bank tests the samples in its test environment, or reviews them in writing if it has no test environment `[TO VERIFY]` |
| 4 | Contract tests compare generated output to the bank-approved samples |
| 5 | Cutover date agreed in writing. On that date, pending instructions are sent before the switch, or held and regenerated in the new format with fresh two-person approval |
| 6 | The first live instruction in the new format is checked by phone with the bank before the bank acts on it |
| 7 | The bank's written confirmation of the change is stored in the escrow partner file |

The same steps apply when Haily moves from manual entry (R1) to statement files or an API (R2).

In R1, the sending channel is manual `[TO VERIFY]` with the bank: for example, a signed PDF instruction sent by a named Haily approver to a named bank mailbox, with a phone call-back to confirm. The platform generates the instruction, records both approvals, records who sent it and when, and records the bank's confirmation (FR-ESC-009).

### 5.8 Client communications for downtime

| Event | Notice | Channel | Template |
|---|---|---|---|
| Planned maintenance with downtime | 5 working days ahead, and a reminder 24 hours ahead | Portal banner, email to active clients and staff, status page | T-01 below |
| Unplanned outage over 15 minutes | Within 30 minutes of detection, updates every 60 minutes | Status page, portal banner if reachable, email to clients with active escrows or deadlines | Section 9.4 |
| Escrow releases delayed by an incident | Same day | Direct email or phone from the case manager to the affected client and seller | Section 9.4 |

A public status page `[TO VERIFY]` tool is hosted outside AWS so it stays up during an AWS outage.

**T-01 Planned maintenance notice**

> Subject: Haily planned maintenance on [day, date]
>
> We will update the Haily platform on [day, date] from [start] to [end] Ghana time (GMT). That is [start] to [end] in [client time zone].
>
> During this time you may not be able to sign in or upload documents. Your case, your documents and any money held by the bank are not affected. No payments will be released during the update.
>
> You do not need to do anything. If you have a deadline during this time, reply to this email and we will help.

---

## 6. Operations model

### 6.1 Roles

The team in R1 is assumed to be one product and engineering lead and two developers `[TO VERIFY]` (C-07), with Haily operations staff (case managers, reviewers) and the founder.

| Role | Held by | Duties |
|---|---|---|
| Service owner | Product and engineering lead | Owns this document, SLOs, error budgets, vendor technical relationships, change advisory |
| Primary on-call engineer | Rotates weekly among the lead and the two developers | Responds to pages, runs runbooks, leads SEV3 and SEV4 incidents, first incident commander for SEV1 and SEV2 until the lead takes over |
| Secondary on-call | The lead, or the founder for non-technical decisions when the lead is primary | Backup if the primary does not acknowledge; second approver for emergency deploys |
| Incident commander (SEV1, SEV2) | The lead by default; the primary on call if the lead is unreachable | Runs the incident, decides, keeps the timeline (9.2) |
| Release manager | Whoever starts a deploy | Runs the release checklist (5.2) |
| Operations lead | Senior case manager `[TO VERIFY]` | Tier 1 owner; owns client communication during incidents; enters bank confirmations and the bank's daily per-escrow figures in R1 (RB-47); watches the release clock queue (6.8); checks the daily rate comparison and answers rate queries with the reviewer (AL-62, RB-48) |
| Release approvers | Reviewers with release rights | The two-person release approval (RUL-05), and the two staff approvals of a payee change (RUL-28) and of a refund to another account in the client's name (RUL-29). They are not engineers, so engineering access does not grant release rights and release rights do not grant engineering access |
| Payment run preparer | Case managers named by the operations lead | Prepares professional payment runs, imports the bank's confirmation and resolves failed lines (6.7). Never approves a run they prepared |
| Payment run approver | Reviewers or administrators with payment rights, granted by two administrators (document 02, 6.4) | Approves runs with the second factor and uploads the file in the operating bank's portal. Never a contracted professional. Payment rights and release rights are separate grants |
| Data protection lead | Founder until a dedicated person is named `[TO VERIFY]` | Breach notifications, data subject requests, legal holds, retention sign-off |
| Security lead | Product and engineering lead | Access reviews, vulnerability management, pen tests |
| Bank relationship owner | Founder | Bank notifications and format changes, for every country's bank |
| Country lead (country 2 from month 6; country 3 from R2) | Named by the founder `[TO VERIFY]` | Tier 1 owner in that country; owns its holiday calendar, vendor contacts and manual-phase records; signs the 16.4 checklist with the lead and the founder |
| Welfare escalation owner (R2) | Operations lead; founder as backup | Takes every carer concern (AL-36) and welfare incident (9.8); decides on calling emergency services and the family |
| Institution verification owner | Operations lead | Verifies and suspends institutions, agencies and vendors (RB-27); owns the payee register |
| Registry account custodian | Operations lead; a second named case manager as backup `[TO VERIFY]` | Holds Haily's account on the Lands Commission online portal (and each later country's registry account) in Haily's name; adds and removes named staff users; keeps the two-step sign-in devices; assigns searches; never lets a runner, seller, agent or client use the account (RUL-30, 12.1, RB-44) |
| Re-check coordinator | A reviewer named by the founder, who does not prepare reports `[TO VERIFY]` | Draws the monthly random sample, assigns each re-check to a licensed professional with no link to the case, tracks results and opens an incident on a failed re-check (RUL-32, RB-46). Does not tell anyone in advance which cases were drawn |
| Insurer relationship owner (R2) | Founder | Insurer contracts, intermediary licence (C-11), premium routing tests, misrouting incidents (RB-32) |

No one person holds every key. The lead cannot approve their own release instruction (they do not hold release rights) and cannot delete evidence (Object Lock).

### 6.2 On-call arrangement for a small team

| Item | Arrangement (assumption) |
|---|---|
| Rotation | Weekly, Monday 10:00 GMT handover, across three engineers. Each person is primary about one week in three |
| Paging hours | 24 hours for SEV1. SEV2 pages between 07:00 and 23:00 GMT; outside those hours SEV2 alerts wait until 07:00 unless they affect money, evidence or a person's welfare, which always page. The window widens per 2.7 when a country east of Ghana is live |
| Response target when paged | Acknowledge within 15 minutes; working on it within 30 minutes |
| Non-paging alerts | Go to a chat channel and a ticket queue; reviewed at the 09:00 GMT daily check |
| Daily check | 15 minutes at 09:00 GMT by the primary: overnight alerts, queues, reconciliation results, backup results, pending release instructions, payee changes in cooling-off and refunds due. From country 2, one line per country: rent matching, receipts outstanding, unconfirmed visits, calendar coverage |
| Handover | Written note: open incidents, risky changes, vendor issues, pending bank confirmations |
| Load limit | If a week has more than 2 out-of-hours pages, the next sprint includes work to remove the cause |
| Compensation | Time off in lieu after any out-of-hours page `[TO VERIFY]` company policy |
| Leave | Swaps arranged a week ahead. If only two engineers are available, the lead and one developer alternate; the founder is named as secondary for escalation |
| Tool | On-call paging tool `[TO VERIFY]` (candidates: an incident tool with phone call, SMS and app push). Phone calls must work on Ghana mobile networks and on roaming |

Alerts that page must be few, real and actionable. Each paging alert is reviewed quarterly: if it fired without needing action, it is changed or removed.

### 6.3 Support tiers

| Tier | Who | Handles | Hands on to |
|---|---|---|---|
| Tier 0 | Self-service | Portal help pages, status page, plain status messages, FAQ | Tier 1 through in-case messages, email or WhatsApp |
| Tier 1 | Haily operations staff (case managers, operations lead; from country 2, each live country's own team, 2.7) | Client questions, sign-in help (not resets that bypass MFA), document requests, case status, manual bank confirmation entry, reconciliation lists, institution and invoice questions, missed-visit follow-up (RB-30), rent and errand questions, payee or bank-detail change requests that arrive by message or call (never acted on; RB-42), first look at errors seen by clients | Tier 2 by ticket; by phone to the on-call engineer for anything affecting money, evidence, data protection or many users; to the welfare escalation owner for any carer concern (9.8) |
| Tier 2 | Engineering on-call | Platform faults, data fixes through approved scripts, integration faults, security events, runbook execution | Tier 3 by vendor support channel |
| Tier 3 | Vendors and partners | AWS support, payment provider, identity provider, SMS and WhatsApp providers, satellite provider, partner bank operations desk, institution contacts, insurer partner desks, each country's equivalents | Back to Tier 2 |

Tier 1 never edits data directly in the database. Data fixes are done by engineers with a reviewed script, logged in the audit trail with a ticket reference.

### 6.4 Working hours across time zones

Ghana uses GMT (UTC+0) all year with no daylight saving. Clients are mainly in the UK, US, Canada, Germany and the Netherlands (README). The assumed second and third countries are Nigeria (WAT, UTC+1) and Kenya (EAT, UTC+3) `[TO VERIFY]` (Q-15), neither with daylight saving.

| Location | Offset from Ghana | Overlap with Ghana 08:00–18:00 |
|---|---|---|
| UK | 0 in winter, +1 in summer | Full working day |
| Germany, Netherlands | +1 in winter, +2 in summer | Most of the working day |
| US and Canada East | −5 in winter, −4 in summer | Ghana 13:00–18:00 is their morning |
| US and Canada West | −8 in winter, −7 in summer | Ghana 16:00–18:00 is their morning |

| Service | Hours (assumption) |
|---|---|
| Tier 1 client support | Monday to Friday 08:00–20:00 GMT; Saturday 09:00–14:00 GMT `[TO VERIFY]` |
| Tier 1 response target | First reply within 1 working day; within 4 working hours for clients with an active escrow or a deadline |
| Release approvals and bank instruction sending | Bank working hours `[TO VERIFY]`, typically Monday to Friday 08:30–16:00 GMT. Instructions approved after the bank cut-off are sent next bank working day |
| Tier 1 support, country 2 (R2) | Monday to Friday 08:00–18:00 local `[TO VERIFY]`; Ghana Tier 1 covers the rest of the Ghana window; the portal shows the country's hours to its clients |
| Bank instruction sending, country 2 (R2) | That country's bank working hours and holiday calendar `[TO VERIFY]` with its bank |
| Care visit welfare line (R2) | Carer concerns reach the operations lead 07:00–22:00 local every day `[TO VERIFY]`; outside those hours an urgent concern pages the founder, and the carer calls emergency services first (9.8) |
| Engineering business hours | Monday to Friday 09:00–18:00 GMT |
| Out of hours | Paging for SEV1, and SEV2 per 6.2 |

The portal shows clients the next support reply time in their own time zone.

### 6.5 Escalation paths

| Trigger | First contact | If no answer in | Next |
|---|---|---|---|
| Client reports a fault | Tier 1 | 4 working hours | On-call engineer |
| Paging alert | Primary on call | 15 minutes | Secondary on call |
| Secondary does not answer | | 15 minutes | Founder by phone |
| Suspected wrong release instruction | On-call engineer and operations lead at once | Immediately | Lead, founder, bank (RB-24) |
| Suspected data breach | On-call engineer and data protection lead at once | Immediately | Founder, lawyer (RB-18) |
| Vendor outage | On-call engineer | Per vendor | Vendor support; account manager if the outage exceeds the vendor SLA |
| Safety incident at a site | Not an engineering escalation | | Operations lead under the field safety process. The platform only records it (FR-CASE-010) |
| Carer raises an urgent health or safety concern (AL-36, R2) | Operations lead (welfare escalation owner) | Immediately | Founder; emergency services and the family per 9.8 and RB-29. Not an engineering escalation unless the alert itself failed |
| Premium, rent or purchase money found in a Haily account | Founder and operations lead at once | Immediately | Bank, insurer (RB-32, RB-31) |
| Payee account-name mismatch override attempted | Lead and operations lead at once | Immediately | Founder (RB-28) |
| Country-2 vendor outage (R2) | Country lead and on-call engineer | Per vendor | That country's vendor contacts (6.6, 15) |
| Payee or bank-detail change asked by phone, email, WhatsApp or any message | Operations lead | Same working day; at once if a release to that payee is due | Founder; bank if it looks like fraud (RB-42, 9.7) |
| Refund asked to an account that is not the source account | Operations lead | 1 working day | Founder (RB-43) |
| Search result handed over by a runner, seller or agent, or an official result that differs from one handed over | Registry account custodian | 1 working day | Founder and lawyer; SEV2 if it differs (RB-44) |
| National identity service down with report releases or payee checks due | On-call engineer and operations lead | 4 working hours | Founder; provider support (RB-45) |
| Failed re-check | Re-check coordinator and operations lead at once | Immediately | Founder; client notice and freeze (RB-46) |
| Registration refused by the registry, or a lodgement late (AL-63) | Case manager and Haily's lawyer on the case | Same day for a refusal; 2 working days for a late lodgement (assumption) | Operations lead; founder for a refusal (RB-49) |
| Change found on a watched plot (AL-64, R2) | The client's case manager | `[1 working day, TO VERIFY]` to open the incident | Operations lead; the lawyer before any action against people on the land; founder for a police report or court action (RB-50) |

### 6.6 Contact list template

The live contact list is kept in the on-call tool and in a printed copy in the office safe, not in Git, because it holds personal phone numbers. Review it monthly and after any staff change. From country 2 it carries a country column and the rows below are repeated per country. Institution contacts live in the institution record (FR-FEE-001), not here.

| Role | Name | Mobile (Ghana) | Mobile (other) | Email | Backup person | Last checked |
|---|---|---|---|---|---|---|
| Founder | | | | | | |
| Product and engineering lead | | | | | | |
| Developer 1 | | | | | | |
| Developer 2 | | | | | | |
| Operations lead | | | | | | |
| Reviewer with release rights 1 | | | | | | |
| Reviewer with release rights 2 | | | | | | |
| Data protection lead | | | | | | |
| Lawyer (data protection and contracts) | | | | | | |
| Insurer claims contact | | | | | | |
| Bank escrow operations desk | | | | | | |
| Bank relationship manager | | | | | | |
| Bank fraud and payment recall line | | | | | | |
| AWS support (case portal, plan level) | | | | | | |
| Payment provider support | | | | | | |
| Identity check provider support | | | | | | |
| SMS provider support | | | | | | |
| WhatsApp Business provider support | | | | | | |
| Satellite imagery provider support | | | | | | |
| Data Protection Commission (breach contact) | | | | | | |
| Insurer partner operations desk and claims contact (R2) | | | | | | |
| Carer panel coordinator (R2) | | | | | | |
| Emergency services numbers, Ghana `[TO VERIFY]` | | | | | | |
| Country 2 lead | | | | | | |
| Country 2 bank escrow desk and payment recall line | | | | | | |
| Country 2 payment, SMS, WhatsApp and identity providers | | | | | | |
| Country 2 data protection regulator (breach contact) | | | | | | |
| Country 2 emergency services numbers `[TO VERIFY]` | | | | | | |
| Haily's operating bank: business banking desk and bulk payments support (Q-26) | | | | | | |
| Mobile money provider for professional pay, if used `[TO VERIFY]` | | | | | | |
| Accountant (withholding tax rules and remittance, Q-25) | | | | | | |
| Lands Commission client service unit and online portal support `[TO VERIFY]` | | | | | | |
| National identity verification: National Identification Authority platform, or the licensed provider (IF-03) `[TO VERIFY]` | | | | | | |
| Re-check panel: licensed lawyers and surveyors with no link to Haily's regular cases `[TO VERIFY]` | | | | | | |
| Country 2 land registry and national identity service contacts `[TO VERIFY]` | | | | | | |
| Licensed money transfer partners: operations desk per partner and corridor (IF-15, Q-33) `[TO VERIFY]` | | | | | | |

### 6.7 Professional payment runs (FR-PRO-005 to FR-PRO-009, RUL-27)

Haily pays the lawyers, surveyors and runners it contracts (and from R2 inspectors, quantity surveyors and errand agents) from its own operating account. This is Haily's money, not client money. Nothing here touches an escrow or held funds.

| Item | Rule (assumptions until the first quarter of runs) |
|---|---|
| Schedule | One run a week per country, on Thursday. Weekly keeps accepted work inside the 10-working-day target (FR-PRO-008, SLO-24) even when acceptance falls just after a cut-off. Twice a month only if volumes are very small and SLO-24 still holds |
| Cut-off | Thursday 12:00 local time: approved payables and expenses up to then join the run. Runner months close on the first working day of the next month and join that week's run |
| Preparer | A case manager named by the operations lead, with `pro.prepare_run`. Prepares by 14:00, checks items left out (payee not verified, held, exception not approved) and sends the run for approval |
| Approver | A different person with payment rights (reviewer or founder). Approves by 16:00 with the second factor, downloads the file and uploads it in the operating bank's portal before the bank's cut-off `[TO VERIFY]` (TQ-27 in document 02). Where the bank offers dual authorisation, a second bank user authorises |
| Confirmation | The preparer imports the bank's confirmation the next working day by 12:00. Failed and unconfirmed lines follow RB-40. Remittance advices go out on confirmation. Until the import ships (US-PRO-009, R2-C in document 04), the preparer ticks each line against the bank's confirmation and a second person checks it |
| Alerts by release | AL-50 and AL-52 from the first run. AL-49 when the confirmation import ships, AL-51 with expense claims (US-PRO-004) and AL-48 with the overdue job (US-PRO-008). Until then the weekly operations review covers them by hand |
| Holidays | A run due on a public holiday in that country (holiday calendar, FR-CTY-001) moves to the previous working day. Runs never wait for another country's calendar |
| Countries | Each country has its own runs, operating account and currency. No run pays across a border (C-12) |
| Channel in R1 | The bulk file only (document 04, 5.1). No bank API. If the bank rejects the file format, staff key each line from the approved run in the bank's portal, and a second person checks each one against the run's lines and hash (RB-40) |
| Never | A payment to a professional outside a run, an edit to a paid line, a run approved by its preparer, a payment from the escrow bank channel, or pay held because of a verdict (RUL-26) |
| Tax | Withholding as the country configuration sets it; the accountant files and remits by the country's deadlines `[TO VERIFY]` (Q-25) and receives a monthly export of deductions |
| Travel (from R2) | Trotro and shared taxi are paid as allowances from the fare table (FR-PRO-011, RUL-38). The operations lead reviews the table each quarter and whenever official fares change, by checking fares on the routes `[TO VERIFY]` (Q-36); a new version needs a second administrator. Travel flagged by FR-PRO-013 is cleared or rejected before Thursday's cut-off, or waits for the next run. |

### 6.8 Fund and evidence protection (RUL-28 to RUL-36)

These rules stop the frauds that a working platform cannot catch on its own: a changed bank account, a refund sent somewhere new, a forged search result, a borrowed identity card, a report nobody checks again, one client's money paying another's release and a client losing money to an exchange margin nobody showed them. They also keep the seller from waiting once every check is done. They apply in every country; the registry and identity service named are Ghana's.

| Item | Rule (assumptions until the first quarter of R1) |
|---|---|
| Payee lock | The payee and account on an escrow or held amount are fixed when terms are agreed (RUL-28). Staff change them only through the payee verification flow (FR-ESC-016, document 03 SCR-BO-42): a fresh national identity check and account-name check of the new payee, a notice to the client on a second channel, the client's approval, then two staff with release rights. The person who starts a change never approves it |
| Requests by message | A request to change a payee or bank details that arrives by phone, email, WhatsApp, SMS, a case message or in person is never acted on. Staff start the payee verification flow and warn the client on a second channel (RB-42). Whoever takes the request records it; it is not an error to report one |
| Cooling-off | `[72 hours, TO VERIFY]` from the second staff approval, counted in calendar hours until 01 says otherwise (17, issue 42). No release to the new account until it ends, and no one can shorten it, including the founder. A release after it ends still waits for bank hours |
| Refund to source | Held money goes back only to the account the deposit came from, recorded from the bank's confirmation (RUL-29, FR-ESC-017). If that account cannot receive it, the exception path (RB-43): a fresh identity check of the client, the client's approval, two staff approvals, and the cooling-off, to an account in the client's own name only. Fee refunds go through the payment provider to the original payment method (FR-PAY-008) |
| Official searches | Requested and received by Haily from its own Lands Commission online portal account, or at the client service unit by a Haily staff member (RUL-30, IF-09). The record holds the channel, the account, the staff member, the registry's reference and the result as received (FR-CASE-016). A result handed over by a runner, seller, agent or client is noted but is not evidence. Where no remote channel exists, a staff member confirms the result with the registry before it is used (RB-44) |
| Registry account | One Haily account per registry, in Haily's name, with named staff users and two-step sign-in where the registry offers it `[TO VERIFY]`. Held by the registry account custodian (6.1). Never a runner's or a personal account (12.1, 12.4) |
| National identity checks | Every seller, grantor, consenting party and individual payee is checked against the national identity system through IF-03 (in Ghana, the National Identification Authority's verification platform, directly or through a licensed provider) (RUL-31, FR-ACC-013). Haily stores the result, the reference and the time, never biometric data. A photocopy, scan or photo of an identity card is never proof. If the service is down, report release and payee verification wait (RB-45) |
| Random re-checks | On the first working day of each month the re-check coordinator draws a random sample of `[5%, TO VERIFY]` of the previous month's released reports and closed release conditions, per country, rounded up so that at least one of each is drawn while volumes are small (assumption; 17, issue 44) (RUL-32, FR-RPT-012). Each goes, without notice, to a licensed professional with no link to the case. Results are due by the end of that month (SLO-26). A failed re-check follows RB-46 |
| Escrow accounts | Escrow money sits only in the partner bank's escrow account for the programme, one per currency and country, held by the bank as escrow agent and never in an account of Haily's (RUL-34). Since 01 v0.20 each client has one Haily account per country with one pay-in reference issued by the bank, and pays only with that reference. Inside it the bank keeps the free balance and each commitment (a purchase, build, event or repair) on its own sub-ledger with its own balance; the client sets money aside for a commitment by an instruction the bank confirms. A pilot may use one bank account per escrow if the bank prefers. Whether the bank can do this, report daily, hold dollars or pounds, and who receives any interest and how deposit insurance applies to each client's money, is Q-29 |
| Confirmed funds | A release or refund draws only on that escrow's own balance, built from bank-confirmed deposits, releases and refunds matched by its virtual account (FR-ESC-019). The platform blocks any instruction larger than the confirmed balance less other instructions not yet paid. A deposit without the right reference stays unmatched and counts for no escrow until a second person matches it with the bank's confirmation (RB-09) |
| Daily balance check | Each working day the bank's own figure for every escrow and held amount is compared with the platform's (RB-47). In R1 manual mode a staff member enters the bank's daily figures with proof and a second checks them. A difference stops releases and refunds on that escrow until a reviewer and a second staff member resolve it with the bank's written explanation |
| Release timing | No waiting period after the last approval (RUL-33): the instruction goes to the bank the working day the last approval is recorded, inside bank hours within 1 bank working hour (SLO-08). The bank pays within `[2 working days, TO VERIFY]` of the instruction. From the last condition closed to the seller paid takes `[5 working days, TO VERIFY]` or less at the median (NFR-PERF-06, SLO-27). The release clock starts when the last condition closes and is shown to case managers (FR-ESC-018). Working days follow the country's bank calendar. Approvers plan their approvals so a release is not left for the next day; the operations lead checks the release clock queue at 15:00 local time (assumption) and calls the release approvers for anything still to approve or send |
| Fresh search window | A purchase release needs a fresh search and site check within `[14 days, TO VERIFY]`, counted from the date on the registry's result (RUL-07). Case managers order the fresh search when the last conditions are near closing, so the window does not lapse while approvals run; a lapsed search means a new search, never an extension (RB-08 step 5) |
| Held-back share | Only where the escrow terms set one: part of the price stays in the escrow's virtual account after the main release and is paid on its own later condition, such as the buyer's registration lodged, with the client's approval and two staff approvals (FR-ESC-020, Could). No terms carry one until the lawyer answers Q-30. Money is never held after approval just to give a dispute window |
| Exchange disclosure | Haily takes no margin on currency exchange (RUL-35). Before a client deposits, and again before a conversion or a refund that converts, the client sees the reference rate and its source and time, the rate offered, the margin as a percentage, every fee and the local amount the payee or escrow receives. Any payment Haily receives from an exchange or transfer partner is shown on the same screen. The platform records each quote the client accepts (FR-ESC-023); staff never quote a rate by phone, email or message |
| Prices and payees | Prices and payments to payees follow each country's currency law (RUL-35). In Ghana prices and payments to sellers are in cedis until the lawyer answers Q-32 on the Foreign Exchange Act 2006 (Act 723). The country configuration sets the allowed price currencies; staff cannot change an escrow's currency |
| Deposit routes | The client may pay foreign currency into the escrow's own foreign currency virtual account, local currency into its local-currency virtual account, or send through an approved licensed money transfer partner that delivers local currency into that account with its reference (FR-ESC-021, IF-15). Each route shows its rate, margin, fees, limits and estimated local amount. A partner deposit whose credit names only the partner has no known source account, so any refund of it goes through the exception path to an account in the client's own name (RB-43). Partners are approved by two administrators with their licence, limits and source-of-funds checks on record (Q-33) |
| Conversion choice and buffer | The client chooses when foreign currency is converted: on deposit, which is the default and fixes the local amount, or at release (RUL-36, FR-ESC-022). Holding foreign currency needs a buffer of `[TO VERIFY]`% above the local-currency price. If the converted amount is short of the price at release, the release is blocked until the client tops up; case managers tell the client the day the daily check shows the buffer falling, not on completion day. Anything left over after the last release is refunded to its source (RUL-29, RB-43) |
| Quote check | Each accepted quote is compared with the bank's confirmed conversion, or with the amount a transfer partner delivered (FR-ESC-023). A conversion outside the agreed programme margin, or a delivery short of the quote, raises AL-61. The reviewer claims the difference from the bank or partner under its agreement and tells the client (RB-48). The release that the money pays for is not held for the claim |
| Rate comparison | Each working day the platform collects the bank's programme rate and at least `[3, TO VERIFY]` other providers' rates for each corridor and shows the comparison to clients and staff with sources and times (FR-ESC-024, IF-14). A failed or stale source raises AL-62. "Best rate" is said, in the product or by anyone at Haily, only when that day's complete comparison shows it, by the amount delivered after fees |
| Programme rate | The bank's margin over the reference rate for Haily deals, per currency and amount band, is agreed in writing and recorded with a second administrator (Q-33). It changes only by a new written agreement, never by a call or message |
| Re-check panel | Licensed lawyers and surveyors who did not work on the case, are not related to its parties, and do not work with the professionals whose work they check `[TO VERIFY]`. They are paid by Haily from its operating account under PRO like any contracted professional; pay never depends on whether the re-check passes or fails (RUL-26) |
| Never | A payee or account changed from a message, email or call; a release to a changed account before the cooling-off ends; a refund to any account other than the source without the exception path; a refund of held money to someone other than the client; a fee refund outside the payment provider; a search result accepted from a runner, seller, agent or client; a runner using the registry account; an identity accepted from a photocopy, scan or photo; biometric data stored; a re-check by someone linked to the case; a re-check sample chosen by hand; escrow money in an account of Haily's; a release or refund larger than the escrow's own confirmed balance, or paid from another client's money; a release while that escrow's daily balance check shows an unresolved difference; a waiting period added after the last approval; a fresh search extended instead of repeated; a margin taken by Haily on currency exchange; a rate, margin or fee hidden from the client, or a rate quoted outside the platform; a payment from an exchange or transfer partner to Haily not shown to the client; a rate called "best" without that day's complete comparison showing it; a price or a payment to a seller in a currency the country's law does not allow; money moved between escrows to cover a shortfall; a release made short of the price after conversion |

### 6.9 Registration after purchase and land watch (RUL-39, RUL-40)

A plot can still be sold twice after the seller is paid: sold again before the buyer's registration is done, or built on while the owner is away. Registration after purchase (R1) closes the first gap. Land watch (R2) looks for the second. Both use the registry's official channel only (RUL-30, IF-09). The registry named is Ghana's; each country uses its own.

| Item | Rule (assumptions until the first quarter of each) |
|---|---|
| Before the release | Every land, building, off-plan and listing purchase escrow carries two conditions: the indenture signed by every party and consenting party, and the originals held by Haily's lawyer, never by the seller or an agent (FR-ESC-030). Once the lawyer confirms a caveat is allowed (Q-38), a second administrator switches on `registration.caveat_allowed` and the buyer's caveat on record becomes a further condition. A held-back share exists only where the lawyer has answered Q-30; its condition is the registry's acknowledgement (RUL-39) |
| Registration case | Opens when the bank confirms the main release, or the last stage of an off-plan purchase (FR-CASE-017). Steps: originals held, lodged, acknowledged, queries answered, certificate issued, certificate handed over with a signature or photo. The case manager owns it; Haily's lawyer does the legal steps |
| Lodgement | Haily's lawyer lodges the originals for stamping and registration within `registration_lodge_working_days` of the release confirmation and records the registry's reference. Stamp duty and registration fees are paid only to the body that charges them (RUL-22). A runner, seller or agent never lodges, collects or hands over anything |
| Acknowledgement and later results | Received by Haily staff through the registry's official channel, from Haily's account or at the client service unit (RB-44), and recorded like a search result (FR-CASE-016). The acknowledgement closes a held-back share's condition; that release still needs the client's approval and two staff (RUL-05) |
| Late, queried or refused | Not lodged, or not acknowledged, by the lodge-by date: AL-63 to the case manager and the lawyer once, and the client is told plainly with the next update date (FR-CASE-018). A query or a refusal follows RB-49. The weekly operations review lists every registration not yet handed over, with its age |
| Putting a plot on watch (R2) | The plot was bought through Haily, or has a Haily report not older than `watch.report_max_age_days`; any other plot needs a verification case first (FR-WCH-001). The starting point (last official search, boundary, photos of each pillar and of the land) is recorded before the first check. The client chooses a monthly or yearly plan; the first payment adds a one-off setup fee; prices are the country configuration `order_catalogue.land_watch`: by default 18.99 USD a month and a year at 15% off twelve months (193.70 USD), and a 50 USD setup fee, set by the founder (Q-40). Automatic monthly charging waits on Q-41: until then the client pays each month in the app Haily does not sell a watch where no field professional covers the area |
| Searches | Every `watch.search_every_days`. Submitted and received by Haily staff from the registry account, never by a runner (RUL-30, RB-44). A reviewer compares each result with the last one (FR-WCH-002). Until Q-39 shows the registry can tell an owner about new dealings, scheduled searches are the only registry signal |
| Visits | Every `watch.visit_every_days`. A field professional visits after the risk screen (FR-CASE-009) and captures the visit in Haily Field (RUL-08): photos at each pillar and from fixed points, whether each pillar is in place, and anything new on the land (FR-WCH-003). A reviewer compares the visit with the starting point and the last visit. Field professionals record and photograph only; they never confront anyone |
| Satellite | Watched plots with a boundary join the satellite comparison while `geo.satellite_monitoring` is on (FR-WCH-004, Could). A change raises an alert and opens a visit. If the provider is down, searches and visits carry on |
| A change found | The platform tells the client and the case manager the same day (FR-WCH-005). The case manager calls the client and opens an incident within `watch.incident_working_days` (RUL-40); AL-64 if not. Haily shows the evidence and the options and offers a lawyer. Nothing is done against anyone on the land without the client's instruction and a lawyer's advice on record. Every later visit follows RUL-17: a risk screen and at least two people (RB-50) |
| Protective work | Pillars replaced by a licensed surveyor, a signboard or a wall are ordered as errands or small builds and paid against evidence to a verified payee (FR-WCH-007, RUL-22) |
| End and lapse | A watch past its paid date lapses at the daily job; a client may end one at any time. Either way, open checks are cancelled, the plot leaves the satellite comparison, and the client is told that the plot is no longer watched, with the dates of its last search and visit (FR-WCH-008). A watch not paid by its paid date lapses the next day, with no grace period. Before that, the client is reminded once at each step of `watch.renewal_reminder_days` (yearly) or `watch.monthly_reminder_days` (monthly), and a renewal paid before the end runs on from the paid date with no gap (FR-WCH-009) |
| Settings (per country, `api/administration/registry.py`; every default `[TO VERIFY]`) | `registration_lodge_working_days` 5 working days (1 to 30); `registration.caveat_allowed` off (affects releases, second administrator); `watch.search_every_days` 182 days (30 to 730); `watch.visit_every_days` 91 days (14 to 365); `watch.incident_working_days` 1 working day (1 to 10); `watch.report_max_age_days` 365 days (30 to 1,825); `watch.check_overdue_working_days` 5 working days (1 to 30); `watch.expiry_notice_days` 30 days (1 to 90); `watch.renewal_reminder_days` 30 and 7 days (a list of whole days, 1 to 90); `watch.monthly_reminder_days` 5 days and 1 day (a list, 1 to 90). The search, visit, incident, report-age and two reminder settings must be set before `lines.watch` can be switched on in a country |
| Scheduled jobs (`api/tenmina/celery_schedule.py`, GMT) | `ownership.registration_delays`, weekdays 07:10: alerts once on registrations past their lodge-by date (FR-CASE-018). `ownership.watch_schedule`, daily 05:40: opens due searches and visits as cases and lapses unpaid watches (FR-WCH-002, FR-WCH-003, FR-WCH-008). `ownership.watch_incidents_overdue`, hourly at :25: alerts again when an alert has no incident by its due time (RUL-40). `ownership.watch_followups`, daily 06:10: overdue searches and visits, and watches ending soon or lapsed (AL-65), and the clients' renewal reminders (FR-WCH-009). A job that does not start raises AL-32 |
| Never | A purchase released before the indenture is signed by every party and the originals are with Haily's lawyer; originals left with the seller or an agent; a lodgement or acknowledgement handled by a runner, seller or agent; a registry result accepted from anyone but Haily's channel; a held-back share released before the acknowledgement; a watch search done from anyone's account but Haily's; a change on a watched plot left without an incident past its due time; action against anyone on the land without the client's instruction and a lawyer's advice; a visit after an alert with fewer than two people; a watch left to lapse without telling the client |

---

## 7. Service level objectives

### 7.1 SLO catalogue

SLOs are internal targets. They are not contractual promises to clients. Each SLO is measured over a rolling 30 days unless stated. All targets are assumptions to be reviewed after 3 months of R1 data.

| ID | Service | Indicator (SLI) | Target | Measured by | Maps to | Release |
|---|---|---|---|---|---|---|
| SLO-01 | Portal and API availability | Share of minutes in the calendar month where synthetic checks of portal sign-in page, back office sign-in page and API `/readyz` succeed from 2 external locations, excluding announced maintenance | 99.5% per calendar month | External synthetic checks (CloudWatch Synthetics plus a third-party probe outside AWS `[TO VERIFY]`) | NFR-AVL-01 | R1 |
| SLO-02 | API read latency | Share of successful `GET` API requests served under 500 ms | 95% | Load balancer and OpenTelemetry metrics | NFR-PERF-03 | R1 |
| SLO-03 | API write latency | Share of successful `POST`, `PUT`, `PATCH`, `DELETE` requests served under 1 second, excluding file upload bodies | 95% | Load balancer and OpenTelemetry metrics | NFR-PERF-03 | R1 |
| SLO-04 | Portal page speed | Share of portal page loads showing useful content within 3 seconds, from real-user monitoring on mobile; and synthetic 3G profile result | 75% (real users); synthetic test passes daily | Real-user monitoring `[TO VERIFY]` tool; Lighthouse CI scheduled run | NFR-PERF-01, NFR-PERF-02 | R1 |
| SLO-05 | Overlay check time | Share of overlay check jobs finishing within 30 seconds of the plot polygon being saved | 99% | Job start and end timestamps | NFR-PERF-04, FR-GEO-002 | R1 |
| SLO-06 | Notification delivery | Share of notifications handed to the provider within 5 minutes of the event, and with a delivered status (where the channel reports one) within 1 hour | 99% handed over; 95% delivered `[TO VERIFY]` per channel | Notification log (FR-NTF-005) | FR-NTF-001, FR-NTF-005 | R1 |
| SLO-07 | Evidence upload success | Share of evidence uploads that are stored, hashed and scanned without a server error. R2: share of app-queued items received by the server within 1 hour of the device reporting a connection | 99.5% (web); 99% (app) | Upload API metrics; app telemetry | FR-EVD-001, FR-MOB-005, NFR-OBS-01 | R1 web; R2 app |
| SLO-08 | Release instruction delivery | Share of two-person-approved release instructions sent to the bank channel within 1 bank working hour of the second approval, inside bank hours | 100%. Any miss is reviewed | Escrow event timestamps | FR-ESC-008, RUL-05 | R1 |
| SLO-09 | Release instruction correctness | Number of release instructions sent with a wrong payee, amount, currency or escrow reference | 0. Any breach is a SEV1 | Bank confirmation match; reconciliation | C-01, RUL-05, RUL-06 | R1 |
| SLO-10 | Bank confirmation tracking | Share of sent release instructions with a bank confirmation recorded within 2 bank working days `[TO VERIFY]` with the bank, or escalated before that time | 100% recorded or escalated | Escrow event timestamps | FR-ESC-009 | R1 |
| SLO-11 | Evidence durability and second copy | Share of new evidence objects with a confirmed replica in the second location within 1 hour | 99.9%; 100% within 24 hours | S3 replication metrics and the daily inventory check | NFR-AVL-03, BR-06 | R1 |
| SLO-12 | Backup success | Share of scheduled backup jobs (RDS automated backups, cross-region copies, AWS Backup plans, Terraform state, configuration exports) that complete | 100%. Any failure is fixed within 1 working day | AWS Backup job status; custom checks | NFR-AVL-02 | R1 |
| SLO-13 | Recovery point | Age of the newest restorable point for the production database, checked every 15 minutes | Under 15 minutes in-region; under 1 hour cross-region | RDS latest restorable time; cross-region backup replication status | NFR-AVL-02 | R1 |
| SLO-14 | Background job health | Share of Celery jobs that succeed without manual action (retries allowed) | 99.5% | Celery result events | NFR-OBS-01 | R1 |
| SLO-15 | App stability, both apps on both platforms | Crash-free user sessions on supported versions, per app and platform; Android user-perceived ANR rate | 99% crash-free `[TO VERIFY]`; ANR under 0.47% (Google Play's bad-behaviour threshold `[TO VERIFY]`) | Play Console vitals, App Store Connect metrics and Sentry | NFR-PERF-05, NFR-STORE-01 | R2 |
| SLO-16 | Partner API availability and latency | Share of partner API requests that succeed (non-5xx) and return within 1 second | 99.5% success; 95% under 1 second | API gateway metrics per partner | FR-PTR-001, IF-08 | R2 |
| SLO-17 | Institution payment receipt return | Share of institution payments where the institution's receipt is in the client's dashboard within 2 bank working days of the bank's payment confirmation (FR-FEE-004) | 95% `[TO VERIFY]` against institution agreements | Institution payment event timestamps | BR-17, FR-FEE-004, IF-10 | R1 |
| SLO-18 | Care visit confirmation latency | Share of visits either confirmed by the family within 24 hours of check-out, or flagged to the client and Haily as unconfirmed within 15 minutes of the 24-hour mark (FR-CARE-005); and share of missed check-ins alerted within 60 minutes of the scheduled time | 99% | Care visit event timestamps; alert log | FR-CARE-004, FR-CARE-005, RUL-23 | R2 |
| SLO-19 | Rent-matching job success | Share of bank working days on which the rent-matching job completes by 10:00 local time and every rent line is matched or listed as unmatched (FR-PMG-003) | 99% of days | Job result; unmatched list | FR-PMG-003, RUL-24 | R2 |
| SLO-20 | Payee verification | Share of payee account-name checks (FR-ESC-015) completed within 1 bank working day of a payee being added or changed; and the number of releases sent to a payee without a matched account name | 99% within 1 day; 0 unmatched releases. Any unmatched release is a SEV1 | Payee check job timestamps; release instruction records | FR-ESC-015, RUL-22 | R1 |
| SLO-21 | Per-country availability | SLO-01 measured separately for each live country's hostnames or stack, excluding that country's announced maintenance within the 4-hour monthly cap (NFR-AVL-01) | 99.5% per country per calendar month | External synthetic checks per country | NFR-AVL-01, FR-CTY-002 | R2 (when country 2 is live) |
| SLO-22 | Insurer hand-off | Share of completed applications and premium payment confirmations passed to the insurer within 1 working day, and policy documents stored within the insurer's agreed time `[TO VERIFY]` | 99% | Insurer integration log | FR-INS-002, FR-INS-003, IF-11 | R2 |
| SLO-23 | Push delivery to the stores' services | Share of push requests accepted by APNs and FCM, excluding tokens the user has revoked | 99% `[TO VERIFY]` | Push send log (`ntf_message` with channel `push`) | FR-APP-002, FR-NTF-005 | R2 |
| SLO-24 | Professional pay on time | Share of accepted payables and approved expense claims paid (line confirmed by the bank) within 10 working days of acceptance or approval, per country (FR-PRO-008) | 95% `[TO VERIFY]`; any payable held for a reason that is a result of the work counts as a breach (RUL-26) | `pro_payable`, `pro_expense_claim` and `pro_payment_line` timestamps | FR-PRO-008, BR-23 | R1 |
| SLO-25 | Payee lock and refund to source | Number of release instructions to a changed payee account sent before its cooling-off ended or without every approval and check in FR-ESC-016; and number of refund instructions to an account other than the recorded source account without a completed RUL-29 exception path; and number of fee refunds outside the payment provider | 0. Any breach is a SEV1 | Release and refund instruction records against payee change and source account records; invariant check 8 | FR-ESC-016, FR-ESC-017, FR-PAY-008, RUL-28, RUL-29 | R1 |
| SLO-26 | Random re-checks done | Share of each month's re-check sample drawn by the second working day and completed (result recorded) by the end of that month, per country | 100% drawn; 95% completed on time `[TO VERIFY]`; the rest completed within the next month | Re-check records (FR-RPT-012) | FR-RPT-012, RUL-32 | R1 |
| SLO-27 | Release timing | (a) Share of approved release instructions sent on the working day the last approval is recorded; (b) share of sent instructions with the bank's confirmation of payment within `[2 working days, TO VERIFY]`; (c) median working days from the last condition closed to the seller paid on purchase escrows, per country and month | (a) 100%, any miss reviewed; (b) 95% `[TO VERIFY]` with the bank; (c) `[5 working days, TO VERIFY]` or less. All figures are assumptions from NFR-PERF-06 until the bank agreement sets payment times (Q-29) | Release clock timestamps: last condition closed, last approval, sent, bank confirmation (FR-ESC-018) | NFR-PERF-06, FR-ESC-018, RUL-33 | R1 |

### 7.2 Error budgets

| SLO | Budget per 30-day month | What it means in practice |
|---|---|---|
| SLO-01 (99.5%) | 0.5% of 43,200 minutes = 216 minutes, about 3.6 hours | One long outage or several short ones. A single region-level event can use all of it |
| SLO-02, SLO-03 (95%) | 5% of requests may be slower than target | A slow endpoint used often can burn this quickly |
| SLO-05 (99%) | 1% of overlay checks may take over 30 seconds | Large or complex polygons |
| SLO-07 (99.5% web) | 0.5% of uploads may fail with a server error | The client retries; the upload page must say so plainly |
| SLO-09, SLO-10, SLO-20 (unmatched releases), SLO-25 | No budget | These are safety objectives, not reliability objectives |
| SLO-17, SLO-22 | 5% of payments or hand-offs may run late | Usually an institution or insurer delay, not a platform fault. Tracked so the partner conversation has numbers |
| SLO-18 (99%) | 1% of visits may be confirmed or flagged late | A late flag means a missed visit is seen late. Reviewed weekly with the operations lead |
| SLO-21 (99.5% per country) | 216 minutes per country | On the shared pattern, one outage uses every country's budget at once |
| SLO-27 | (a) No budget: any instruction not sent on the day is reviewed. (b) 5% of payments may be confirmed late. (c) A median above target in one month | Late payment is usually the bank's delay, not a platform fault; tracked so the bank conversation has numbers. A median above target two months running goes to the founder with the clock data showing where the time went |

### 7.3 Error budget policy

| Budget state | Action |
|---|---|
| More than 50% left | Normal releases |
| 25% to 50% left | Lead reviews the causes in the weekly meeting; reliability fixes get priority in the next sprint |
| Less than 25% left | Only fixes, security patches and high-priority business changes approved by the founder are deployed |
| Exhausted | Feature releases stop until the SLO is back on track for 7 days. Reliability work takes the team's capacity. The founder may override in writing for a business-critical change |
| SLO-09 breached (any wrong instruction) | All changes to escrow code stop until the post-incident review actions are done |
| SLO-20 breached (any release to an unmatched payee) | All changes to payee and release code stop until the post-incident review actions are done; every active payee is re-checked (RB-27) |
| SLO-25 breached (any release or refund against the payee lock or the source account) | All changes to payee, refund and release code stop until the post-incident review actions are done; every payee change and refund in the last 90 days is re-checked by a reviewer who did not approve it |
| SLO-21 exhausted in one country | The error budget policy above applies to that country's stack. On the shared pattern it applies to the platform |

### 7.4 SLO review

- Monthly: the lead publishes an SLO report to the founder: each SLO, budget used, incidents, actions. From country 2, each SLO is also shown by country (SLO-21, FR-CTY-003).
- Quarterly: targets are reviewed against client feedback and cost. A target is raised only if the team can hold it without heroics.

---

## 8. Monitoring and alerting

### 8.1 Telemetry stack

| Signal | Tool | Notes |
|---|---|---|
| Traces | OpenTelemetry SDK in Django, Celery and Next.js; exported through the AWS Distro for OpenTelemetry collector as a sidecar | Every request and job carries a trace ID (NFR-OBS-01). The trace ID is returned to users in error pages so support can find it |
| Metrics | CloudWatch metrics (AWS services and custom application metrics via embedded metric format) | Custom metrics namespace `Haily/<env>` |
| Logs | CloudWatch Logs, structured JSON | 8.5 |
| Dashboards | Grafana (managed or Grafana Cloud `[TO VERIFY]` data location) reading CloudWatch | 8.4 |
| Errors | Sentry for backend, web apps and both mobile apps on iOS and Android; Play Console vitals and App Store Connect metrics for crashes, ANRs and hangs | Personal data scrubbing on; data location of the Sentry project `[TO VERIFY]` (13.4) |
| Synthetic checks | CloudWatch Synthetics canaries plus one external probe, per country from country 2 | SLO-01, SLO-21 |
| Paging | On-call paging tool `[TO VERIFY]` | 6.2 |
| Security findings | AWS threat detection service, AWS Security Hub, AWS Config, CloudTrail | 12 |

### 8.2 What is measured

**Golden signals per service (`api`, `portal`, `backoffice`, workers)**

| Signal | Measure |
|---|---|
| Latency | p50, p95, p99 per endpoint group; job duration per Celery task type |
| Traffic | Requests per minute; jobs per minute per queue |
| Errors | 5xx rate; 4xx rate (watch for spikes); unhandled exceptions; job failures |
| Saturation | CPU and memory per task; RDS CPU, free memory, connections, storage, IOPS, replica lag; Redis memory and evictions |

**Platform and business-critical measures**

| Area | Measure |
|---|---|
| Celery | Queue depth and oldest message age per queue; failed jobs; retries; dead-letter count |
| Uploads | Upload queue length (NFR-OBS-01); malware scan backlog; preview generation backlog; app upload queue age from telemetry (R2) |
| Overlay | Job duration; failures; current layer versions in use |
| Notifications | Sent, failed, delivered per channel; provider error codes |
| Payments | Provider webhook failures; daily reconciliation mismatches (FR-PAY-006) |
| Escrow | Approved instructions not yet sent; sent instructions without bank confirmation; bank statement import result and unmatched lines (FR-ESC-011); manual entries without an attached bank confirmation |
| Evidence | Replication lag and failures; objects without a hash record; hash mismatch on read |
| Audit | Hash chain verification result (FR-AUD-004); write failures |
| Security events | Failed MFA attempts; account lockouts (FR-ACC-009); exports and bulk exports (FR-ANL-002, FR-DPR-005); role grants; changes to locked text; break-glass use; sign-ins from new countries for staff |
| Certificates and domains | Certificate expiry (ACM, and any bank or vendor client certificates); domain registration expiry |
| Backups | Job success; latest restorable time; cross-region copy status |
| Cost | Daily spend against budget (14.2) |
| Mobile (R2) | Per app and platform: crash-free sessions; ANR rate (Android); hangs (iOS); app version adoption; attestation failures (Play Integrity, App Attest); signature verification failures; fraud flags (FR-MOB-011); push acceptance (SLO-23); store ratings; account deletion requests from the apps |
| Payees | Account-name checks pending, matched, mismatched (FR-ESC-015); mismatch blocks and any override attempt; payee detail changes and who made them; payee changes by state (checks, client, staff, cooling-off, in force, refused) and by who started them (FR-ESC-016); requests received by message and logged (RB-42); refunds by destination (source account or exception path) (FR-ESC-017) |
| Evidence sources | Official search records by channel and age; search tasks waiting for the official result; results noted as handed over (FR-CASE-016); registry account sign-ins and users; national identity checks pending, passed, failed and unavailable, and reports or payees waiting on them (FR-ACC-013); re-check sample drawn, assigned, done, failed (FR-RPT-012) |
| Family lines (R1 FEE; R2 CARE) | Institution verifications pending and failed; invoices awaiting check; receipts outstanding by age; amounts held at the bank by client against the bank's own figure (FR-ESC-014); institutions marked not eligible for direct payment (FR-FEE-006); visits scheduled today, checked in, missed, unconfirmed; concerns open by age |
| Property and errands (R2) | Rent due, received, late; rent-matching job result; repairs by state; errands by state and overdue; errand documents past their deletion date |
| Insurer lines (R2) | Applications passed, pending, failed; premium confirmations by state; policy documents outstanding; premium lines seen in any Haily or escrow account (must be 0) |
| Country | Per-country availability; flag states per country; configuration bundle version; holiday calendar coverage; cross-country access denials |

### 8.3 Alert catalogue

Severity in this table is the **alert** priority:

- **P1 (page now)**: pages the primary on call at any hour.
- **P2 (page in hours)**: pages between 07:00 and 23:00 GMT (widened per 2.7 when a country east of Ghana is live); otherwise queued for 07:00.
- **P3 (ticket)**: chat channel and ticket; handled at the daily check.

The incident severity (SEV1 to SEV4) is set by the person who responds, using 9.1. An alert may become an incident of any severity.

| ID | Alert | Condition (threshold, assumption) | Priority | Route | Runbook |
|---|---|---|---|---|---|
| AL-01 | Platform unavailable | SLO-01 synthetic checks fail from 2 locations for 3 consecutive minutes | P1 | On call → secondary → founder | RB-02, RB-13, RB-20 |
| AL-02 | High error rate | API 5xx rate over 2% for 5 minutes, at more than 20 requests per minute | P1 | On call | RB-02, RB-12 |
| AL-03 | Fast error budget burn | SLO-01 burn rate over 14 times for 1 hour (2% of the monthly budget per hour) | P1 | On call | RB-02, RB-13 |
| AL-04 | Slow error budget burn | SLO-01 or SLO-02 burn rate over 3 times over 6 hours | P3 | Engineering channel | RB-13 |
| AL-05 | API latency high | API p95 over 1 second (reads) or 2 seconds (writes) for 10 minutes | P2 | On call | RB-13 |
| AL-06 | Database under pressure | RDS CPU over 80% for 15 minutes, or free storage under 20%, or connections over 80% of maximum | P2 | On call | RB-13 |
| AL-07 | Database failover | RDS Multi-AZ failover event, or ElastiCache failover event | P2 | On call | RB-13 |
| AL-08 | Release instruction not sent | An approved release instruction not sent within 1 bank working hour of the second approval (SLO-08) | P1 in bank hours; P2 otherwise | On call and operations lead | RB-08 |
| AL-09 | Release instruction awaiting bank confirmation | A sent release instruction with no bank confirmation after 1 bank working day; at the NFR-PERF-06 target it becomes AL-59 | P3 (P2 as AL-59) | Operations lead, then on call | RB-08 |
| AL-10 | Bank statement import problem (R2) | Daily statement file missing by 10:00 GMT on a bank working day, fails to parse, or has any unmatched line | P2 for missing or failed file; P3 for unmatched lines | Operations lead and on call | RB-09 |
| AL-11 | Release instruction mismatch | Any bank confirmation or statement line whose amount, currency, payee or reference does not match the instruction | P1 | On call, operations lead, lead, founder | RB-24 |
| AL-12 | Payment reconciliation mismatch | Daily fee reconciliation (FR-PAY-006) has any unmatched order or settlement, or a total difference above GHS 0 | P3 | Operations lead | RB-10 |
| AL-13 | Celery queue backlog | Oldest message on any queue older than 10 minutes (5 minutes for `integrations`), or dead-letter count above 0 | P2 (P1 for `integrations` in bank hours) | On call | RB-12 |
| AL-14 | Overlay check slow or failing | SLO-05 under 99% over 1 hour, or 3 consecutive overlay job failures | P2 | On call | RB-11, RB-12 |
| AL-15 | Notification delivery failing | Provider error rate over 10% for 15 minutes on any channel, or no messages sent for 30 minutes while events are queued | P2 | On call | RB-22 |
| AL-16 | Evidence replication behind | Replication backlog older than 1 hour, any replication failure, or the daily inventory check finds an object without a replica | P2 | On call | RB-05 |
| AL-17 | Device signature failures (R2) | Signature verification failure rate over 2% of uploads in 1 hour, or failures from one device over 5 in 1 hour | P2 | On call and reviewer | RB-07 |
| AL-18 | Upload pipeline stuck | Upload queue length over 100 items or oldest unscanned upload older than 15 minutes; malware detected in any upload (P3 notice) | P2 | On call | RB-12 |
| AL-19 | Evidence integrity | Any hash mismatch on read, any evidence record without an object, or any attempt to delete an evidence object version refused by Object Lock | P1 | On call, lead | RB-05, RB-18 |
| AL-20 | Audit chain broken | Nightly hash chain verification fails, or any audit write fails | P1 | On call, lead | RB-18 |
| AL-21 | Unusual exports | More than 5 exports by one user in 1 hour, any bulk personal data export, or any export outside 07:00–20:00 GMT | P2 | Lead and data protection lead | RB-18 |
| AL-22 | Failed MFA and lockouts | More than 10 failed MFA attempts on staff accounts in 15 minutes, or more than 3 staff lockouts in 1 hour, or 50 client lockouts in 1 hour | P2 | On call and lead | RB-18 |
| AL-23 | Privileged change | Role grant to release rights or administrator; change to the locked scope statement; feature flag safety switch-on; break-glass sign-in; root account sign-in | P2 (P1 for break-glass or root) | Lead and founder | RB-15, RB-21 |
| AL-24 | Certificate or domain expiry | Any certificate expiring within 30 days (P3) or 7 days (P2); domain registration within 60 days | P3, then P2 | On call | RB-14 |
| AL-25 | Backup failure | Any backup job failed, cross-region copy failed, or latest restorable time older than 15 minutes (SLO-13) | P2 | On call | RB-04 |
| AL-26 | Security finding | High or critical finding from AWS threat detection, Security Hub, ECR scan of a running image, or WAF blocking more than 1,000 requests per minute | P2 (P1 for active compromise indicators) | On call and lead | RB-21 |
| AL-27 | Infrastructure drift | Nightly `terraform plan` shows changes in production | P3 | Engineering channel | RB-21 if unexplained |
| AL-28 | Retention job failure | Retention or anonymisation job failed, or skipped items not explained by a legal hold | P3 | Data protection lead and on call | RB-25 |
| AL-29 | Budget threshold | Monthly forecast over 80% (P3) or 100% (P2) of budget; daily spend over 3 times the 7-day average | P3, then P2 | Lead and founder | RB-13 |
| AL-30 | Vendor degraded | Payment, identity, SMS, WhatsApp or satellite provider error rate over 20% for 15 minutes, or their status page reports an incident | P2 | On call | RB-22 |
| AL-31 | Mobile rollout health (R2), each app on each store | Crash-free sessions below 99%, or upload success below SLO-07, on the new version during the App Store phased release or the Play staged rollout | P2 | On call and release manager | RB-19, RB-36 |
| AL-32 | Scheduler missing | Celery beat heartbeat missing for 5 minutes, or a daily job (reconciliation, retention, audit check, inventory check, rent matching, payee checks, registration delays, land watch schedule) did not start | P2 | On call | RB-12 |
| AL-33 | Payee account-name mismatch | Any release blocked because the payee's account name did not match the verified payee (FR-ESC-015) is a P3 notice. More than 3 blocks for one payee or one staff member in 24 hours is P2. Any attempt to override or bypass the block, or a failure of invariant check 3, is P1 | P3, P2, P1 | Operations lead; then lead; P1 adds the founder | RB-28 |
| AL-34 | Institution verification failures spike | More than 5 institution, agency or vendor verifications failing in 24 hours; a verified payee's bank details changed without a second administrator (FR-ADM-003); or any payment instruction raised against an unverified or suspended institution (P1) | P2; P1 | Operations lead and on call; founder for P1 | RB-27 |
| AL-35 | Missed or unconfirmed care visit (R2) | A visit with no check-in 60 minutes after its scheduled time; a visit unconfirmed 24 hours after check-out (FR-CARE-005); a visit still unconfirmed 72 hours after check-out, now in the reviewer's queue (FR-CARE-004); a confirmation code locked after 5 wrong attempts; two consecutive missed visits for the same family member (P1) | P2 in the country's local hours; P1 | Operations lead and the client's case manager. Engineering only if the alert itself failed | RB-30 |
| AL-36 | Carer concern raised (R2) | Any concern raised by a carer (FR-CARE-006) routes to a reviewer and the operations lead the same day. A concern marked urgent (health or safety) pages the welfare escalation owner at any hour | P2 same day; P1 if urgent | Operations lead (welfare escalation owner) and the reviewer on duty; founder for P1 | RB-29 |
| AL-37 | Rent late batch (R2) | Rent-matching job did not run or failed (P2); late rent on more than 20% of properties with rent due that day (P2); any rent line that landed in a Haily or escrow account instead of the owner's account (P1) | P2; P1 | Operations lead and on call; founder for P1 | RB-31 |
| AL-38 | Errand overdue (R2) | An errand past its target time by 2 working days with no step recorded; or an errand document (passport, ID copy) held more than 7 days `[TO VERIFY]` after handover without deletion (13.1) | P3 | Operations lead; the case manager follows up the errand; RB-25 for the deletion case | RB-25 |
| AL-39 | Insurer file or API failure (R2) | Application or premium hand-off to the insurer failing for 1 hour, or a policy document not returned within the agreed time (P2); any premium payment line that landed in a Haily or escrow account (P1) | P2; P1 | On call and founder (insurer relationship owner) | RB-32, RB-22 |
| AL-40 | Country configuration change in production | Any import or edit of a country configuration bundle in production (P2, acknowledged against the release record). P1 if it was not through RB-33, was done by one person, or changed the data location field | P2; P1 | Lead and founder | RB-33; RB-21 if unexplained |
| AL-41 | Cross-country access denied spike | More than 20 cross-country access denials in 1 hour, or more than 5 for one user (P2); any cross-country read that succeeded for a role not allowed it, found by invariant check 6 (P1) | P2; P1 | Lead; data protection lead for P1 | RB-21, RB-18 |
| AL-42 | Holiday calendar or country configuration gap | A live country's holiday calendar covers less than 90 days ahead, or a required bundle item (currency, bank, legal text, data location) is empty in production | P3 | Country lead and an administrator | RB-33 |
| AL-43 | Crash or ANR rate high (R2) | Per app and platform over 24 hours: crash rate above 1% of sessions, Android user-perceived ANR rate above 0.47%, or iOS hang rate above baseline (assumptions near the stores' thresholds `[TO VERIFY]`) | P2 | On call and release manager | RB-36 |
| AL-44 | Store rating drop (R2) | Average rating over the last 7 days drops by 0.5 or more on either store, or 5 one-star reviews mention the same fault in a day (assumptions) | P3 | Release manager and operations lead | RB-35 |
| AL-45 | Attestation failures (R2) | Haily Field registration or integrity check failures above twice the 7-day baseline, per platform; or any Play Integrity or App Attest service error for 15 minutes | P2 | On call and reviewer | RB-07, RB-36 |
| AL-46 | Push credentials (R2) | APNs or FCM rejects Haily's credentials, push acceptance below SLO-23 for 30 minutes, or a push credential or the Apple distribution certificate expires within 30 days | P2 (P3 for expiry notice) | On call | RB-37 |
| AL-47 | Store notice (R2) | A store rejects a submission, sends a policy warning or removal notice, or flags the Data safety form or privacy label | P2 | Release manager, lead and founder | RB-35 |
| AL-48 | Payables overdue | Any payable or approved expense past its due date (10 working days after acceptance, assumption); daily count by country, and SLO-24 below target for the week | P3 | Operations lead | 6.7; RB-41 when a professional chases |
| AL-49 | Failed payment lines | A confirmation import marks any line failed, or an issued run has no confirmation by 12:00 the next working day | P2 | Operations lead and the run's preparer | RB-40 |
| AL-50 | Rate card change in production | Any rate card version approved; any change to expense limits or tax rules in a country configuration; any write to `pro_rate_card` or `pro_scope` outside the approval flow | P3 for an approved change (founder and operations lead told the same day); P1 for a write outside the flow | Founder and operations lead; on call and lead for P1 | RB-21 for P1 |
| AL-51 | Unusual expense volume | In a week, claims by one professional or total claim value above twice the 8-week average; more than 3 claims without a receipt from one person in a month; a receipt hash seen before (assumptions) | P3 | Operations lead and a reviewer | RB-41 step 2 (check the facts); RB-27 if a payee looks wrong |
| AL-52 | Payment run integrity | Invariant check 7 fails; a downloaded bulk file's hash differs from the approved run; the operating account's secret is read by any role other than PRO's integration job | P1 | On call, lead and founder | RB-40, RB-21 |
| AL-53 | Payee lock or refund source breached | Any release instruction to a changed payee account attempted before its cooling-off ends, or without the client's approval, two staff approvals and fresh checks; any refund instruction addressed to an account other than the recorded source account without a completed RUL-29 exception path; any fee refund outside the payment provider; invariant check 8 fails. The platform blocks the instruction; the alert is for the attempt | P1 | On call, operations lead, lead and founder | RB-42, RB-43; RB-24 if anything was sent |
| AL-54 | Payee change activity | Every payee change started, and every change request received by message and recorded under RB-42 (P3 notice to the operations lead, the client's case manager and the client on a second channel). More than 2 changes on one escrow or held amount, more than 3 started by one staff member in 7 days, or a change started within 7 days of a scheduled release (P2). A change to the same new account across different clients (P1) (assumptions) | P3, P2, P1 | Operations lead; lead for P2; founder for P1 | RB-42 |
| AL-55 | National identity service | IF-03 national identity checks failing or timing out for 30 minutes, or a report release or payee verification waiting on a check for more than 2 working days (P2); a check result stored with an image or biometric field (P1) | P2; P1 | On call and operations lead; data protection lead for P1 | RB-45; RB-18 for P1 |
| AL-56 | Official search record integrity | A search task closed without a channel record, a Haily account or a registry reference; an upload of a search result attempted from a runner, seller, agent or client account (blocked, P3); an official result that differs from one handed over (P2); a sign-in to the registry portal account from a new device, outside 07:00 to 19:00 local time, or by a user not on the custodian's list, where the registry reports sign-ins `[TO VERIFY]` (P2); invariant check 9 fails for a search (P1) | P3, P2, P1 | Registry account custodian and operations lead; lead for a sign-in alert; founder for P1 | RB-44; RB-21 for a suspicious sign-in |
| AL-57 | Re-check sample and results | The month's sample not drawn by the second working day, or re-checks overdue at month end (P3); a re-check assigned to someone linked to the case (P2, and the assignment is blocked); any failed re-check (P1, because releases on affected escrows must freeze at once) | P3, P2, P1 | Re-check coordinator and operations lead; founder for P1 | RB-46 |
| AL-58 | Release instruction not sent on the day of the last approval | An approved release instruction still not sent at the end of the working day on which its last approval was recorded (`release.send_overdue`, FR-ESC-018), including approvals recorded after bank hours. A P3 list at 15:00 local time of releases approved that day and not yet sent (assumption) | P1; P3 for the list | On call, operations lead and founder | RB-08 |
| AL-59 | Bank has not confirmed payment within the target | A sent release instruction with no bank confirmation of payment `[2 working days, TO VERIFY]` after it was sent (`release.bank_overdue`, FR-ESC-018, NFR-PERF-06). The monthly median from last condition closed to seller paid above `[5 working days, TO VERIFY]` (P3 to the founder) | P2; P3 for the median | Operations lead, bank relationship owner, then on call | RB-08 |
| AL-60 | Escrow balance mismatch | The daily check finds an escrow or held amount whose figure from the bank differs from the platform's confirmed balance, or has no figure from the bank by 12:00 local time on a working day (P2); a difference on an escrow with an instruction approved or sent and not yet paid (P1). Releases and refunds on that escrow are blocked by the platform until resolved | P2; P1 | Operations lead and on call; founder for P1 | RB-47 |
| AL-61 | Conversion outside the agreed programme margin | A bank conversion whose margin over the reference rate is above the programme margin plus the agreed rounding, or whose fees exceed the programme fee schedule; a transfer partner delivery short of its accepted quote by more than the agreed rounding `[TO VERIFY]` (`fx_conversion.outside_margin`, FR-ESC-023) (P2). Any accepted quote with a Haily margin, a stale reference rate or a "best rate" claim without a complete comparison; invariant check 11 fails (P1) | P2; P1 | Operations lead and a reviewer; bank relationship owner; founder for P1 | RB-48 |
| AL-62 | Daily rate comparison failed or a source is stale | The day's comparison run is partial or failed after the last retry, or the reference rate is older than the stale limit `[TO VERIFY]` so new quotes are refused (P2); the two reference sources differ by more than `[TO VERIFY]`% (P2); a provider stale for 3 working days running (P3) (FR-ESC-024, IF-14) | P2; P3 | Operations lead, then on call for a collection fault | RB-48; RB-22 for a vendor outage |
| AL-63 | Registration late or refused | A registration not lodged, or not acknowledged by the registry, by its lodge-by date (`registration_lodge_working_days` after the release confirmation; `ownership.registration_delays`, FR-CASE-018), or a registration step past its target duration (P3, once per registration). The registry refuses a registration (P2, the same day) | P3; P2 | The case manager and Haily's lawyer on the case; operations lead and founder for P2. Engineering only if the alert itself failed | RB-49 |
| AL-64 | Change on a watched plot with no incident (R2) | A change found by a search, visit or satellite comparison is a P3 notice to the case manager the same day. No incident opened by its due time (`watch.incident_working_days`; `ownership.watch_incidents_overdue`, RUL-40) is P2 in the country's local hours | P3; P2 | The client's case manager and the reviewers; operations lead for P2. Engineering only if the alert itself failed | RB-50 |
| AL-65 | Land watch checks overdue or lapsing (R2) | A search or visit still open `watch.check_overdue_working_days` (`[5, TO VERIFY]`) after its due date, reported once; a daily list of watches lapsed unpaid and of yearly watches whose paid date falls within `watch.expiry_notice_days` (`[30 days, TO VERIFY]`), each listed once per paid period (`ownership.watch_followups`) | P3 | The case manager on the check's case (the country's case managers if it has none); the list to the country's case managers, read by the operations lead | 6.9; RB-44 for a search that cannot be obtained |

Alert hygiene rules:

- Every alert has a runbook link in its description.
- Every P1 or P2 alert has a named owner.
- Alerts are defined in Terraform next to the resource they watch.
- Alerts are tested in staging by forcing the condition at least once before R1 goes live, and after any change.
- Alerts about people (AL-35, AL-36) and about clients' land (AL-63 to AL-65) route to operations, not engineering. Engineering is paged only when the alert pipeline itself fails. Their messages carry a case reference, never a name or a health detail.
- From country 2, every alert carries the country code and routes to that country's Tier 1 where the route says operations.

### 8.4 Dashboards

| Dashboard | Audience | Shows |
|---|---|---|
| Platform health | On call, lead | Golden signals per service, SLO status and budgets, open alerts, current flag states, current version |
| Deploy | Release manager | Blue/green target groups, error rate and latency by version, migration status |
| Escrow operations | Operations lead, reviewers, on call | Approved not sent, sent not confirmed, confirmations by age, bank import results, mismatches, payee changes in cooling-off with their end times, refunds by destination, escrows frozen after a failed re-check. No client personal data beyond escrow reference |
| Evidence and uploads | On call | Upload rates, failures, scan backlog, replication lag, integrity checks |
| Workers | On call | Queue depth and age per queue, job success, retries, dead letters, beat heartbeat |
| Integrations | On call | Per vendor: request rates, errors, latency, status page state; partner API usage by version (R2) |
| Security | Lead, data protection lead | MFA failures, lockouts, exports, privileged changes, break-glass use, WAF blocks, security findings |
| Data protection | Data protection lead | Retention job results, open data subject requests and their age, legal holds |
| Backups and DR | Lead | Backup job status, latest restorable time, cross-region copy status, last restore drill result |
| Cost | Lead, founder | Daily spend by service and environment, forecast, budget |
| Mobile (R2) | Lead, release manager | Per app and platform: submission and review state, phased release and rollout stage, crash-free sessions, ANRs and hangs, version adoption against the minimum version, attestation and signature failures, fraud flags, push acceptance, store ratings |
| Business operations | Founder, operations | The A9 metrics (8.6), by country |
| Family lines (R1 FEE; R2 CARE) | Operations lead, case managers | Institution verifications, invoices awaiting check, receipts outstanding, amounts held at the bank against the bank's own figures, visits today by state, concerns open. Names shown only to roles allowed (FR-ANL-003, 12.1) |
| Property, errands and insurer lines (R2) | Operations lead | Rent due and late, matching job result, repairs, errands by state and overdue, insurer hand-offs and failures |
| Country | Lead, founder, country leads | Per-country availability (SLO-21), flag states per country, configuration bundle version, calendar coverage, cross-country denials, per-country A9 metrics |

### 8.5 Log management and retention

**Rules for what is logged**

- Logs are structured JSON with timestamp (UTC), service, version, environment, trace ID, user ID (internal ID only), request path template, status and duration.
- Logs must not contain passwords, one-time codes, tokens, card data, full national ID numbers, document contents, health readings and invoice line items, care concern text, insurance application details, plot coordinates, evidence signed URLs, or free text from clients. A log filter in Django and Next.js removes known fields; a CI test checks the filter.
- Application logs are operational logs. They are not the audit log. The audit log (FR-AUD-001) is business data in the database and follows NFR-AUD-01.

**Retention**

| Log type | Store | Retention (assumption) | Reason |
|---|---|---|---|
| Application and access logs, production | CloudWatch Logs | 30 days hot, then exported to the log archive bucket | Troubleshooting |
| Application logs, archive | S3 log archive in `tenmina-security`, encrypted, Object Lock governance mode | 12 months `[TO VERIFY]`, then deleted | Incident investigation. Kept short because logs may still hold personal data such as IP addresses |
| Load balancer, CloudFront and WAF logs | S3 log archive | 12 months `[TO VERIFY]` | Security investigation |
| CloudTrail (all accounts) | S3 log archive with Object Lock compliance mode | 7 years `[TO VERIFY]` to match the escrow and payment class in C5.2 | Who changed what in AWS, including key use for release instructions |
| VPC flow logs | S3 log archive | 90 days | Security investigation |
| Sentry events | Sentry | 90 days `[TO VERIFY]` plan default | Debugging |
| Dev and staging logs | CloudWatch Logs | 14 days | Synthetic data only |
| Application audit log | RDS, append-only, hash-chained | At least as long as the longest data class it covers (C5.2, NFR-AUD-01) | Business record; see 13 |
| Security event extract | S3 log archive | Same as CloudTrail | Exports, MFA events, privileged changes for investigation |

Access to log archives is read-only for engineers through SSO and is itself logged by CloudTrail.

### 8.6 Business monitoring

The operating dashboard (FR-ANL-001) is a product feature. Operations also watches a small set of signals that show a business process going wrong, even when the platform is technically healthy.

| A9 metric or signal | Watched for | Alert or review |
|---|---|---|
| Paid reports per month, by tier and country | Sudden drop day on day (possible payment or order fault) | Daily check; AL-12 if paired with payment errors |
| Turnaround, median and 90th percentile | Rising 90th percentile | Weekly operations review |
| Time per workflow step | Steps over target; overdue tasks not alerted (FR-NTF-003 fault) | Weekly operations review |
| Cost per report | Missing cost entries | Monthly |
| Verdict mix | Unusual shift (possible template or rule fault) | Monthly; the lead checks RUL-02 tests if green rises sharply |
| Conversion report to escrow and to build | Drop after a release | Release review |
| Lead source and conversion | Missing lead source (FR-ORD-005) | Monthly |
| Escrows opened, value held, value released | Value released not matching bank confirmations | AL-11 and monthly reconciliation with the bank |
| Milestones submitted, passed first time, failed, flagged for fraud | Spike in fraud flags (possible attack or app fault) | AL-17; weekly reviewer meeting |
| Listings live, views, enquiries, sales | Listings live while `listings.enabled` should be off; badges past expiry still live | Daily automated check (P2 if found) |
| Disputes opened, resolved in time | Releases not frozen while a dispute is open (RUL-15) | Daily automated check (P1 if found) |
| Payments to institutions per month, value, share with receipt returned within target, by country | Receipts outstanding rising; a payment to an institution whose verification has lapsed | SLO-17; AL-34; weekly operations review |
| Care visits scheduled, completed, confirmed by family, by country | Completion or confirmation rate falling for one carer or one family (a no-show pattern, or a family that cannot confirm) | AL-35; weekly reviewer meeting; RB-30 |
| Properties under management, rent collected, repairs completed, by country | Rent collected below rent due for two months; a repair released without inspection evidence | AL-37; monthly; invariant check 5 |
| Errands completed, median days to completion, by country | Median rising; documents held past handover | AL-38; monthly |
| Policies sold through insurer partners, claims paid, by country | Any premium amount in Haily's own reconciliation (must be 0); renewals missed | AL-39; invariant check 4; monthly with the insurer |
| Metrics by country (FR-CTY-003) | Activity in a country whose `country.<code>` flag is off; a live country with no activity for 5 working days | Daily automated check (P2 if found); weekly review |
| Client satisfaction | Drop after a release | Monthly |
| Professional pay: payables accepted, paid within target, overdue, held; expense claims; cost per report from payables, by country and role | Overdue rising; failed lines; a claims spike; a hold with no fraud or misconduct reason | SLO-24; AL-48, AL-49, AL-51; weekly operations review |
| Fund and evidence protection: payee changes, requests received by message, refunds by destination, searches by channel, identity checks waiting, re-checks drawn, done and failed, by country | Payee changes clustering on one staff member, one new account or one release week; search results handed over rising for one runner; re-check failures for one professional | SLO-25, SLO-26; AL-53 to AL-57; monthly review by the founder |
| Release timing and confirmed funds: releases sent the same day, bank payment times, median last condition closed to seller paid, daily balance checks matched and mismatched, by country | Sends slipping to the next day; one bank route always slow; mismatches recurring on one escrow or after one statement import | SLO-27; AL-58 to AL-60; monthly with the bank relationship owner |
| Exchange: quotes accepted by route, conversions within and outside the programme margin, partner deliveries short of quote, claims open and recovered, comparison runs complete, partial or failed, programme rate rank, releases blocked by a shortfall, by country and corridor | Margin creeping up on one route or band; one partner often short; comparison failing on one source; shortfalls clustering after a currency move | AL-61, AL-62; monthly with the bank relationship owner; quarterly review of the buffer and providers by the founder |
| Registration and land watch: registrations opened, lodged within target, acknowledged, queried, refused and handed over, days from release to acknowledgement and to certificate; watches active, lapsed and ended; searches and visits done on time; changes found by source; incidents opened in time, by country | Lodgements slipping for one lawyer; registrations open longer than the registry's usual time `[TO VERIFY]`; checks overdue in one area (no field coverage); changes clustering in one area; watches lapsing unpaid | AL-63 to AL-65; weekly operations review; monthly review by the founder |
| Safety incidents | New entries in the restricted incident log | Operations lead; not routed to engineering |

**Invariant checks** run every hour in production and page (P1) on any failure, because they check money and safety rules in live data, which tests alone cannot do:

1. No escrow is in "Release approved" or "Released" with an open condition, an open dispute, or, for a land, building, off-plan or listing purchase, a missing fresh search or one whose registry result is dated more than `[14 days, TO VERIFY]` before the approval (RUL-06, RUL-07, RUL-15). A condition of a held-back share is not open for the main release (17, issue 45). Fee, care, errand and other releases need no fresh search.
2. No release instruction has fewer than two distinct approvers with release rights at the time of approval, and no approver approved their own request (RUL-05).

3. No release instruction names a payee whose account name was not matched to a verified payee (an institution, supplier, vendor, professional, or the seller or developer in a purchase escrow), no payee record is "verified" without a second administrator on its bank details, no account name has a source other than the bank's name check or a second-checked bank letter, and no instruction names a runner or staff member or is of a cash type (FR-ESC-015, RUL-22, FR-ADM-003, FR-FEE-006). (R1)
4. No payee on any instruction, and no collection account shown to a client, is a Haily-owned account; every premium instruction names the insurer's account and every rent record names the owner's own account (RUL-01, RUL-24, RUL-25). (R1; extended to rent and premiums in R2)
5. No carer or agent payment release references a visit or task without a confirmation record from the family or the resulting document, and no repair release lacks an inspection record (RUL-23, FR-PMG-005). (R2)
6. No record was read across countries in the last hour by a role without cross-country rights (FR-ACC-007). (R2, when country 2 is live)
7. No release instruction names a `contracted_professional` payee; no payment line names any other payee kind, or a payee that is not verified with a matched name; no payment run debits an account that is not an operating account; no run was approved by its preparer (RUL-27, FR-PRO-005, FR-PRO-006). (R1)
8. No release instruction pays an account other than the payee account fixed when terms were agreed, unless a payee change for it has the client's approval, two distinct staff approvals with release rights, passed fresh identity and account-name checks, a recorded second-channel notice, and a cooling-off that ended before the instruction; no change was approved by the person who started it; no refund instruction names an account other than the recorded source account unless the RUL-29 exception path is complete and the account is in the client's own name; no fee refund was made outside the payment provider; no release goes out on an escrow frozen after a failed re-check (RUL-28, RUL-29, FR-ESC-016, FR-ESC-017, FR-PAY-008, FR-RPT-012). (R1)
9. No report was released, and no payee verified, while a required national identity check was missing or failed; no identity record holds an image or biometric field; no search task was closed without an official channel record naming a Haily account, a staff submitter and a registry reference; no search evidence was uploaded by a runner, seller, agent or client account (RUL-30, RUL-31, FR-ACC-013, FR-CASE-016). (R1)
10. No release or refund instruction was approved or sent for more than its escrow's confirmed balance (bank-confirmed events matched by its virtual account, less other instructions not yet paid), or while that escrow's latest daily balance check was an unresolved mismatch; no bank event counts for an escrow without its virtual account number or reference; no escrow account on record is in Haily's name or is an operating account (RUL-34, FR-ESC-019). (R1)
11. No accepted quote has a Haily margin above zero, a reference rate older than the stale limit, a bank-route rate other than the programme rate in force, or a "best rate" claim without a complete comparison run of that day; no conversion instruction was approved without the client's accepted quote; no release was sent while the escrow's local-currency confirmed balance was short of it; no escrow is closed with money left in any currency; no escrow's price currency is one its country's configuration does not allow (RUL-35, RUL-36, FR-ESC-022, FR-ESC-023). (R1)

Checks 1, 2 and 4 raise AL-11. Check 3 raises AL-33. Check 5 raises AL-35 at P1. Check 6 raises AL-41 at P1. Check 7 raises AL-52. Check 8 raises AL-53. Check 9 raises AL-55 at P1 for identity and AL-56 at P1 for searches. Check 10 raises AL-11. Check 11 raises AL-61 at P1. A check for a line that is off in every country reports "not applicable", never "pass".

---

## 9. Incident management

### 9.1 Severities

| Severity | Definition | Examples | Response | Updates | Review |
|---|---|---|---|---|---|
| SEV1 | Money, evidence, personal data or a person's welfare is at risk or harmed, or production is down | A wrong release instruction sent (wrong payee, amount, currency or escrow); a release sent while a condition or dispute was open; a release sent to a payee whose account name was not matched to a verified payee (FR-ESC-015); a release to a changed payee account before its cooling-off ended or without the full approvals (RUL-28), or a refund sent to an account other than the source without the exception path (RUL-29); a payee change made from a message, email or call; a report released on a search result or identity that turns out to be forged; a failed re-check on a case with an open escrow or a release already made (RUL-32); a premium, rent or purchase payment collected into a Haily account or an escrow it should not be in (RUL-01, RUL-24, RUL-25); a carer welfare incident: a family member found hurt, unwell, unsafe or missing during or after a care visit, or a carer harmed, run under the people-first process in 9.8; care, health, tenant or errand documents about an identified person exposed; evidence store compromised, evidence deleted or altered; audit chain broken by tampering; confirmed or likely personal data breach; production down for all users over 15 minutes in any country; region loss | Page now. Incident commander named within 15 minutes. Founder told within 30 minutes | Internal every 30 minutes; clients and bank as in 9.4 | Written review within 5 working days |
| SEV2 | A key function is broken or degraded for many users, or a safety control is weakened, with no harm yet | Release instructions cannot be sent; bank confirmations cannot be recorded; uploads failing for many users; overlay checks failing; payment provider down; MFA failing for staff; replication to the second copy stopped; backups failing for more than 24 hours; care visit alerts not firing (FR-CARE-005), so missed visits go unseen; the payee name-check unavailable with releases due; institution receipts not returning for more than 2 bank working days across many payments; rent-matching job failing for more than one bank working day; insurer hand-off down with renewals due; a country configuration import that failed half way; a whole country's stack down (pattern B); the national identity service down with report releases or payee verifications due (RB-45); Haily locked out of its registry portal account, or a search result handed over that differs from the official one (RB-44); a failed re-check with no open escrow (RB-46) | Page in hours (P2 rules). Incident commander named within 30 minutes | Internal every 60 minutes; status page if users see it | Written review within 10 working days |
| SEV3 | A function is degraded for some users, with a workaround | One notification channel down with others working; slow back office search; one vendor degraded; a statement import with unmatched lines; a single Celery queue backed up but draining; one institution's invoice channel down; a batch of overdue errands; an insurer's policy documents late; a holiday calendar gap (AL-42) | Next working hours | At start and end | Short note in the incident log; review if it repeats |
| SEV4 | Minor fault, no client effect | A dashboard broken; a non-critical scheduled job retried; a cosmetic error | Normal backlog | None | None |

When unsure, choose the higher severity. It can be lowered later.

### 9.2 Incident roles

In a three-person team, one person may hold two roles. For SEV1, the incident commander should not also be the main hands-on fixer if a second engineer is available.

| Role | Who | Does |
|---|---|---|
| Incident commander | Lead by default; primary on call until the lead joins | Declares severity, decides, assigns work, approves risky actions, keeps the timeline, closes the incident |
| Operations responder | On-call engineer, other engineers | Investigates and fixes through runbooks |
| Communications lead | Operations lead (clients, families, carers), founder (bank, insurer partners, institutions, regulator, investors) | Sends messages from the templates in 9.4 |
| Welfare lead (care visit incidents, R2) | Operations lead; founder as backup | Runs a SEV1 welfare incident under 9.8. Engineering joins only if the platform contributed |
| Scribe | Anyone not fixing; may be the incident commander | Timeline in the incident channel: time, action, who, result |
| Data protection lead | Founder until a dedicated person is named | Joins any incident with possible personal data exposure; owns Act 843 steps (9.6) |

### 9.3 Incident process

```mermaid
flowchart TD
    A["Alert, client report or staff report"] --> B["On call acknowledges"]
    B --> C{"Money, evidence or personal data at risk?"}
    C -- "Yes" --> D["Declare SEV1. Page lead and founder"]
    C -- "No" --> E["Set severity SEV2 to SEV4"]
    D --> F["Contain: pause instructions, revoke access, read-only mode as needed"]
    E --> G["Diagnose with dashboards and runbook"]
    F --> G
    G --> H["Mitigate: rollback, flag off, failover, vendor fallback"]
    H --> I{"Service and safety restored?"}
    I -- "No" --> G
    I -- "Yes" --> J["Communicate resolution"]
    J --> K{"Personal data breach?"}
    K -- "Yes" --> L["Act 843 notification steps"]
    K -- "No" --> M["Close incident"]
    L --> M
    M --> N["Blameless post-incident review and actions"]
```

Steps:

1. **Detect.** From an alert, a client, staff or a vendor.
2. **Acknowledge and open.** The on-call engineer opens an incident record (ticket plus a dedicated chat channel named `inc-<date>-<short-name>`) and sets the severity.
3. **Contain first for money, data and people.** For any SEV1 touching escrow or a payee, switch on `escrow.instructions_paused` before investigating. For a premium or rent found in a Haily account, switch the line off for that country and start the return the same day (RB-32, RB-31). For a suspected breach, preserve evidence (do not delete logs or instances), then revoke access. For a welfare incident, 9.8 runs first and this process follows.
4. **Diagnose and mitigate.** Use the runbook. Prefer the fastest safe mitigation (rollback, flag off) over a root-cause fix.
5. **Communicate.** On the cadence in 9.1 using 9.4.
6. **Resolve.** Confirm with dashboards and, for escrow, with the bank.
7. **Close.** Severity confirmed, timeline complete, follow-ups ticketed.
8. **Review.** Blameless review (9.5).

All incident records are kept as operational records. Incident records that involve personal data or money are kept for the escrow and payment retention period in C5.2 `[TO VERIFY]`.

The operational incident log is separate from the restricted field safety incident log (FR-CASE-010).

### 9.4 Communication templates

**Internal SEV1 or SEV2 opening message**

> INCIDENT [SEV level] — [short name]
> Started: [time GMT]. Detected by: [alert ID or person].
> What we know: [one or two sentences].
> Effect: [who is affected; money, evidence, data at risk yes or no].
> Incident commander: [name]. Next update: [time GMT].

**Status page and portal banner, outage**

> We are having a problem with the Haily platform. You may not be able to sign in or upload documents. We are working on it. Your documents are safe and no payments are released while we fix this. Next update by [time GMT] ([time in UK], [time in US East]).

**Client email, delayed release**

> Dear [name],
>
> The release of payment for [escrow reference] is delayed because of a technical problem on our side. The money is still held safely by [bank name]. Nothing has been paid out.
>
> We expect to send the release instruction by [date and time]. [Case manager name] will confirm when the bank has paid.
>
> We are sorry for the delay.

**Bank notification, suspected wrong or duplicate release instruction**

> URGENT — please hold payment
>
> Haily release instruction [instruction ID], escrow [bank reference], sent [date and time GMT], may be wrong. Please do not act on it. If it has already been processed, please start your payment recall procedure.
>
> Haily contact: [name, phone]. We will call your escrow operations desk now to confirm by voice.

**Bank notification, Haily security incident**

> Haily is dealing with a security incident that started on [date]. As a precaution we have paused all release instructions from [time GMT]. Please do not act on any Haily instruction dated after [time GMT] until we call you to confirm it by voice. We will confirm when instructions resume.

**Client notification, personal data breach** (wording to be reviewed by the lawyer `[TO VERIFY]`)

> Dear [name],
>
> On [date] we found that [plain description of what happened]. This may have affected the following information about you: [list].
>
> What we have done: [actions]. What you can do: [steps, for example watch for messages claiming to be from Haily asking for money or codes; Haily will never ask you to pay purchase money to a Haily account].
>
> We have told the Data Protection Commission. If you have questions, contact [data protection lead, email, phone].

**Client message, missed or unconfirmed care visit** (R2)

> Dear [name],
>
> [Carer first name] did not check in for the visit to [family member first name] planned for [date, time, local]. We have called [carer first name] and [family contact first name]. [What we know, one sentence.] We will send another carer by [time] or confirm the visit happened. You will not be charged for a visit that is not confirmed.
>
> [Case manager name] will call you at [time in client's time zone].

**Client warning, payee or bank-detail change request** (sent on a second channel, never the one the request came on; RB-42)

> Dear [name],
>
> On [date] we received a request by [phone, email, WhatsApp or message] to change the account that [payee role, for example "the seller"] is paid into for [escrow or item reference]. We have not acted on it. We never change who gets paid because of a message, email or call.
>
> If the change is genuine, it will come to you in the Haily app or website for your approval, with the checks we have done. Nothing changes unless you approve, and no money can go to a new account until [cooling-off] after that.
>
> If you did not expect this, or anyone asks you to pay somewhere new, do not pay. Call [case manager name] on [number from your account page].

**Client notice, correction after a failed re-check** (RB-46; wording reviewed by the lawyer `[TO VERIFY]`)

> Dear [name],
>
> Each month an independent professional re-checks a random sample of our work. A re-check of [report or condition reference] found [plain description of what was wrong].
>
> What this means for you: [effect in one or two sentences]. We have issued a corrected report, version [n], on [date]. [If an escrow is open: As a precaution, no money can move on [escrow reference] until we have finished checking. The money stays at [bank name].]
>
> [Case manager name] will call you at [time in your time zone] to explain and answer questions.

**Insurer notification, misrouted premium** (R2)

> A premium of [amount] for policy [reference] was paid into [Haily account or escrow reference] on [date] instead of your account. Haily does not hold premiums. We are returning the amount to [payer or insurer, as the agreement says] today and will send proof. Please confirm whether the policy is affected.
>
> Haily contact: [founder name, phone].

### 9.5 Post-incident review (blameless)

- Required for every SEV1 and SEV2, and for any SEV3 that repeats within 30 days.
- Led by someone who was not the main fixer where possible.
- The review asks how the system and process allowed the problem, not who caused it. People are not named as causes.
- Contents: summary; timeline; effect (users, money, evidence, data, SLO budget used); what went well; what went badly; contributing factors; actions with owners and dates.
- Actions that reduce the chance of a repeat take priority over new features in the next sprint.
- Reviews are shared with all staff. Reviews involving the bank are shared with the bank in summary. Reviews of breaches are shared with the insurer if the policy requires `[TO VERIFY]`.

### 9.6 Act 843 personal data breach notification

The Data Protection Act 2012 (Act 843) requires a responsible party to notify the Data Protection Commission and the affected data subjects when personal data has been accessed or acquired by an unauthorised person. The exact deadline, form and content are `[TO VERIFY]` with the lawyer. Until confirmed, Haily works to these internal targets (assumptions):

| Step | Time from discovery | Owner | Action |
|---|---|---|---|
| 1 | 0 to 1 hour | On call | Declare SEV1. Contain. Preserve logs, snapshots and affected objects. Call the data protection lead |
| 2 | Within 4 hours | Data protection lead, lead | Initial assessment: what data, whose data, how many people, how it happened, whether it is still happening, whether data was encrypted and keys safe |
| 3 | Within 24 hours | Data protection lead, lawyer | Decide whether the event is a notifiable breach. Record the decision and reasons even if the answer is no |
| 4 | Within 72 hours `[TO VERIFY]` legal deadline | Data protection lead | Notify the Data Protection Commission in the required form `[TO VERIFY]`: nature of the breach, categories and approximate number of people and records, likely effects, measures taken, contact person |
| 5 | As soon as reasonably possible after step 3, and no later than the Commission notice unless the lawyer advises otherwise | Data protection lead, operations lead | Notify affected people by email and, where the risk is high, by phone. Use the template in 9.4. Never put details of the breach in SMS or WhatsApp beyond "please check your email" (FR-NTF-004) |
| 6 | Within 72 hours | Founder | Notify the insurer if the policy requires `[TO VERIFY]`; notify the partner bank if escrow data or staff credentials were involved |
| 7 | Ongoing | Data protection lead | Record the breach in the breach register: facts, effects, actions, notifications sent, dates |
| 8 | Within 10 working days | Lead | Post-incident review; actions tracked to closure |

Special cases:

- **Safety data** (threat and incident logs about disputed plots): a breach could put people in physical danger. The operations lead and founder decide within 4 hours whether to warn the people named and field staff directly, before formal notices.
- **Consent videos**: treat as high risk because they identify family heads, sellers and witnesses.
- **Care visit and health data** (care plans, readings, concerns, health invoices, insurance applications): treat as high risk. The people concerned are often elderly or unwell. The client and the family contact in the care plan are told by phone, not only by email.
- **A second country (R2)**: that country's data protection law and regulator apply to its data `[TO VERIFY]`. RB-26 records the country's notification deadline, form and contact in this section before `country.<code>` is turned on, and the "open a country" checklist (16.4) requires it. Nigeria is the assumed second country (Q-15).

### 9.7 Bank notification steps

| Event | Notify the bank | How | Within |
|---|---|---|---|
| Suspected wrong, duplicate or unauthorised release instruction | Yes | Phone to the escrow operations desk, then written notice (9.4) | Immediately |
| Haily security incident that may affect instruction integrity (staff credential compromise, key compromise, AWS account compromise) | Yes | Phone, then written notice; agree a voice call-back for every instruction until cleared | Within 1 hour of declaring SEV1 |
| Platform outage delaying instructions beyond the agreed time | Yes, if any instruction is due | Email to the operations desk | Same bank working day |
| Change to the instruction format or channel | Yes | Per 5.7 | 30 days `[TO VERIFY]` ahead |
| Personal data breach involving escrow parties | Yes, as agreed in the bank agreement `[TO VERIFY]` | Founder to relationship manager | Within 72 hours `[TO VERIFY]` |
| Premium, rent or other money that landed in a Haily account or in an escrow it should not be in | Yes | Phone to the operations desk; return instruction with two-person approval; written record | Same bank working day (RB-31, RB-32) |
| Payee account-name mismatch where the bank's name record may be wrong | Yes | Phone to the operations desk; the bank confirms the account holder to a named approver | Before any release to that payee (RB-28) |
| A payee or bank-detail change request that looks like fraud (a new account for a payee on an open escrow, a request naming the bank, or the same new account across clients) | Yes, if it names an escrow or a held amount | Phone to the operations desk to flag the escrow; written note; the bank confirms no instruction to that account was received (RB-42) | Same bank working day |
| Refund to another account under the RUL-29 exception | Yes | The release instruction channel; the bank confirms the account is in the client's own name before paying (RB-43) | With the refund instruction |
| A per-escrow balance difference the platform cannot explain from its own records, or a deposit credited to the wrong virtual account | Yes | Email to the operations desk naming the escrow, its virtual account and both figures; phone if an instruction on it is approved or sent (RB-47) | Same bank working day |
| A release instruction not paid within `[2 working days, TO VERIFY]` (AL-59) | Yes | Phone to the operations desk with the instruction ID; written note if the bank gives a reason (RB-08) | Same bank working day |
| A conversion outside the agreed programme margin or fee schedule (AL-61) | Yes | Email to the operations desk and the relationship manager with the escrow, its virtual accounts, the accepted quote, the programme rate and the bank's conversion advice; a written claim for the difference under the programme agreement (RB-48) | Same bank working day |
| A failed re-check that freezes releases on an open escrow | Yes | Email to the operations desk naming the escrows frozen; any instruction already sent and not yet paid is recalled (RB-24) | Same bank working day |
| Wrong, duplicate or unauthorised bulk payment file for professionals | Haily's operating bank (not the escrow bank, unless invariant check 7 also failed) | Phone to the business banking desk to cancel or recall, then written request (RB-40) | Immediately |

The same steps apply to each further country's bank, through that country's contacts (6.6).

### 9.8 Welfare incidents during care visits (R2)

A welfare incident is a person in danger, not a platform fault. The process is people first, record second. Every time in this table is an assumption.

| Step | Who | Action |
|---|---|---|
| 1 | The carer on site | If anyone is hurt, unwell or unsafe: call the local emergency number first (Ghana ambulance and police numbers `[TO VERIFY]`; each country's numbers are in 6.6), then the family contact named in the care plan. Stay with the person if it is safe to do so. Then raise the concern in the app marked urgent (FR-CARE-006), or phone the operations lead if the app cannot be used |
| 2 | Operations lead (welfare escalation owner), within 15 minutes | Call the carer back. Confirm emergency services and the family have been called; call them if not. Decide whether a second Haily person goes to the address. Call the client abroad, whatever the hour there, and say plainly what is known and what is being done |
| 3 | Operations lead | Open a SEV1 incident (9.3) named by the case reference, not the person. The welfare lead runs it. Update the client at least every 2 hours until the situation is stable |
| 4 | Data protection lead | Limit who sees the record. Health details go only to the family, the client and the people treating the person. Nothing goes in SMS or WhatsApp beyond "please call us" (FR-NTF-004) |
| 5 | Founder | Decide whether the police, a regulator or the insurer must be told `[TO VERIFY]` with the lawyer. Check on the carer's own welfare |
| 6 | Operations lead, within 5 working days | Review with the carer, the family and the client: what happened, whether the care plan or the carer's training should change, whether the carer stays on the panel. Blameless as in 9.5 |

Rules: no payment decision is made during the incident. The visit is marked "incident" and the carer is paid for the time on site once the review is done, unless the review finds fault. The operational incident record holds facts and times, not opinions about the person's health. Engineering is involved only if a platform fault contributed, such as a concern that reached nobody (an AL-36 failure).

---

## 10. Backup and recovery

### 10.1 Principles

- The database and the evidence store are the two crown jewels. Losing either is a business-ending event.
- Every backup is encrypted with a KMS key that the backup vault account controls.
- At least one backup copy is in a different AWS account and a different region from production, so one compromised account or one region outage cannot remove every copy.
- The second region must meet the same data location test as the primary (C-09, NFR-PRIV-01, Q-07). If the Data Protection Commission accepts only hosting in Ghana and no AWS region is available there `[TO VERIFY]`, the hosting decision in document 02 must be revisited before R1 go-live.
- A backup that has not been restored in a test is not trusted.
- Each country's backups and replicas stay within the locations its law allows (FR-CTY-002). A country on hosting pattern B has its own backup account and DR region, and this section is repeated for its stack (2.7).

### 10.2 What is backed up

| Asset | Method | Frequency | Retention (assumption) | Copy location | Encryption |
|---|---|---|---|---|---|
| RDS PostgreSQL (all business data, audit log, escrow state) | RDS automated backups with point-in-time recovery (transaction logs every 5 minutes) | Continuous; daily snapshot | 35 days (RDS maximum) | Primary region, Multi-AZ | KMS customer-managed key |
| RDS cross-region | RDS cross-region automated backup replication | Continuous | 7 days `[TO VERIFY]` | Second region | KMS key in the second region |
| RDS long-term snapshots | AWS Backup plan, copied to `tenmina-backup` vault with vault lock | Daily, kept 35 days; monthly, kept 12 months; yearly, kept 7 years `[TO VERIFY]` against C5.2 | As stated | `tenmina-backup` account, second region | Backup vault KMS key |
| Pre-change snapshots | Manual snapshot by the pipeline before risky migrations (3.3) | Per release | 30 days | Primary region | KMS |
| Evidence objects (S3 `evidence`) | Versioning + Object Lock in compliance mode (document 02, ADR-04) + cross-region replication with replication time control | On every write | Retain-until date from the data class (C5.2); set to the minimum agreed period and extended, never shortened, until Q-08 is answered `[TO VERIFY]` | Second region bucket, owned by `tenmina-backup`, also with Object Lock | KMS keys in each region |
| Report PDFs and hashes | Same as evidence (stored in the evidence bucket under `reports/`) | On every write | As evidence | As evidence | KMS |
| Overlay layers | S3 versioning; source files kept | On upload | Life of the platform; old versions kept because results cite the layer version (FR-GEO-002) | Cross-region replication | KMS |
| Exports bucket | Not backed up. Exports expire after 7 days | — | 7 days | — | KMS |
| Redis | Not backed up. Holds no data of record. Celery tasks are re-created from database state if lost | — | — | — | In transit and at rest |
| Terraform state | S3 versioning; cross-region replication | On every apply | 90 days of versions | Second region | KMS |
| Infrastructure and application code, configuration | Git on GitHub; a weekly mirror to an S3 bucket in `tenmina-backup` | Weekly | 12 months | `tenmina-backup` | KMS |
| Secrets | Secrets Manager with replicas in the second region | On change | Current and previous versions | Second region | KMS |
| Business and country configuration (templates, condition sets, prices, flags, country bundles `CFG-<country>-vN`) | In the database, so covered by RDS backups; also a nightly JSON export to S3 for quick comparison and rollback (RB-33) | Nightly | 90 days; every promoted bundle version kept for the life of the platform | Second region, within the country's allowed locations | KMS |
| KMS keys | Not exportable. Multi-region keys for evidence and backups `[TO VERIFY]` design choice in document 02; deletion protected by a 30-day waiting period and an alert | — | — | — | — |
| Play upload key and Apple distribution certificate private key | Secrets Manager plus two offline encrypted copies each (4.8) | On creation and on yearly certificate renewal | Life of the app | Two physical locations | Hardware encryption |
| Release instruction signing keys | KMS asymmetric keys; not exportable. Recovery is by creating a new key and registering it with the bank (RB-06) | — | — | — | — |
| Contact lists and runbooks | Runbooks in Git; contact list in the on-call tool and a printed copy | Monthly print | Current | Office safe | Physical |

### 10.3 Immutability and deletion

- **Object Lock mode.** Evidence uses compliance mode from R1 (document 02, ADR-04), so no one, including the AWS root user, can delete a locked version early. Because a compliance-mode date can be extended but never shortened, each object's retain-until date is set to the minimum agreed period for its data class and extended later when Q-08 is answered. Any change to lock periods or mode is a high-risk change (5.5).
- **Legal holds.** Object Lock legal holds are placed on the objects of any case under legal hold (RB-17), in both regions.
- **Deletion at end of retention.** After the retention period ends and no legal hold applies, the retention job (13.1) deletes the object versions and records the deletion in the audit log (FR-EVD-002). Replication of delete markers is off, so the second copy is deleted by the same job, separately and logged.
- **Backups and erasure requests.** Personal data erased in production remains in backups until those backups expire. The privacy notice says so `[TO VERIFY]` wording with the lawyer. After any restore, the erasure log is replayed so erased data does not come back (RB-04).
- **Vault lock.** The AWS Backup vault in `tenmina-backup` uses vault lock so backups cannot be deleted before their retention ends, even by an administrator.

### 10.4 Recovery objectives

| Data or service | RPO target | RTO target | How it is met |
|---|---|---|---|
| Database, single-AZ failure | 0 (synchronous standby) | Under 5 minutes | RDS Multi-AZ automatic failover |
| Database, corruption or bad change | Up to 5 minutes | Under 2 hours | Point-in-time restore to a new instance (RB-04) |
| Database, region loss | Under 1 hour (NFR-AVL-02) | Under 4 hours (NFR-AVL-02) | Cross-region automated backup replication; Terraform rebuild in the second region (10.5) |
| Evidence, accidental deletion or overwrite | 0 (versions kept) | Under 1 hour per case | Restore previous version (RB-05) |
| Evidence, region loss | Under 15 minutes for 99.9% of objects (replication time control) | Under 4 hours | Point the application at the replica bucket |
| Application services | Not applicable (stateless) | Under 30 minutes in-region; part of the 4-hour region plan | Redeploy signed images |
| Release instructions in flight | 0. Every instruction is in the database before it is sent | Under 4 hours, and no instruction is re-sent without a check with the bank | RB-08 |
| Care visit schedule and check-ins (R2) | Up to 5 minutes | Under 2 hours. Meanwhile missed-visit calls are made by phone from the day's visit list, which the operations lead exports each morning `[TO VERIFY]` practicality | RB-30 by phone; RB-04 |

### 10.5 Disaster recovery scenarios

Each scenario starts with: declare an incident (9), pause release instructions (`escrow.instructions_paused`), tell the bank if any instruction is due.

**DR-A. Primary region loss (af-south-1 unavailable for a long period)**

1. Incident commander confirms the region event from the AWS Health Dashboard and external checks. Decide to fail over if the expected outage is over 1 hour or unknown. Record the decision time; the 4-hour RTO clock starts at detection.
2. Switch DNS for portal and API to a static maintenance page on CloudFront with an origin in the second region (prepared in advance).
3. Run the DR Terraform workspace for the second region: VPC, ECS cluster and services, ElastiCache, load balancer, WAF, secrets (replicas already there).
4. Restore RDS from the cross-region automated backup to the latest restorable time. Record that time: it is the actual data loss point.
5. Point the application to the evidence replica bucket (configuration value per environment).
6. Deploy the current production image digests (ECR replication to the second region is configured in advance).
7. Run post-deploy smoke tests and the invariant checks (8.6).
8. List every escrow event, release approval and upload after the restored point; ask the bank for all instruction receipts after that time; reconcile before resuming instructions (RB-08).
9. Switch DNS to the second region. Lift the maintenance page.
10. Tell clients and staff that any work after [restored time] may need to be redone. Operations re-enters bank confirmations received after that time.
11. Plan fail-back after the primary region recovers, as a scheduled change, not during the incident.

**DR-B. Database corruption or a bad data change**

1. Find the last good time from the audit log, application logs and the change that caused it.
2. Put the platform in `maintenance.read_only` if the corruption is spreading.
3. Restore to a new RDS instance at the last good time (RB-04). Do not overwrite the live instance.
4. Compare the restored and live data for the affected tables. Choose either: copy the good rows back to live (preferred, keeps later good data), or switch the application to the restored instance and re-enter later changes.
5. Never restore or edit audit log rows. If the audit chain is affected, record a signed incident note in the chain explaining the gap.
6. Run the invariant checks and reconciliation before lifting read-only mode.

**DR-C. Accidental deletion**

| What was deleted | Recovery |
|---|---|
| Evidence object or version | Object Lock prevents deletion of locked versions. If a delete marker was added, remove it or copy the previous version back (RB-05) |
| Database rows | Point-in-time restore to a side instance and copy back (RB-04) |
| An S3 bucket or RDS instance through Terraform | Blocked by `prevent_destroy` and deletion protection. If it still happened, restore from the backup vault and the replica bucket |
| A secret | Secrets Manager recovery window (7 to 30 days); restore from the replica |
| A KMS key scheduled for deletion | Cancel the deletion within the 30-day waiting period. AL-26 fires on any key deletion request |

**DR-D. Ransomware or credential compromise (AWS, GitHub, staff accounts)**

1. Contain: disable the compromised identities through SSO; revoke sessions; rotate access keys; block the CI role if the pipeline may be affected (RB-21).
2. Pause release instructions and tell the bank (9.7).
3. Preserve: snapshot affected resources; copy CloudTrail and logs (they are already in the separate security account with Object Lock).
4. Assess: what the attacker could reach. Evidence and backups in Object Lock and the vault-locked backup account cannot be deleted or encrypted by an attacker in the production account.
5. Rebuild from known-good sources: Terraform from Git (verify recent commits), signed images by digest, database from a backup before the compromise if data was altered.
6. Rotate every secret and key in scope (RB-06). Register new release instruction signing keys with the bank.
7. Treat as a possible personal data breach (9.6).

**DR-E. Vendor outage**

| Vendor | Effect | Recovery and fallback |
|---|---|---|
| Payment provider (IF-02) | Clients cannot pay fees; no case starts | Show a plain message; offer bank transfer with manual recording by a case manager with proof (FR-ORD-004); reconcile after (RB-10). No effect on escrow money |
| SMS provider (IF-07) | One-time codes and SMS alerts fail | Switch to the secondary SMS provider if contracted `[TO VERIFY]`; send one-time codes by email; staff use authenticator apps, not SMS, for MFA |
| WhatsApp Business (IF-07) | WhatsApp messages fail | Fall back to SMS or email per user preference |
| Email (SES) | Receipts and notices fail | Messages queue and retry; SES in a second region as fallback `[TO VERIFY]` data location |
| Identity check provider (IF-03) | Identity checks pause | Client's own check: manual document check by staff (AS-05, FR-ACC-004). Sellers, grantors, consenting parties and individual payees: no fallback. Their checks wait; report release and payee verification wait; never a photocopy, scan or photo (RUL-31, RB-45). Try the second route if contracted (the National Identification Authority directly, or a second licensed provider `[TO VERIFY]`) |
| Lands Commission online portal (IF-09) | Searches cannot be submitted or results received online | A Haily staff member submits and collects at the Lands Commission client service unit and records the channel (FR-CASE-016). Never a runner's copy as evidence. Reports and fresh searches wait for the official result (RB-44). Tell clients the new expected date. Lodgements are made by Haily's lawyer at the registry and do not depend on the portal; acknowledgements and land watch searches follow the same fallback, and a late registration follows AL-63 and RB-49 |
| Bank channel (IF-01) | Instructions cannot be sent or confirmations cannot be received | Hold instructions; agree an alternate channel in the bank agreement (for example, signed PDF by email plus voice call-back) `[TO VERIFY]`; never improvise a new channel during an incident without the bank's written agreement |
| Satellite or map data (IF-04, IF-05) | New images or layers unavailable | Overlay checks still run on current layer versions; satellite image attached later; report waits if the image is required |
| Institutions (IF-10) | Invoice references or receipts not received from an institution's portal or file (R2) | The client or the institution contact uploads the invoice or receipt in the portal or by email; a case manager attaches it with a second person's check. No payment goes out without a checked invoice (FR-FEE-002) |
| Insurer partners (IF-11) | Applications or premium confirmations cannot be passed; policy documents not returned | Hold applications and tell clients the start date may move. Premiums go to the insurer's account in every case, from the client directly or from the bank out of money held for that purpose (FR-INS-002), so no money is stuck with Haily. The insurer's own channels are the fallback. Renewals due within 7 days are chased by phone |
| Bank account-name check (part of IF-01) | Payee names cannot be checked | Releases to new or changed payees wait. The only alternative is a bank letter stating the account name, entered by one staff member and checked by a second (FR-ESC-015, RB-28). A phone call is never a name source. Existing matched payees are unaffected |
| Bank in a second country (IF-01 for that country) | As the Ghana bank row, for that country only | Same rules, with that country's fallback channel from its bank agreement `[TO VERIFY]` |

### 10.6 Restore tests

| Test | Frequency | Pass criteria |
|---|---|---|
| Full database restore to a point in time in an isolated restore VPC, with application smoke tests against it | Quarterly | Restore completes and the application works within 2 hours; data matches row counts and the audit chain verifies |
| Cross-region database restore | Twice a year, as part of the DR test | Within the 4-hour RTO; restored point within 1 hour of the test start |
| Evidence object version restore | Monthly, on a random sample of 10 objects | Hashes match the evidence records |
| Evidence replica check | Daily, automated (S3 inventory comparison) | Every object older than 24 hours has a replica with the same checksum |
| Backup vault copy restore | Quarterly | Snapshot from `tenmina-backup` restores in the second region |
| Terraform state recovery | Yearly | Previous state version restores and `terraform plan` shows no unexpected changes |
| Secrets replica | Twice a year | Application starts in the second region with replica secrets |
| Mobile signing key recovery (Play upload key, Apple distribution certificate) | Yearly | An offline copy opens with the split passphrase; a test build of each app signs on each platform |

Restore test data never leaves the production account boundary and the restore VPC is destroyed after the test. Results go on the "Backups and DR" dashboard and in the quarterly report to the founder.

### 10.7 DR test plan

| Exercise | Frequency | Scope | Who |
|---|---|---|---|
| Tabletop | Quarterly, rotating scenario (DR-A to DR-E, wrong release instruction, data breach, welfare incident, misrouted premium, country stack loss) | Walk through the runbook; check contacts; find gaps | All engineers, operations lead, founder, country leads |
| Region failover test | Twice a year; first one before R1 go-live | Build the full stack in the second region from Terraform, restore the database and evidence, run E2E smoke tests. Production stays in place; DNS is not switched | Engineers |
| Vendor failover | Twice a year | Switch SMS and email fallbacks in staging; run a manual payment recording drill | Engineers, operations |
| Bank channel drill | Yearly, with the bank's agreement | Send a test instruction over the fallback channel and practise the recall call | Operations lead, founder, bank |

Each exercise produces a short report: time taken against RTO, data point against RPO, problems found, actions. An RTO miss in a test is treated as a SEV3 with a post-incident review.

---

## 11. Runbooks

Runbooks are kept in Git under `ops/runbooks/RB-nn.md` with the full commands. This section is the specification: trigger, who, steps and the finish line. Every runbook that changes production records a ticket reference in the audit log or the incident record.

### 11.1 Runbook index

| ID | Runbook | Typical trigger |
|---|---|---|
| RB-01 | Production deploy | Weekly release |
| RB-02 | Roll back a deployment | Failed release, AL-01 to AL-03 |
| RB-03 | Hotfix | SEV1 or SEV2 needing a code change |
| RB-04 | Restore the database to a point in time | Corruption, bad change, DR |
| RB-05 | Restore an evidence object version | AL-16, AL-19, deletion request by mistake |
| RB-06 | Rotate secrets and keys | Schedule (12.4), staff leaving, suspected exposure |
| RB-07 | Revoke a compromised device key (R2) | AL-17, lost or stolen phone |
| RB-08 | Handle a stuck release instruction | AL-08, AL-09, AL-58, AL-59 |
| RB-09 | Reconcile a bank statement mismatch (R2) | AL-10 |
| RB-10 | Reconcile a payment provider mismatch | AL-12 |
| RB-11 | Update an overlay layer | New layer version, AL-14 |
| RB-12 | Failed or backed-up Celery queue | AL-13, AL-18, AL-32 |
| RB-13 | Scale up | AL-05, AL-06, load growth |
| RB-14 | Certificate and domain renewal | AL-24 |
| RB-15 | Onboard and offboard staff access | Staff joining, leaving or changing role |
| RB-16 | Data subject access or correction request | Request from a person |
| RB-17 | Place and lift a legal hold | Instruction from the lawyer or founder |
| RB-18 | Personal data breach response | AL-19 to AL-22, report from anyone |
| RB-19 | Halt an app rollout on Google Play (R2) | AL-31, AL-43 |
| RB-20 | Region failover | DR-A |
| RB-21 | Credential compromise or suspicious infrastructure change | AL-23, AL-26, AL-27 |
| RB-22 | Vendor outage fallback | AL-15, AL-30 |
| RB-23 | Failed database migration | Pipeline migration step fails |
| RB-24 | Wrong release instruction sent | AL-11, report from bank or staff |
| RB-25 | Retention job failure | AL-28, AL-38 |
| RB-26 | Onboard a new country | Country gate passed (C-13, AS-13) |
| RB-27 | Verify or suspend an institution, agency or vendor | New payee; AL-34; complaint or changed details |
| RB-28 | Handle a payee account-name mismatch block | AL-33 |
| RB-29 | Carer concern or welfare escalation (R2) | AL-36; a call from a carer or family |
| RB-30 | Missed-visit follow-up (R2) | AL-35 |
| RB-31 | Rent statement mismatch (R2) | AL-37 |
| RB-32 | Insurer premium misrouting (R2) | AL-39; invariant check 4; bank or insurer report |
| RB-33 | Promote country configuration dev → staging → production | Configuration change; RB-26 step 6; AL-40, AL-42 |
| RB-34 | Rotate institution and insurer credentials (R2) | Schedule (12.4); partner request; suspected exposure |
| RB-35 | Store rejection response (R2) | AL-47; AL-44; a rejection, warning or removal notice from Apple or Google |
| RB-36 | Emergency app halt on each store (R2) | AL-31, AL-43, AL-45; a release that endangers evidence, money or personal data |
| RB-37 | Rotate APNs and FCM credentials (R2) | Schedule (12.4); AL-46; staff exit; suspected exposure |
| RB-38 | Revoke a compromised signing certificate or key (R2) | Suspected exposure of the Apple distribution certificate, the Play upload key or the App Store Connect API key; AL-23; AL-26 |
| RB-39 | Raise the minimum app version (R2) | Security fix; signature or attestation change; end of a support window (3.5) |
| RB-40 | Failed or wrong payment run | AL-49, AL-52; a professional or the bank reports a wrong payment |
| RB-41 | A professional disputes pay | A complaint from a lawyer, surveyor, runner, inspector, quantity surveyor or errand agent; AL-48 |
| RB-42 | Payee or bank-detail change asked by phone, email or WhatsApp | A request by any message, call or visit; AL-53, AL-54 |
| RB-43 | Refund to source and the exception path | A cancellation or refund; a refund returned by the bank; AL-53 |
| RB-44 | Official searches from the Haily registry account | Every search; a result handed over by a runner, seller or agent; AL-56; portal account set-up, access change or lock-out |
| RB-45 | National identity service outage | AL-55, AL-30 for IF-03 |
| RB-46 | Monthly re-check sample and a failed re-check | First working day of each month; AL-57 |
| RB-47 | Daily per-escrow balance reconciliation and a balance mismatch | Each working day after the bank's figures arrive; AL-60 |
| RB-48 | A client queries the rate, or a conversion breached the margin | A client's question or complaint about a rate, margin or fee; AL-61; AL-62 when a quote was refused |
| RB-49 | Registration after purchase: late, queried or refused | AL-63; a query or refusal from the registry |
| RB-50 | A change found on a watched plot (R2) | AL-64; a change recorded by a reviewer, a satellite alert or a report from the client |

### RB-01 Production deploy

- **Who:** release manager and a second approver.
- **Steps:**
  1. Complete the pre-release and go/no-go parts of the checklist (5.2).
  2. If approved release instructions are pending, ask the operations lead to send them or agree they wait.
  3. Start the `deploy-production` workflow with the release candidate tag. The second person approves in GitHub.
  4. Watch the migration task result. If it fails, go to RB-23.
  5. Watch the "Deploy" dashboard through the traffic shift. CodeDeploy rolls back on alarms.
  6. Run the verify steps in 5.2. Confirm `escrow.instructions_paused` is off.
  7. Publish release notes. Close the release record.
- **Done when:** new version serves 100% of traffic for 30 minutes within SLO, and the record is closed.

### RB-02 Roll back a deployment

- **Who:** on-call engineer; second approver for a redeploy.
- **Steps:**
  1. Declare an incident if users are affected.
  2. Within 60 minutes of the shift: in CodeDeploy, stop the deployment and reroute traffic to the blue task set.
  3. After blue is gone: run `deploy-production` with the previous release tag. Images are reused by digest. Approval is still two people.
  4. For workers, redeploy the previous worker image (rolling).
  5. Do not reverse migrations as part of a rollback. Old code works with the expanded schema (3.3). If it does not, go to RB-23.
  6. If the fault is in a flagged feature, switch the flag off instead of rolling back.
- **Done when:** error rate and latency are back within SLO and the faulty version is marked "do not deploy".

### RB-03 Hotfix

- **Who:** on-call engineer, incident commander, second approver.
- **Steps:**
  1. Confirm the incident is SEV1 or SEV2 and a code change is the fastest safe fix (a rollback or flag change is often faster).
  2. Branch from `main`, or from the production tag if `main` cannot ship (5.3).
  3. Write the fix with a test that fails without it.
  4. Pull request; one reviewer (two for high-risk paths, with a phone change advisory).
  5. Run the pipeline. Agree in writing any cut to stages 13 to 15.
  6. Deploy with RB-01. Merge the fix back to `main` the same day.
- **Done when:** the incident is mitigated, the fix is on `main`, and the hotfix is listed for the post-incident review.

### RB-04 Restore the database to a point in time

- **Who:** two engineers (one runs, one checks); incident commander approves.
- **Steps:**
  1. Find the target time (last good state). Record it.
  2. If writes may make it worse, switch on `maintenance.read_only` and `escrow.instructions_paused`.
  3. Restore to a **new** RDS instance (`tenmina-prod-restore-<date>`) at the target time, in the same subnet group and with the same parameter group and KMS key. Never restore over the live instance.
  4. Run the audit chain verification and row count checks on the restored instance.
  5. Choose the recovery path (DR-B step 4). For a copy-back, use a reviewed script; every row change goes through the application's audit path or is logged as a data fix.
  6. If switching instances: update the database endpoint secret, redeploy services, run smoke tests and invariant checks.
  7. Replay the erasure log so erased personal data does not return (10.3).
  8. Reconcile escrow events after the target time with the bank before lifting `escrow.instructions_paused`.
  9. Keep the old instance stopped for 7 days, then delete with a final snapshot.
- **Done when:** the platform runs on correct data, invariant checks pass, and the bank reconciliation is clean.

### RB-05 Restore an evidence object version

- **Who:** on-call engineer; reviewer confirms the case.
- **Steps:**
  1. Identify the evidence record ID and the expected SHA-256 hash from the database.
  2. List object versions in the primary bucket. Find the version whose checksum matches the record.
  3. If the current version is a delete marker, remove the delete marker (needs a role with that single permission and two-person approval). If the current version is different content, copy the matching version to be the current version. The wrong version stays in history.
  4. If no matching version exists in the primary bucket, copy it from the replica bucket.
  5. Verify the hash of the served object matches the record.
  6. Record the action in the audit log with the reason and ticket.
  7. If the content was changed by someone other than the platform, treat as a SEV1 evidence integrity incident (AL-19, RB-18).
- **Done when:** the served object's hash matches the evidence record and both copies exist.

### RB-06 Rotate secrets and keys

- **Who:** the lead or a named engineer; second person checks.
- **Steps:**
  1. For automatically rotated secrets (RDS credentials), trigger rotation in Secrets Manager and watch the services reconnect.
  2. For vendor API keys: create a new key in the vendor console; store it as a new secret version; deploy or restart the services that read it; confirm traffic works; revoke the old key at the vendor.
  3. For KMS customer-managed keys: automatic yearly rotation is on. For a suspected compromise, create a new key, re-encrypt affected data or data keys, and disable the old key after checking nothing uses it.
  4. For release instruction signing keys: create a new KMS asymmetric key; register the new public key with the bank under 5.7; switch after the bank confirms; disable the old key. During the gap, instructions wait.
  5. For mobile signing keys and certificates (Play upload key, Apple distribution certificate, App Store Connect API key) follow RB-38; for push credentials (APNs key, FCM service account) follow RB-37.
  6. Record the rotation in the secrets register (date, who, next due).
- **Done when:** the new secret is in use, the old one is revoked, and the register is updated.

### RB-07 Revoke a compromised device key (R2)

- **Who:** on-call engineer and a reviewer.
- **Steps:**
  1. Identify the device record (user, device ID, key ID) from the alert or the user's report.
  2. In the back office, mark the device key as revoked with a time and reason. The server rejects any new submission signed by it.
  3. Find submissions signed by that key after the suspected compromise time. Mark them "under review" and route them to a reviewer before any linked release (FR-MOB-011).
  4. Freeze releases linked to those submissions until the reviewer decides.
  5. Ask the user to re-enrol: sign in on the new or wiped device, installed from Google Play or the App Store, which creates a new key in Android Keystore or the iOS Secure Enclave and registers it with attestation.
  6. If several devices are affected, consider a forced app update or a server-side block of an app version.
- **Done when:** the key is revoked, affected submissions are reviewed, and the user has a new enrolled device.

### RB-08 Handle a stuck release instruction

- **Who:** on-call engineer and operations lead. Release approvers if re-approval is needed.
- **Steps:**
  1. Find the instruction and its state: approved not sent, sent not confirmed, or failed.
  2. **Approved, not sent:** check the `integrations` queue (RB-12) and the bank channel. Do not create a new instruction. Fix the cause and let the same instruction (same idempotency key) send.
  3. **Sent, not confirmed:** phone the bank operations desk with the instruction ID and escrow reference. Ask whether it was received and its status. Record the answer.
  4. Never re-send without the bank confirming it did not receive or will not act on the first one. If a re-send is needed, it carries the same instruction ID and a "resend" marker if the format allows `[TO VERIFY]`.
  5. If the instruction is out of date (fresh search expired, a dispute opened, the cedi re-pricing changed), cancel it with a reason and start a new approval. Two people approve again.
  6. Tell the client and seller if the release is late (9.4).
  7. Never hold an approved instruction back to wait for anything: there is no waiting period after the last approval (RUL-33). If it cannot go today, record why on the instruction; the release clock keeps running and SLO-27 counts the miss.
- **Done when:** the bank confirms payment or cancellation, and the escrow state matches the bank.

### RB-09 Reconcile a bank statement mismatch (R2)

- **Who:** operations lead; on-call engineer for file or parsing faults.
- **Steps:**
  1. Missing file: check the delivery channel; call the bank; do not mark deposits from other sources.
  2. Parsing failure: keep the file (stored as evidence); fix the parser through a normal or hotfix release; re-import. Imports are idempotent by file hash and line reference.
  3. Unmatched line: check the reference against escrows; look for typos in the client's payment reference; ask the bank for payer details.
  4. Match manually only with a bank confirmation attached and a second person's approval. Record the reason.
  5. A line that suggests money moved without a Haily instruction is escalated to the founder and the bank the same day.
- **Done when:** every line is matched or has a recorded explanation agreed with the bank.

### RB-10 Reconcile a payment provider mismatch

- **Who:** operations lead; engineer for webhook faults.
- **Steps:**
  1. Open the daily reconciliation list (FR-PAY-006).
  2. Order paid, no settlement: check the provider dashboard; wait for the settlement cycle `[TO VERIFY]`; then raise with the provider.
  3. Settlement, no order: check for a missed webhook; replay the webhook from the provider dashboard. The handler is idempotent.
  4. Amount difference: check fees and currency conversion; record the difference.
  5. Refunds: confirm each refund has a reason and approver (FR-PAY-004).
  6. Any payment that looks like purchase money sent to Haily by mistake is refunded at once and the client is told how to pay the bank (RUL-01).
- **Done when:** all items are matched or explained.

### RB-11 Update an overlay layer

- **Who:** administrator with layer rights; engineer on call for failures.
- **Steps:**
  1. Get the new layer file and record its source, date and licence.
  2. Validate in staging: geometry validity, coordinate system, polygon count, and the golden plot tests (2.4).
  3. Upload through the back office as a new version (FR-GEO-004). Old versions stay.
  4. Decide with the operations lead whether open cases are re-checked against the new version. Re-checks run as a batched job on the `geo` queue at low priority.
  5. Watch overlay check duration (SLO-05). A large layer may need a spatial index rebuild (`VACUUM ANALYZE`) or simplification.
  6. Released reports are never changed (FR-RPT-010). A new result that changes a released verdict goes to a reviewer to decide on a corrected version.
- **Done when:** the new version is active, checks run within 30 seconds, and affected open cases are flagged.

### RB-12 Failed or backed-up Celery queue

- **Who:** on-call engineer.
- **Steps:**
  1. On the "Workers" dashboard, find the queue, the oldest message age and the failing task type.
  2. If workers are down or crash-looping: check ECS events and logs; roll back the worker image if the fault started at a deploy.
  3. If a dependency is down (vendor, database), follow RB-22 or RB-13; tasks retry with back-off.
  4. If one poison message blocks a queue, move it to the dead-letter queue and open a ticket.
  5. If the queue is just large, scale the worker service (RB-13).
  6. Replay dead-letter messages only after the cause is fixed, and never for the `integrations` queue without checking RB-08 first.
  7. If beat is missing (AL-32), restart the `beat` service and check that missed daily jobs run once.
- **Done when:** queue age is under the alert threshold and dead letters are cleared or ticketed.

### RB-13 Scale up

- **Who:** on-call engineer; Terraform change for permanent changes.
- **Steps:**
  1. Find the bottleneck: tasks (CPU or memory), database, Redis or a vendor rate limit.
  2. ECS services: raise desired count within auto-scaling limits; if limits are reached, raise the maximum through an emergency Terraform change.
  3. RDS: if CPU or memory is the limit, scale the instance class (Multi-AZ applies the change with a short failover; schedule it if possible). If connections are the limit, check for leaks and use connection pooling settings.
  4. Storage: RDS storage auto-scaling is on; check the maximum.
  5. Redis: scale the node type.
  6. Record the change and update the capacity plan (14.1).
- **Done when:** saturation is under thresholds and the change is in Terraform.

### RB-14 Certificate and domain renewal

- **Who:** on-call engineer.
- **Steps:**
  1. ACM certificates renew automatically if DNS validation records exist. If AL-24 fires for an ACM certificate, check the validation record in Route 53.
  2. For certificates not in ACM (bank channel client certificates, mobile certificate pins `[TO VERIFY]`), request a new certificate, test in staging, and deploy before expiry. For the bank, follow 5.7 if the bank must load it.
  3. For mobile pins, ship the new pin in an app version at least one release before the old certificate expires.
  4. Domain registrations: auto-renew on; check the payment card on the registrar account.
- **Done when:** every certificate has more than 30 days left.

### RB-15 Onboard and offboard staff access

- **Who:** the lead (AWS, GitHub, tools); an administrator (application roles); the founder approves release rights and administrator rights.
- **Onboard steps:**
  1. Confirm the signed data agreement and completed data protection training (architecture section 9).
  2. Create the SSO user with hardware-key or authenticator MFA. Assign the least-privilege permission set for their role (12.1).
  3. Add to GitHub team with the right repository access.
  4. Invite to the application with the role needed (FR-ACC-006). Release rights and administrator rights need the founder's written approval.
  5. Add to the on-call tool and contact list if relevant.
  6. Record the access in the access register.
- **Offboard steps (same day as leaving, or within 1 hour for a dismissal):**
  1. Disable the SSO user; this ends AWS console and CLI access.
  2. Remove from GitHub, Sentry, Grafana, the on-call tool, Play Console, App Store Connect and the Apple Developer account, vendor consoles.
  3. Disable the application account and revoke sessions; remove release rights.
  4. Revoke any device keys (RB-07) for field users.
  5. Rotate any shared secret the person could have seen (RB-06, RB-34 for institution and insurer credentials). If they held release rights, tell the bank to remove them from any call-back list. If they were a carer or agent, remove them from the panel and reassign their care plans and errands the same day.
  6. Record in the access register.
- **Done when:** the access register matches reality.

### RB-16 Data subject access or correction request

- **Who:** data protection lead; an administrator runs the export.
- **Steps:**
  1. Log the request with date received. Target reply time `[TO VERIFY]` with the lawyer; working target 21 days (assumption).
  2. Verify the person's identity through their account MFA or a document check. Do not send data to an unverified address.
  3. Run the data subject export (FR-DPR-003). It covers account, orders, cases where they are the client, escrows where they are a party, consents and notifications; from R1 also institution payments and family members they added; from R2 care visits, tenancies, errands and policies where they are the data subject. It excludes other people's personal data and restricted safety logs, unless the lawyer advises otherwise. A family member, tenant or carer may make a request about data concerning them, not only the client.
  4. Review the export with a second person before sending.
  5. Send through the portal (signed link, 15 minutes, re-issuable) or by an encrypted file with the password sent separately.
  6. For a correction: correct the data through the application so the audit log records it. Released reports are not changed; a correction creates a new version if the lawyer agrees (FR-RPT-010).
  7. For an erasure request: check retention rules and legal holds; erase or anonymise what may go; explain in writing what must be kept and why.
- **Done when:** the person has the reply, and the request record is closed with dates.

### RB-17 Place and lift a legal hold

- **Who:** data protection lead on instruction from the lawyer or founder; an engineer applies object holds.
- **Steps:**
  1. Record the hold: reason, scope (cases, escrows, people, date range), who asked, review date.
  2. Set the hold flag on the records in the application. Retention jobs skip held records (FR-DPR-004).
  3. Apply S3 Object Lock legal holds to the evidence and report objects of the held cases, in both buckets, through the tool script.
  4. Check that the retention job's next dry run lists the held items as skipped.
  5. Lifting: written instruction from the lawyer; remove application flags and Object Lock legal holds; record. Normal retention then applies.
- **Done when:** the hold register, the application flags and the object holds all match.

### RB-18 Personal data breach response

- **Who:** incident commander, data protection lead, lead, founder.
- **Steps:**
  1. Declare SEV1. Open the incident (9.3).
  2. Contain: revoke the access path (accounts, keys, signed links, a public bucket policy, an API bug behind a flag). Switch on `escrow.instructions_paused` if staff or system credentials are involved.
  3. Preserve: do not delete logs; snapshot affected resources; copy relevant log ranges to the incident folder in the security account.
  4. Assess scope with the queries in the runbook file: which records, which people, which data classes, what time window.
  5. Follow the Act 843 steps in 9.6 and the bank steps in 9.7.
  6. Fix the cause through RB-03 or RB-21.
  7. Hold the post-incident review.
- **Done when:** contained, notifications made or a recorded decision not to notify, actions tracked.

### RB-19 Halt an app rollout on Google Play (R2)

- **Who:** release manager or on-call engineer (one person can halt).
- **Steps:**
  1. In the Play Console (or through the Play Developer API from the pipeline), halt the staged rollout of the affected app. Users already on the new version keep it.
  2. If the same build is also in phased release on the App Store, pause it too (RB-36 step 2).
  3. If the fault endangers evidence (lost queue items, bad signatures), raise `min_app_version` only if a fixed version is available (RB-39); otherwise set a server flag that tells the faulty version to stop capture and only upload its queue.
  4. On the server, accept uploads from the faulty version and mark them for review if signatures may be wrong.
  5. Build a fix with a higher `versionCode`. Release through internal and closed tracks, then a new staged rollout (4.8).
  6. Tell field users through operations what to do (for example, "do not uninstall the app; your photos will upload").
- **Done when:** the fixed version is rolling out and no queued evidence was lost.

### RB-20 Region failover

- **Who:** incident commander and two engineers.
- **Steps:** follow DR-A in 10.5. Key checks: the restored point is recorded; no release instruction is sent until bank reconciliation is done; DNS is switched only after smoke tests and invariant checks pass.
- **Done when:** the platform serves from the second region within the 4-hour RTO and clients are told of any data to redo.

### RB-21 Credential compromise or suspicious infrastructure change

- **Who:** incident commander, lead.
- **Steps:**
  1. Identify the identity (SSO user, IAM role, CI role, GitHub account, vendor account) and the actions taken from CloudTrail and GitHub audit logs.
  2. Disable it. Revoke active sessions. For the CI role, remove the trust for the repository until cleared.
  3. If production infrastructure changed (AL-27), compare with Git; revert through Terraform from a known-good commit.
  4. Check for persistence: new IAM users, roles, keys, Lambda functions, security group rules, ECR images, GitHub deploy keys, webhooks.
  5. Rotate secrets in scope (RB-06).
  6. Decide with the data protection lead whether it is a personal data breach (RB-18).
  7. Pause release instructions and tell the bank if staff or system credentials could reach the release path.
- **Done when:** the attacker's access is gone, infrastructure matches Git, and secrets are rotated.

### RB-22 Vendor outage fallback

- **Who:** on-call engineer; operations lead for client messages.
- **Steps:**
  1. Confirm on the vendor's status page and with a test call.
  2. Apply the fallback in 10.5 DR-E and 15.
  3. Post a status page note if clients are affected.
  4. Raise a support case with the vendor and record the case number.
  5. After recovery, replay queued messages or reconcile payments.
- **Done when:** the vendor is back or the fallback is stable, and queued work is replayed.

### RB-23 Failed database migration

- **Who:** release manager and the developer who wrote the migration.
- **Steps:**
  1. The pipeline has stopped; blue (old code) still serves traffic. Confirm the platform is healthy.
  2. Read the migration task log. Check whether PostgreSQL rolled back the transaction (Django migrations on PostgreSQL run in a transaction unless marked non-atomic).
  3. If rolled back cleanly: fix the migration, run it in staging again, start a new release.
  4. If partly applied (non-atomic or concurrent index): finish or reverse the remaining steps by hand with a reviewed script, so the schema matches a known migration state.
  5. If data was damaged, go to RB-04 using the pre-migration snapshot or point in time.
- **Done when:** the schema matches a known migration state and production is healthy.

### RB-24 Wrong release instruction sent

- **Who:** incident commander, operations lead, founder. This is always SEV1.
- **Steps:**
  1. Switch on `escrow.instructions_paused` at once.
  2. Phone the bank's escrow operations desk and the payment recall line. Ask them to stop or recall the payment. Follow with the written notice (9.4).
  3. Record the exact instruction sent, approvers, time, channel, and the bank reference.
  4. Find the cause: data error, template error, code change, wrong escrow selected, approver error, or tampering. Check the audit log and the hash chain.
  5. Check every other instruction sent since the last known-good change for the same fault.
  6. Tell the affected parties (client, seller, contractor) plainly what happened and what the bank is doing.
  7. Tell the insurer `[TO VERIFY]` per the policy.
  8. Resume instructions only after the cause is fixed, the invariant checks pass, and the founder agrees. For 2 weeks after, each instruction gets a voice call-back with the bank `[TO VERIFY]`.
- **Done when:** the bank has recalled or settled the payment, the cause is fixed, and the review is complete.

### RB-25 Retention job failure

- **Who:** on-call engineer; data protection lead.
- **Steps:**
  1. Read the job report: items processed, deleted, anonymised, skipped and failed.
  2. Skipped items must be explained by a legal hold or an open dispute or escrow. Unexplained skips are a defect.
  3. Failed items: fix the cause; re-run. The job is idempotent and works in batches.
  4. Never delete evidence by hand to "catch up". Deletions go through the job so they are logged (FR-EVD-002).
  5. If the job deleted something it should not have, treat as a SEV1 evidence incident and restore (RB-05, RB-04).
- **Done when:** the next run completes with all skips explained.

### RB-26 Onboard a new country

- **Who:** founder (decision and gate), lead (platform), country lead, the country's lawyer, data protection lead. Two administrators for the configuration import.
- **Trigger:** the country has passed its manual phase and 90-day validation (C-13, AS-13). Assumed month 12 for country 2.
- **Steps:**
  1. Record the gate decision and the data location ruling for the country `[TO VERIFY]` with its lawyer. Choose hosting pattern A or B (2.7). Record both in `docs/decisions/` and in the data location register (13.4).
  2. Pattern B only: create `tenmina-prod-<code>` and `tenmina-backup-<code>` through the Organization; apply the same Terraform modules with the country's variable file; set up KMS keys, buckets with Object Lock, backups, the DR region, synthetics and WAF; run the region failover test for that stack before go-live.
  3. Pattern A only: create the country's KMS keys, evidence prefix or bucket, backup plan tags and synthetics in the shared account; run the document 05 cross-country access tests.
  4. Contract the country's partners: bank or escrow agent (IF-01), payment provider (IF-02), identity provider (IF-03), SMS and WhatsApp (IF-07), map sources (IF-04), the first institutions (IF-10, Q-16), an insurer if the line is to open (IF-11, Q-17). Sign data processing agreements. Add every vendor to 15, `ops/vendors/<code>.md`, the contact list (6.6) and the register (13.4).
  5. Agree the release instruction format and channel with the country's bank per 5.7, with its own `RI-<bank>-vN`, test instructions, recall procedure and account-name check.
  6. Build the configuration bundle in dev by copying Ghana's and editing it (FR-CTY-004): templates, scope statement (with the country's lawyer and the insurer, FR-ADM-004), overlay layers, currency, licence bodies, legal texts, holiday calendar a year ahead, errand catalogue, data location. Promote through RB-33.
  7. Add the country's data protection notification steps to 9.6, its emergency numbers and regulator to 6.6, and its bank hours and support hours to 6.4.
  8. Onboard the country team through RB-15: country lead, case managers, at least two reviewers with release rights, professionals with verified licences (FR-ACC-005).
  9. Migrate the manual-phase records into the platform, or delete them, and update the register (2.7).
  10. Complete the "open a country" checklist (16.4). Lead, founder and country lead sign.
  11. Turn on `country.<code>` with two people (2.6). Every line stays off. Turn on the country's `lines.*` values one at a time as each line's conditions in 2.6 are met.
  12. Run a synthetic end-to-end case in the country's production, including a test instruction to the bank with a voice call-back.
- **Done when:** the country serves real clients on the lines turned on, SLO-21 is measured for it, and the register and contact list are complete.

### RB-27 Verify or suspend an institution, agency or vendor

- **Who:** operations lead (institution verification owner); a second administrator for bank details (FR-ADM-003).
- **Verify steps:**
  1. Collect the institution's registration document, a bank account in the institution's exact legal name, and a named contact with a role there (FR-FEE-001). For an agency or vendor, the same plus the licence where one applies (Q-18).
  2. Check the registration against the public register or by phone to the registrar `[TO VERIFY]` per country. Record the source and date.
  3. Get the account name from the bank's name check where the bank offers one, otherwise from a letter from the institution's bank, entered by one staff member and checked by a second (FR-ESC-015). After the normalisation in document 02, 9.2 (case, punctuation, suffixes such as "Ltd" and "Limited"), the name must match the registration document exactly. Anything else fails. No one can override it.
  4. Call the named contact on a number from the institution's own public source, not from the invoice, and confirm the account details.
  5. A second administrator approves the bank details (FR-ADM-003). The institution becomes "verified" with a review date (yearly `[TO VERIFY]`).
  6. If the institution has no bank account in its own name or cannot receive a bank transfer, mark it "not eligible for direct payment" with the reason, checked by a reviewer, and tell the client plainly with the fixed wording (FR-FEE-006). Never offer cash or a payment through a person. A runner may still collect invoices from, or deliver receipts for, an eligible institution; the runner carries no money.
- **Suspend steps:**
  1. Triggers: AL-34, a changed account, a receipt that does not match an invoice, a client complaint, a failed yearly review, a regulator notice.
  2. Set the institution to "suspended" with a reason. The platform blocks new payment instructions to it at once. Approved but unsent instructions are cancelled and re-approved only after the review (RB-08).
  3. Tell affected clients plainly. There is no cash route (FR-FEE-006): if the institution can no longer receive a bank transfer, mark it not eligible for direct payment (verify step 6).
  4. Re-verify from verify step 1 before lifting the suspension. Record the outcome.
- **Done when:** the institution record shows verified or suspended with evidence, source, date and the two names.

### RB-28 Handle a payee account-name mismatch block

- **Who:** operations lead and the case manager; lead for a suspected bypass; founder for any SEV1.
- **Steps:**
  1. The platform has blocked a release because the payee's account name did not match the verified payee (FR-ESC-015, AL-33). The money stays at the bank. Nothing is sent.
  2. Read the mismatch: the name on the verified record, the name returned by the bank, who entered or changed the payee and when (audit log).
  3. If the payee's details changed recently, treat it as a possible fraud attempt (a relative or a staff member swapping the account). Freeze all releases to that payee. Check whether the same person changed other payees.
  4. Re-verify the payee through RB-27. If the institution really changed its account, the new details need a second administrator (FR-ADM-003) and a fresh name check before any release.
  5. There is no override, for any user (FR-ESC-015). If the bank's name check is down, the release waits (RB-22), or the payee provides a letter from its bank stating the account name, entered by one staff member and checked by a second. A phone call is never a name source. Each letter-based match is logged and reviewed weekly (12.7).
  6. Any attempt to bypass the block through a data change, a script or a flag is a SEV1 (9.1): pause instructions, follow RB-21 and RB-24, tell the founder.
  7. Tell the client that the payment is held and why, in plain words, without naming a suspect.
- **Done when:** the payee is re-verified and the release re-approved by two people, or the release is cancelled with a reason; and any suspicious change is in an incident record.

### RB-29 Carer concern or welfare escalation (R2)

- **Who:** operations lead as welfare escalation owner; founder as backup; data protection lead; the client's case manager. This is a people runbook, not an engineering one.
- **Steps:**
  1. A concern arrives (FR-CARE-006, AL-36). Read it and call the carer within 15 minutes for an urgent concern, within 2 hours otherwise, during the hours in 6.4.
  2. **Call emergency services** at once if the person is injured, unconscious, in severe pain, not breathing normally, missing, or in danger from someone, or if the carer says they are unsafe. The carer calls first from the site; the operations lead confirms the call was made and calls again if in doubt. Record the time and the service called. When in doubt, call.
  3. **Call the family** contact named in the care plan next, then the client abroad, whatever the time where they are. Say what is known, what has been done and when the next update will come. Do not speculate about causes.
  4. Decide whether a second Haily person should go to the address, and whether the carer should stay or leave for their own safety.
  5. Open a SEV1 incident for any welfare incident. A non-urgent concern (a damp room, missed medicine, a family dispute) is a case task for the case manager and the client, not an incident.
  6. Follow 9.8 for the record, access limits and review. Payment decisions wait for the review (9.8 rules).
  7. If the concern is about the carer (misconduct, intoxication, theft), suspend the carer from the panel at once, reassign the plan, and tell the client. Involve the police if the family or client wishes `[TO VERIFY]` any legal duty to report.
- **Done when:** the person is safe or in professional care, the family and client have been told, the record is complete and access-limited, and the review date is set.

### RB-30 Missed-visit follow-up (R2)

- **Who:** the client's case manager; operations lead for a second miss.
- **Steps:**
  1. AL-35 fires: no check-in 60 minutes after the scheduled time, no confirmation 24 hours after check-out, or a confirmation code locked after 5 wrong attempts.
  2. Call the carer. Common causes: transport, a wrong address pin, a phone offline (the app queues check-ins; wait up to 30 minutes for a sync before treating it as missed), illness.
  3. Call the family contact to ask whether the carer came. If the carer came and the family cannot confirm in the app, take the confirmation by phone and record it with the time and who confirmed. A second staff member checks the record before the visit counts (FR-CARE-004). A phone confirmation is never the carer's own word, and a locked code is never reissued through the carer. If the visit is still unconfirmed 72 hours after check-out, it goes to a reviewer, who decides from the check-in evidence and a call to the family (FR-CARE-004); "not confirmed" means the carer is not paid for that visit.
  4. If the visit did not happen: tell the client the same day with the message in 9.4; offer a replacement visit within 24 hours; the carer is not paid for the visit (RUL-23).
  5. If the family cannot be reached after two attempts over 2 hours, and the person is elderly or unwell, treat it as a possible welfare concern and follow RB-29 from step 2.
  6. Two consecutive misses by the same carer: suspend assignments pending a conversation with the operations lead. Two consecutive unconfirmed visits for the same family: the case manager calls the client to agree a confirmation method that works for the family (a code by SMS, a call, a neighbour named in the plan).
  7. If AL-35 itself did not fire for a missed visit, it is a SEV2 (9.1): engineering checks the scheduler (AL-32, RB-12).
- **Done when:** the visit is confirmed, decided by a reviewer, replaced or recorded as missed and unpaid, and the client knows.

### RB-31 Rent statement mismatch (R2)

- **Who:** operations lead; the property's case manager; on-call engineer for a job fault.
- **Steps:**
  1. The rent-matching job (FR-PMG-003) reads the bank's statement lines for the owner's rent account only, under the owner's written mandate allowing the bank to share them, and matches rent lines to tenancies. No mandate on file: the job does not run for that property. Lines for any other account are refused at import. AL-37 fires on a failed job, a late-rent batch or a misrouted line.
  2. Job failed or did not run: check the scheduler and the bank file (RB-12, RB-09). Re-run; the job is idempotent.
  3. Rent not received: confirm with the tenant and the owner before any chasing message; a tenant may have paid with a wrong reference. Match manually only with the bank line in view and a second person's check.
  4. Rent received in the wrong place: a rent line in a Haily account or an escrow account breaks RUL-24. Return it to the owner's account the same bank working day with two-person approval; tell the owner and the tenant how to pay correctly; record a SEV1 (9.1) and find how the tenant got the wrong details (a changed statement, a staff error, a fake message to the tenant).
  5. Amount differences: check for bank charges or a partial payment; record the explanation; the owner sees the true figure on the timeline (FR-PMG-006).
  6. Late rent: the owner is told on the day and the configured chasing steps start. Haily never collects rent itself.
- **Done when:** every rent line is matched or explained, misrouted money is back with the owner, and the owner's timeline is correct.

### RB-32 Insurer premium misrouting (R2)

- **Who:** founder (insurer relationship owner), operations lead, lead. Always SEV1 (RUL-25, C-11).
- **Steps:**
  1. A premium has landed in a Haily account, an escrow account, or any account other than the insurer's (AL-39, invariant check 4, a bank line, or a report from the bank or insurer). Open a SEV1 at once.
  2. Switch `lines.ins` off for the country until the cause is known. Existing policies are not affected: they are the insurer's.
  3. Find how the money arrived: wrong account shown to the client (an FR-INS-002 fault), a stale template, a staff error, a client paying to an old reference, a fraudulent message. Check every premium instruction and every account detail shown to clients since the last known-good change.
  4. Return the money the same bank working day: to the insurer's account if the insurer agrees the policy stands, otherwise to the payer, as the insurer agreement says `[TO VERIFY]`. Two-person approval, bank confirmation attached, audit entry with the reason. Haily keeps nothing from a premium, not even a fee.
  5. Tell the insurer by phone and in writing (9.4 template) and the client plainly, including whether their cover is in force.
  6. Tell the lawyer: holding a premium, even briefly, may be a licensing matter (C-11) `[TO VERIFY]`. The founder records the advice.
  7. Fix the cause (RB-03, or a configuration change through RB-33), re-run the end-to-end premium routing test with a test premium, then turn `lines.ins` back on with two people.
- **Done when:** the money is where it belongs with proof, the insurer and client are told, the cause is fixed and the review is done.

### RB-33 Promote country configuration dev → staging → production

- **Who:** an administrator prepares; two administrators approve the production import; the country lead signs the staging UAT; the lawyer and insurer approve any change to legal texts or the scope statement (FR-ADM-004).
- **Steps:**
  1. Edit the country's configuration in the dev back office. Export the bundle `CFG-<country>-vN` (2.7). The export is a JSON file with a hash.
  2. Import to staging. Run the country's synthetic cases (2.4) and the document 05 cases for any changed rule. The country team does UAT on anything client-facing.
  3. Produce the diff against the production bundle. Review every changed field. Money-affecting fields (bank details, payee rules, thresholds, currency guides) are listed separately and need a second administrator (FR-ADM-003, FR-ADM-005).
  4. Schedule the import in the deploy window (5.1), not on a bank cut-off day for that country. Add it to the release record.
  5. Import to production: one administrator starts, a second approves. The import applies whole or not at all. AL-40 fires; the lead acknowledges it against the release record.
  6. Verify: bundle version on the Country dashboard; open a synthetic case in that country; check one notification renders with the new text; check the holiday calendar coverage (AL-42 clear).
  7. Roll back by importing the previous bundle version, which is kept. Released reports, sent instructions and audit entries never change (3.2, RUL-04).
- **Done when:** production shows the new version, AL-40 is acknowledged, and the diff and approvals are in the release record.

### RB-34 Rotate institution and insurer credentials (R2)

- **Who:** the lead or a named engineer; the operations lead for institution portals; the founder tells the insurer.
- **Steps:**
  1. List the credentials in scope from the secrets register (12.4): institution portal or file-drop credentials (IF-10), insurer API keys, file-transfer keys or portal accounts (IF-11), and any certificate they issued. Each is named `/<env>/<service>/<partner>-<code>`.
  2. Agree a rotation time with the partner by email to the named contact. Insurers may need notice `[TO VERIFY]` per agreement.
  3. Create the new credential at the partner; store it as a new secret version; restart the `worker-integrations` service or the job that uses it; send a test file or call and confirm receipt with the partner.
  4. Revoke the old credential at the partner. Confirm in writing. Update the register with the date and next due date.
  5. On a suspected exposure, rotate at once without waiting, pause that partner's hand-offs (AL-39 will fire and is expected), and treat it under RB-21.
  6. Staff leaving who knew a partner portal password: rotate the same day (RB-15 step 5).
- **Done when:** the new credential works, the old one is confirmed revoked, and the register is current.

### RB-35 Store rejection response (R2)

- **Who:** release manager, with the lead; the founder for payment, financial or legal points; the lawyer for Q-24 matters.
- **Steps:**
  1. Read the rejection or notice in App Store Connect or the Play Console. Record the guideline or policy cited, the app, the build and the store in the release record.
  2. Sort it: (a) a misunderstanding the reviewer can clear (missing demo account, unclear review notes), (b) a fixable app issue (a missing purpose text, deletion not found, a privacy label gap), or (c) a policy conflict (fee payment route under Q-23, financial app rules under Q-24, or the app's purpose).
  3. For (a), reply in the store's resolution channel with facts and screenshots; do not resubmit a changed build unless asked.
  4. For (b), fix through the normal pipeline (4.8), regenerate the privacy disclosures if data changed, and resubmit. Use expedited review only if a live fault depends on it.
  5. For (c), stop and escalate to the founder. Never work around a store rule. For fees, switch `app.fee_payment_mode` to `web` for that store and country (FR-APP-005) and resubmit. For financial declarations, get the lawyer's view and the bank's letter before replying.
  6. If a live app gets a removal warning, set a deadline in the release calendar, tell clients and field users through operations what to expect, and keep the portal as the fallback for clients.
  7. Add what was learned to the store review checklist (document 05 TC-STORE-03).
- **Done when:** the build is approved, or the founder has recorded a decision; the checklist is updated.

### RB-36 Emergency app halt on each store (R2)

- **Who:** release manager or on-call engineer starts; the incident commander decides on removal from sale; two people for any store action beyond a pause or halt.
- **Steps:**
  1. Declare an incident (9.3) if the release endangers evidence, money, personal data or safety.
  2. App Store: pause the phased release in App Store Connect. Users who already updated keep the version; automatic updates stop.
  3. Google Play: halt the staged rollout (RB-19 step 1).
  4. If the fault is in JavaScript only and an earlier over-the-air bundle is safe, re-publish it (4.10).
  5. Limit harm on the server: switch the affected feature flag off; for Haily Field, tell the faulty version to stop capture and only upload its queue; for an attestation fault, hold new registrations (AL-45).
  6. Emergency removal, only if users would be harmed by new installs: remove the version or the app from sale on the App Store, and unpublish or roll out a fixed build on Google Play. The founder approves with the lead.
  7. Build the fix with a higher build number; run 4.8 steps 1 to 6; request expedited review on the App Store with a factual reason; submit to Google Play at once.
  8. When the fixed version is out, raise `min_app_version` if the old version must not be used (RB-39).
  9. Tell field users and clients what to do through operations and the status page (5.8). Never ask a user to uninstall Haily Field while it holds queued evidence.
- **Done when:** a fixed version is released on both stores, any removal is reversed, no evidence was lost, and the post-incident review is booked.

### RB-37 Rotate APNs and FCM credentials (R2)

- **Who:** the lead or a named engineer; second person checks.
- **Steps:**
  1. APNs: create a new authentication key in the Apple Developer account (account holder or admin); store it as a new secret version (`/<env>/notifications/apns-key`); restart `worker-integrations`; send a test push to staff devices on iOS; revoke the old key in the Apple Developer account.
  2. FCM: create a new service account key in the Firebase project; store it as a new secret version (`/<env>/notifications/fcm-key`); restart `worker-integrations`; send a test push to staff devices on Android; delete the old key.
  3. Watch SLO-23 and AL-46 for 1 hour. No push should be lost: messages that fail during the switch are retried by the notification job.
  4. Update the secrets register (12.4) with the date and next due date.
  5. On a suspected exposure, rotate at once and review push send logs for messages Haily did not send `[TO VERIFY]` whether the providers expose this.
- **Done when:** pushes flow on both platforms with the new credentials, the old ones are revoked, and the register is current.

### RB-38 Revoke a compromised signing certificate or key (R2)

- **Who:** the lead and the founder (two people); the release manager helps.
- **Steps:**
  1. Treat it as a security incident (RB-21). Freeze mobile submissions and over-the-air updates.
  2. Apple distribution certificate: revoke it in the Apple Developer account; create a new certificate and provisioning profiles; store them per 4.8; destroy the old offline copies. Apps already installed from the App Store keep working `[TO VERIFY]`; the next build is signed with the new certificate.
  3. App Store Connect API key: revoke it in App Store Connect; issue a new key with the same limited role; update the pipeline secret.
  4. Play upload key: request an upload key reset from Google Play; store the new key per 4.8; destroy the old copies. Users are not affected because the app signing key does not change.
  5. If Google's app signing key itself is suspected `[TO VERIFY]` the store's key upgrade path, contact Google Play support at once and follow their procedure with the founder.
  6. Check the store consoles for any build or release Haily did not make. If one exists, use RB-36 step 6 and tell users.
  7. On the server, check that attestation still accepts only the expected package name, signing digest, team ID and bundle ID (02 section 8.2); update the expected values if a store-side key change requires it, with a second person.
  8. Record the rotation in the secrets register and the incident record.
- **Done when:** the old certificate or key is revoked, new builds sign with the new one, no unexpected build exists, and the server's expected values are correct.

### RB-39 Raise the minimum app version (R2)

- **Who:** an administrator proposes; a second administrator approves (3.5).
- **Steps:**
  1. Confirm the new version is approved and released to 100% on the store for that platform, and that the support window has passed or a security reason applies.
  2. Check version adoption on the mobile dashboard: how many users and devices are on older versions, by app and platform.
  3. For Haily Field, list devices with queued items on older versions and ask operations to tell those users to update on Wi-Fi; queued items are kept (3.5).
  4. In staging, set the new minimum and run document 05 TC-STORE-06 on both platforms.
  5. In production, set `min_app_version` for the app and platform through `/v1/admin/app-versions`, with the second administrator's approval. Not on a Friday or before a holiday (5.1).
  6. Watch AL-31 and support contacts for 24 hours. Uploads of items captured before the raise keep being accepted for 30 days `[TO VERIFY]`.
  7. To undo, lower the minimum the same way.
- **Done when:** the new minimum is live, the old version shows the update screen, and no queued evidence was lost.

### RB-40 Failed or wrong payment run

- **Who:** operations lead and the run's preparer; the approver; the lead for a system fault; the founder for any wrong amount or wrong payee. Failed lines are SEV4; a wrong amount is SEV3; money sent to an account not in the professional's name is SEV2; any sign that client money was used is SEV1.
- **Steps:**
  1. Failed lines (AL-49): read the bank's reason. For a closed or wrong account, the professional's payables are held as `payee_not_verified`. Ask the professional for new details and re-verify through RB-27 with a second person. Never change the account on the line.
  2. Move each failed line to the next run (resolution `next_run`). It is paid once. If the professional needs the money sooner, prepare an extra run the same day under the same two-person rule.
  3. Unconfirmed lines: ask the bank for a confirmation or a letter. A second person checks the letter before the line is marked confirmed.
  4. Wrong run (wrong amount, duplicate, or a file that does not match the approved run): switch on `pro.payment_runs_paused`. If the bank has not processed the file, ask it to cancel (9.7). If it has: an underpayment is paid by a correction line in the next run; an overpayment is recovered as the professional's agreement and the accountant allow `[TO VERIFY]`. Never edit a paid line.
  5. Wrong payee (money sent to an account not in the professional's name): treat as possible fraud. Ask the bank to recall. Freeze that payee. Find who changed the details and when (audit log). Follow RB-21 if a credential may be compromised.
  6. Confirm that no client money was involved: the debit account was the operating account and invariant check 7 passes. If not, this is SEV1: follow RB-24 and tell the escrow bank (9.7).
  7. Tax: if withholding was wrong, tell the accountant, correct by a new line and a corrected remittance advice, and regenerate the yearly statement if it was already issued.
  8. Resume runs only when the cause is fixed and the founder agrees.
- **Done when:** every professional has been paid the right amount once, every correction is a recorded line, and the review is complete.

### RB-41 A professional disputes pay

- **Who:** operations lead; a reviewer who did not prepare or approve the run concerned; the founder for a disagreement about a rate.
- **Steps:**
  1. Log the dispute with the professional's name, the payable or line, and what they expected. Acknowledge within 2 working days (assumption).
  2. Check the facts: does the payable exist; when was the work accepted; which rate card version was in force at assignment; the quantity; the tax withheld and its configuration version; any expense decision; the run and the bank reference.
  3. Missing payable: check the work was accepted (section signed and passed second review, inspection submitted, bill of quantities accepted, errand document checked, or month closed). If it was accepted and no payable exists, it is a defect: raise it, fix it, and pay by a correction line. If it was not accepted, explain what acceptance needs. Never create a payable by hand outside the flow.
  4. Rate: the rate is the card in force when the work was assigned. A disagreement about the rate itself is a contract matter for the founder. A new rate is a new card version approved by a second administrator, from its start date. There is no one-off override.
  5. Verdict: if the professional says pay was cut or held because of a red verdict or a failed inspection, check RUL-26. Pay never depends on the result. A held payable must show a fraud or misconduct reason recorded by a reviewer; if it does not, release it and open an incident.
  6. Tax: show the rule and its configuration version. Refer questions on the law to the accountant.
  7. Bank: if the bank shows the line paid but the professional did not receive it, give them the bank reference and ask the bank to trace it.
  8. Reply in writing with the result and any correction. Record the outcome for the monthly review.
- **Done when:** a written answer is sent, any correction is paid in a run, and the case is recorded.

### RB-42 Payee or bank-detail change asked by phone, email or WhatsApp

- **Who:** whoever receives the request; the operations lead; the client's case manager; two reviewers with release rights if a genuine change goes ahead; the founder for anything that looks like fraud. A request alone is not an incident; a change acted on from a message is a SEV1.
- **Steps:**
  1. Do not act on it. Do not change any record, do not reply with a form or a link, and do not confirm or repeat any account details. This applies to every channel: phone, email, WhatsApp, SMS, a case message, a letter or a visit, and to requests that seem to come from the client, the seller, a lawyer, an institution or a Haily colleague (RUL-28).
  2. Record the request against the escrow or held amount: who it claimed to be from, the channel, the time, the number or address it came from, and the details asked for. Keep any message as evidence. Recording it raises AL-54's notice.
  3. Warn the client on a second channel, not the one the request came on, using the template in 9.4. Use the contact details already verified on the client's account, never ones in the request. If the request looks like fraud, the case manager also calls the client.
  4. Check for a pattern: the same new account, phone number or email in other requests or on other cases; a release due soon on this escrow. If found, tell the founder, flag the escrow with the bank (9.7), and open an incident.
  5. If the payee really needs a change (for example the account is closed), the payee must start it through the payee verification flow, through their lawyer or in person with identity checked. The case manager opens it on SCR-BO-42 (document 03). The new payee's identity is checked against the national identity system (RB-45 if the service is down) and the account name through the bank's name check or a second-checked bank letter (RB-28 step 5).
  6. The client approves or rejects in the portal or app (document 03 SCR-PTL-55, SCR-MOB-23). Silence is never approval; the old payee stays.
  7. Two reviewers with release rights, neither the person who started the change, approve with the second factor. The cooling-off starts at the second approval. No one shortens it.
  8. Releases to the new account wait until the cooling-off ends and then pass the usual gates (SCR-BO-12, invariant check 8). An attempt before that raises AL-53 and is blocked.
- **Done when:** the request is recorded, the client has been warned on a second channel, and either nothing changed or the change went through the full flow and cooling-off; any fraud pattern is in an incident record.

### RB-43 Refund to source and the exception path

- **Who:** case manager (prepares); two reviewers with release rights; operations lead for the exception path; the founder if anyone pushes for a refund to a new account.
- **Steps:**
  1. A refund of held money (a cancelled escrow, an unspent held amount, a dispute decided for a refund) goes to the source account only: the account recorded from the bank's deposit confirmation (FR-ESC-017, document 03 SCR-BO-11). Prepare the refund instruction; the platform fills the account; there is nothing to type. Money left in either currency after an escrow's last release is refunded the same way, deposit by deposit (RUL-36, FR-ESC-022). Where the refund must convert first, the client accepts a quote showing the rate, margin and fees before it goes (RUL-35). A deposit through a transfer partner whose credit names only the partner has no source account: go to step 4 (IF-15).
  2. Two reviewers approve on the release approval screen with "Refund" wording (FR-ESC-013). Send by the agreed bank channel and record the bank's confirmation.
  3. If the bank returns the refund because the source account is closed or cannot receive it, or the client tells Haily so through their account, start the exception path. A request by message alone is handled as RB-42.
  4. Exception path (RUL-29): a fresh identity check of the client (FR-ACC-004 route), the new account in the client's own name confirmed by the bank's name check or a second-checked bank letter, the client's approval in the portal or app, two staff approvals with release rights, then the cooling-off of RUL-28. Never an account in another person's name, a relative's or a company's.
  5. Fee refunds (FR-PAY-008): issue the refund in the payment provider's dashboard or API to the original card or mobile money account only. If the provider cannot refund (for example the card has expired), follow the provider's own procedure back to the same payer `[TO VERIFY]` with the provider. A fee paid offline with proof (FR-ORD-004) has no provider method: hold the refund and ask the founder (17, issue 41).
  6. Reconcile: refunds of held money against the bank statement (RB-09 in R2; manual entry with the bank's confirmation in R1), fee refunds against the provider settlement (RB-10).
- **Done when:** the money is back in the source account, or in the client's own account through the complete exception path, with the bank's or provider's confirmation recorded; any attempt to bypass is in an incident record (AL-53).

### RB-44 Official searches from the Haily registry account

- **Who:** registry account custodian (6.1); the case manager who owns the search task; a second staff member for a result confirmed in person; the lawyer on the case.
- **Account set-up and access:**
  1. The account on the Lands Commission online portal is opened in Haily's name, with the company's registered details and an email address on Haily's domain that the custodian and the founder can both recover `[TO VERIFY]` the portal's rules.
  2. Each staff user is named and has their own login where the portal allows it. Where it allows only one login, the credentials are in the secrets manager, read only by named staff, and every use is recorded in the search record. Two-step sign-in is on where offered `[TO VERIFY]`; the second-step device belongs to Haily, not to a person, and is kept by the custodian.
  3. Runners, surveyors, lawyers, sellers, agents and clients never get access. Access is in the quarterly review and removed the same day someone leaves (RB-15). Credentials rotate per 12.4.
- **Submitting and receiving:**
  1. The case manager submits the search from the Haily account and records the channel, the staff member, the date and the registry's reference on the search record (FR-CASE-016, document 03 SCR-BO-43). Fees are paid as the portal requires, from Haily's operating account against the client's fee `[TO VERIFY]`.
  2. The result is downloaded from the portal by a staff member and attached to the search record as received. Its hash is stored like any evidence (FR-EVD-001).
  3. Where the portal is down or the search is only available at the client service unit, a Haily staff member submits and collects there, records the channel as "client service unit", and a second staff member checks the record (10.5).
  4. Where a registry has no remote channel at all, a Haily staff member confirms the result with the registry before it is used, and records who they spoke to and when (RUL-30).
- **If a runner, seller, agent or client hands over a result:**
  1. Thank them; do not use it. Note it on the search record as "handed over, not evidence". It cannot close the task.
  2. Obtain the result from the official channel as above. If the two differ in any way, treat the handed-over copy as a possible forgery: tell the lawyer and the founder, open a SEV2 incident, and check the runner's or agent's other cases.
  3. Remind the runner that search results come from Haily's office (document 03, 5.6a).
- **Lost access:** if Haily is locked out of the account or a sign-in looks wrong (AL-56), change the password, check the user list and recent searches with the custodian, and follow RB-21 if a credential may be compromised. Searches go to the client service unit meanwhile.
- **Done when:** every search on the case has an official channel record with a Haily account, a staff submitter, a registry reference and the result as received.

### RB-45 National identity service outage

- **Who:** on-call engineer; operations lead; case managers with checks waiting; the founder if releases are delayed more than 2 working days.
- **Steps:**
  1. Confirm the outage (AL-55, AL-30): the provider's status page, a test check, and the National Identification Authority's own notices `[TO VERIFY]`.
  2. Pause, do not work around it. Checks of sellers, grantors, consenting parties and individual payees stay "Service unavailable: waiting" (FR-ACC-013). Report release and payee verification that need them wait. Never proceed on a photocopy, scan, photo of a card, a video call or a staff member's word (RUL-31).
  3. If a second route is contracted (the NIA platform directly or a second licensed provider `[TO VERIFY]`), switch to it and record the route on each check.
  4. Tell affected clients plainly with a new expected date: "We cannot check the seller's identity today because the national identity service is down. Your report waits until we can. Expected by [date]." No blame on the seller.
  5. The client's own identity check (FR-ACC-004) may use its manual fallback (`identity.provider_check`, AS-05). That fallback never applies to the parties above.
  6. Raise a support case with the provider. After recovery, run the waiting checks oldest first and release reports and verifications that now pass, through the usual gates.
  7. If the outage lasts more than 2 working days with releases due, the founder decides whether to tell the bank and the parties of new dates; the rule does not change.
- **Done when:** every waiting check has run through the national identity system, or the case is recorded as waiting with the client told.

### RB-46 Monthly re-check sample and a failed re-check

- **Who:** re-check coordinator (6.1); operations lead; the licensed professionals on the re-check panel; the reviewer and lawyer for the correction; the founder for any failed re-check.
- **Running the sample:**
  1. On the first working day of the month, the coordinator runs the sample in the back office (document 03 SCR-BO-45). The platform draws, at random and per country, `[5%, TO VERIFY]` of the reports released and the release conditions closed in the previous month (RUL-32, FR-RPT-012). Nobody picks cases by hand and nobody is told in advance.
  2. Assign each item to a licensed professional with no link to the case: not on the case team, not related to its parties, not working with the professionals whose work is checked `[TO VERIFY]`. The platform lists only eligible people; record a conflict declaration for each.
  3. The professional re-checks without notice to the original team: for a report, the searches through the official channel (RB-44), the identity checks, the documents and the section verdicts; for a condition, the evidence that closed it. They record Confirmed or Failed with reasons by the end of the month (SLO-26).
  4. The coordinator reports the month's results to the founder: drawn, done, failed, overdue (AL-57).
- **A failed re-check:**
  1. Open an incident (SEV1 if an escrow on the case is open or money has been released; SEV2 otherwise; 9.1). The platform freezes releases on affected open escrows at once (FR-RPT-012); confirm the freeze on SCR-BO-11. If an instruction has been sent and not yet paid, ask the bank to recall it (RB-24, 9.7).
  2. The reviewer and lawyer decide what is wrong. A report correction is a new version with a reason (FR-RPT-010); a released report is never changed.
  3. Tell the client with the correction notice (9.4) and a call from the case manager. Never name the professional to the client.
  4. Check the same professional's and the same runner's other recent work; widen the sample for them next month.
  5. Lift the freeze only when the reviewer records the outcome and two reviewers agree the escrow can continue, or cancel with a refund to source (RB-43).
  6. Pay to the original professional is not cut because of the result (RUL-26). If fraud or misconduct is suspected, hold pay only under the recorded review that 01 allows, and follow RB-41.
- **Done when:** every item in the month's sample has a result; every failed re-check has a closed incident, a correction issued where needed, the client told, and the freeze lifted or the escrow cancelled.

### RB-47 Daily per-escrow balance reconciliation and a balance mismatch

- **Who:** operations lead; a second staff member for manual entries and resolutions; a reviewer; the bank relationship owner; the on-call engineer for import faults; the founder for a P1.
- **Daily reconciliation:**
  1. Each working day, get the bank's figure for every escrow and held amount: the statement per virtual account, a position file or the API where offered (Q-29). In R1 manual mode, enter each figure from the bank's report with the report attached; a second person checks it (FR-ESC-019, RUL-34).
  2. The platform compares each figure with the escrow's confirmed balance at the same cut-off: bank-confirmed deposits less bank-confirmed releases and refunds, matched by virtual account. Matched rows need nothing more.
  3. An escrow with no figure from the bank by 12:00 local time raises AL-60. Ask the bank for it the same day.
- **A mismatch:**
  1. The platform stops releases and refunds on that escrow at once. Confirm the block on the escrow screen. If an instruction on it is approved or sent and not yet paid, treat it as P1: phone the bank, ask it to hold payment, and follow RB-24 if anything may have gone wrong (9.7).
  2. Look for the cause in Haily's own records first: a bank event not yet entered, a deposit or payment still in transit at the cut-off, a deposit matched to the wrong escrow, or a confirmation entered twice.
  3. If the cause is in Haily's records, record a new bank event with the bank's proof, checked by a second person. Never edit or delete an existing bank event.
  4. If the cause is not found, write to the bank naming the escrow, its virtual account and both figures (9.7). Ask whether money for this escrow sits under another reference, or another escrow's money under this one.
  5. A deposit credited to the wrong virtual account is moved only by the bank, on its own records, never by a Haily instruction from one escrow to another. Both escrows stay blocked until the bank confirms the correction.
  6. A reviewer resolves the mismatch with the bank's written explanation; a second staff member checks it. Releases resume only then.
  7. If the bank's figure is lower than the confirmed balance and the bank cannot explain it, open a SEV1 (9.1), tell the founder, and do not release from that escrow until the bank accounts for the money.
- **Done when:** every escrow has a matched or resolved figure for the day, every resolution has the bank's explanation and a second person's check, and any client affected has been told what happened (9.4).

### RB-48 A client queries the rate, or a conversion breached the margin

- **Who:** operations lead; a reviewer; a second staff member to check the resolution; the bank relationship owner; the on-call engineer for a rate collection fault; the founder for a P1 or a claim the bank refuses.
- **A client queries the rate:**
  1. Open the escrow's conversions screen. Find the quote the client accepted: the reference rate, its source and time, the rate offered, the margin, every fee, the expected amount, any partner payment to Haily, and when the client accepted it (FR-ESC-023). Do not quote a new rate by phone or message.
  2. Put the bank's confirmed conversion (or the amount the partner delivered) beside it. If they agree within the programme margin and the agreed rounding, show the client both, with the day's comparison, in writing.
  3. If they do not agree, continue as below. If the client's own bank converted (no Haily quote checks it), show the reference rate and the amount that arrived, and explain that the margin was their bank's.
- **A conversion breached the margin (AL-61):**
  1. Check the inputs: the reference rate used is the one the programme agreement names, for the right date; the programme rate row is the one in force for the pair and amount band; the bank's advice was entered correctly. A wrong entry is fixed by a new bank event with proof and a second person's check, never by editing (RB-47 step 3).
  2. If the breach stands, write to the bank the same working day (9.7) with the escrow, its virtual accounts, the accepted quote, the programme rate and the bank's advice. Claim the difference under the programme agreement, paid into the escrow's own virtual account. For a transfer partner, claim from the partner under its terms.
  3. Tell the client the same day in plain words: what was quoted, what the bank or partner applied, the difference, and that Haily has claimed it (9.4). Do not hold the release the money pays for; if the converted amount is now short of the price, the platform blocks the release and the client is asked to top up or wait for the claim, as they choose.
  4. When the money comes back, record it as a bank event of the bank's correction with proof, checked by a second person. A reviewer resolves the conversion record with the bank's or partner's written answer; a second staff member checks it. Money not needed for the release is refunded to source (RB-43).
  5. If the bank refuses, or does not answer within the time the programme agreement sets `[TO VERIFY]`, the founder takes it up with the relationship manager. After `[2, TO VERIFY]` breaches on one route in a month, stop offering that route until the bank or partner explains in writing.
- **A quote was refused or "best rate" could not be shown (AL-62):** get the stale source back or, if it stays down, enter the rate from the source's own page or document with a screenshot as proof; a second person checks it before it backs any quote. Never type a rate from memory or from a source the configuration does not name. Until the day's comparison is complete, nobody says "best rate".
- **Done when:** the client has had a written answer with the figures; any difference is claimed, recovered or escalated to the founder; the conversion record is resolved by two people; and any wrong entry is corrected with proof.

### RB-49 Registration after purchase: late, queried or refused

- **Who:** the case manager; Haily's lawyer on the case; the registry account custodian; a reviewer and a second staff member for a held-back share; the operations lead and the founder for a refusal.
- **Late (AL-63):**
  1. Open the registration and see which step is late: not lodged (the lawyer), or lodged and not acknowledged (the registry).
  2. Not lodged: the lawyer records why and a new date. A missing signature or original is chased by the lawyer with the parties; the originals never go back to the seller or an agent.
  3. Lodged and not acknowledged: a Haily staff member checks the status from the registry account or at the client service unit and records what the registry says (RB-44). Never a runner's word.
  4. The platform has already posted a plain notice to the client with the next update date. The case manager calls the client if the delay passes `[10 working days, TO VERIFY]`.
- **Query:** the lawyer answers with what the registry asks for; the answer and the registry's acceptance are recorded with evidence. Any fee the registry asks for is paid only to the registry (RUL-22).
- **Refused:**
  1. The client is told the same day: the platform sends the notice and the case manager calls.
  2. The case manager and the lawyer open an incident with the refusal as evidence.
  3. The lawyer advises the client on the options. Any held-back share not yet released stays in the escrow; it is released or refunded to source only with the client's approval and two staff approvals (RUL-05, RB-43).
  4. If the refusal suggests the plot was sold or registered to someone else first, the reviewer checks the report's searches and the fresh search against the registry's own records. A possible forgery follows RB-44 and the correction path in RB-46.
- **Done when:** the certificate is handed over with a signature or photo, or the refusal has a closed incident and the client has a written answer.

### RB-50 A change found on a watched plot (R2)

- **Who:** the client's case manager; the reviewer who recorded the finding; Haily's lawyer or the client's own lawyer; field professionals for follow-up visits; the operations lead; the founder for a police report or court action.
- **Steps:**
  1. Same day: check the client has the alert (the platform tells the client and the case manager when the finding is recorded, RUL-40). Call the client. Show the evidence beside the starting point: the search result, the photos or the satellite images.
  2. Within `watch.incident_working_days`: open the incident on the alert with a note (FR-WCH-005). AL-64 fires if not.
  3. Confirm a change seen by one source only. A satellite change already has a visit opened; a visit finding may need a fresh official search from the registry account (RB-44).
  4. Every visit after an alert follows RUL-17: a risk screen and at least two people. Field professionals record and photograph; they never confront anyone and leave if it is unsafe.
  5. Explain the options in plain words (watch closely, visit with the client's representative, a lawyer's letter, a caveat, a police report, court action) and record the client's choice.
  6. For a letter, caveat, police report or court action, attach the lawyer's advice before going ahead; the platform blocks the step without it (RUL-40). Haily never acts against anyone on the land on its own and never hires anyone to remove people.
  7. Protective work (pillars, a signboard, a wall) is ordered as an errand or small build to a verified payee (FR-WCH-007).
  8. Close the alert with a note when the matter is resolved or handed to the client's lawyer. The client is told.
- **Done when:** the incident was opened on time, the client's choice is recorded, any action has the lawyer's advice on record, and the alert is closed with the client told.

---

## 12. Security operations

### 12.1 Access management

| Control | Rule |
|---|---|
| Identity | AWS IAM Identity Center (SSO) for all human AWS access, with MFA (hardware security keys for the lead and anyone with production write rights `[TO VERIFY]` budget). No IAM users for people |
| Least privilege | Permission sets: `ReadOnly` (all engineers, production), `Developer` (dev and staging write), `Operator` (production runbook actions such as ECS restart and scaling, no data access), `DataRestore` (restore roles, two-person use), `Admin` (lead only, time-limited) |
| Just-in-time | Production write sets are granted for a few hours on request with a ticket, not held permanently `[TO VERIFY]` tooling |
| Data access | No engineer reads production personal data by default. Read access to the database goes through a logged bastion-less session (ECS Exec or Session Manager) with a ticket reference |
| Application staff | Roles per document 01 C2; MFA for all staff (FR-ACC-003); 30-minute idle timeout (NFR-SEC-02); access scoped to the user's country (FR-ACC-007). Cross-country rights only for the founder, named administrators and the lead's read-only access; each grant raises AL-23 and is listed in the quarterly review |
| Sensitive classes | Care visit records, health invoices, insurance applications, errand documents and tenant data (13.1) are readable only by the assigned case manager, the reviewer on the case, the data protection lead and the person concerned. They are excluded from CSV exports (FR-ANL-002) and appear on dashboards only as counts. Every read is logged and the weekly sample review (12.7) includes 5 of them |
| Separation of duties | Engineers do not hold release rights or payment rights. Release approvers do not hold AWS access. Administrators cannot edit the audit log (FR-AUD-002). A payment run preparer never approves the same run; a contracted professional never holds payment rights |
| Operating account (PRO) | Haily's operating bank and mobile money portal users are named staff with payment rights, each with the bank's own two-step sign-in, and dual authorisation where the bank offers it. They are kept apart from release instructions: operating account credentials and the escrow bank channel are separate secrets, read by separate task roles (PRO's integration job; ESC's dispatch job), and `kms/release-signing` cannot be used by the PRO job. A person may hold both release rights and payment rights, but no shared login, token or key serves both. Payment rights and bank portal users are in the quarterly access review |
| Break-glass | Two break-glass identities in `tenmina-management` with hardware MFA. Credentials sealed, split between the founder and the lead, stored in the office safe and a second location `[TO VERIFY]`. Use raises AL-23 (P1). Every use is reviewed within 2 working days |
| Root accounts | Root MFA on every account; root credentials unused; use raises AL-23 |
| Quarterly access review | The lead and founder review every AWS, GitHub, vendor console and application staff account and role. Removals are done the same day. The review is recorded |
| Vendor and partner access | Bank and partner API keys scoped per partner and environment; rotated per 12.4 |
| Registry accounts (IF-09) | Haily's Lands Commission online portal account, and each later country's registry account, is in Haily's name and held by the registry account custodian (6.1). Named staff users only; two-step sign-in where the registry offers it `[TO VERIFY]`, on a Haily-owned device; credentials in the secrets manager where a shared login cannot be avoided, with each use recorded on the search record. No runner, surveyor, lawyer, seller, agent or client ever holds access (RUL-30). Included in the quarterly access review; removed the same day a user leaves (RB-15, RB-44) |
| National identity checks (IF-03) | Only the platform's identity integration calls the national identity service; staff run checks through the back office, never through a personal login to the provider. Results are visible to the case team only; no image or biometric field is stored or logged (FR-ACC-013, 8.5) |
| Payee changes and refund exceptions | Only case managers start a payee change and only reviewers with release rights approve it; the person who started it cannot approve it. No role, including administrators and engineers, can edit a payee account or a source account outside the flow; a data fix that touches either is refused (13.6) |
| App store accounts (R2) | Apple Developer and Google Play Console organisation accounts in Haily's name (IF-12). The founder is account holder or owner; the lead is admin; one release manager. Hardware-key two-step sign-in. Included in the quarterly access review. No shared logins (4.8) |

### 12.2 Patching cadence

| Component | Cadence (assumption) | How |
|---|---|---|
| Container base images (Python, Node.js) | Rebuilt weekly, or within the vulnerability SLA | Scheduled pipeline run; normal release |
| Python and JavaScript dependencies | Weekly Dependabot pull requests; security updates per SLA | Normal review |
| Django, Next.js, DRF, Celery | Patch versions within 14 days; minor and major versions planned each quarter | Normal release; major versions as high-risk changes if they touch auth |
| PostgreSQL and PostGIS | RDS minor versions in the maintenance window (Sunday 01:00–03:00 GMT `[TO VERIFY]`) after staging; major versions planned yearly | Terraform change |
| Redis | ElastiCache maintenance window | Terraform change |
| Mobile app dependencies (React Native, native libraries, iOS and Android SDK levels) | Each app release; React Native upgrades planned each quarter | Normal release; a React Native or native module upgrade is a high-risk change (5.5). Store deadlines for target SDK levels and build tools tracked in the release calendar `[TO VERIFY]` |
| Fargate platform | Managed by AWS; pin to `LATEST` platform version | Automatic on redeploy |

### 12.3 Vulnerability management

| Severity (CVSS or scanner rating) | Internet-facing or in the release path | Other |
|---|---|---|
| Critical | Fix or mitigate within 72 hours | 7 days |
| High | 7 days | 30 days |
| Medium | 30 days | 90 days |
| Low | 90 days or next planned update | Next planned update |

All targets are assumptions. Sources: CI scanners, ECR scans of running images, AWS Security Hub, DAST, pen tests, a security contact address (`security@` domain `[TO VERIFY]`) and a published vulnerability disclosure policy. Exceptions need the lead's written approval with a compensating control and an expiry date. The vulnerability register is reviewed weekly.

### 12.4 Secrets rotation schedule

| Secret | Rotation (assumption) | Method |
|---|---|---|
| RDS master and application credentials | 90 days, automatic | Secrets Manager rotation |
| Django `SECRET_KEY` and signing keys for sessions and links | Yearly, or on suspected exposure | RB-06, with key fallback lists so sessions do not all end |
| Vendor API keys (payment, identity, SMS, WhatsApp, satellite, Sentry) | Yearly, on staff exit with access, or on suspected exposure | RB-06 |
| Payment provider webhook secret | Yearly | RB-06 |
| Partner API credentials issued by Haily (R2) | Yearly, partner-led, with overlap | Partner portal |
| KMS customer-managed keys | Automatic yearly rotation | KMS |
| Release instruction signing keys | Yearly, or on any approver or system change agreed with the bank | RB-06 and 5.7 |
| Play upload key | Only on compromise | RB-38 |
| Apple distribution certificate and provisioning profiles | Yearly, before expiry (AL-46), or on compromise | 4.8, RB-38 |
| App Store Connect API key | Yearly, on staff exit, or on compromise | RB-38 |
| APNs authentication key | Yearly, on staff exit with access, or on suspected exposure | RB-37 |
| FCM service account key | Yearly, on staff exit with access, or on suspected exposure | RB-37 |
| Operating bank portal users and any mobile money API key for professional pay | Per the bank's policy, on staff exit, or on suspected exposure | RB-06; never stored with the escrow bank channel credentials |
| Lands Commission portal account and any other registry account (IF-09) | Every 90 days where the registry allows `[TO VERIFY]`, on any staff exit with access, and on suspected exposure (AL-56) | RB-06 and RB-44; the custodian and a second staff member |
| Break-glass credentials | After every use and yearly | Lead and founder |
| Institution portal or file-drop credentials (IF-10, R2) | Yearly, or on staff exit or suspected exposure | RB-34 |
| Insurer API keys, file-transfer keys and portal accounts (IF-11, R2) | Yearly with notice to the insurer, or on suspected exposure | RB-34 |
| Second-country bank, payment, identity and SMS credentials (R2) | As the Ghana equivalents, per country | RB-06, RB-34 |

The secrets register lists every secret, owner, last rotation and next due date. AL-24 also covers rotation due dates `[TO VERIFY]` implementation.

### 12.5 Key management

| Key | Purpose | Type |
|---|---|---|
| `kms/rds` | Database encryption | Symmetric, customer-managed |
| `kms/evidence` | Evidence and report objects | Symmetric, multi-region `[TO VERIFY]` |
| `kms/backup` | Backup vault | Symmetric, in `tenmina-backup` |
| `kms/logs` | Log archive | Symmetric, in `tenmina-security` |
| `kms/secrets` | Secrets Manager | Symmetric |
| `kms/release-signing` | Signing release instructions (FR-ESC-008), if the bank accepts digital signatures `[TO VERIFY]` | Asymmetric, sign-only. Only the `integrations` worker role can call `Sign`, and only for an instruction with two recorded approvals |
| `kms/report-signing` | Optional signature over report hashes `[TO VERIFY]` design choice in document 02 | Asymmetric |
| `kms/pro-files` | Encrypting bulk payment files and confirmation files at rest. Only PRO's integration task role can use it; it signs nothing. That role cannot use `kms/release-signing` | Symmetric, per country |
| `kms/<class>-<code>` | Per-country keys for database data, evidence and backups, so a country's data can be separated, moved or erased on its own (2.7, FR-CTY-002) | Symmetric; in the country's own account under pattern B |
| `kms/sensitive-<code>` | Care visit records, health invoices, insurance applications, errand documents and tenant data (13.1), so they can be crypto-shredded on their shorter retention without touching case data | Symmetric, per country |

Key policies deny use outside the named roles. Key deletion has a 30-day wait and raises AL-26. Key use is in CloudTrail.

### 12.6 WAF and DDoS

- AWS WAF on CloudFront and the load balancer with AWS managed rule groups (core rules, known bad inputs, SQL injection, IP reputation) and rate-based rules: sign-in, one-time code requests and password reset limited per IP and per account `[TO VERIFY]` thresholds.
- Geo rules are not used to block countries, because clients are spread across many countries.
- Bot control on sign-up and one-time code endpoints to stop SMS cost abuse `[TO VERIFY]` cost.
- AWS Shield Standard is included. Shield Advanced is not planned in R1 because of cost; review in R2 if attacks occur.
- WAF changes are tested in count mode in staging first.

### 12.7 Audit log monitoring

| Check | Frequency |
|---|---|
| Hash chain verification over the whole audit log (FR-AUD-004) | Nightly; AL-20 on failure |
| Exports, bulk exports, data subject exports | Real time (AL-21) |
| Failed MFA and lockouts | Real time (AL-22) |
| Release approvals: approver pairs, approvals outside bank hours, approvals from new devices or countries | Daily review by the operations lead; invariant check hourly (8.6) |
| Role grants and locked text changes | Real time (AL-23) |
| Payee changes, name-check results, bank-letter matches (RB-28 step 5) and cross-country access grants | Daily review by the operations lead; weekly by the lead |
| Payee change requests received by message (RB-42), payee change approvals and their starters, refunds by destination and refund exceptions | Daily review by the operations lead; monthly by the founder |
| Registry portal sign-ins and search records with no registry reference; national identity checks run, by whom | Weekly by the registry account custodian; real time where AL-56 or AL-55 applies |
| Reads of sensitive-class records (12.1) | 5 in the weekly sample |
| Weekly sample review of 20 random staff actions | Weekly by the lead or a reviewer |

The audit log hash chain head is anchored every hour to an Object Lock bucket (`audit.anchor_head`, document 02), so tampering with the database copy is detectable against an independent record.

### 12.8 Penetration testing (NFR-SEC-03)

| When | Scope |
|---|---|
| Before R1 go-live | Portal, back office, API, AWS configuration review, release instruction path |
| Before R2 go-live | Adds both apps on iOS and Android (including device keys, attestation, offline storage, deep links, push content and in-app deletion), partner API, bank file or API integration, institution and insurer integrations (IF-10, IF-11), the payee name-check path, and country separation for country 2 (pattern A or B) |
| Before R3 go-live | Adds records module, the events line and country 3 separation |
| Yearly between releases | Full scope |
| After any major change to escrow release, authentication or evidence handling | Targeted test |

The tester is independent and accredited `[TO VERIFY]` standard. No release goes live with an open high or critical finding (NFR-SEC-03). Medium findings follow 12.3. Results are shared with the bank if the bank agreement requires `[TO VERIFY]`.

### 12.9 Security monitoring

AWS threat detection service, Security Hub (with the AWS Foundational Security Best Practices standard), AWS Config rules and IAM Access Analyzer are on in every account and aggregated to `tenmina-security`. High and critical findings raise AL-26.

---

## 13. Data operations

### 13.1 Retention jobs

| Data class (C5.2) | Retention (from document 01; all `[TO VERIFY]` unless stated) | Job action at end | Run |
|---|---|---|---|
| Case and report | Lawyer and insurer to set; at least the limitation period | Delete evidence objects and personal data; keep an anonymised case record for metrics | Nightly batch, dry run report weekly |
| Consent recordings | Same as case | Delete | With case |
| Escrow and payment | As tax and banking law requires | Anonymise parties; keep amounts, dates, references and approver IDs | Nightly |
| Account | Life of account plus a period | Delete or anonymise profile | Nightly |
| Safety | To be set; restricted | Delete | Nightly |
| Health and care (C5.2): care visit records (R2): care plans, check-ins, readings, photos, carer concerns. Sensitive: health and welfare data about people who are often vulnerable; own encryption key | `[TO VERIFY]` by the lawyer; assumption: life of the care plan plus 12 months, then delete | Delete photos, readings and concern text; keep counts and dates for metrics | Nightly |
| Health and care (C5.2): hospital invoices and treatment or enrolment confirmations (FR-FEE-004). Sensitive where they show a diagnosis or treatment; own encryption key | `[TO VERIFY]`; the escrow and payment class applies to the payment record, but the invoice image and treatment detail are deleted earlier, assumption 24 months | Delete the document; keep amount, date, institution and receipt reference | Nightly |
| Tenancy (C5.2, R2): tenant identity, agreement, rent records | `[TO VERIFY]`; assumption: tenancy plus the limitation period for the agreement; identity document deleted at tenancy end | Anonymise the tenant; keep rent amounts and dates for the owner's record | Nightly |
| Identity documents (C5.2, R2): passports, ID cards and certificates handled in errands, with application forms and result documents. Sensitive | Short by design: deleted from Haily storage 7 days `[TO VERIFY]` after handover is recorded (FR-TSK-005), unless the client asks to keep a copy, then the account class | Delete the files; keep the step record and receipts | Nightly; AL-38 if held longer |
| Insurance (C5.2, R2): applications (health declarations, beneficiary details) and policy documents. Sensitive | Policy life plus `[TO VERIFY]` (01 C5.2). Assumption: the application itself is kept only until the insurer confirms receipt plus 30 days `[TO VERIFY]`; the policy document is kept for the policy life plus the period | Delete the application; keep policy reference, renewal date and claim contact | Nightly |
| Audit | At least as long as the longest class it covers (NFR-AUD-01) | Nothing to anonymise in the entry itself: audit rows hold IDs and keyed hashes, not personal values (document 02). Erasure of the person's data elsewhere (crypto-shredding of their data key) leaves the chain valid | Not applicable |
| Professional payables and tax (C5.2): agreements, rate cards, payables, expense claims and receipt photos, payment runs and bulk files, tax deductions, remittance advices and yearly statements | As tax law requires in each country `[TO VERIFY]` (Q-25), counted from the end of the tax year of the payment | Keep amounts, dates, tax, run and bank references; delete receipt photos and anonymise the professional's contact details after the period; bank details follow the payee record (RB-27) | Nightly |
| Marketing leads | 24 months from last contact (assumption in C5.2) | Delete | Nightly |
| Operational logs | 8.5 | Lifecycle rules | Automatic |
| Exports | 7 days | Lifecycle rule | Automatic |

National identity check records (FR-ACC-013) hold the result, the check reference, the time and who ran it, never an image or biometric data, and follow the case class. Official search records and payee change records follow the case and the escrow and payment classes. Re-check records follow the case class. Registration records (`own_registration`: lodgement, acknowledgement, queries, certificate number, handover) are kept at least as long as the property's case record and the escrow they complete; 01 C5.2 gives no period `[TO VERIFY]` by the lawyer. Land watch records (`own_land_watch`, `own_watch_check`, `own_watch_alert`, with their search and visit evidence) follow the case class, counted from the end of the watch; an alert with an incident is kept as long as any action that followed it `[TO VERIFY]`.

Rules: the job runs in batches, is idempotent, skips legal holds and records linked to open escrows or disputes, writes one audit entry per deletion batch with record IDs, and reports counts to the data protection dashboard. The first live run in production is a dry run reviewed by the data protection lead.

The five sensitive classes above are not in document 01 C5.2 yet (17). Until the lawyer sets their periods, the assumptions here apply and are short on purpose. Access tightening for them is in 12.1. Each is encrypted under `kms/sensitive-<code>` per country (12.5) so it can be erased on its own timetable. Retention jobs run per country against that country's rules and in that country's data location (FR-CTY-002).

### 13.2 Anonymisation

- Anonymised data keeps what metrics need (dates, tier, region, verdict, costs) and removes names, contact details, ID numbers, exact plot polygons (replaced by district centroid), images and free text.
- The anonymisation function is tested against a list of personal data fields from the data catalogue (NFR-PRIV-02). A new personal data field without an anonymisation rule fails CI.
- Anonymised case studies (FR-RPT-011) need the client's written consent and a reviewer's check before use.

### 13.3 Legal holds

RB-17 is the procedure. The hold register records: hold ID, reason, scope, requested by, placed by, date, review date, lifted date. The data protection lead reviews open holds every quarter.

### 13.4 Data location register (NFR-PRIV-01)

The register lists every place personal data is stored or processed. It is kept as a table in the repository (`ops/data-location-register.md`) and reviewed before each release and when a vendor changes. Every location is `[TO VERIFY]` against the Q-07 ruling. From country 2 the register has a country column and starts with this per-country summary (FR-CTY-002). Each new country's law, regulator and notification duties are 01 Q-21, answered in that country's manual phase:

| Country | Law and regulator `[TO VERIFY]` | Allowed locations `[TO VERIFY]` | Hosting pattern (2.7) | Manual-phase records | Status |
|---|---|---|---|---|---|
| Ghana | Data Protection Act 2012 (Act 843); Data Protection Commission | Pending Q-07; af-south-1 as the working assumption | A (the primary) | R0 spreadsheets, migrated or deleted at R1 | Pending Q-07 |
| Country 2, Nigeria (Q-15 answered) | Its data protection law and regulator `[TO VERIFY]` | `[TO VERIFY]` by its lawyer before RB-26 | B assumed until its lawyer allows A | Spreadsheets from month 6 in an allowed location `[TO VERIFY]` | Not started |
| Country 3 (Kenya assumed, Q-15) | `[TO VERIFY]` | `[TO VERIFY]` | `[TO VERIFY]` | R2 manual phase | Not started |

The full register follows. Each row is repeated per country where the location differs.

| Service | Data | Location (working assumption) | Personal data? | Status |
|---|---|---|---|---|
| RDS PostgreSQL | All business data | af-south-1 | Yes | Pending Q-07 |
| S3 evidence and reports | Evidence, consent videos, reports | af-south-1; replica in the second region | Yes | Pending Q-07; second region pending |
| AWS Backup vault | Database snapshots | Second region | Yes | Pending Q-07 |
| CloudWatch Logs and log archive | Operational logs (scrubbed), IP addresses | af-south-1 | Limited | Pending Q-07 |
| ElastiCache Redis | Short-lived task data, sessions | af-south-1 | Limited, transient | Pending Q-07 |
| Amazon SES | Email addresses, message content | Region `[TO VERIFY]` | Yes | Pending |
| Sentry | Error events (scrubbed), user IDs | Vendor region `[TO VERIFY]` (EU or US) | Limited | Pending; data processing agreement needed |
| Grafana | Metrics only | Vendor region `[TO VERIFY]` | No (by design) | Check no personal labels |
| On-call paging tool | Staff names and phones | Vendor region `[TO VERIFY]` | Staff only | Pending |
| Payment provider | Payer details, card tokens | Vendor `[TO VERIFY]` | Yes | Pending contract |
| Identity check provider | Client checks: ID images, selfies, results. Party checks (RUL-31): ID numbers and names sent to the national identity system, results and references returned; no images or biometric data kept by Haily | Vendor `[TO VERIFY]`; the National Identification Authority's platform in Ghana | Yes, sensitive | Pending contract and NIA access terms `[TO VERIFY]` |
| Lands Commission online portal (IF-09) | Search requests: plot details, applicant (Haily), sometimes party names; results. Lodged documents and the registry's acknowledgement, with the buyer's and parties' names (RUL-39). Scheduled searches on watched plots (FR-WCH-002) | The registry's own systems `[TO VERIFY]` | Yes | Note in privacy notice; the registry is controller for its records `[TO VERIFY]` |
| SMS and WhatsApp providers | Phone numbers, message text | Vendor `[TO VERIFY]` | Yes | Pending contract |
| Satellite imagery provider | Plot coordinates | Vendor `[TO VERIFY]` | Indirect | Pending contract |
| GitHub | Code only. No personal data allowed | US | No | Enforced by secret and data scanning |
| Apple App Store and Google Play (IF-12) | App users' store accounts and the stores' own analytics (Apple's and Google's own processing) | Apple, Google | Yes (each store is controller for its own data `[TO VERIFY]`) | Note in privacy notice; privacy labels and Data safety forms match the data catalogue (NFR-STORE-01) |
| APNs and FCM (R2) | Push tokens and generic notification text; no amounts or names (FR-NTF-004) | Apple, Google | Yes (tokens) | Note in privacy notice; tokens deleted at sign-out and account deletion |
| User devices, iOS and Android | Queued evidence, encrypted; client app cache | User devices | Yes | Cleared after upload (FR-MOB-009); cleared at sign-out and account deletion |
| Office (R0 carry-over) | Spreadsheets and shared drive | Vendor `[TO VERIFY]` | Yes | Migrate to the platform at R1 and delete |
| Institutions (IF-10) | Family member name, invoice reference, amount, receipt | The institution's own systems; each institution is its own controller `[TO VERIFY]` | Yes | Per institution; data sharing terms in the institution agreement |
| Insurer partners (IF-11, R2) | Applications, health declarations, premiums, policies, claims | The insurer's systems; the insurer is controller for the policy `[TO VERIFY]` | Yes, sensitive | Pending contract; data processing or sharing terms needed |
| Carer and agent devices (R2) | Queued check-ins, photos, readings, encrypted | User devices | Yes, sensitive | Cleared after upload (FR-MOB-009) |
| Country 2 manual phase (from month 6) | Spreadsheets and documents of country-2 clients | An allowed location `[TO VERIFY]` by its lawyer | Yes | Register entry before the first client; migrate or delete at RB-26 step 9 |
| Country 2 production (R2) | That country's business data, evidence, backups | Pattern A: the shared account with country keys. Pattern B: `tenmina-prod-<code>` and `tenmina-backup-<code>` in allowed regions `[TO VERIFY]` | Yes | Pending its ruling |

### 13.5 Data subject request handling

| Item | Rule |
|---|---|
| Channels | Portal form, email to the data protection contact, written letter; from R2 account deletion inside either app (FR-APP-004), which shows what is kept and why and creates a deletion request |
| Who may ask | The client, and any person whose data Haily holds: family members, tenants, carers, agents, institution contacts, people named in an insurance application. Requests about a second country's data follow that country's law `[TO VERIFY]` |
| Handling time | `[TO VERIFY]` by the lawyer under Act 843; working target 21 days from a verified request (assumption) |
| Procedure | RB-16 |
| Tracking | Data protection dashboard shows open requests and age; P3 alert at 14 days |
| Record | Request, identity check, what was sent, by whom, when; kept with the account class retention |

### 13.6 Data fixes

Data fixes never change a paid payment line, a payable's amount or rate, or a rate card version, a payee account on an agreed escrow or held amount, a deposit's recorded source account, an official search record or a national identity check result; corrections to professional pay are new lines in a run (RB-40). Data fixes in production use a reviewed management command with a dry-run mode, a ticket reference, and an audit entry per changed record. Raw SQL updates in production are not allowed outside a declared incident, and then only with two people watching.

---

## 14. Capacity and cost management

### 14.1 Capacity and scaling triggers

Load is small in R1. The aim is to stay simple and react early.

| Resource | Starting size (assumption) | Scale trigger | Action |
|---|---|---|---|
| `api` service | 2 tasks, 0.5 vCPU, 1 GB each | CPU over 60% for 5 minutes, or p95 latency over SLO | Auto-scale to 6 tasks |
| `portal`, `backoffice` | 2 tasks each, 0.5 vCPU, 1 GB | CPU over 60% | Auto-scale to 4 tasks |
| Workers | 1 task per queue, 0.5 to 1 vCPU | Queue age over half the alert threshold | Auto-scale on queue depth to 4 tasks per queue |
| `worker-media` | 1 task, 1 vCPU, 2 GB | Upload queue over 50 | Auto-scale to 4 tasks |
| RDS | `db.t4g.medium` Multi-AZ, 100 GB gp3 with auto-scaling `[TO VERIFY]` | CPU credit balance falling, CPU over 70% sustained, memory pressure | Move to `db.m7g.large` class `[TO VERIFY]` availability in region |
| ElastiCache | `cache.t4g.small`, 2 nodes | Memory over 70% | Next size |
| Evidence storage | Grows with cases; size per case `[TO VERIFY]` from R0 data | Monthly growth over plan | Lifecycle to infrequent-access class for objects older than 90 days `[TO VERIFY]` cost against retrieval |

Capacity review: monthly in R1, using growth in cases, uploads and storage. Before R2, a load test at the NFR-SCL-01 volumes in staging.

### 14.2 Cost monitoring

- AWS Budgets per account with alerts at 50%, 80% and 100% of the monthly budget and a forecast alert (AL-29).
- AWS Cost Anomaly Detection on all accounts.
- Cost allocation tags: `env`, `service`, `owner`.
- Monthly cost review by the lead and founder against the C-07 budget.
- Dev and staging scale down out of hours (ECS desired count 0 from 20:00 to 07:00 GMT and at weekends; RDS stopped where allowed) `[TO VERIFY]` savings.
- Commitments (Savings Plans, reserved instances) considered after 6 months of stable usage.

### 14.3 Cost estimate (R1, monthly)

Every figure is a rough planning assumption, not a quote. af-south-1 prices are usually higher than other regions. Confirm with the AWS Pricing Calculator and vendor quotes `[TO VERIFY]`.

| Item | Assumed size | Monthly cost (USD, assumption) |
|---|---|---|
| ECS Fargate, production (api, web, workers, beat) | About 9 to 12 small tasks | 200 to 400 `[TO VERIFY]` |
| RDS PostgreSQL Multi-AZ | `db.t4g.medium`, 100 GB, backups | 200 to 350 `[TO VERIFY]` |
| ElastiCache Redis | 2 small nodes | 50 to 90 `[TO VERIFY]` |
| NAT gateways and data transfer | 2 AZs | 80 to 150 `[TO VERIFY]` |
| Load balancer | 1 | 25 to 40 `[TO VERIFY]` |
| S3 (evidence, replicas, logs) and replication | Under 1 TB in year one `[TO VERIFY]` | 30 to 100 `[TO VERIFY]` |
| CloudFront, WAF, Route 53 | Low traffic | 40 to 80 `[TO VERIFY]` |
| CloudWatch logs, metrics, synthetics | Moderate | 60 to 150 `[TO VERIFY]` |
| KMS, Secrets Manager, Security Hub, threat detection, Config | Small | 40 to 100 `[TO VERIFY]` |
| AWS Backup and cross-region copies | Daily and monthly | 30 to 80 `[TO VERIFY]` |
| Staging and dev (scaled down out of hours) | Smaller sizes | 200 to 400 `[TO VERIFY]` |
| AWS support plan | Business tier `[TO VERIFY]` | 100 or a share of spend `[TO VERIFY]` |
| Sentry, Grafana, on-call tool, status page, external probe | Small team plans | 50 to 200 `[TO VERIFY]` |
| GitHub (team plan, Actions minutes) | 3 to 5 users | 20 to 80 `[TO VERIFY]` |
| From R2: Apple Developer Program, Google Play Console, macOS build minutes or a build service | Two apps, two stores | About 8 a month for Apple's yearly fee (about 99 a year), a one-off 25 for Google Play, and 50 to 150 for builds (assumptions) `[TO VERIFY]` |
| SMS, WhatsApp, email | Per message | `[TO VERIFY]` with volumes |
| Identity checks, payment fees, satellite images | Per use | `[TO VERIFY]`; usually passed into pricing |
| Pen test | Per release | `[TO VERIFY]` quote |
| **Total infrastructure and tools, excluding per-use fees** | | **About 1,150 to 2,300 `[TO VERIFY]`** |

### 14.4 Second country incremental cost (assumption)

The cost of a second country depends on the hosting pattern (2.7). Every figure is a planning assumption, not a quote `[TO VERIFY]`.

| Pattern | What is added | Monthly cost (USD, assumption) |
|---|---|---|
| A. Shared | Per-country KMS keys, synthetics, dashboards, log volume, SMS and email volume. A second bank's and payment provider's fees are per use | 150 to 400 `[TO VERIFY]`, about 10 to 20% on top of 14.3 |
| B. Separate | A second production estate: ECS, RDS Multi-AZ, Redis, NAT, load balancer, S3 with replication, backups, WAF, synthetics, plus a DR region | 800 to 1,600 `[TO VERIFY]`, about 70 to 90% of the 14.3 infrastructure lines |
| Either | A pen test of the country's stack and separation; the country's vendor contracts; a paging tool seat for the country lead; a country lead's time | `[TO VERIFY]` quotes |

A third country adds the same again. Pattern B's cost is the reason the lawyer's ruling is sought before the country's gate, not after. Nothing here is spent until the country passes its gate (C-13).

---

## 15. Vendor and partner operations

| IF | Vendor or partner (candidate) | Status page | Support contact | SLA | Fallback | Monitoring |
|---|---|---|---|---|---|---|
| IF-01 | Escrow bank or licensed escrow agent `[TO VERIFY]` (Q-01) | None expected; operations desk phone | Named desk and relationship manager (6.6) | Instruction processing and confirmation times in the agreement: payment within `[2 working days, TO VERIFY]` of the instruction (NFR-PERF-06), with cut-off times per route; one programme escrow account per currency and country held by the bank as escrow agent, a virtual account number or unique reference per escrow and held amount, and a daily figure for each (RUL-34, Q-29) | Manual entry with the bank's confirmation (AS-03); manual entry of daily per-escrow figures with a second-person check (RB-47); one bank account per escrow for a pilot if the bank cannot give virtual accounts; alternate channel agreed in advance; instructions held, never improvised | AL-08 to AL-11, AL-58 to AL-60 |
| IF-02 | Paystack `[TO VERIFY]` (Q-02) | Vendor status page | Vendor support and account manager | `[TO VERIFY]` | Bank transfer with manual recording and proof (FR-ORD-004) | AL-12, AL-30 |
| IF-03 | Smile ID `[TO VERIFY]` (Q-03), or another licensed provider; the National Identification Authority's verification platform directly `[TO VERIFY]` | Vendor status page; NIA notices `[TO VERIFY]` | Vendor support; NIA verification desk (6.6) | `[TO VERIFY]` | Client checks: manual document check by staff (AS-05); flag `identity.provider_check` off. Party checks (RUL-31): no manual fallback; they wait (RB-45) | AL-30, AL-55 |
| IF-04 | Map layer sources (government agencies, other) `[TO VERIFY]` | None | Named agency contacts `[TO VERIFY]` | None | Keep current layer version; staff digitise from paper maps (AS-06) | AL-14 |
| IF-05 | Satellite imagery provider `[TO VERIFY]` | Vendor status page | Vendor support | `[TO VERIFY]` | Attach image later; R2 monitoring pauses; listings badge rules unchanged | AL-30 |
| IF-06 | Ghana Post GPS `[TO VERIFY]` | None known | `[TO VERIFY]` | None | Manual coordinates from the surveyor; flag `geo.ghana_post_gps` off | AL-30 |
| IF-07 | Amazon SES; Hubtel or Twilio SMS; WhatsApp Business Platform `[TO VERIFY]` | AWS Health; vendor status pages | AWS support; vendor support | Vendor standard `[TO VERIFY]` | Channel fallback per user preference: WhatsApp → SMS → email; second SMS provider `[TO VERIFY]` | AL-15, AL-30 |
| IF-08 | Partner API consumers (banks, developers) (R2) | Haily publishes its own status page | Named technical contact per partner | Haily to partner: SLO-16 as a target; contractual SLA `[TO VERIFY]` | Partners told through the status page; rate limits protect the platform | SLO-16 |
| IF-09 | Lands Commission | None known `[TO VERIFY]` | Client service unit and portal support (6.6); the registry account custodian (6.1) | None | Searches submitted and received through Haily's own online portal account (RUL-30, RB-44); a staff member at the client service unit if the portal is down (10.5). Lodgement by Haily's lawyer at the registry; the acknowledgement and later results received by Haily staff through the same channel (RUL-39, RB-49). Land watch searches through the same account (FR-WCH-002). Never a runner's copy. Manual in all releases; no API known, so no platform dependency `[TO VERIFY]` | AL-56; AL-63; AL-65; search records without a registry reference |
| IF-10 | Institutions: schools, hospitals, clinics, pharmacies, agencies, utilities `[TO VERIFY]` per institution (Q-16) | None | Named contact in the institution record (FR-FEE-001) | Receipt return time agreed per institution `[TO VERIFY]` (SLO-17) | R1: invoices and receipts by manual upload. R2 portal or file: fall back to upload with a second-person check. If an institution cannot receive a bank transfer, it is marked not eligible for direct payment and there is no cash route; a runner may only collect invoices and deliver receipts (FR-FEE-006) | SLO-17, AL-34 |
| IF-11 | Insurer partners, one or more per country `[TO VERIFY]` (Q-17) (R2) | The insurer's own, if any | Insurer operations desk and claims contact (6.6) | Application and policy document turnaround `[TO VERIFY]` in the agreement (SLO-22) | Hold applications. Premiums always go from the client to the insurer's account, so nothing is stuck with Haily. Renewals chased by phone. `lines.ins` off if the insurer cannot process | SLO-22, AL-39 |
| IF-13 | Haily's operating bank, and a mobile money provider if runners are paid that way `[TO VERIFY]` (Q-26) | None expected; business banking desk | Named desk and relationship manager (6.6) | Bulk file processing and confirmation times `[TO VERIFY]` | Staff key each line from the approved run, checked by a second person (6.7) | AL-49, AL-52 |
| IF-14 | Reference rate and rate comparison sources: the reference rate named in the bank's programme agreement, a second reference source, and the providers in the comparison `[TO VERIFY]` (TQ-37 in document 02) | Each source's own, if any | Named contact per source where one exists `[TO VERIFY]` | None expected; terms of use allow daily collection and display to clients `[TO VERIFY]` | Rate entered by hand from the source's own page or document with a screenshot as proof, checked by a second person (RB-48); a day without a complete comparison has no "best rate" statement | AL-62 |
| IF-15 | Licensed money transfer partners, per corridor `[TO VERIFY]` (Q-33) | Each partner's own, if any | Named partner operations desk (6.6) | Delivery time into the escrow's local-currency account, limits per transfer and per day, source-of-funds checks and any payment to Haily, in the partner agreement `[TO VERIFY]` | Client uses another route (the escrow's own virtual accounts at the bank); partner route switched off for the corridor; deliveries without the escrow's reference stay unmatched until the bank confirms them (RB-09) | AL-61 |
| — | AWS | AWS Health Dashboard | AWS support plan | AWS service terms | DR plan (10.5) | AWS Health events to the engineering channel |
| — | GitHub | GitHub status page | GitHub support | GitHub terms | Deploys wait; emergency deploy of an existing signed image through a documented break-glass AWS path `[TO VERIFY]` | Manual |
| IF-12 | Apple App Store and Google Play (R2) | Apple Developer System Status; Google Play status | App Store Connect and Play Console support; Apple expedited review requests (4.8) | Apple and Google developer terms | Clients use the phone-first portal; field users keep the installed version, whose queue works offline. No side-loaded builds (4.8) | AL-31, AL-43 to AL-47 |
| IF-12 | APNs and FCM (R2) | Apple and Firebase status pages | Apple and Google developer support | Provider terms | Email, SMS and WhatsApp by user preference (FR-NTF-001) | SLO-23, AL-46 |
| IF-12 | App Attest and Play Integrity (R2) | Apple and Google status pages | Developer support | Provider terms | Registration waits and retries; no evidence is signed until it succeeds (02 section 8.2) | AL-45 |

Vendor rules:

- Every vendor that processes personal data has a signed data processing agreement and an entry in the data location register before go-live.
- Each vendor has a named Haily owner who reviews its performance quarterly: outages, support quality, cost.
- Vendor sandbox credentials are kept separate from production and never used in production.
- Every live country has its own rows for IF-01, IF-02, IF-03, IF-07, IF-09, IF-10, IF-11, IF-14 and IF-15, kept in `ops/vendors/<code>.md` with the same columns (2.7).
- Institutions, agencies, vendors and insurers are payees as well as partners. Their bank details follow RB-27 and FR-ADM-003, and no money is released to them without the account-name check (FR-ESC-015).

---

## 16. Operational readiness

A release cannot go live until its operational readiness checklist is complete and signed by the lead and the founder. The checklist sits beside the document 05 acceptance results. Document 05 holds the operational acceptance test cases (`TC-…`) that prove these items, such as backup restore, alert firing, failover and runbook drills. Document 01 C9 still applies: all Must requirements pass, no critical or high defects open, product owner sign-off.

### 16.1 R1 readiness (escrow and portal)

- [ ] Hosting location decision recorded for Q-07; data location register complete (13.4).
- [ ] AWS accounts, SSO, break-glass and Terraform for all environments in place; production built only through the pipeline.
- [ ] CI/CD stages 1 to 16 running; signing and provenance verified at deploy.
- [ ] Blue/green deploy and automatic rollback tested in staging by forcing a failure.
- [ ] Feature flags in place; `escrow.enabled` off until the bank agreement and format are signed; `listings.enabled` off; `lines.fee` off until its 2.6 conditions are met; every R2 and R3 `lines.*` flag off; `country.<code>` off for every country but Ghana.
- [ ] Ghana configuration loaded as a bundle (`CFG-gh-v1`) through RB-33, with the holiday calendar a year ahead; the country constant check passing in CI (2.7).
- [ ] Institution verification procedure (RB-27) agreed with the bank, including the account-name check (FR-ESC-015) and the bank-letter path, checked by a second person, where the bank's name check is not offered; first institutions verified.
- [ ] Amount held at the bank and the running statement (FR-ESC-014) reconciled against the bank's figure in UAT; the bank agrees the statement wording.
- [ ] Health and care data class (01 C5.2, 13.1) live with its own key and access limits before the first hospital payment.
- [ ] `lines.ins` confirmed off in every country; no insurer product shown anywhere in R1.
- [ ] SLO-01 to SLO-14, SLO-17, SLO-20 and SLO-24 to SLO-27 measured on dashboards for at least 2 weeks in staging or production soft launch.
- [ ] All R1 alerts (AL-01 to AL-34, AL-40 to AL-42, AL-50, AL-52, AL-53 to AL-62 and AL-63, except the R2 alerts AL-10, AL-17 and AL-31) tested by forcing each condition once; runbook links work.
- [ ] On-call tool live; rotation set; contact list complete and checked; paging tested on Ghana and roaming numbers.
- [ ] Runbooks RB-01 to RB-06, RB-08, RB-10 to RB-18, RB-20 to RB-25, RB-27, RB-28, RB-33 and RB-40 to RB-49 written and each walked through once. RB-42 rehearsed with a fake change request by WhatsApp and by email; RB-46 rehearsed with a first sample on staging data; RB-47 rehearsed with a forced mismatch on a test escrow; RB-48 rehearsed with a test conversion outside the programme margin.
- [ ] Quarterly-style full database restore done and timed; evidence version restore done.
- [ ] Region failover test (10.7) done once, with RTO and RPO measured.
- [ ] Release instruction format, channel and call-back agreed with the bank in writing; test instructions exchanged; recall procedure and contacts known.
- [ ] Invariant checks 1 to 4 and 7 to 11 (8.6) running hourly.
- [ ] Legal basis for escrow recorded by the lawyer and the bank (Q-28) before `escrow.enabled` goes on: whether the bank acts as escrow agent under a three-party agreement with the client and Haily, and whether Haily's role as condition monitor needs a payments licence.
- [ ] Fund and evidence protection ready (6.8): the bank reports each deposit's source account; the payee lock, second-channel notice and cooling-off tested end to end, including a release attempted during cooling-off and a refund addressed to a non-source account, both blocked with AL-53; fee refunds tested through the payment provider.
- [ ] Escrow account structure agreed with the bank in writing (Q-29, RUL-34) before `escrow.enabled` goes on: one programme escrow account per currency and country held by the bank as escrow agent, recorded in the platform with a second administrator's approval; one pay-in reference per client account and a sub-ledger for each commitment inside it (or one account per escrow for a pilot); moves between the free balance and a commitment confirmed by the bank; a daily figure for each line; whether dollars or pounds can be held until release; who receives any interest; and how deposit insurance applies to each client's money. A release larger than an escrow's confirmed balance tested and blocked (invariant check 10).
- [ ] Release timing agreed with the bank (6.8, NFR-PERF-06): payment within `[2 working days, TO VERIFY]` of the instruction and the cut-off times per route written into the agreement; the release clock, AL-58 and AL-59 tested on staging; `fresh_search_window_days` set to `[14, TO VERIFY]` through a second administrator.
- [ ] Exchange ready (6.8, RUL-35, RUL-36) before `escrow.enabled` goes on: the bank's programme rate agreed in writing per currency and amount band, with its fee schedule and the reference rate it is measured against, recorded with a second administrator's approval (Q-33); the bank's conversion advice states the rate and fees applied; Q-32 answered by the lawyer, or prices and payments to sellers kept in cedis in Ghana's configuration; Q-33 answered for transfer partners and the partners for each corridor chosen, contracted and approved by two administrators with their licence, limits and source-of-funds checks on record; reference and comparison sources agreed, with at least `[3, TO VERIFY]` providers besides the bank per corridor and their terms of use checked; the foreign currency buffer set to `[TO VERIFY]`% through a second administrator; a quote, a conversion outside the margin (AL-61), a stale source (AL-62) and a release blocked by a shortfall tested on staging; client screens show no Haily margin and no "best rate" without a complete comparison.
- [ ] Haily's Lands Commission online portal account open in Haily's name, with named staff users, two-step sign-in where offered and the custodian named (6.1, 12.1); a first search submitted and received through it on staging or a real case `[TO VERIFY]`.
- [ ] Registration after purchase ready (6.9) before `escrow.enabled` goes on: the FR-ESC-030 conditions on purchase escrows pass UAT; Q-30 and Q-38 answered by the lawyer, with `registration.caveat_allowed` left off until a caveat is confirmed; the lawyer's engagement says Haily's lawyer holds the originals and lodges within `registration_lodge_working_days` (`[5, TO VERIFY]`); AL-63 tested on staging.
- [ ] National identity checks live through IF-03 (the NIA platform directly or a licensed provider), with access terms signed `[TO VERIFY]`; no image or biometric field stored (checked by invariant check 9).
- [ ] Re-check coordinator named and a re-check panel of at least two licensed professionals with no link to the regular case teams contracted `[TO VERIFY]`.
- [ ] Professional pay ready (6.7): Haily's operating account registered as an operating account, distinct from every escrow and held-funds account; bulk file accepted by the bank (document 05 PAT-24 to PAT-28) or the manual fallback agreed in writing; payment rights granted by two administrators; Ghana's tax rules signed by the accountant and loaded as configuration; `pro.payment_runs_paused` tested; first run rehearsed on staging (document 05 OAT-17).
- [ ] Retention job dry run reviewed; legal hold procedure tested.
- [ ] Breach response tabletop done with the lawyer; Act 843 timings confirmed or recorded as `[TO VERIFY]`.
- [ ] Independent pen test passed with no open high or critical findings (NFR-SEC-03).
- [ ] Data processing agreements signed with all vendors handling personal data.
- [ ] Status page live; client communication templates approved.
- [ ] Tier 1 staff trained on the back office, escalation paths and the "never edit data directly" rule.
- [ ] Cost budgets and alerts set.
- [ ] R0 spreadsheets migrated or archived; old shared copies deleted per the data location register.
- [ ] Country 2 manual phase prepared for month 6: country lead named, its lawyer engaged on the hosting ruling, data location for its spreadsheets `[TO VERIFY]`, register entry made (2.7, 13.4).

### 16.2 R2 readiness (construction, mobile, partner API, bank integration, family and property lines, country 2)

- [ ] Everything in 16.1 still true; R1 SLO report shows targets met for the last 3 months, or gaps have accepted plans.
- [ ] Mobile release pipeline live for both apps on both stores; signing keys, certificates and push credentials in custody (4.8); TestFlight and the Play internal and closed tracks used for at least one full cycle.
- [ ] Apple Developer and Google Play Console organisation accounts in Haily's name, with the roles in 12.1; store listings, privacy labels and Data safety forms complete and matching the data catalogue; financial features declaration filed (Q-24).
- [ ] **Both apps approved by both stores** (C-14) for the builds that passed document 05; store review time measured in the rehearsal (document 04 EN-75) and in the release calendar.
- [ ] Over-the-air update policy (4.10) agreed and checked against both stores' rules `[TO VERIFY]`.
- [ ] Minimum-version enforcement (3.5, RB-39) and in-app account deletion tested on both platforms.
- [ ] RB-35 to RB-39 written; RB-36 and RB-39 drilled on staging; AL-43 to AL-47 and SLO-15, SLO-23 measured.
- [ ] RB-07 and RB-19 written and drilled; device key revocation tested end to end.
- [ ] SLO-15 to SLO-19, SLO-21 and SLO-22 measured; AL-10, AL-17, AL-31 and AL-35 to AL-39 tested.
- [ ] RB-29 to RB-32 and RB-34 written and drilled. The welfare drill (9.8, RB-29) done with the operations lead, a carer and the founder, including a practice call to the emergency services' non-emergency line `[TO VERIFY]`.
- [ ] Care visit alerts (AL-35, AL-36) proven to fire out of hours and to reach a person; the welfare line hours (6.4) staffed.
- [ ] Health and care, tenancy, identity document and insurance data classes (01 C5.2, 13.1) live with keys, access limits and retention jobs dry-run.
- [ ] Rent matching tested with real sample statements for an owner's account at the bank, including a deliberately misrouted test line; RB-31 drilled.
- [ ] Insurer end-to-end premium routing test passed, for each route the insurer uses (FR-INS-002), with a test premium that appeared only in the insurer's account. `lines.ins` stays off in any country without a contracted insurer and the licence (C-11, Q-17).
- [ ] Errand catalogue loaded per country; errand document deletion (AL-38, 13.1) tested.
- [ ] Land watch ready before `lines.watch` goes on (2.6, 6.9): Q-39 and Q-40 answered, the plan prices, the setup fee and the six required `watch.*` settings set, field coverage confirmed for the areas sold; AL-64 and AL-65 tested; RB-50 written and drilled with a case manager and the lawyer.
- [ ] Invariant checks 5 and 6 (8.6) running; checks 3 and 4 extended to the new lines.
- [ ] Country 2: gate passed and recorded (AS-13, C-13); the "open a country" checklist (16.4) complete before `country.<code>` goes on. If the gate is not passed, country 2 stays off and Ghana continues (AS-13).
- [ ] Country 3 manual phase prepared as country 2 was in 16.1.
- [ ] Bank statement import or API tested with real bank sample files; RB-09 drilled with the operations lead.
- [ ] Partner API versioning, rate limits, keys and deprecation policy published; partner contacts listed.
- [ ] Capacity load test at NFR-SCL-01 volumes passed in staging.
- [ ] Pen test covering both apps on iOS and Android, partner API, bank integration, institution and insurer integrations, payee name-check path and country separation passed (12.8).
- [ ] `listings.enabled` stays off unless the Act 1047 position is confirmed (C-04).
- [ ] Insurer confirmation recorded before `building.construction` and `projects.funds` flags go on (AS-09).
- [ ] On-call load reviewed; team size confirmed for R2 `[TO VERIFY]`; paging window widened per 2.7 if a country east of Ghana is live.

### 16.3 R3 readiness (records, family and stool listings, events, countries 2 and 3 live)

- [ ] Everything in 16.2 still true; country 2 running on the platform for at least 3 months with SLO-21 met, or gaps with accepted plans.
- [ ] Country 3: manual phase and 90-day validation completed (C-13); gate recorded; the "open a country" checklist (16.4) complete; `country.<code>` on with two people.
- [ ] Each live country's breach notification steps in 9.6 `[TO VERIFY]` and its regulator and emergency numbers in 6.6.
- [ ] `lines.evt` conditions met (2.6): first vendors verified through RB-27; event escrows use partial releases (FR-ESC-010); AL-33 and AL-34 cover event vendors.
- [ ] Records module access reviewed; traditional authority users onboarded through RB-15 with MFA.
- [ ] Per-country dashboards and SLO reporting in use for three countries; the on-call rotation and Tier 1 coverage reviewed for three time zones (2.7).
- [ ] DR test repeated with the R3 data volumes and for each pattern B stack; RTO and RPO still met.
- [ ] Pen test covering records, the events line and country 3 separation passed (12.8).

### 16.4 "Open a country" readiness checklist

Completed once per country before `country.<code>` is turned on (RB-26 step 10). Signed by the lead, the founder and the country lead. Every item is an assumption until the country's lawyer and partners confirm it.

**Gate and law**

- [ ] Manual phase done and the 90-day validation passed; decision recorded (C-13, AS-13, Q-15).
- [ ] Data location ruling from the country's lawyer recorded; hosting pattern chosen (2.7); FR-CTY-002 met for every store in the register (13.4).
- [ ] The country's data protection law, regulator, notification deadline and form recorded in 9.6 and 6.6 `[TO VERIFY]`.
- [ ] Licence positions recorded for escrow, listings, property management, errands and insurance in that country (C-04, C-11, Q-17, Q-18).

**Partners**

- [ ] Bank or escrow agent contracted; release instruction format `RI-<bank>-vN`, channel, recall procedure and call-back agreed and tested (5.7); account-name check available, or the bank-letter path with a second-person check agreed (FR-ESC-015) (RB-28 step 5).
- [ ] Payment, identity, SMS and WhatsApp providers contracted with data processing agreements; in 15, the register and the contact list.
- [ ] First institutions verified (RB-27, Q-16); an insurer contracted and the licence held if `lines.ins` is to open (C-11).
- [ ] Map layer sources and licence bodies recorded; professionals with verified licences onboarded (FR-ACC-005).
- [ ] The land registry's official channel recorded and a Haily account opened on it, or the staff confirmation route where it has no remote channel (RUL-30, RB-44); the national identity system and an approved channel to it contracted (RUL-31, IF-03); a re-check panel for the country named (RUL-32); the legal basis for escrow in the country recorded (Q-28).

**Platform**

- [ ] Pattern B only: accounts, Terraform, keys, Object Lock, backups and DR region built; region failover test done for the stack; synthetics live.
- [ ] Pattern A only: per-country keys, evidence prefix or bucket, backup tags and synthetics live; document 05 cross-country access tests passed.
- [ ] Configuration bundle `CFG-<code>-v1` promoted through RB-33; legal texts and scope statement approved by the lawyer and insurer (FR-ADM-004); holiday calendar loaded a year ahead (AL-42 clear).
- [ ] Every `lines.*` value for the country off; each turned on later against its 2.6 conditions.
- [ ] SLO-21 measured for the country for 2 weeks in staging or soft launch; AL-40, AL-41 and AL-42 tested for the country.
- [ ] A synthetic end-to-end case run in the country's production, including a test bank instruction with voice call-back.

**People**

- [ ] Country lead, case managers and at least two reviewers with release rights onboarded (RB-15); MFA on; trained on the back office, escalation paths and the "never edit data directly" rule.
- [ ] Support hours, bank hours and time zone in 6.4; paging window reviewed (2.7); emergency numbers in 6.6.
- [ ] Manual-phase records migrated or deleted; register updated (RB-26 step 9).
- [ ] Client communication templates reviewed for the country's bank names and terms; status page covers the country.

### 16.5 Operational acceptance criteria

A release meets operational acceptance when:

1. Every readiness item for that release is ticked or has a written exception signed by the founder.
2. Document 05 operational acceptance tests for backups, restore, deploy and rollback, alerting, failover and security controls have passed.
3. A restore of the database and of an evidence object has been done within the last 90 days and met its target.
4. Every paging alert has a tested route and runbook.
5. Two named people can run every runbook marked for that release.
6. For a country opening, the 16.4 checklist is complete and signed.

---

## 17. Issues found in document 01

Document 01 is not edited here. These items need a decision by the product owner and, where shown, the lawyer, insurer or bank. The list was refreshed against document 01 v0.3 on 1 November 2026, against v0.6 on 7 November 2026 for the app store decision, against v0.12 on 12 November 2026 for fund and evidence protection, against v0.13 on the same day for release timing and escrow account structure, and against v0.15 on the same day for exchange rates and deposit routes.

Items raised in version 0.1 of this document and fixed in document 01 v0.2 or v0.3 have been removed: the maintenance cap (NFR-AVL-01); two data centres within allowed locations and the second-location question (NFR-AVL-03, Q-11); the KMS-signed release instruction (FR-ESC-008, with the channel still `[TO VERIFY]` under Q-01 and Q-12); device key revocation (FR-MOB-011); the second administrator for bank details and release-affecting settings (FR-ADM-003, FR-ADM-005); the stated expected R1 load (NFR-PERF-03); and the bank recall and notice-period questions (Q-12). Items 1 to 14 below were carried over from version 0.1. Items 15 to 27 were added in version 0.2. Items resolved by 01 version 0.4 stay in the table, marked resolved, so their numbers remain traceable.

| No. | Location in 01 | Issue | Suggested resolution |
|---|---|---|---|
| 1 | NFR-AVL-02 | RPO and RTO apply to the whole platform. There is no separate objective for evidence or for release instructions in flight, and no statement of whether region loss is in scope. | Add per-asset targets (10.4) and state that region loss is covered. |
| 2 | C7 | No NFR for release instruction delivery time, bank confirmation tracking, correctness monitoring or payee verification, although a wrong, late or misdirected release is the worst operational event. | Add NFRs matching SLO-08 to SLO-10 and SLO-20, and the invariant checks in 8.6. **Partly resolved by 01 v0.13.** NFR-PERF-06 now sets release instruction delivery and bank payment times (SLO-27); correctness monitoring and payee verification still have no NFR. |
| 3 | NFR-OBS-01 | No thresholds or alert targets, and no requirement for log retention or for keeping personal data out of logs. C5.2 has no class for operational logs, backups or incident records. | Add a log and backup data class with retention, and a no-personal-data-in-logs rule. |
| 4 | C4.20 (DPR) | No requirement for personal data breach detection, recording and notification, though A5 lists the Data Protection Commission for breach notices and architecture section 9 asks for a breach plan. | Add a breach register and notification requirement with the Act 843 deadline `[TO VERIFY]`, and the equivalent for each further country (item 22). |
| 5 | FR-DPR-003 | No handling time for data subject requests (architecture section 9 says `[TO VERIFY]`). No erasure request handling, and no statement on backups holding erased data. | Add the handling time once the lawyer confirms, and an erasure-and-backups rule. |
| 6 | FR-DPR-004 | Legal holds are mentioned but no requirement says who places or lifts them, or how they reach evidence objects. | Add an FR for legal hold management (RB-17). |
| 7 | C4.9 (MOB) | No requirement for a minimum supported app version, forced update, or keeping queued evidence through an update. | **Resolved by 01 v0.6.** FR-APP-006 requires both apps to check a minimum version and keep queued evidence through the update. 3.5 and RB-39 follow it. How long older-version evidence is accepted is still open (issue 30). |
| 8 | FR-AUD-004 and NFR-AUD-01 vs FR-DPR-004 | Hash chaining is only "Should", although tamper evidence is central to BR-06 and BR-15, and document 02 builds it as core design. Document 01 does not say that audit entries must avoid personal values, which is what lets audit retention and erasure coexist. | Make FR-AUD-004 a Must; add a rule that audit entries hold IDs and keyed hashes, not personal values (as document 02 designs). |
| 9 | FR-EVD-002, C5.2, Q-08 | The evidence store must never delete silently, but retention periods are unknown. Document 02 uses Object Lock compliance mode, whose dates cannot be shortened, so an early guess that is too long could stop Haily meeting erasure duties. | Answer Q-08 before R1 go-live; until then set lock dates to the minimum agreed period and extend them (10.3). |
| 10 | NFR-SEC-03 | "Before each release goes live" could mean each roadmap release (R1 to R3) or each weekly deploy. | Clarify as each roadmap release plus major changes to escrow, authentication, evidence or payee handling, and each country opening (12.8). |
| 11 | C-07 vs the fixed team assumption | C-07 says "one or two developers"; operations planning assumes two. With one developer, a three-person on-call rotation and two-person deploy approvals become hard. The v0.3 plan adds a second country's manual phase from month 6 and its software from month 12 with the same team and budget. | Confirm the team size; if one developer, name the founder as a regular second approver and reduce paging hours. State what country 2 adds to the C-07 budget (14.4). |
| 12 | A9 "Safety incidents / Incident log" and FR-CASE-010 | "Incident log" means the field safety log, which can be confused with the operational incident log in this document and now with welfare incidents (9.8). | Rename to "safety incident log" in 01. |
| 13 | C3, C-08 | The app supports Android 8.0+ `[TO VERIFY]`, but Play Store target API rules and security patches limit old Android versions over time. No policy for dropping OS versions. | **Resolved by 01 v0.6.** NFR-STORE-02 sets the rule for both platforms: support the versions used by at least 95% of active users, reviewed every six months. Store target-SDK deadlines may still force a faster move (3.5). |
| 14 | C4.16 (NTF) and FR-ACC-001, FR-ACC-002 | One-time codes by SMS are the main sign-in path for clients. No fallback is required when the SMS provider fails, and SMS abuse cost is not addressed. | Add a fallback channel requirement (email or WhatsApp) and a rate limit requirement. |
| 15 | FR-CTY-001 (R1), FR-CTY-002 (R2), AS-13 | FR-CTY-001 makes "data location" part of a country's configuration in R1, but the requirement to keep data in that location (FR-CTY-002) is R2. Country 2's manual phase from month 6 creates personal data under country-2 law before any requirement covers it, and NFR-PRIV-01 names only the Ghana regulator. | Make FR-CTY-002 R1 for the location field and the storage binding, or state that no country-2 personal data enters the platform before R2. Add the manual-phase records of each country to C5.2 and NFR-PRIV-01. |
| 16 | FR-ESC-015, IF-01 | The payee account-name check is a Must, but nothing says where the name comes from (a bank name-enquiry service, a statement, a manual call), what happens when the source is unavailable, or that the block cannot be overridden. | **Resolved by 01 v0.4.** FR-ESC-015 names the source (the bank's name check where offered, otherwise a bank letter checked by a second staff member) and forbids any override. RB-28 and the DR-E fallback in 10.5 now use only these two sources; the phone match is withdrawn. |
| 17 | FR-FEE-006 vs RUL-22 and FR-ESC-015 | A runner drawing cash from the bank against a voucher is a payee who is not a verified institution, which conflicts with RUL-22 and FR-ESC-015 as written. Cash in a staff member's hands is a new risk with no limit. | **Resolved by 01 v0.4.** The cash route is removed. FR-FEE-006 marks an institution that cannot receive a bank transfer as not eligible for direct payment; a runner may only collect the invoice and deliver the receipt. The runner cash flag in 2.6 and the runner-pays step in RB-27 are removed. |
| 18 | FR-CARE-005, FR-CARE-006 | "Within 24 hours" and "the same day" are fixed values, and the concern path has no out-of-hours requirement or emergency guidance. A concern raised at night must reach a person at once. | Make the thresholds configurable (FR-ADM-005); add an urgent flag that pages a named person at any hour; add emergency-services guidance in the carer's app (9.8). |
| 19 | FR-PMG-003, FR-ESC-011, IF-01 | Rent is tracked "from the bank's statement or confirmation" of the owner's own account, which is not an escrow account. No interface or consent requirement covers Haily reading an owner's account statement, and FR-ESC-011 (Should, R2) covers escrow statements only. | **Resolved by 01 v0.4.** FR-PMG-003 reads the bank's statement lines for that account only, under the owner's written mandate allowing the bank to share them. RB-31 and `lines.pmg` follow it. The bank's agreement stays `[TO VERIFY]`. |
| 20 | FR-INS-002, RUL-25, IF-11 | RUL-25 says Haily collects no premium, but no requirement detects and returns a premium that lands in a Haily or escrow account, or reconciles with the insurer. | Add a detection, return and reconciliation requirement (8.6 invariant check 4, RB-32), and say who the money goes back to `[TO VERIFY]`. |
| 21 | C5.2 | No data classes for care visit records, health invoices and treatment confirmations, tenant data, errand documents (passport and ID copies) or insurance applications. Several are health data with higher duties under Act 843 `[TO VERIFY]`. | **Resolved by 01 v0.4.** C5.2 adds Health and care (own encryption key), Tenancy, Identity documents and Insurance classes. 13.1 now uses those names; periods stay `[TO VERIFY]`. |
| 22 | C-02, NFR-PRIV-01, A5, B9 | They refer only to Act 843 and the Ghana Data Protection Commission. From month 6 a second country's law and regulator apply to its data. No open question asks for that country's deadlines and forms. | **Partly resolved by 01 v0.4.** NFR-PRIV-01 now names each country's data protection authority, and Q-21 asks for each new country's law, regulator and notification duties. C-02, C-09 and A5 still name only Act 843 and the Ghana Commission. |
| 23 | NFR-AVL-01 | One target for the platform. It does not say whether the 4-hour maintenance cap is per country or shared, nor that a country's maintenance must avoid that country's business and bank hours. | State per-country measurement (SLO-21) and the hours rule. |
| 24 | FR-ACC-007 | Country-scoped access is required, but no requirement logs denied cross-country access or names who may hold cross-country rights. | Add a logging requirement and name the roles (founder, named administrators, the lead's read-only access). |
| 25 | FR-ANL-001 vs FR-CTY-003 | FR-ANL-001 (operating dashboard) is Should while FR-CTY-003 (all metrics by country) is Must in R1. A9 adds per-line metrics but FR-ANL-001 does not list the new lines. | Align the priorities and name the new lines' metrics in FR-ANL-001. |
| 26 | C1 vs C4.9, F-15, NFR-PERF-05 | C1 renames the app "field app", but C4.9, F-15 and NFR-PERF-05 still say "milestone app". FR-MOB-001 lists its users without carers and agents, although FR-MOB-010 and FR-MOB-012 add them. | **Partly resolved by 01 v0.4.** C4.9 is now "Field app (MOB)" and FR-MOB-001 lists carers and errand agents. F-15, C3, NFR-PERF-05 and NFR-A11Y-01 still say "milestone app". |
| 27 | B9 | No open question covers Haily's welfare duty during care visits (when it must call emergency services or report to an authority) or the carer's own safety. | **Resolved by 01 v0.4.** Q-22 asks what duty of care Haily owes during visits, how a carer's own safety is protected and what insurance covers both, needed by R2. |
| 28 | C-14 | A release date depends on store review time, but 01 has no requirement for how an urgent fix reaches users when review is slow, and does not say whether over-the-air JavaScript updates are allowed. | State the over-the-air policy (4.10) in 01 and add a requirement that server-side controls (flags, minimum version, capture stop) can contain a faulty app version without a store release. |
| 29 | IF-12 | "Store accounts held by Haily" does not say who holds the account holder role, how access is shared, or that two people approve a store release. Losing the account holder loses the apps. | Add an operational requirement on store account ownership, two-person release and recovery (4.8, 12.1). |
| 30 | FR-APP-006, FR-MOB-005 | "Without losing queued evidence" does not say how long evidence captured on an older version is accepted after the minimum is raised. | State the window in 01; this document uses 30 days `[TO VERIFY]` (3.5). |
| 31 | FR-APP-004, RUL-11 | In-app account deletion does not say what happens to open escrows, money held at the bank or standing approvals, and FR-APP-002 adds push without FR-NTF-001 naming push as a channel. | State the deletion rule for open money matters and add push to FR-NTF-001 and FR-NTF-004 (13.5, SLO-23). |
| 32 | C2, FR-PRO-005 | A payment run is approved by "a different one with payment rights", but C2 defines only release rights. Operations cannot say who may approve or upload a run. | **Resolved by 01 v0.9.** C2 defines payment rights: senior staff named by the founder, never a contracted role, never a release of client money. 6.1 follows it. |
| 33 | C6, Q-26 | No interface ID covers Haily's operating bank or mobile money provider, which receives the bulk payment file. IF-01 is the escrow bank and IF-02 the fee payment provider. | **Resolved by 01 v0.9.** IF-13 covers Haily's operating bank or mobile money provider. The row in 15 now carries IF-13. |
| 34 | FR-PRO-008, C7 | The 10-working-day payment target has no matching operational objective, and nothing says how fast a failed line must be paid again. | Adopt SLO-24 and state a target for failed lines (this document: paid in the next weekly run). |
| 35 | C5.2 | "Professional payables and tax" is kept "as tax law requires in each country", with no period or anchor date. Receipt photos can show third parties' details. | Set the period and anchor with the accountant (Q-25); delete receipt photos earlier than the amounts (13.1). |
| 36 | RUL-26 | Pay must never depend on the verdict, but 01 does not say whether pay may be held during a fraud or misconduct review of the same work. RB-41 needs a rule. | **Resolved by 01 v0.9.** Pay for accepted work may be held only during a recorded fraud or misconduct review. RB-41 and RB-46 follow it. |
| 37 | AS-07 against RUL-30 and IF-09 | AS-07 still says Lands Commission searches are done by a runner. RUL-30 and IF-09 now say Haily submits and receives them through the official channel from its own account. | Rewrite AS-07: searches stay manual through Haily's portal account or a staff member at the client service unit; runners never carry results (RB-44). **Closed** by 01 v0.12 review fixes: AS-07, P-07 and the field runner row now follow RUL-30. |
| 38 | AS-05, FR-ACC-004 against RUL-31 and IF-03 | AS-05's fallback is a manual document check by staff, and IF-03 now serves both client checks and party checks. Nothing in 01 says the manual fallback is for the client only, which would let a copy stand in for a seller's identity. | State that the AS-05 fallback applies only to the client's own check (FR-ACC-004), and that party checks under FR-ACC-013 wait while the service is down (2.6, 10.5, RB-45). **Closed** by 01 v0.12 review fixes: AS-05 and FR-ACC-004 now limit the manual check to the client's own identity. |
| 39 | FR-RPT-012 against the Escrow state model (C8) | A failed re-check freezes releases on open escrows, but the Escrow model enters Frozen only when a dispute opens, and only in R2. Operations cannot say what state a re-check freeze sets, who lifts it, or how invariant check 1 treats it. | Add a transition to Frozen on a failed re-check from R1, with exits to the state it came from or to Cancelled on a reviewer's recorded outcome. **Closed** by 01 v0.12 review fixes: the Escrow model now enters Frozen on a failed re-check from R1, with a two-staff unfreeze. |
| 40 | RUL-32 against FR-RPT-012 | RUL-32 is a rule the system must enforce, but FR-RPT-012 is only Should. A Should can slip from R1, leaving the rule unenforced. | Make FR-RPT-012 Must for R1, or say RUL-32 runs by hand (a spreadsheet sample) until it ships. This document plans it for R1 (16.1). **Closed** by 01 v0.12 review fixes: RUL-32 now says the sample is drawn and tracked by hand until FR-RPT-012 is built; FR-RPT-012 stays Should. |
| 41 | FR-PAY-008 against FR-ORD-004 and DR-E in 10.5 | Fee refunds go only through the payment provider to the original method, but FR-ORD-004 lets a case manager record an offline fee payment with proof, and 10.5 offers bank transfer when the provider is down. Such a fee has no provider method to refund to. | Add the refund route for an offline fee: back to the account it came from, as RUL-29 does for held money. RB-43 step 5 holds such refunds for the founder until then. **Closed** by 01 v0.12 review fixes: FR-PAY-008 now refunds offline and transfer fees only to the account they came from. |
| 42 | RUL-28 | The cooling-off of `[72 hours, TO VERIFY]` does not say calendar or bank working hours, when it starts, or what happens when it ends outside bank hours. | State calendar hours from the second staff approval, as this document assumes (6.8), and that a release still waits for bank hours. **Closed** by 01 v0.12 review fixes: RUL-28 now counts clock hours from the last approval of the change; a release due outside bank hours waits for the bank. |
| 43 | RUL-28 against FR-ADM-003 and RB-27; RUL-31 | When a verified institution changes its own bank account, 01 does not say whether that is a payee change on every held amount that pays it, each needing the client's approval and a cooling-off. RUL-31's "individual payee" does not say whether carers, errand agents or contracted professionals paid by Haily are included. | State both. This document treats an institution's account change as a payee change for each client with a planned payment (RB-42) and applies RUL-31 to payees on escrows and held amounts only. **Closed** by 01 v0.12 review fixes: RUL-28 now covers institutions and suppliers; each client whose money pays them approves for their own money. |
| 44 | RUL-32, FR-RPT-012 | A 5% sample of a small month can round to zero, and the rule does not say whether the sample is per country or across all countries. | State the rounding (at least one of each kind while volumes are small, as 6.8 assumes) and that the sample is drawn per country. **Closed** by 01 v0.12 review fixes: RUL-32 now draws per country, at least one item in any month with items. |
| 45 | RUL-06 and FR-ESC-006 against FR-ESC-020 | RUL-06 and FR-ESC-006 block a release while any condition is open, but a held-back share is paid on its own later condition, which is still open when the main release goes. Invariant check 1 would page on every escrow with a held-back share. | Say that RUL-06 and FR-ESC-006 apply to the conditions of the release being sent. This document assumes so (6.8, invariant check 1) and document 02 models it (I-47). **Closed** by 01 v0.13 review fixes: RUL-06 and FR-ESC-006 now apply to the conditions of the release being sent. |
| 46 | FR-ESC-018 against NFR-PERF-06 | FR-ESC-018 runs the release clock and alerts on every release, but NFR-PERF-06, which sets the targets, covers purchase escrows only. AL-58 and AL-59 have no stated target for held-funds, construction and other releases. | State whether the same-day send and the bank's payment target apply to all releases. This document applies both to every release and reports the median for purchase escrows only (SLO-27); document 02 does the same (I-49). **Closed** by 01 v0.13 review fixes: NFR-PERF-06 now says the clock runs on every release and the median applies to purchases. |
| 47 | FR-ESC-021, IF-15 against RUL-35 and "country is configuration" | FR-ESC-021 and IF-15 name the "cedi account", while RUL-35 says "local currency" with cedis as Ghana's case. A country 2 runbook or vendor row copied from these words would be wrong. | Say "local-currency account (cedis in Ghana)". This document says local currency and names cedis only as Ghana's case (6.8, 15). **Closed** by 01 v0.15 review fixes: FR-ESC-021 and IF-15 now say local currency, with cedis as Ghana's case. |
| 48 | RUL-36, FR-ESC-022 against held funds | The buffer is set above "the local-currency price" and a release is blocked "short of the price", but a held-funds amount (fees, care, errands) has no price, only payments approved one by one. Operations cannot say when to warn a held-funds client. | State how the choice and buffer work for held funds. This document follows document 02 (I-51): per-payment conversion, no buffer, each payment waits for its own conversion. **Closed** by 01 v0.15 review fixes: RUL-36 and FR-ESC-022 now measure against the amount due; a held amount converts each payment with no buffer. |
| 49 | FR-ESC-023 against IF-15 and the client's own bank route | The quote is compared with "the bank's confirmed conversion" and the alert is "outside the agreed programme margin", but a transfer partner converts before the bank sees the money, and the client's own bank has no programme margin at all. FR-ESC-021 asks for the rate, margin and fees of every route, which Haily cannot know for the client's own bank. | Extend FR-ESC-023 to partner deliveries and say what is shown for the client's own bank. This document raises AL-61 for a partner delivery short of its quote and treats the client's own bank as unchecked (document 02 I-52). **Closed** by 01 v0.15 review fixes: FR-ESC-023 now covers the transfer partner route; FR-ESC-021 shows the client's own bank as an estimate, not checked. |
| 50 | RUL-35, FR-ESC-024 | "Best rate only when the day's comparison shows it" does not say whether by rate or by amount delivered after fees, for what amount, or whether a day with a provider missing counts. Staff need one rule to say it or not. | State it. This document allows the phrase only from a complete comparison of the same day, ranked by amount delivered after fees (6.8, AL-62; document 02 I-53). **Closed** by 01 v0.15 review fixes: RUL-35 now ranks by the amount delivered after fees, on a complete day only. |
| 51 | RUL-36 against RUL-29 | Unused money goes back to its source, but money converted on deposit is left in local currency while the source may be a foreign currency account abroad. 01 does not say whether the refund converts back at the client's cost or may go to a local account in the client's own name. | State the choice. This document converts on a quote the client accepts, or uses the RB-43 exception path for a local account in the client's own name (document 02 I-54). **Closed** by 01 v0.15 review fixes: RUL-36 now converts back at an accepted quote, or pays local currency to the client's own account through the RUL-29 exception path. |
