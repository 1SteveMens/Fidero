# 05 — Testing and Acceptance

Test strategy, test cases, acceptance criteria and traceability for the Haily platform.

## 1. Document control

| Item | Value |
|---|---|
| Document | 05 of 6 in `docs/specs/` |
| Title | Testing and acceptance |
| Version | 0.25 |
| Date | 10 December 2026 |
| Status | Draft. For review. Not yet baselined |
| Owner | QA and test lead (role to be filled), for the founder as product owner |
| Approver | Founder, acting as product owner |
| Source of truth | `docs/specs/01-requirements-and-product-specification.md` (document 01), version 0.36 |
| Other sources | `docs/decisions/2026-11-01-diaspora-platform.md`, `docs/operations/verification-report-template.md`, `docs/operations/milestone-schedule.md`, `docs/validation-plan.md`, `docs/product/architecture.md` |
| Related documents | Document 02 (architecture), document 04 (epics `EP-<MODULE>` and user stories `US-<MODULE>-nnn`), document 06 (operations, runbooks, backup and restore) |

| Version | Date | Author | Change |
|---|---|---|---|
| 0.1 | 31 October 2026 | QA and test architect | First draft for review, against document 01 version 0.1 |
| 0.2 | 1 November 2026 | QA and test architect | Updated to document 01 version 0.3 (195 functional requirements, 25 business rules). Haily is now the diaspora's trusted agent at home, per `docs/decisions/2026-11-01-diaspora-platform.md`. Adds risk rows and functional tests for the new modules FEE, CARE, PMG, TSK, INS and EVT; rule tests for RUL-22 to RUL-25 with abuse cases; tests for the new and changed FRs (FR-ACC-012, FR-ESC-014, FR-ESC-015, FR-MOB-012, FR-CTY-004; FR-ACC-007, FR-ACC-008, FR-ACC-011, FR-ESC-004, FR-ESC-006, FR-ESC-010, FR-MOB-010, FR-ADM-003, FR-ADM-005); state tests for the revised escrow, milestone, listing and dispute models from 01 version 0.2; journeys J-09 to J-12; security threats for institution impersonation, invoice tampering, payee substitution, check-in spoofing, confirmation-code brute force and cross-country access; carer and errand agent field trials; UAT for P-15 to P-17 and an institution contact; partner acceptance with an institution and an insurer; country configuration moved to R1 and the country-2 gate added to release acceptance. NFR tests updated for the renamed NFR-A11Y-01 and the measurable NFR-USE-01, NFR-USE-02, NFR-PERF-03 and NFR-AVL-01. Traceability and counts regenerated. Section 16 refreshed: 22 items closed by 01 versions 0.2 and 0.3, 14 kept, 16 added |
| 0.3 | 1 November 2026 | QA and test architect | Aligned to 01 v0.4: runner cash route removed (TC-RUL-22-07, TC-FEE-006-01 and TC-FEE-006-02 replaced by tests that an institution is marked not eligible, no cash path exists and no release can name a runner; TC-FEE-006-03, TC-E2E-J09-07 and OAT-12 rewritten); fresh search for purchases only (TC-RUL-07-05, TC-ESC-006-07); standing approvals (TC-RUL-11-07, TC-RUL-11-08, TC-CARE-001-03, TC-TSK-003-05); sellers and developers as payees (TC-RUL-22-08); account-name source and no override (TC-ESC-015-05, TC-ESC-015-06); 72-hour reviewer decision, second-person call check and code lockout at 5 (TC-CARE-004-04 to -06); written mandate (TC-PMG-003-03, -04); premium routes (TC-INS-002-04, PAT-21); dispute Withdrawn state (TC-STM-DSP-15 to -17, TC-DSP-002-03); RUL-08 for inspections, visits and errands (TC-RUL-08-05); field app for carers and agents (TC-MOB-001-03); new data classes (TC-DPR-004-03). 871 test cases. Issues 17, 18, 19, 23, 25, 29 and 30 resolved; 14, 20 and 22 partly. |
| 0.4 | 7 November 2026 | QA and test architect | Aligned to 01 v0.6: both app stores, React Native, client app. New functional tests TC-APP-001-01 to TC-APP-006-03 (22) for module APP; TC-MOB-001-04, TC-MOB-002-03, TC-MOB-004-03 to -05 and TC-MOB-005-04 to -05 for iOS (camera-only capture, Secure Enclave signing, App Attest, store-only registration, background upload, queue surviving termination by iOS); device matrix adds iPhones (oldest supported iOS, small screen); store acceptance tests TC-STORE-01 to TC-STORE-07; NFR tests for both platforms and NFR-STORE-01 and NFR-STORE-02; TC-SEC-41 to TC-SEC-44; TC-FLD-19 and TC-FLD-20; UAT-36 to UAT-40 for the client app and Haily Field on iPhone; OAT-09 widened and OAT-15 and OAT-16 added; R2 release acceptance needs both stores' approval of both apps. Traceability and coverage counts regenerated. Issues 31 to 35 added; 4 and 27 updated. |
| 0.5 | 11 November 2026 | QA and test architect | Aligned to 01 v0.8: professional payments. New functional tests TC-PRO-001-01 to TC-PRO-010-02 (31) for module PRO; rule tests TC-RUL-26-01 to TC-RUL-26-06 and TC-RUL-27-01 to TC-RUL-27-06, with abuse cases for a verdict-linked rate, a payment run approved by its preparer, paying a professional from escrow, an expense with no receipt and a duplicate payable for the same work; security tests TC-SEC-45 to TC-SEC-47; risk row and test data for PRO. FR-TSK-002 and FR-TSK-003 tests updated (TC-TSK-002-01, -02, TC-TSK-004-01, TC-RUL-23-05, TC-E2E-J12-03) and added (TC-TSK-002-04, TC-TSK-003-06, -07): Haily's errand charge goes through the payment provider and the agent is paid by Haily. UAT-41 to UAT-44 (a lawyer, a surveyor and a runner seeing their pay; two staff running a payment run); OAT-17; partner acceptance with Haily's operating bank for the bulk payment file (PAT-24 to PAT-28). R1 release criteria, go/no-go, traceability and coverage counts regenerated. Issues 36 to 41 added. |
| 0.6 | 12 November 2026 | QA and test architect | Aligned to 01 v0.12: fund and evidence protection. New functional tests TC-ACC-013-01 to -06, TC-PAY-008-01 to -03, TC-CASE-016-01 to -05, TC-RPT-012-01 to -05, TC-ESC-016-01 to -07 and TC-ESC-017-01 to -05 (31); rule tests TC-RUL-28-01 to -06, TC-RUL-29-01 to -05, TC-RUL-30-01 to -04, TC-RUL-31-01 to -05 and TC-RUL-32-01 to -05 (25) in new section 3.7, with abuse cases for bank details changed by WhatsApp, a release during the cooling-off period, a payee change approved twice by one person, a refund addressed to a new account, a search result uploaded by a runner, an identity "check" from a photocopy, the identity service down, a re-check assigned to someone linked to the case and a failed re-check that does not freeze an open escrow. State tests TC-STM-ESC-27 and -28 (TC-STM-ESC-13 now refunds to the source account); journey tests TC-E2E-J01-09, TC-E2E-J02-08 and -09; security tests TC-SEC-48 to TC-SEC-50; UAT-45 to UAT-47; OAT-18; PAT-29 and PAT-30 with the escrow bank. Risk rows, objectives, test data, R1 release criteria, go/no-go, traceability (user stories US-ACC-013, US-PAY-008, US-CASE-016, US-RPT-012, US-ESC-016, US-ESC-017) and coverage counts regenerated: 1,054 test cases. Issues 42 to 48 added. |
| 0.7 | 12 November 2026 | QA and test architect | Aligned to 01 v0.13: release timing and escrow account structure. New functional tests TC-ESC-018-01 to -06, TC-ESC-019-01 to -07 and TC-ESC-020-01 to -04 (17); rule tests TC-RUL-33-01 to -06 and TC-RUL-34-01 to -07 (13) in new section 3.8, and TC-RUL-07-06 for the fresh-search window counted from the dates of the registry's result and the site check (TC-RUL-07-01 and -02 updated for `[14 days, TO VERIFY]`). Abuse cases cover a waiting period or "send later" after approval, part of an approved release held back without terms, an instruction larger than the escrow's confirmed balance, a release drawing on another escrow's money in the shared escrow account, a deposit credited to the wrong escrow's reference and an escrow account set up in Haily's name. NFR tests TC-NFR-PERF-06-01 and -02; state tests TC-STM-ESC-29 and -30; journey tests TC-E2E-J02-10 to -12; security test TC-SEC-51; UAT-48; OAT-03 widened to the release clock alerts; PAT-31 to PAT-33 with the escrow bank (a virtual account per escrow, a statement line credited to the wrong virtual account, payment time). Risk row, objectives, test data, R1 release criteria, go/no-go, traceability (user stories US-ESC-018, US-ESC-019, US-ESC-020) and coverage counts regenerated: 1,099 test cases. TC-RUL-06-05 and TC-RUL-07-07 added for the 01 v0.13 review fixes (a held-back share's own condition does not block the main release; the fresh search and site check are checked at the last approval and again at sending). Issue 1 partly resolved; issues 49 and 50 added. |
| 0.8 | 12 November 2026 | QA and test architect | Aligned to 01 v0.15: exchange rates and deposit routes. New functional tests TC-ESC-021-01 to -09, TC-ESC-022-01 to -08, TC-ESC-023-01 to -05 and TC-ESC-024-01 to -05 (27), and TC-ADM-005-06 for the buffer and comparison providers; rule tests TC-RUL-35-01 to -08 and TC-RUL-36-01 to -07 (15) in new section 3.9. Abuse cases cover a hidden margin (added by Haily, left out of a route, or taken at the bank's conversion), a stale reference rate, "best rate" shown when another provider beat the bank, a price or seller payment in foreign currency while Q-32 is open, and a release attempted while the converted amount is short, including a shortfall found only at sending. State tests TC-STM-ESC-31 to -33; journey tests TC-E2E-J02-13, TC-E2E-J02-14 and TC-E2E-J09-09; security tests TC-SEC-52 (rate manipulation) and TC-SEC-53 (fake deposit route); UAT-49 and UAT-50; OAT-19; PAT-34 and PAT-35 with the escrow bank (programme rate, holding foreign currency) and new section 11.10 with PAT-36 and PAT-37 for a money transfer partner (deposit into the cedi account; source of funds, refund and disclosure). Objectives, risk row, test data, R1 release criteria, go/no-go, traceability (user stories US-ESC-021 to US-ESC-024) and coverage counts regenerated: 1,157 test cases. Tests follow the 01 v0.15 review fixes (ranking by amount delivered after fees on a complete day, the client's own bank as an estimate, held amounts converted per payment with no buffer, partner deliveries checked against their quote, converted refunds to foreign accounts, a second administrator for comparison providers). Issues 51 to 54 added; 53 partly closed. |
| 0.9 | 17 November 2026 | QA and test architect | Aligned to 01 v0.19: Face ID or fingerprint for approvals (FR-ACC-014, `docs/decisions/2026-11-17-biometric-approvals.md`). New functional tests TC-ACC-014-01 to -09: enrolment only with a fresh authenticator code, a signed challenge as a step-up recorded as `device_biometric`, refusal of a wrong signature, a reused or expired challenge, a revoked key and another person's key or challenge, revocation of every key on a password reset, a lock, a suspension or MFA switched off, the app's fallback to the code, and the web on the code. TC-APP-003-03 and TC-SEC-44 reworded: biometric unlock alone is still never the second factor. Security test TC-SEC-54 (stolen password enrols a key; captured step-up replayed); UAT-51. Traceability and coverage counts updated: 1,168 test cases. |
| 0.10 | 17 November 2026 | QA and test architect | Aligned to 01 v0.20: SMS codes for clients, the authenticator for staff (FR-ACC-015, `docs/decisions/2026-11-17-sms-codes-for-clients.md`). New functional tests TC-ACC-015-01 to -10: sign-in with an SMS code, the code rules (6 digits, 5 minutes, single use, 5 tries, hash only), send limits, an SMS step-up recorded as `sms_code` on the client's approval, refusal for staff and rights holders in the service and the database, the 72-hour pause after a number change or a reported SIM swap, Face ID turned on with an SMS code, a password reset needing the email and the SMS code, and the authenticator kept for clients who want it. TC-ACC-014-01, -07 and -09 reworded: enrolment may use an SMS code; an account lock no longer revokes approval keys, a new number does; the web uses the SMS code or the authenticator. Security test TC-SEC-55 (SIM swap and SMS code abuse). Counts updated: 1,179 test cases. |
| 0.11 | 17 November 2026 | QA and test architect | Aligned to 01 v0.21, founder decision `docs/decisions/2026-11-17-one-client-account.md`: one Haily account per client per country with commitments inside it. New functional tests TC-ESC-025-01 to -03, TC-ESC-026-01 to -03, TC-ESC-027-01 to -05 and TC-ESC-028-01 to -03; TC-ESC-019-01 read on the new structure (each line of the account keeps its own reference and balance). Automated in `api/escrow/tests/test_account.py`. Traceability rows for FR-ESC-025 to FR-ESC-028. |
| 0.12 | 3 December 2026 | QA and test architect | Aligned to 01 v0.23, founder decision `docs/decisions/2026-12-03-own-set-aside-pots.md`: clients can create their own commitments. New functional tests TC-ESC-029-01 to -04. |
| 0.13 | 3 December 2026 | QA and test architect | Aligned to 01 v0.24, founder decision `docs/decisions/2026-12-03-task-chat.md`: task chat. New functional tests TC-CHT-001-01 to TC-CHT-006-01. |
| 0.14 | 3 December 2026 | QA and test architect | Aligned to 01 v0.25, founder decision `docs/decisions/2026-12-03-travel-allowance.md`: travel allowances. New tests TC-PRO-011-01 to TC-PRO-011-04, TC-PRO-012-01 to TC-PRO-012-02 and TC-PRO-013-01 to TC-PRO-013-02; TC-PRO-004-01 now claims an official search fee. |
| 0.15 | 3 December 2026 | QA and test architect | Aligned to 01 v0.26: TC-CHT-003-02 sends disguised forms; new TC-CHT-003-04 for messages that must still be sent. |
| 0.16 | 3 December 2026 | QA and test architect | Aligned to 01 v0.27: new TC-CHT-003-05 for Twi and Fante words, mixed-language messages and Akan letters. |
| 0.17 | 3 December 2026 | QA and test architect | Aligned to 01 v0.28: TC-CHT-003-05 covers Ga and Ewe, and Ewe letters typed without them. |
| 0.18 | 4 December 2026 | QA and test architect | Aligned to 02 v0.15: TC-ESC-014-05, the client's activity lines are bank-confirmed only. |
| 0.19 | 9 December 2026 | Founder | Founder decision `docs/decisions/2026-12-09-name-haily.md` (01 v0.32): the name is Haily and references start HLY- and HLR-. Text only; no test changes. |
| 0.20 | 9 December 2026 | Founder | Aligned to 01 v0.33: TC-GEO-007-02 (slow clearing adds up against a fixed baseline) and TC-GEO-007-03 (a change of the plot and the land around it alike is not an alert). |
| 0.21 | 10 December 2026 | Founder | Aligned to 01 v0.29 to v0.33: registration after purchase, land watch and the client's guide currency. New functional tests TC-ACC-016-01 to -05, TC-CASE-017-01 to -08, TC-CASE-018-01 and -02, TC-ESC-030-01 to -05, and new section 4.29 for module WCH (TC-WCH-001-01 to TC-WCH-008-02, 22); rule tests TC-RUL-39-01 to -08 and TC-RUL-40-01 to -07 in new section 3.10; state tests TC-STM-REG-01 to -12 (section 5.7) and TC-STM-WCH-01 to -15 (section 5.8); journey tests TC-E2E-J02-15 to -19 (J-02 step 7) and TC-E2E-J13-01 to -07; UAT-52 and UAT-53; a risk row, test data, R1 and R2 release criteria and the go/no-go checklist updated. Traceability rows for BR-24, BR-25, F-38 (FR-CHT-001 to FR-CHT-006), F-39, F-40, FR-ESC-029, RUL-37 to RUL-40 and J-13. Auto Y only where a test exists in `api/ownership/tests`, `api/accounts/tests` or `api/geo/tests`. Coverage counts regenerated: 1,317 test cases. Issues 55 to 58 added. |
| 0.22 | 10 December 2026 | Founder | Land watch follow-ups built (06 AL-65): TC-WCH-002-04 and TC-WCH-008-03, automated. TC-RUL-40-07 now automated: a visit after an alert needs two people without the plot being flagged by hand. |
| 0.23 | 10 December 2026 | Founder | Aligned to 01 v0.34: TC-WCH-009-01 and TC-WCH-009-02 (renewal reminders, FR-WCH-009), automated. Functional 671, total 1,321, R2 275. |
| 0.24 | 10 December 2026 | Founder | Aligned to 01 v0.35 (`docs/decisions/2026-12-10-land-watch-plans.md`): TC-WCH-001-04 (plans and setup fee), TC-WCH-008-04 (lapse the day after, no grace) and TC-WCH-009-03 (monthly reminders, one waiting order, switching plan), automated. Functional 674, total 1,324, R2 278. |
| 0.25 | 11 December 2026 | Founder | Aligned to 01 v0.36: TC-WCH-001-04 checks the founder's prices, 18.99 USD a month and 193.70 USD a year. |

Every figure in this document is a working assumption, not verified data. Unknown numbers are marked `[TO VERIFY]`. Test tooling named here is a proposal. The engineering lead confirms it before R1 build starts.

### 1.1 How to read this document

- Section 2 sets the strategy: what we test, how deep, where and when.
- Sections 3 to 7 hold the test cases: business rules, functional requirements, state models, journeys and non-functional requirements.
- Sections 8 to 11 cover security, mobile and field, accessibility and usability, and acceptance by users, operations and partners.
- Sections 12 to 15 cover defects, release acceptance, traceability and metrics.
- Section 16 lists problems found in document 01. Document 01 is not changed here.

### 1.2 Test identifiers

Shared conventions (used by other documents):

| Prefix | Meaning | Example |
|---|---|---|
| `TC-<MODULE>-nnn-xx` | Functional test for `FR-<MODULE>-nnn` | TC-ESC-006-01 tests FR-ESC-006 |
| `TC-RUL-nn-xx` | Business-rule test for `RUL-nn` | TC-RUL-05-02 |
| `TC-NFR-<AREA>-nn-xx` | Non-functional test for `NFR-<AREA>-nn` | TC-NFR-PERF-03-01 |
| `TC-E2E-Jnn-xx` | End-to-end journey test for `J-nn` | TC-E2E-J02-03 |
| `UAT-nn` | User acceptance scenario | UAT-07 |
| `US-<MODULE>-nnn` | User story in document 04. `nnn` equals the FR number | US-ESC-007 implements FR-ESC-007 |
| `S1` to `S4` | Defect severity | S1 critical |

Local conventions (used only in this document):

| Prefix | Meaning | Example |
|---|---|---|
| `TC-STM-<MODEL>-nn` | State-transition test for a state model in 01 C8 | TC-STM-ESC-04 |
| `TC-SEC-nn` | Threat-driven security test | TC-SEC-01 |
| `TC-FLD-nn` | Mobile device, network and field test | TC-FLD-05 |
| `OAT-nn` | Operational acceptance test | OAT-03 |
| `PAT-nn` | Partner acceptance test with the escrow bank or another partner | PAT-02 |
| `TC-STORE-nn` | App store acceptance test: test tracks, store review checklist, privacy disclosures, account deletion, minimum version | TC-STORE-03 |

Suffix `-01` is normally the positive case. `-02` and above are negative, boundary or abuse cases.

### 1.3 Column conventions in test tables

| Column | Values |
|---|---|
| Priority (Pri) | P1: Must requirement or money, evidence or access risk. P2: Should requirement. P3: Could requirement |
| Automated (Auto) | Y: automated in CI. N: manual. P: partly automated (scripted checks plus a manual step) |
| Level | U unit, I integration, C contract, A API, E end-to-end web, M mobile, NF non-functional, S security, UAT user acceptance |
| Release (Rel) | R1, R2, R3. The release in which the test first becomes a release gate |

---

## 2. Test strategy

### 2.1 Objectives

1. Prove that no function lets Haily receive or hold client purchase, construction, project, fee, rent or premium money (RUL-01, RUL-24, RUL-25, C-01).
2. Prove that money can only be released through the full chain: conditions closed, fresh search in date where required, no open dispute, client approval, two different staff approvals with MFA, signed instruction, bank confirmation. Prove that the instruction then goes to the bank on the working day of the last approval, with no waiting period, and that a release or refund draws only on that escrow's own bank-confirmed balance (RUL-33, RUL-34).
3. Prove that money on every line goes only to a verified payee (an institution, supplier, vendor, professional, or the seller or developer in a purchase escrow) whose bank account name matches, and never as cash to a relative or representative (RUL-22, RUL-23). Prove that no message, email or call can change a payee's account, that a changed account waits out the cooling-off period, and that a refund goes back only to the account the money came from (RUL-28, RUL-29). Prove that before money changes currency the client sees the reference rate, the margin, every fee and the local-currency amount the payee receives, that Haily takes no margin, and that no release goes out while converted money is short of the price (RUL-35, RUL-36).
4. Prove that evidence and reports cannot be changed, replaced or faked without detection. This includes care visit check-ins, invoices, receipts and the documents that close an errand. Prove that search results come only from the registry's official channel to Haily, that identities are checked only against the national identity system, and that a random sample of finished work is re-checked each month (RUL-30, RUL-31, RUL-32).
5. Prove that each user sees only what their role, assignment and country allow.
6. Prove that every Must requirement in document 01 works for its release, and every business rule RUL-01 to RUL-36 is enforced.
7. Prove that the product works on a low-end Android phone and an older iPhone on a slow, dropping connection, for contractors, inspectors, carers and errand agents, and that both apps pass both stores' review.
8. Prove that a second country runs on configuration only, with its data separate from Ghana's.
9. Give the product owner the evidence to accept or reject each release, against 01 C9, and to open or hold a new country against C-13.

### 2.2 Risk-based approach

Testing depth follows risk. Risk is the likelihood of failure times the impact on client money, evidence integrity, personal data, people's safety and Haily's reputation and insurance. The redefinition in `docs/decisions/2026-11-01-diaspora-platform.md` adds two risks that did not exist before: money-critical payee verification on every line (FEE, RUL-22, FR-ESC-015), and the safety of vulnerable people visited at home (CARE).

| Module | What can go wrong | Likelihood | Impact | Risk | Test depth |
|---|---|---|---|---|---|
| ESC Escrow | Release with an open condition, open dispute, stale search, missing client approval or one approver; Haily account shown to client; wrong amount or payee in instruction; amount held at the bank over-released; payee account changed from a message or released to before the cooling-off period ends; refund sent to an account the money did not come from; an approved release held back or sent late; a release or refund drawing on another escrow's money in the shared escrow account; a deposit credited to the wrong escrow's reference; a hidden exchange margin, a quote built on a stale rate, a "best rate" claim the day's comparison does not support, or a release while converted money is short of the price | Medium | Critical | Very high | Deepest: unit, property-based, integration, contract, E2E, security, partner acceptance, UAT |
| FEE Payments to institutions | Fake or impersonated institution verified; payee account name does not match the institution; invoice altered or for the wrong person; payment released without the client's approval; receipt never returned; an institution that cannot take a bank transfer paid some other way | High | Critical | Very high | Deepest: unit, property-based on payee matching, integration, E2E, security, partner acceptance with an institution, UAT with P-15 |
| CARE Care visits | Carer paid for a visit that did not happen; carer or client confirms their own visit; check-in spoofed; missed visit not alerted; concern about a vulnerable person not raised; unvetted carer assigned; family address and health data exposed | Medium | Critical (safety of a vulnerable person) | Very high | Deepest: device tests, field trials with carers, security, integration, UAT with P-15 and P-17; safety cases reviewed with operations |
| RPT Report builder | Green verdict with a red section; unlocked scope text; single-person release; released report changed; wrong hash; report released with a party's identity unchecked; monthly re-checks skipped, steered or given to someone linked to the case; a failed re-check that leaves an open escrow releasable | Medium | Critical | Very high | Deepest: unit, property-based, integration, E2E, PDF hash checks, UAT with lawyer and reviewer |
| EVD Evidence store | Evidence overwritten or deleted silently; public links; malware stored | Medium | Critical | Very high | Deepest: integration with object storage, security, restore tests |
| MOB Field app (Haily Field, iOS and Android) | Gallery upload accepted; GPS or clock spoofed; queue lost offline or when iOS ends the app; key extracted; side-loaded build registered | High | Critical | Very high | Deepest: device matrix on both platforms, instrumented tests, field trials, mobile security tests |
| APP Client app (Haily, iOS and Android) | Approval without the second factor; push shows amounts or family details on the lock screen; fee taken by in-app purchase or purchase money paid in the app; account deletion loses records the law requires or strands an open escrow; app rejected by a store; an old, unsafe version keeps running | Medium | High | High | Deep: parity tests with the portal API, device tests on both platforms, store acceptance tests (section 9.5), security tests |
| BLD Construction | Release without inspector pass; conflicted inspector; defect value not held; re-pricing skipped | Medium | Critical | Very high | Deepest: property-based, integration, E2E, field trials |
| AUD Audit | Entries edited or missing; chain broken undetected | Low | Critical | High | Deep: database permission tests, hash-chain verification, tamper drills |
| DPR Data protection | Bulk export by one person; data kept past retention; consent missing | Medium | High | High | Deep: integration, security, UAT with administrator |
| PAY Fee payments | Card data stored; escrow money accepted as a fee; double case creation from duplicate webhooks; fee refund sent to a new card, wallet or account | Medium | High | High | Deep: sandbox integration, contract, idempotency, reconciliation tests |
| ACC Accounts | IDOR, MFA bypass, licence check bypass, lockout abuse; a seller's, grantor's or payee's identity accepted from a photocopy, or passed while the identity service is down | Medium | High | High | Deep: API authorisation matrix, security |
| PTR Partner API | Verdict or report shared without consent; enumeration | Medium | High | High | Deep: contract, authorisation, rate limit |
| DSP Disputes | Release not frozen; deadlines wrong | Medium | High | High | Deep: integration, state tests |
| CASE Case workflow | Task closed without evidence; unsafe visit assignment; a search result handed in by a runner, seller or agent accepted as evidence | Medium | High | High | Standard plus RUL-17 safety cases and RUL-30 abuse cases |
| OWN and WCH Registration and land watch | A purchase closed before the buyer's documents are lodged and acknowledged; originals left with the seller or an agent; an acknowledgement handed in by the lawyer or a runner accepted; a held-back share paid before the acknowledgement; a late lodgement not alerted; a change on a watched plot not told the same day; Haily acting against people on the land without the client's instruction and a lawyer's advice; a watch lapsing with no notice | Medium | Critical (a plot sold twice) | Very high | Deep: integration, state tests, RUL-39 and RUL-40 abuse cases, E2E for J-02 step 7 and J-13 |
| GEO Geospatial | Wrong inside, near or clear result; stale layer used | Medium | High | High | Standard plus geometry fixtures and property tests |
| LST Listings | Listing live without a green, in-date report; badge not expired | Medium | Medium | Medium | Standard plus RUL-12 to RUL-14 |
| NTF Notifications | Report content or money amounts in SMS or WhatsApp | Medium | Medium | Medium | Standard plus content-leak tests |
| PRJ Project funds | Cash to project runner; unchecked supplier | Low | High | Medium | Standard plus RUL-21 |
| PMG Property management | Rent routed to a Haily account or a Haily-controlled account; repair paid without inspection or against one quote; tenant sees owner data; late rent not alerted | Medium | High | High | Deep: integration, state tests, RUL-24 abuse cases, UAT with P-16 and a tenant |
| TSK Paperwork and errands | Official fee paid to the agent, not the agency; errand closed without the resulting document; forged receipt or acknowledgement; client identity documents exposed | Medium | High | High | Deep: integration, E2E, RUL-22 and RUL-23 abuse cases, field trial with agents |
| INS Insurer partner lines | Premium collected into a Haily account; policy shown as Haily's; claim decided by Haily; application data sent to the wrong insurer | Low | High (licence and legal risk, C-11) | Medium | Standard plus RUL-25 abuse cases and partner acceptance with the insurer |
| EVT Events and ceremonies | Vendor paid without invoice or delivery evidence; deposit paid without signed quote; vendor not verified | Low | Medium | Low | Standard at R3 plus RUL-22 |
| PRO Professional payments | A professional paid from escrow or held funds; pay linked to a verdict; a payment run approved by its preparer; a payable created twice or paid twice; an expense without a receipt paid on one approval; pay sent to an account not in the professional's name; wrong tax withheld | Medium | High | High | Deep: database constraint tests, property-based tests on payable creation and run totals, RUL-26 and RUL-27 abuse cases, partner acceptance with Haily's operating bank |
| ORD Orders | Case created without payment | Low | Medium | Medium | Standard |
| ADM Administration | Scope text, bank details or a release-affecting value changed by one person; config change unaudited | Low | High | Medium | Standard plus RUL-04 and second-administrator cases |
| ANL Analytics | Personal data in dashboards; metrics mixed across countries | Low | Medium | Low | Standard |
| RAT Ratings | Ratings manipulated | Low | Low | Low | Light |
| REC Records | Wrong pre-fill of ownership chain | Low | Medium | Low | Standard at R3 |
| CTY Multi-country | A Ghana user sees country-2 data or the reverse; Ghana values hard-coded; data stored in the wrong country; a country opened before its gate | Medium | High | High | Deep from R1: authorisation matrix by country, configuration-only checks, data location audit at R2 |

Rules that follow from the matrix:

- Every RUL test and every test on ESC, FEE, CARE, RPT, EVD, MOB, APP, BLD, AUD, DPR, PAY and PRO Must requirements is P1 and automated where possible.
- Very high risk modules need property-based tests (hypothesis) on their decision functions, for example "may this release be instructed?", "does this payee match the verified institution?" and "what overall verdicts are allowed?". The property is stated in the test, such as "for any combination of section verdicts with a red in 4 to 10, green is never allowed" or "for any payee whose account name differs from the verified name, no instruction is generated".
- Very high risk modules need mutation testing on the release and verdict decision code before each release `[TO VERIFY]` tool choice, such as mutmut. Target: no surviving mutants in those functions.
- A defect in any very high risk area is at least S2. A defect that lets money move, or evidence change, without the rules is S1 (section 12).

### 2.3 Test levels

| Level | What it tests | Owner | Proposed tools |
|---|---|---|---|
| Unit | Functions and classes in isolation: verdict rules, release eligibility, deadline maths, re-pricing, hashing | Developers | pytest, pytest-django, factory_boy, hypothesis; Jest or Vitest for web and for the React Native apps; JUnit (Android) and XCTest (iOS) for native modules |
| Integration | Module with real PostgreSQL and PostGIS, Celery tasks, object storage emulator, Redis | Developers | pytest with test containers, LocalStack or MinIO for storage `[TO VERIFY]` |
| Contract | API schema and partner interfaces stay stable: portal and back office against core API; bank instruction and statement formats; payment provider webhooks | Developers, QA | schemathesis against the OpenAPI schema; Pact for portal, back office and app consumers |
| API | Business flows through the public API, including authorisation for every role | QA | pytest with an API client; generated role-by-endpoint matrix |
| End-to-end web | Journeys through portal and back office in a browser | QA | Playwright, including a throttled 3G profile |
| Mobile | Both apps, Haily and Haily Field, on Android emulators, iOS simulators and real devices of both platforms | QA, mobile developer | Detox or Maestro for React Native end-to-end `[TO VERIFY]`; Espresso and XCUITest for native modules; Android emulator network shaping; Network Link Conditioner on iOS |
| Non-functional | Performance, availability, recovery, scalability, observability | QA, engineering lead | k6, Lighthouse CI, AWS fault injection `[TO VERIFY]` |
| Security | SAST, dependency scan, DAST, ASVS L2 checks, threat cases, penetration test | Engineering lead, external tester | Semgrep, Bandit, dependency scanning, OWASP ZAP, MobSF for both apps on both platforms `[TO VERIFY]` |
| Accessibility | WCAG 2.2 AA | QA, designer | axe-core in Playwright, manual screen reader checks |
| User acceptance (UAT) | The product does the job for real users | Product owner, real users, staff, partners | Staging, scripted scenarios, sign-off forms |
| Operational acceptance (OAT) | The product can be run: backups, restore, alerts, runbooks, deploy and rollback | Engineering lead, operations | Staging and production drills, runbooks in document 06 |

### 2.4 Test types per release

| Test type | R0 | R1 | R2 | R3 |
|---|---|---|---|---|
| Manual process checks against the report template and rules | Yes | Yes (regression of process) | Yes | Yes |
| Unit and property-based | No software | Yes | Yes | Yes |
| Integration (PostGIS, Celery, storage) | No | Yes | Yes | Yes |
| Contract: internal API | No | Yes | Yes | Yes |
| Contract: payment provider sandbox | Payment link only | Yes | Yes | Yes |
| Contract and partner acceptance: escrow bank | Manual letters | Manual entry and instruction format; amount held at the bank with small releases | Statement file, API if available; partial releases | Plus country-2 partner `[TO VERIFY]` |
| Partner acceptance: institutions (receipt return) | Manual, existing clients | Yes, at least one school and one hospital `[TO VERIFY]` | Yes, plus institution portal or file (IF-10) | Yes, per country |
| Partner acceptance: insurer (premium routing, policy return) | No | No | Yes, one insurer per country (AS-11) | Yes |
| E2E web, including 3G profile | Landing page only | Yes | Yes | Yes |
| Both apps (iOS and Android) and device matrix | No | No (phone browser only) | Yes | Yes |
| App store acceptance: test tracks, review checklist, privacy disclosures, account deletion, minimum version | No | No | Yes | Yes |
| Field trials | No | Phone browser tasks for runners | Yes: contractors, inspectors, carers, errand agents | Yes, in country-2 pilot |
| Country isolation and configuration-only checks | No | Yes (Ghana plus a synthetic test country) | Yes, country 2 if its gate passes | Yes, countries 2 and 3 |
| Performance and load | No | Yes | Yes plus NFR-SCL-01 | Yes |
| Security: SAST, dependency, DAST | Landing page and payment link review | Yes | Yes | Yes |
| Independent penetration test | No | Yes (before go-live, incl. payee verification and country separation) | Yes (incl. both apps on iOS and Android, partner API, care check-in, insurer and institution interfaces) | Yes (incl. live country data split) |
| Accessibility WCAG 2.2 AA | Landing page | Yes, web | Yes, web and both apps on iOS and Android | Yes |
| Usability (NFR-USE-01) | Observe manual ordering | Yes | Regression | Regression |
| UAT | Day-90 review | Yes | Yes | Yes |
| OAT, backup restore, runbooks | Spreadsheet backups | Yes | Yes plus country-2 hosting | Yes plus country-3 hosting |

R0 has no platform. Its acceptance is the day-90 gate in `docs/validation-plan.md` section 6. During R0, QA still checks every delivered report by hand against RUL-02, RUL-03, RUL-04 and RUL-20, using a paper checklist. R0 also pays institution fees by hand for existing clients. QA checks each of these payments against RUL-22 by hand: institution verified, account name matches, receipt returned. These checks feed the R1 test data, the institution fixtures and the UAT scripts.

Country 2 starts its manual phase at about month 6 (01 Releases table, C-13). Its software is tested as a configuration of the same platform, not as a separate product. Country-2 tests run under the country-2 settings in staging from R2, once its own day-90 gate has passed (AS-13).

### 2.5 Entry and exit criteria per level

| Level | Entry criteria | Exit criteria |
|---|---|---|
| Unit | Code compiles; story has acceptance criteria in document 04 | All tests pass; line coverage of core API at least 80% (NFR-MNT-01); every RUL decision function has positive, negative and property tests |
| Integration | Unit tests pass; migrations apply cleanly on PostGIS | All tests pass; no flaky test quarantined for more than 5 working days (assumption) |
| Contract | OpenAPI schema published from the build; partner format specs agreed or drafted | No breaking change without a version bump; schemathesis finds no 5xx and no schema violations |
| API | Build deployed to a test environment with seeded data | Role-by-endpoint authorisation matrix passes 100%; all P1 API tests pass |
| End-to-end web | Build on staging; seeded synthetic data; sandboxes reachable | All P1 journeys pass on Chrome Android profile and one desktop browser; 3G profile journeys pass |
| Mobile | Signed release builds of both apps on TestFlight and Play internal testing; device farm or physical devices of both platforms available | All P1 tests pass on the minimum and reference devices of both platforms (section 9.1); offline queue tests pass on both |
| Non-functional | Production-like staging sizing; load scripts reviewed | Targets in section 7 met, or a waiver signed by the product owner for Should items |
| Security | Feature-complete release candidate; scope letter signed | No open high or critical findings (NFR-SEC-03); ASVS L2 checklist complete |
| Accessibility | UI stable; content final | No open WCAG 2.2 AA failures on P1 journeys |
| UAT | System test exit met; no open S1; UAT scripts and participants ready; staging matches release candidate | All UAT scenarios for the release accepted; sign-off forms signed |
| OAT | Runbooks in document 06 drafted; monitoring live on staging | Restore drill meets RPO and RTO; each runbook executed once by someone who did not write it |

### 2.6 Environments

| Environment | Purpose | Data | Integrations |
|---|---|---|---|
| Local developer | Unit and integration tests | Factories only | Fakes and recorded fixtures |
| CI (GitHub Actions) | PR and nightly gates | Factories and fixture files; created and destroyed per run | Fakes, provider sandboxes for nightly only |
| dev | Shared integration, early E2E | Synthetic seed set, reset weekly | Provider sandboxes |
| staging | System test, E2E, performance, security scans, UAT, OAT | Synthetic seed set sized to R1 or R2 volumes; no real personal data | Provider sandboxes; bank test channel `[TO VERIFY]`; test SMS numbers |
| Store test tracks (R2) | TestFlight and Play internal and closed testing builds of both apps, pointed at staging | Synthetic seed set | Staging API; APNs sandbox and FCM test project |
| production | Live service; smoke tests after deploy; restore drills to an isolated copy | Real data | Live providers |

Rules:

- No real personal data in any non-production environment. This includes consent videos, Ghana Card images and bank statements.
- Production data is never copied to staging. Restore drills restore production backups into an isolated, access-controlled account that is destroyed after the drill (OAT-02).
- Production smoke tests use a dedicated test client account and the payment provider's live small-value test procedure `[TO VERIFY]`. They never create an escrow or a release instruction.

### 2.7 Test data strategy

**Synthetic people and organisations.** Factories generate Ghanaian-style names (such as Akosua, Kwabena, Efua, Yaw with family names such as Mensah, Owusu, Boateng, Asante), diaspora addresses in the UK, US, Canada, Germany and the Netherlands, and Ghana localities (Kasoa, Tema, Aburi, Prampram, Kumasi). Names are drawn from a fixed list and combined at random. No real person's data is used.

**Synthetic identifiers.** Ghana Card numbers, phone numbers and Ghana Post GPS addresses follow the real formats but use reserved or invalid ranges so they cannot match real people `[TO VERIFY]` with the identity provider and telecoms providers which ranges are safe. Licence numbers use a `TEST-` prefix.

**Documents and media.** Site plans, indentures, search results and receipts are generated PDFs and images marked "SYNTHETIC TEST DOCUMENT". Consent videos are short generated clips with actors who have signed a release, or with no people.

**Map layer fixtures.** A synthetic layer set with known geometry around a fictional grid: one acquisition polygon, one road reserve strip, one wetland, one flood zone, one dispute area and one planning zone. Plot fixtures cover inside, touching the edge, inside the buffer, just outside the buffer, clear, multipolygon, very small, very large, self-intersecting and invalid polygons. A second layer version tests versioning. If licences allow, a snapshot of real layers is loaded in staging only `[TO VERIFY]`.

**Bank statement file fixtures.** The real format is not yet known (AS-03, Q-01). Fixtures are written in the draft format and replaced when the bank confirms. Cases: exact match, unmatched line, a line credited to the wrong virtual account followed by the bank's correcting entry, two escrows with the same amount, amount short, amount over, wrong currency, duplicate line, reversal, line with missing reference, file with bad header, empty file, file for the wrong date, file imported twice.

**Payment provider sandbox.** Card approved, card declined, 3-D Secure challenge passed and failed, mobile money approved, mobile money timeout, insufficient funds, refund, duplicate webhook, webhook out of order, webhook with a bad signature, settlement file with a mismatch.

**Identity provider sandbox.** Pass, fail, manual review, provider down. If no sandbox exists, a fake service with the same contract is used `[TO VERIFY]`. For party checks against the national identity system (RUL-31, IF-03): match, no match, name differs, card number not found, timeout and service down, plus a response replayed for another person. Photocopy, scan and phone-photo fixtures of synthetic identity cards marked "SYNTHETIC TEST DOCUMENT" are used only to prove they are refused as proof.

**Registry results.** Official search results as received from the registry's channel by a Haily account, with a registry reference; the same result as a PDF uploaded by a runner, a seller, an agent and a client; an edited copy with a changed owner name; a result lodged from a runner's personal portal account. Testland has a registry with no remote channel.

**Registration and land watch.** Synthetic lodgement references, registry acknowledgements, a registry query, a certificate and a refusal, each as received by a Haily account through the registry's channel; the same acknowledgement as a photo handed in by the lawyer and by a runner. Purchase escrows for land, a building, an off-plan home and a listing, with and without a held-back share. Watched plots with a starting point (last search, boundary, pillar photos), later searches that show a new application, registration, caveat or dealing, visits with a missing or moved pillar, new building, clearing, digging, materials or people, and satellite fixtures from the GEO set. The report age for a watch, the lodgement window and the search and visit intervals are read from configuration (`[TO VERIFY]`, Q-40).

**Deposit sources.** Bank deposit confirmations that name the source account, one with two deposits from two source accounts, one with no source account, and a source account that the bank later reports closed.

**Escrow accounts.** One programme escrow account per currency for Ghana and for Testland, held by the bank as escrow agent, with a virtual account number or reference for each escrow and held amount; a pilot set-up with one bank account per escrow; a confirmation that credits a deposit to another escrow's reference, and the bank's correcting entry; a negative fixture with the escrow account recorded in Haily's name.

**Exchange rates and deposit routes.** Synthetic reference rates for USD, GBP and EUR to GHS and to Testland's currency, with publication times, never real market rates; a reference rate from yesterday and one older than the quote validity; the bank's programme rate at a synthetic margin; two synthetic transfer partners into the escrow's cedi account, with fees, limits per transfer and source-of-funds outcomes, one that pays Haily a fee and one with no recorded answer; three comparison providers, one of which beats the bank's rate on some days, and a day with one provider not collected; rate paths that rise and fall between deposit and release; bank conversion confirmations inside and outside the programme margin, and one that deducts a fee not in the quote.

**Messaging.** Email to a capture service in non-production. SMS and WhatsApp to provider test numbers only, with a deny list that blocks any other number in non-production.

**Institutions and payees.** A synthetic set of schools, hospitals, clinics, pharmacies, agencies and utilities with registration numbers in a `TEST-` range, each with a verified bank account in the institution's name and a named contact. Negative fixtures: an institution with no registration; one whose account name differs from its registered name by one word, by a trading name, by an individual's name, and by case and spacing only; one with a real-looking name that copies a well-known hospital `[TO VERIFY]` that the name is not protected; one whose contact's phone belongs to the client's family member. Invoice fixtures: valid, wrong patient or student, amount altered after upload, duplicate reference, reference from another institution, invoice dated after payment.

**Carers, care plans and families.** Synthetic carers with vetting status (complete, pending, failed, expired). Care plans with two visits a week and three task types. Registered addresses in the synthetic Ghana grid. Family members marked as "may confirm" and "may not confirm". Check-in fixtures: inside the configured radius, just outside, far away, mock location on, GPS denied, no check-out.

**Properties, tenants and repairs.** Managed properties with tenancy agreements, rent due dates and the owner's own account at the partner bank. Negative fixtures: rent account set to a Haily fee account, to a staff member's account, to the tenant's account. Repair fixtures: two quotes, one quote, quote above budget, inspection photos present and missing.

**Errands and agents.** A catalogue of five errand types for Ghana and three for the synthetic test country, each with a checklist, official fees and Haily's charge. Agencies with verified accounts. Negative fixtures: agent's personal account as payee, errand closed without a document, acknowledgement image reused from another errand.

**Professionals and pay.** Synthetic lawyers, surveyors and runners for Ghana and Testland (inspectors, quantity surveyors and errand agents from R2), each with a signed agreement, a verified payee account in their own name and a tax status. Rate card versions with start dates either side of an assignment date. Testland tax rules use synthetic rates, never real ones (Q-25). Pairs of red and green reports signed by the same lawyer under the same card. Negative fixtures: a professional whose payee account is in a relative's name; a payee changed after a run was approved; a scope key or rate field naming a result; a receipt photo reused on two claims; a claim with no receipt; the same `work.accepted` event delivered twice and replayed with a new event ID; an operating account set to the escrow bank's account; a staff member who prepares and then tries to approve a run.

**Insurer and event fixtures.** One synthetic insurer with two products and a sandbox or fake interface `[TO VERIFY]` (IF-11); premium account in the insurer's name; a negative fixture with the premium account set to a Haily account. Event vendors with invoices, delivery notes and a signed quote for a deposit.

**Test country.** A synthetic second country, "Testland", with its own currency, templates, scope statement, overlay layers, licence bodies, holiday calendar, errand catalogue and data location. It is used for isolation tests from R1 so that no test depends on the real country-2 choice (Q-15). Country-2 fixtures are added when the founder confirms the country.

**Seed sets.** `seed-r1` holds about 300 cases, 50 escrows, 20 institutions and 200 institution payments in all states (assumption, matching the R1 targets). `seed-r2` adds 40 builds, listings, disputes, partners, 10 care plans with 100 visits, 10 managed properties, 30 errands and 5 policies. `seed-scale` meets NFR-SCL-01 volumes for load tests. Every seed set holds a small Testland slice for isolation tests.

**Time control.** Deadlines, windows and expiry rules are tested with a controllable clock (freezegun or the equivalent) and with public holidays loaded from each country's holiday calendar (FR-CTY-001).

**Configurable values.** RUL-07, RUL-12 and RUL-13 windows, plot buffers, dispute deadlines, the client approval reminder period, the SMS money threshold, the project fund check threshold, the foreign currency buffer (RUL-36) and the quote validity are not yet fixed. Tests read the value from configuration (FR-ADM-005) and check the boundary: one day inside, exactly on, and one day outside the window. Tests do not hard-code a number. The check-in radius for care visits and the receipt return target for institutions are not in FR-ADM-005 (section 16); tests read them from configuration as well. So do the payee-change cooling-off period (`[72 hours, TO VERIFY]`, RUL-28) and the monthly re-check share (`[5%, TO VERIFY]`, RUL-32), which are not in FR-ADM-005 either (section 16, item 42). So do the release timing targets of NFR-PERF-06 (`[2 working days, TO VERIFY]` for the bank to pay, `[5 working days, TO VERIFY]` at the median). The fresh-search window is `[14 days, TO VERIFY]`, counted from the dates of the registry's result and the site check, and checked at the last approval and again at sending (RUL-07).

### 2.8 Automation pyramid

Target shape by count of automated tests (assumption):

| Layer | Share of automated tests | Runs |
|---|---|---|
| Unit and property-based | About 65% | Every PR |
| Integration and API | About 25% | Every PR |
| Contract | About 5% | Every PR |
| E2E web and mobile UI | About 5% | Smoke on PR; full nightly |

Manual testing is kept for exploratory testing, usability, accessibility with screen readers, field trials, UAT and the penetration test.

### 2.9 CI gates

| Gate | When | Must pass |
|---|---|---|
| PR gate | Every pull request | Lint and type checks; unit and property tests (fast hypothesis profile); integration tests on PostGIS; contract tests; the full `rul` test tag with zero skips; API authorisation matrix, including the country dimension; coverage of core API at least 80% and not lower than main; migration check; Semgrep and Bandit with no new high findings; dependency scan with no new high or critical; secret scan; hard-coded country check (no "GH", "GHS" or Ghana text outside configuration); web unit tests; axe checks on changed components; Playwright smoke (sign in, order, release block, payee mismatch block) |
| Merge to main | After PR gate | PR gate re-run on the merge result; deploy to dev |
| Nightly | Every night on staging | Full Playwright regression including 3G profile; extended hypothesis profile; OWASP ZAP baseline scan; k6 smoke load; app tests on the Android emulator and iOS simulator matrix (R2 on); audit hash-chain verification job; flaky test report |
| Weekly | Once a week | Backup restore test into an isolated account (automated part of OAT-02); dependency licence report; full ZAP active scan on staging |
| Pre-release | Before each release candidate goes to UAT and again before go-live | Full regression green; k6 load at target; ZAP full scan; mutation test on release and verdict code; WCAG audit; penetration test closed (NFR-SEC-03); UAT, OAT and partner acceptance signed; go/no-go checklist (section 13.4) |

A test tagged `rul` cannot be skipped, marked as expected to fail or quarantined. A pipeline that skips one fails.

---

## 3. Business-rule test suite

Every rule in 01 B7 has at least one positive and one negative or abuse test. All tests in this section carry the `rul` tag (section 2.9). Where a rule has an unset value (`[TO VERIFY]` in 01), the test reads the configured value and checks the boundary.

Levels: U unit, I integration, A API, E end-to-end web, M mobile, S security. Auto: Y automated, N manual, P partly automated.

### 3.1 Money rules (RUL-01, RUL-05, RUL-06, RUL-07, RUL-11, RUL-15, RUL-18, RUL-21)

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-01-01 | RUL-01 | Escrow in Agreed state | Client opens the escrow payment page | Only the bank's account details and reference are shown. No Haily account, card form or mobile money prompt appears | E | Y | R1 |
| TC-RUL-01-02 | RUL-01 | API route inventory generated from the build | Scan every route, Celery task and payment provider product configuration for any intent that takes money other than a fee order | No route, task or provider product accepts purchase, construction or project money. Any new payment route fails the check unless it is linked to a fee order type | U/S | Y | R1 |
| TC-RUL-01-03 | RUL-01 | Client with a fee order | Tamper the payment request to change order type to "escrow deposit" or amount to the purchase price | Request rejected with a validation error; no payment intent created; attempt audited | A/S | Y | R1 |
| TC-RUL-01-04 | RUL-01 | Payment provider sandbox | Send a webhook for a payment that is not linked to a fee order | Payment flagged for refund review; no escrow state changes; alert raised | I | Y | R1 |
| TC-RUL-05-01 | RUL-05 | Escrow Ready to release; staff A and B have release rights and MFA | A approves with MFA; B approves with MFA | State moves to Release approved; both names, times and MFA events recorded in the instruction and audit log | A | Y | R1 |
| TC-RUL-05-02 | RUL-05 | As above | A approves twice, from two sessions | Second approval rejected: "approver already recorded"; state stays Ready to release | A | Y | R1 |
| TC-RUL-05-03 | RUL-05 | Staff C has no release rights | A approves, then C approves | C's approval rejected with 403; audited | A/S | Y | R1 |
| TC-RUL-05-04 | RUL-05 | A has two accounts (same person, different emails) | Approve with both accounts | Rejected: approvals must come from two different persons (person ID, not account). If identity linking is not possible, defect raised against design | A/S | Y | R1 |
| TC-RUL-05-05 | RUL-05 | Property test | Generate random sequences of approval events by random users and roles | Instruction is never generated unless two distinct persons with release rights and fresh MFA approved | U | Y | R1 |
| TC-RUL-06-01 | RUL-06 | Escrow Funded; all conditions closed with evidence; fresh search in date | Request release approval | Allowed; state Ready to release | A | Y | R1 |
| TC-RUL-06-02 | RUL-06 | One condition open | Request release approval through UI and directly through the API | Blocked with the open condition named; no instruction generated | A/E | Y | R1 |
| TC-RUL-06-03 | RUL-06 | Both approvals given; then a case manager reopens a condition before sending | Try to send the instruction | Blocked; approvals invalidated; state back to Funded | A | Y | R1 |
| TC-RUL-06-04 | RUL-06 | Property test | Random sets of conditions in open and closed states | Send is allowed only when the open set is empty | U | Y | R1 |
| TC-RUL-06-05 | RUL-06 | Escrow terms with a held-back share whose own condition is open; every condition of the main release closed | Request the main release; then the share's release | Main release allowed; the share's release blocked with its open condition named. A condition blocks only the release it belongs to | A | Y | R1 |
| TC-RUL-07-01 | RUL-07 | Fresh-search result dated by the registry N days before the release, N one day inside the configured window (`[14 days, TO VERIFY]`) | Request release | Allowed | A | Y | R1 |
| TC-RUL-07-02 | RUL-07 | Fresh-search result dated exactly on the window limit, and one day past it, counted from the date on the registry's result | Request release in each case | On the limit: allowed or blocked as the configured rule says (inclusive by default, see section 16); past it: blocked with "fresh search out of date" | U/A | Y | R1 |
| TC-RUL-07-03 | RUL-07 | No fresh-search case linked | Request release | Blocked with "fresh search missing" | A | Y | R1 |
| TC-RUL-07-04 | RUL-07 | Fresh search linked to a different asset | Request release | Blocked; asset mismatch reported | A | Y | R1 |
| TC-RUL-07-05 | RUL-07 | Releases that are not purchases: an institution invoice, a care visit, an errand step, a repair, a project fund stage; no fresh-search case linked | Request release | Not blocked for a missing fresh search; all other checks still apply. A land, building, off-plan or listing purchase without one stays blocked (TC-RUL-07-03) | A | Y | R1 |
| TC-RUL-07-06 | RUL-07 | Abuse, the wrong start date: a search lodged 20 days before the release whose registry result is dated 3 days before it; a result dated 16 days before the release that Haily recorded yesterday; a result dated 3 days before but a site check dated 16 days before | Request release in each case | First allowed: the window counts from the date on the registry's result, not the lodging date. Second blocked: recording the result late does not restart the window. Third blocked: the site check is out of date (window read from configuration) | A | Y | R1 |
| TC-RUL-07-07 | RUL-07 | Fresh-search result and site check inside the window when the last approval is recorded on a Saturday; the window ends on Sunday | Run the send job on Monday | Send blocked at the send check; approvals reset; a new fresh search and site check are needed (the window is checked at the last approval and again at sending) | A | Y | R1 |
| TC-RUL-11-01 | RUL-11 | Milestone Inspected (pass); client signed in | Client approves | Milestone moves to Client approved only. No instruction is sent until two staff approve | A/E | Y | R2 |
| TC-RUL-11-02 | RUL-11 | Client signed in | Client calls the staff release-approval endpoint or sends a crafted request to send an instruction | 403; audited; no state change | A/S | Y | R1 |
| TC-RUL-11-03 | RUL-11 | Client is also a Haily staff member with release rights (test fixture) | Staff-client approves their own escrow as staff | Rejected: party to the escrow cannot approve its release | A/S | Y | R1 |
| TC-RUL-11-04 | RUL-11 | Purchase escrow Ready to release; client has not approved | Two staff approve | Rejected: client approval missing; state stays Ready to release (01 C8 Escrow, Client approved) | A | Y | R1 |
| TC-RUL-11-05 | RUL-11 | Milestone Inspected (pass); client silent past the configured reminder period | Run reminder job; try staff approval | Reminders sent; state stays Inspected; staff approval rejected; silence is never approval | A | Y | R2 |
| TC-RUL-11-06 | RUL-11 | Property test | Random sequences of client, staff and bank events | Instruction is never generated without an explicit client approval event, or an active standing approval for a care visit or errand step, that is later than the last condition change | U | Y | R1 |
| TC-RUL-11-07 | RUL-11 | Care plan with an active standing approval up to a monthly amount; a confirmed visit within that amount | Prepare the carer's payment; two staff approve | No new client approval asked; the confirmed visit evidence and two staff approvals are still required; the instruction records the standing approval | A | Y | R2 |
| TC-RUL-11-08 | RUL-11 | Standing approval on an errand; a step fee that takes the month above the stated amount; a withdrawn standing approval; a standing approval offered for a purchase, milestone, invoice or repair | Prepare each payment | Above the amount: blocked until the client approves that payment. Withdrawn: blocked. Purchase, milestone, invoice or repair: no standing approval can be set; the client approves each one. Silence never creates or extends a standing approval | A | Y | R2 |
| TC-RUL-15-01 | RUL-15 | Escrow Funded; dispute opened against it | Request release approval | Blocked; escrow shows Frozen; dispute linked | A | Y | R2 |
| TC-RUL-15-02 | RUL-15 | Escrow Release approved (both approvals given), instruction not yet sent | Open dispute, then try to send | Send blocked; approvals invalidated; state Frozen | A | Y | R2 |
| TC-RUL-15-03 | RUL-15 | Construction project with three milestones; dispute on milestone 2 | Try release on milestones 2 and 3 | Milestone 2 frozen; milestone 3 follows the configured scope of the freeze (see section 16); both outcomes recorded | A | Y | R2 |
| TC-RUL-15-04 | RUL-15 | Dispute closed | Request release again | Freeze lifted; normal checks apply again, including fresh search date | A | Y | R2 |
| TC-RUL-18-01 | RUL-18 | Milestone Inspected (pass); USD guide rate changed since budget | Open client approval | New GHS amount shown with old amount, rate and date; client must approve the changed amount | A/E | Y | R2 |
| TC-RUL-18-02 | RUL-18 | Re-pricing job failed or rate older than the configured age | Request release approval | Blocked: "re-pricing missing or stale" | A | Y | R2 |
| TC-RUL-18-03 | RUL-18 | Client approved before a rate change | Rate changes before staff approval | Client approval invalidated; client must approve again | A | Y | R2 |
| TC-RUL-21-01 | RUL-21 | Project with checked supplier S and invoice I for stage 1 confirmed | Release to S against I | Allowed; instruction names S's bank details from the supplier record | A | Y | R2 |
| TC-RUL-21-02 | RUL-21 | Person running the project is P | Try to add P as payee, or create a payee with P's account details | Rejected: project runner cannot be a payee; matching account details flagged | A/S | Y | R2 |
| TC-RUL-21-03 | RUL-21 | Supplier not yet checked, or invoice missing | Request release | Blocked with reason | A | Y | R2 |
| TC-RUL-21-04 | RUL-21 | Invoice already paid on another release | Reuse invoice | Rejected as duplicate | A | Y | R2 |

### 3.2 Report rules (RUL-02, RUL-03, RUL-04, RUL-20)

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-02-01 | RUL-02 | Report with sections 4 to 10 all green | Set overall verdict green | Allowed | U/A | Y | R1 |
| TC-RUL-02-02 | RUL-02 | Section 7 red, others green | Set overall green through UI and API | Blocked; allowed values amber or red shown; attempt audited | A/E | Y | R1 |
| TC-RUL-02-03 | RUL-02 | Section 10 red only | Set overall green | Blocked (rule and report template both cover sections 4 to 10) | U | Y | R1 |
| TC-RUL-02-04 | RUL-02 | Overall green set; then section 5 changed to red | Save section | Overall verdict reset to unset or blocked from release until reset | U/A | Y | R1 |
| TC-RUL-02-05 | RUL-02 | Property test | Generate every combination of red, amber, green for sections 4 to 10 | Green allowed only where no section 4 to 10 is red | U | Y | R1 |
| TC-RUL-03-01 | RUL-03 | Report in review; lawyer L signed legal section; reviewer R is a different person | L approves; R approves | Report released; both recorded | A | Y | R1 |
| TC-RUL-03-02 | RUL-03 | As above | R approves twice, or L approves as both lawyer and reviewer | Release blocked; "two different people required" | A | Y | R1 |
| TC-RUL-03-03 | RUL-03 | Lawyer L2 did not sign the legal section | L2 tries the lawyer approval | Rejected: only the signing lawyer can approve | A | Y | R1 |
| TC-RUL-03-04 | RUL-03 | Legal section edited after L approved | Try to release | Blocked; L's approval invalidated | A | Y | R1 |
| TC-RUL-04-01 | RUL-04 | Locked scope statement version v1 | Generate report | Section 12 text equals v1 byte for byte; version stored on report | U/I | Y | R1 |
| TC-RUL-04-02 | RUL-04 | Report in draft | Try to edit section 12 through UI, API, and by editing the report template | Edit rejected in each path; audited | A/S | Y | R1 |
| TC-RUL-04-03 | RUL-04 | Released PDF | Extract section 12 text from PDF | Matches locked v1 exactly | I | Y | R1 |
| TC-RUL-20-01 | RUL-20 | Lawyer with verified licence, expiry in future | Sign legal section | Allowed; name, licence number and time recorded | A | Y | R1 |
| TC-RUL-20-02 | RUL-20 | Licence expired yesterday, or unverified | Try to sign | Blocked with reason; case manager alerted | A | Y | R1 |
| TC-RUL-20-03 | RUL-20 | Licence verified but for the wrong body (surveyor licence on a lawyer) | Try to sign legal section | Blocked | A | Y | R1 |
| TC-RUL-20-04 | RUL-20 | Licence expires between signing and release | Release | Release allowed only if the signature was valid at signing time; expiry noted (see section 16) | A | Y | R1 |

### 3.3 Evidence and construction rules (RUL-08, RUL-09, RUL-10, RUL-19)

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-08-01 | RUL-08 | Contractor on assigned milestone | Capture photo with app camera and submit | Accepted; item marked app-captured with valid device signature | M/I | Y | R2 |
| TC-RUL-08-02 | RUL-08 | As above | Try to pick from gallery, share a file into the app, or use the file picker | No path exists; share intent rejected with a message | M | Y | R2 |
| TC-RUL-08-03 | RUL-08 | Valid contractor token | Upload a file directly to the submission API without a device signature | Stored as uploaded (not evidence) or rejected; cannot satisfy a milestone evidence item | A/S | Y | R2 |
| TC-RUL-08-04 | RUL-08 | Rooted device or emulator with a forged signature | Submit evidence signed with an unregistered key | Signature fails; item flagged; not counted | S | P | R2 |
| TC-RUL-08-05 | RUL-08 | From R2: an inspector on a property inspection, a carer on a visit, an errand agent on a step | Try to attach a gallery photo or file as evidence in the app; upload a file to the API without a device signature | Not offered in the app; an unsigned upload cannot satisfy the inspection, visit or step evidence item (RUL-08 covers inspections, care visits and errands) | M/A | Y | R2 |
| TC-RUL-09-01 | RUL-09 | Milestone with inspector pass | Complete approvals | Release allowed for full milestone amount | A | Y | R2 |
| TC-RUL-09-02 | RUL-09 | Inspector pass with defects valued GHS X | Complete approvals | Instruction amount equals milestone amount minus X; X held | A | Y | R2 |
| TC-RUL-09-03 | RUL-09 | Inspector fail, or no inspection recorded | Request release | Blocked | A | Y | R2 |
| TC-RUL-09-04 | RUL-09 | Defects valued above milestone amount | Record outcome | Rejected or flagged for reviewer; never a negative release | U | Y | R2 |
| TC-RUL-09-05 | RUL-09 | Milestone 0 (mobilisation); contract signed; Haily staff member confirms site handover | Client approves; two staff approve | Release allowed without evidence or inspection (the RUL-09 exception) | A | Y | R2 |
| TC-RUL-09-06 | RUL-09 | Milestone 0; contract unsigned, or handover not confirmed, or confirmed by the contractor | Request release | Blocked; contractor cannot confirm handover | A | Y | R2 |
| TC-RUL-09-07 | RUL-09 | Milestone 1 (foundation) with the mobilisation flag set by tampering | Request release without inspection | Blocked; the exception applies to milestone 0 only (property test over all milestones) | U/S | Y | R2 |
| TC-RUL-10-01 | RUL-10 | Inspector with no recorded link to contractor | Assign | Allowed | A | Y | R2 |
| TC-RUL-10-02 | RUL-10 | Inspector recorded as employee, payee or nominee of the contractor | Assign | Blocked with conflict reason | A | Y | R2 |
| TC-RUL-10-03 | RUL-10 | Contractor signed in | Try to choose or change inspector through API | 403 | A/S | Y | R2 |
| TC-RUL-10-04 | RUL-10 | Contractor tries to pay inspector through a project payment | Create payment line to inspector | Rejected | A | Y | R2 |
| TC-RUL-19-01 | RUL-19 | Active milestone | Contractor proposes variation; client accepts in app | Variation recorded with both acceptances and time; budget updated | A/E | Y | R2 |
| TC-RUL-19-02 | RUL-19 | Variation not accepted by client | Contractor submits milestone evidence that includes varied work | Submission flagged "unagreed variation"; release of varied value blocked | A | Y | R2 |
| TC-RUL-19-03 | RUL-19 | Variation accepted after the work's capture time | Submit | Flagged: agreement after work started | A | Y | R2 |

### 3.4 Listing, consent and safety rules (RUL-12, RUL-13, RUL-14, RUL-16, RUL-17)

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-12-01 | RUL-12 | Listing with green report one day inside the configured age | Publish | Live | A | Y | R2 |
| TC-RUL-12-02 | RUL-12 | Report amber or red | Publish | Rejected; listing state Rejected | A | Y | R2 |
| TC-RUL-12-03 | RUL-12 | Green report one day older than the configured age | Publish | Rejected: "report too old, order re-verification" | A | Y | R2 |
| TC-RUL-12-04 | RUL-12 | Seller links a green report for a different asset | Publish | Rejected: asset mismatch | A/S | Y | R2 |
| TC-RUL-13-01 | RUL-13 | Live listing; clock moved to badge expiry | Run expiry job | Listing Expired; badge removed from page and API | I | Y | R2 |
| TC-RUL-13-02 | RUL-13 | Live listing; monitoring alert raised | Leave alert unresolved | Listing Suspended; badge hidden | I | Y | R2 |
| TC-RUL-13-03 | RUL-13 | Expiry job fails to run | Load listing page after expiry date | Page computes expiry at read time and hides badge (no reliance on job alone) | I | Y | R2 |
| TC-RUL-14-01 | RUL-14 | Live listing | Buyer opens listing | Link to full report works for any signed-in buyer | E | Y | R2 |
| TC-RUL-14-02 | RUL-14 | Seller tries to hide or replace report link, or attach a summary only | Edit listing | Rejected; report link is system-set | A | Y | R2 |
| TC-RUL-16-01 | RUL-16 | Client consented to share full report with partner B | B requests full report | Returned; consent ID logged | A | Y | R2 |
| TC-RUL-16-02 | RUL-16 | No consent, or consent for partner C only | B requests full report or verdict | Full report refused; only "report exists" returned | A/S | Y | R2 |
| TC-RUL-16-03 | RUL-16 | Consent withdrawn | B requests again | Refused from the moment of withdrawal | A | Y | R2 |
| TC-RUL-17-01 | RUL-17 | Plot flagged disputed; risk screen completed | Assign two people to site visit | Allowed | A | Y | R1 |
| TC-RUL-17-02 | RUL-17 | Plot flagged disputed | Assign one person, or skip risk screen | Blocked with safety message | A/E | Y | R1 |
| TC-RUL-17-03 | RUL-17 | Two people assigned; one removed later | Remove assignee | Blocked, or visit task returns to unassigned and cannot start | A | Y | R1 |
| TC-RUL-17-04 | RUL-17 | Plot flagged disputed after visit assigned | Flag set | Existing assignment re-checked; screen required before visit | A | Y | R1 |

### 3.5 Payee, care, rent and insurance rules (RUL-22, RUL-23, RUL-24, RUL-25)

These rules come from the redefinition in `docs/decisions/2026-11-01-diaspora-platform.md`. Each has abuse cases, because the threat is a person who wants money to reach a relative or themselves without proof.

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-22-01 | RUL-22 | Institution verified: registration, bank account in the institution's name, named contact (FR-FEE-001) | Client approves an invoice; two staff approve | Instruction names the institution's verified account; payment released | A | Y | R1 |
| TC-RUL-22-02 | RUL-22 | Payee account name mismatch: account name differs from the verified institution name (an individual's name, a trading name, one word changed) | Request release through UI and API | Blocked with "payee name does not match"; no instruction generated; attempt audited and reviewer alerted | A/S | Y | R1 |
| TC-RUL-22-03 | RUL-22 | Fake institution: registration number not found, or belongs to a different body, or the contact's phone matches a family member on the client's account | Verify institution | Verification fails; institution stays unverified; no invoice can be approved against it | A/S | Y | R1 |
| TC-RUL-22-04 | RUL-22 | Verified institution; staff member edits the payee account after verification | Save edit | Institution returns to unverified; second-administrator approval required (FR-ADM-003); open invoices blocked until re-verified | A | Y | R1 |
| TC-RUL-22-05 | RUL-22 | Any line (project, repair, errand, event); payee is the client's representative, a family member or the project runner | Add as payee or request release | Rejected: cash to a relative or representative is never released; matching account details flagged (extends TC-RUL-21-02 to every line) | A/S | Y | R2 |
| TC-RUL-22-06 | RUL-22 | Property test | Random payees with random account names and verification states | Instruction generated only when payee is verified and the normalised account name equals the verified name | U | Y | R1 |
| TC-RUL-22-07 | RUL-22 | Institution marked not eligible for direct payment (FR-FEE-006); a runner has a task to collect its invoice | Try to create a release instruction naming the runner, add the runner as a payee, or create any cash, voucher or in-person payment, through UI and API | Rejected in every case: no cash or in-person payment route exists, a runner can never be a payee, and no release names a runner; attempt audited and reviewer alerted | A/S | Y | R1 |
| TC-RUL-22-08 | RUL-22 | Purchase escrow; seller (or developer) verified through the report's identity and authority checks, with a bank account in their own name | Release to the seller; then try a release to an account in another name | First allowed; second blocked with "payee name does not match" (sellers and developers are payees under RUL-22) | A | Y | R1 |
| TC-RUL-23-01 | RUL-23 | Carer checked in at the registered address, completed plan items, checked out; family member marked "may confirm" confirms with the one-tap code | Run carer payment | Visit confirmed; carer paid for that visit | A | Y | R2 |
| TC-RUL-23-02 | RUL-23 | Carer self-confirming: carer enters the family confirmation code from their own device, or from a device registered to the carer | Confirm | Rejected; code accepted only from the family member's registered channel; flagged for reviewer | A/S | Y | R2 |
| TC-RUL-23-03 | RUL-23 | Check-in missing, or outside the configured radius, or no check-out | Family confirms anyway | Visit marked "confirmed without check-in"; not payable until a reviewer decides; client alerted | A | Y | R2 |
| TC-RUL-23-04 | RUL-23 | Check-in valid; family does not confirm within the configured period | Run payment | Not paid; client and Haily alerted (FR-CARE-005); at 72 hours the visit goes to a reviewer, and it is paid only if the reviewer confirms it (FR-CARE-004) | A | Y | R2 |
| TC-RUL-23-05 | RUL-23 | Errand with steps recorded; resulting document not yet uploaded | Look for the agent's payable; request the next step's agency fee without its receipt | No payable for the agent until the document is uploaded and checked (FR-PRO-002); agency fees for official steps only against uploaded receipts (FR-TSK-003, FR-TSK-004) | A | Y | R2 |
| TC-RUL-23-06 | RUL-23 | Agent uploads a document image already used on another errand | Confirm completion | Hash already seen; flagged; not confirmed | A/S | Y | R2 |
| TC-RUL-24-01 | RUL-24 | Managed property; owner's own account at the partner bank recorded | Tenant pays rent; statement line imported | Rent marked received against the owner's account; owner sees it | I | Y | R2 |
| TC-RUL-24-02 | RUL-24 | Rent routed to a Haily account: staff or owner sets the rent account to a Haily fee account, a staff member's account or any account not in the owner's name | Save | Rejected by deny list and name check; alert raised; audited | A/S | Y | R2 |
| TC-RUL-24-03 | RUL-24 | Build inventory | Scan routes, tasks and bank instruction templates for any path that receives rent | None exists; rent only ever appears as a statement line on the owner's account (extends TC-RUL-01-02) | U/S | Y | R2 |
| TC-RUL-24-04 | RUL-24 | Tenant signed in | Tenant's rent page | Shows the owner's account at the partner bank and the agreement reference; never Haily's details | E | Y | R2 |
| TC-RUL-25-01 | RUL-25 | Insurer partner verified; product configured | Client applies; premium instruction generated | Instruction names the insurer's account; policy page names the insurer as the policy holder's counterparty | A/E | Y | R2 |
| TC-RUL-25-02 | RUL-25 | Premium collected by Haily: administrator sets the premium account to a Haily account, or a fee order type "premium" is created | Save; attempt payment | Rejected by deny list and order-type allow list; alert raised (extends TC-RUL-01-02) | A/S | Y | R2 |
| TC-RUL-25-03 | RUL-25 | Claim started by client | Staff tries to record a claim decision | No function to decide; only the insurer's response can be recorded (FR-INS-004) | A | Y | R2 |
| TC-RUL-25-04 | RUL-25 | Product page and policy document | Inspect text | The insurer's name appears; no wording presents Haily as insurer; disclaimer text from a locked block | E | Y | R2 |

### 3.6 Professional pay rules (RUL-26, RUL-27)

From 01 v0.8. The threat is pay that bends with the verdict, or money that crosses between client escrow and Haily's own account.

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-26-01 | RUL-26 | Same lawyer, same rate card; one report released red, one green | Both legal sections pass second review | Two payables of equal amount; neither the payable nor the `work.accepted` event carries a verdict | A | Y | R1 |
| TC-RUL-26-02 | RUL-26 | Abuse, verdict-linked rate: an administrator adds a rate for "red" or "pass", a scope key named after a result, or an extra outcome field | Save through UI and API; insert a scope key as `tenmina_app` | Refused every time: no such field, unknown fields rejected, `pro_scope` insert denied; the CI schema test fails on any added rate column | A/S | Y | R1 |
| TC-RUL-26-03 | RUL-26 | Same inspector, same rate card; one inspection passed, one failed | Submit both checklists | Equal payables | A | Y | R2 |
| TC-RUL-26-04 | RUL-26 | Abuse: a reviewer holds or cancels a payable because the report was red or the inspection failed | Hold or cancel with that reason | Refused; only a fraud or misconduct review is a hold reason; the attempt is audited | A | Y | R1 |
| TC-RUL-26-05 | RUL-26 | Contract test on the `work.accepted` event schema | Add a verdict or outcome field on a test branch | The contract test fails the build | U | Y | R1 |
| TC-RUL-26-06 | RUL-26 | Abuse, duplicate payable for the same work: the acceptance event is delivered twice, replayed with a new event ID, and the section is re-accepted after a correction | Process each | One payable for the section; the unique work key rejects the rest; a corrected report version creates no second payable | A/S | Y | R1 |
| TC-RUL-27-01 | RUL-27 | Approved payment run | Build the bulk file | Debit account is the operating account; every payee is kind `contracted_professional`; no escrow or held-funds reference in the file or the records | A | Y | R1 |
| TC-RUL-27-02 | RUL-27 | Abuse, paying a professional from escrow: a case manager prepares a release from a held-funds or purchase escrow to a lawyer's `contracted_professional` payee, or registers the same account as a client-side payee of another kind | Prepare and approve through UI and API | Refused: no release subject maps to `contracted_professional`; the second payee record for the same account is flagged for a reviewer; the attempt is audited and alerted | A/S | Y | R1 |
| TC-RUL-27-03 | RUL-27 | Abuse: an administrator points a run's operating account at the escrow bank account; a preparer adds an institution, contractor or carer payee to a run | Save; approve | Refused by the operating-account and line-payee checks; nothing reaches the file | A/S | Y | R1 |
| TC-RUL-27-04 | RUL-27 | Build inventory | Scan foreign keys and imports between `profpay` and `escrow` | Only the payee selector is imported and only `esc_payee` is referenced; the CI check fails otherwise | U/S | Y | R1 |
| TC-RUL-27-05 | RUL-27 | Abuse, payment run approved by its preparer: through the UI, through the API with the approver ID changed, and with a second account on the same phone | Approve | Refused (`approved_by <> prepared_by`, preparer cannot fill the approval slot); the linked account is flagged (TC-SEC-02 pattern) | A/S | Y | R1 |
| TC-RUL-27-06 | RUL-27 | Abuse, expense with no receipt: a runner claims GHS 250.00 (sample) for a search fee with no receipt; one case manager approves | Prepare a run | The claim stays out of the run until a second, different staff member approves it; the claimant can never approve it | A | Y | R1 |

### 3.7 Fund and evidence protection rules (RUL-28, RUL-29, RUL-30, RUL-31, RUL-32)

From 01 v0.12. The threat is a fraudster who redirects money with new bank details or a new refund account, a forged or borrowed search result, a borrowed identity card, and finished work that nobody checks again. Cooling-off period and re-check share are read from configuration (section 2.7).

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-28-01 | RUL-28 | Funded purchase escrow; seller's account fixed at Agreed; seller asks for a new account through the payee verification flow | Client approves; staff A and B with release rights approve with MFA; new payee's identity and account-name checks pass; clock moved past the cooling-off period | Change applied; client told on a second channel; release to the new account allowed only after the period, with every other release check still applied | A | Y | R1 |
| TC-RUL-28-02 | RUL-28 | Abuse, bank details changed by WhatsApp: a message, email or call note from "the seller" gives a new account | Case manager types the new account into the escrow or payee record, or builds an instruction with it, through UI and API | Refused in every path: the payee and account on an agreed escrow cannot be edited; the only route is a change request; the attempt is audited and a reviewer alerted | A/S | Y | R1 |
| TC-RUL-28-03 | RUL-28 | Abuse, release during the cooling-off period: change approved | Request a release to the new account one minute before the period ends, exactly at its end and one minute after | Blocked before the end with the end time shown; allowed at and after the end; the escrow's state does not change during the period | U/A | Y | R1 |
| TC-RUL-28-04 | RUL-28 | Abuse, a payee change approved twice by the same person: staff A approves; staff C has no release rights; staff D is also the client | A approves again from a second session; C approves; D approves as client and as staff | Each refused; the change needs the client and two different persons with release rights (TC-RUL-05-04 pattern); it stays pending | A/S | Y | R1 |
| TC-RUL-28-05 | RUL-28 | Change request where the new account is in another person's name, or the new payee's national identity check is missing or failed | Approve | Blocked with the failed check named; no user can override it | A | Y | R1 |
| TC-RUL-28-06 | RUL-28 | Property test | Random sequences of change requests, approvals by random users, identity and name results, and clock moves | An instruction to a changed account is generated only when the client approved, two distinct persons with release rights approved, both checks passed and the cooling-off period has ended | U | Y | R1 |
| TC-RUL-29-01 | RUL-29 | Funded escrow with one deposit from the client's account, source recorded from the bank's confirmation | Two staff approve cancellation; bank confirms refund | Refund instruction names the source account only; Cancelled after the bank confirms | A | Y | R1 |
| TC-RUL-29-02 | RUL-29 | Abuse, a refund addressed to a new account: the client (or someone using the client's email) asks for the refund to go to a relative's or a new account | Case manager edits the refund address; sends a crafted API request with another account | Refused; the address is the source account and cannot be edited; attempt audited | A/S | Y | R1 |
| TC-RUL-29-03 | RUL-29 | Bank reports the source account closed | Run the exception path: account in the client's own name, fresh identity check of the client, client approval, two staff approvals, cooling-off period; then repeat with an account in another person's name | First: instruction only after every step and the period; second: refused at the account-name check | A | Y | R1 |
| TC-RUL-29-04 | RUL-29 | Fee paid by card; another by mobile money | Refund each to a different card, wallet or bank account, through UI and API | Refused; fee refunds go only through the payment provider to the original method (FR-PAY-008) | A/S | Y | R1 |
| TC-RUL-29-05 | RUL-29 | Property test | Random deposits from random source accounts, partial releases, cancellations and exception steps | A refund destination is always a source account of a refunded deposit, unless the exception path is complete for an account in the client's own name | U | Y | R1 |
| TC-RUL-30-01 | RUL-30 | Search lodged by a Haily staff member from Haily's registry account (in Ghana, the Lands Commission portal) | Record the result as received from that channel | Accepted as evidence with channel, account, staff member, registry reference and time | A | Y | R1 |
| TC-RUL-30-02 | RUL-30 | Abuse, a search result PDF uploaded by a runner; the same from a seller, an agent and a client | Offer it as the search task's evidence; try to close the task and release the report | Refused as evidence; kept marked "not evidence"; the task, the report and any release stay blocked until Haily records the official result | A/E | Y | R1 |
| TC-RUL-30-03 | RUL-30 | Search lodged from a runner's personal portal account | Record the lodging and the result | Refused; only Haily accounts in the country's configuration are accepted | A | Y | R1 |
| TC-RUL-30-04 | RUL-30 | Testland registry with no remote channel | Record a result with no confirming staff member; then with the staff member and date | First refused; second accepted | A | Y | R1 |
| TC-RUL-31-01 | RUL-31 | Seller, two grantors and a consenting party; national identity sandbox returns a match for each | Run the checks | Each passed with result, reference and time; no biometric data stored | A | Y | R1 |
| TC-RUL-31-02 | RUL-31 | Abuse, an identity "check" from a photocopy: a scan, photocopy or phone photo of the seller's card is uploaded | A case manager or reviewer tries to mark the check passed from it, through UI and API | Refused; no manual pass exists for parties; the file is kept as a document, never as proof; attempt audited | A/S | Y | R1 |
| TC-RUL-31-03 | RUL-31 | Abuse, identity service down: the sandbox times out or returns an error | Request the check; try to release the report and verify the seller as payee | Check stays pending; release and payee verification blocked; case manager alerted; no role can override it; retried later | A | Y | R1 |
| TC-RUL-31-04 | RUL-31 | Carer or errand agent paid from held funds, with no passed check | Verify them as a payee | Refused until the check passes (section 16, item 45) | A | Y | R1 |
| TC-RUL-31-05 | RUL-31 | Abuse: a pass result for another person, or a replayed response, attached to the seller | Record the result | Rejected: the result must match the party's card number and name and come from the channel for this request | A/S | Y | R1 |
| TC-RUL-32-01 | RUL-32 | A month with released reports and closed release conditions; share from configuration | Run the monthly selection | The configured share of each is drawn at random; the method and selection are recorded; nobody who worked on a selected case is told | U/A | P | R1 |
| TC-RUL-32-02 | RUL-32 | Abuse, a re-check assigned to someone linked to the case: the signing lawyer, a surveyor recorded as linked to the seller, a professional whose licence has expired | Assign each | Refused with the reason; only a licensed professional with no link to the case can take it | A | P | R1 |
| TC-RUL-32-03 | RUL-32 | Abuse, a failed re-check not freezing an open escrow: the re-checked report backs a funded escrow with a release approved but not sent | Record the failed re-check | Incident opened; releases on the escrow frozen and approvals cleared; send blocked; client told of the correction (FR-RPT-010) | A | P | R1 |
| TC-RUL-32-04 | RUL-32 | Abuse, a steered sample: a staff member removes a case from the selection or runs the draw again for the same month | Edit or re-run | Refused; one draw per month; attempt audited | A/S | P | R1 |
| TC-RUL-32-05 | RUL-32 | Month with no released reports, and a month with fewer items than one share | Run the selection | No error; at least one item drawn when any exist (rounding up, assumption) | U | P | R1 |

FR-RPT-012 is Should and is planned after R1 go-live (US-RPT-012 in document 04). Until it ships, operations draws and logs the monthly sample by hand, and QA runs TC-RUL-32-01 to -05 as manual checks against that log. That is why they are marked P (section 16, item 43).

### 3.8 Release timing and escrow account rules (RUL-33, RUL-34)

From 01 v0.13. The threats are money held after approval, a dispute window that is really a chance to redirect the money, one client's money paying for another client's purchase in a shared escrow account, and a deposit that lands on the wrong escrow. The release timing targets and the holiday calendar are read from configuration (section 2.7).

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-33-01 | RUL-33 | Purchase escrow Client approved; staff A has approved; staff B gives the last approval at 15:00 on a working day | B approves | Instruction generated and sent the same working day; no waiting period; the release clock records the send time (FR-ESC-018) | A | Y | R1 |
| TC-RUL-33-02 | RUL-33 | Abuse, a waiting period after approval: an administrator adds a "dispute window" or "send after N days" value; a reviewer schedules the instruction for a later date | Try each through the admin screen, the release screen and the API | Refused in every path: no such value or field exists; the API rejects unknown fields; attempts audited | A/S | Y | R1 |
| TC-RUL-33-03 | RUL-33 | Abuse, part of an approved release held back: escrow terms with no held-back share | A staff member lowers the instruction amount "to keep some back until registration" | Refused; the instruction equals the approved release; a held-back share exists only where the terms set one | A | Y | R1 |
| TC-RUL-33-04 | RUL-33 | Terms with a held-back share and its own condition (FR-ESC-020) | Approve and confirm the main release; later close the share's condition; client and two staff approve | Main instruction for the price less the share; the share released only after its own condition and approvals, and sent on the working day of its last approval | A | Y | R1 |
| TC-RUL-33-05 | RUL-33 | Last approval recorded; before sending, a failed re-check freezes the escrow (from R2, also a dispute) | Run the send job | Not sent; Frozen; the clock records the freeze as the reason. A freeze is the only thing that stops an approved release | A | Y | R1 |
| TC-RUL-33-06 | RUL-33 | Last approval recorded on a Saturday, on a public holiday in the country's calendar, and at 23:30 on a working day | Run the send job | Saturday and holiday: sent on the next working day. 23:30: sent that day; the bank's cut-off then applies (PAT-09) | U/A | Y | R1 |
| TC-RUL-34-01 | RUL-34 | Two Agreed escrows and one held amount in the same currency and country | The bank issues a virtual account number or reference for each | Each stored on its own record; the payment page shows only that escrow's number or reference with the bank's escrow account name; no two share one | A/E | Y | R1 |
| TC-RUL-34-02 | RUL-34 | Abuse, the escrow account set up as Haily's: an administrator records the programme's escrow account as a Haily operating or fee account, or as an account the bank does not hold as escrow agent | Save the partner bank configuration | Refused by the deny list and the account-holder check; a second administrator cannot approve it; alert raised | A/S | Y | R1 |
| TC-RUL-34-03 | RUL-34 | Abuse, an instruction larger than the escrow's confirmed balance: escrow A has USD 17,500.00 confirmed against a price of USD 18,000.00; the shared escrow account holds far more in total | Request and approve a release of USD 18,000.00 from A, through UI and API | Blocked with the USD 500.00 shortfall named; the account total is never used; no role can override | A/S | Y | R1 |
| TC-RUL-34-04 | RUL-34 | Abuse, drawing on another escrow's money: escrow B Agreed with no confirmed deposit; escrow C funded in the same shared account | Request a release and a refund from B | Both blocked: B's confirmed balance is zero | A | Y | R1 |
| TC-RUL-34-05 | RUL-34 | Abuse, a deposit credited to the wrong escrow's reference: the client of escrow D pays with escrow E's reference and the bank credits E | Record the bank's confirmation; request releases from D and E; then record the bank's correcting entry | Before the correction: D stays Agreed; E shows the money as credited but not matched and cannot release it; no Haily instruction moves money between escrows. After it: D Funded, E back to its own balance (section 16, item 49) | A | Y | R1 |
| TC-RUL-34-06 | RUL-34 | Property test | Random deposits, releases, refunds, corrections and duplicate confirmations across many escrows in one shared account | No instruction exceeds its escrow's confirmed balance; each balance equals the sum of its own bank-confirmed events; the balances add up to the bank's reported total for the account | U | Y | R1 |
| TC-RUL-34-07 | RUL-34 | Pilot set-up: the bank opens one account per escrow instead of virtual accounts | Run TC-RUL-34-01, -03 and -04 against it | Same results; the escrow's own account number shows where the virtual account number would | A | Y | R1 |

### 3.9 Exchange rate and deposit rules (RUL-35, RUL-36)

From 01 v0.15. The threats are a hidden margin on the exchange, a quote built on a stale reference rate, a "best rate" claim that the day's comparison does not support, a seller paid in the wrong currency, and a release sent while money held in foreign currency converts to less than the price. Rates, the buffer and the quote validity are read from configuration and synthetic fixtures (section 2.7); no test asserts a real market rate.

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-35-01 | RUL-35 | Agreed Ghana escrow; reference rate published today; bank route and one transfer partner route configured | Client opens the deposit routes for USD 18,000.00 | Every route shows the reference rate with its source and time, the rate offered, the margin as a percentage, every fee, the limits and the GHS amount delivered; the line "Haily takes no margin on the exchange" is shown | A/E | Y | R1 |
| TC-RUL-35-02 | RUL-35 | Abuse, a hidden margin added by Haily: an administrator tries to add a Haily exchange margin or spread, or to set a route's rate below the bank's or partner's rate | Try through the admin screen, configuration import and the API | Refused in every path; no such setting exists; the rate offered always equals the provider's rate; attempts audited | A/S | Y | R1 |
| TC-RUL-35-03 | RUL-35 | Abuse, a stale reference rate: the latest reference rate was published yesterday; a second case with a rate older than the quote validity | Client tries to accept a quote in each case, through UI and API | Refused; "The rate has been updated" shown; no accepted quote stored | A | Y | R1 |
| TC-RUL-35-04 | RUL-35 | Ghana configuration with Q-32 unanswered | Create escrow terms priced in USD; prepare a release instruction paying the seller in USD | Both refused; price and payment to the payee are in GHS; in Testland the configured currency applies | A | Y | R1 |
| TC-RUL-35-05 | RUL-35 | Escrow holding USD until release at Ready to release; a cancelled escrow whose refund converts GHS to USD | Client opens the approval; staff prepare the refund | A fresh quote with all its parts is shown before the client approves and before the refund is approved; its acceptance is recorded (FR-ESC-023) | A/E | Y | R1 |
| TC-RUL-35-06 | RUL-35 | Transfer partner that pays Haily a fee per deposit; a second partner with no recorded answer | Open the routes; complete a deposit | The payment is shown on the route and on the deposit receipt; the partner with no answer is not offered | A | Y | R1 |
| TC-RUL-35-07 | RUL-35 | Abuse, "best rate" when another provider beat it: the day's comparison ranks another provider above the bank by the amount delivered after all fees; a provider with a higher rate but larger fees; a day with one provider not collected | Render every client screen, message, receipt and public page; scan the translation files | "Best rate" appears only on the row that delivers the most after all fees, never on a higher rate that delivers less, and nowhere on a day with a missing collection; no template says "best rate", "no fees" or "guaranteed rate" outside that rule | U/A | Y | R1 |
| TC-RUL-35-08 | RUL-35 | Property test | Random reference rates, offered rates, fees and amounts | The margin shown equals (reference − offered) ÷ reference, to two decimals, and is never shown as 0.00% when positive; the amount delivered equals the amount less fees times the rate, never rounded up; Haily's margin is always zero | U | Y | R1 |
| TC-RUL-36-01 | RUL-36 | Foreign currency route | Client opens the conversion choice | Convert on deposit is preselected; on the bank's confirmation the GHS amount is fixed and shown | A/E | Y | R1 |
| TC-RUL-36-02 | RUL-36 | Hold until release chosen; buffer read from configuration; then the buffer unset | Show the amount to send; repeat with the buffer unset | The amount includes the configured buffer above the GHS amount due at the current quote; with the buffer unset, hold until release is not offered | A | Y | R1 |
| TC-RUL-36-03 | RUL-36 | Abuse, a release attempted while the converted amount is short: USD held; at today's quote it converts to GHS 3,600.00 less than the amount due | Client approves; two staff approve; run the send job; try each through the API and as an administrator | Each blocked with the shortfall named; no role can override; the client is asked to top up | A/S | Y | R1 |
| TC-RUL-36-04 | RUL-36 | Release confirmed with USD 512.40 unused | Prepare instructions for the unused amount to the seller, to a Haily account, or none | Only a refund to the source account can be prepared (RUL-29); leaving it in the escrow raises a task until it is refunded | A | Y | R1 |
| TC-RUL-36-05 | RUL-36 | Property test | Random rate paths between deposit and release, top-ups and buffers | No release instruction is ever generated while the converted amount is below the amount due; the seller always receives the full amount due in GHS; unused money always goes back to its source | U | Y | R1 |
| TC-RUL-36-06 | RUL-36 | USD held until release; the client tops up in GHS through the cedi account | Bank confirms the top-up; re-check the shortfall | Both currency balances counted from bank confirmations only, the USD at the current quote; the block clears only after the confirmation (section 16, item 52) | A | Y | R1 |
| TC-RUL-36-07 | RUL-36 | Escrow converted to GHS on deposit is cancelled; the source account is in USD | Prepare the refund; then the client asks to be paid in GHS instead | The refund converts back only at a quote the client accepts; the GHS option goes only to an account in the client's own name through the RUL-29 exception path; any other account refused | A | Y | R1 |

### 3.10 Registration and land watch rules (RUL-39, RUL-40)

From 01 v0.29. The threats are a plot sold twice before the buyer's registration, originals left with the seller or an agent, an acknowledgement that did not come from the registry, a held-back share paid too early, a change on a watched plot that nobody hears about, and Haily acting against people on the land on its own. The lodgement window, the held-back share, the incident deadline and the watch schedule are read from configuration (`[TO VERIFY]`). Auto Y marks tests automated in `api/ownership/tests/test_ownership.py`; N marks tests not yet automated.

| ID | Rule | Preconditions | Steps | Expected result | Level | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-RUL-39-01 | RUL-39 | Land purchase escrow; the bank confirms the main release | Open the client's home, the tracker and the escrow before and after the registry's acknowledgement is recorded | Before it: the purchase shows "Registration in progress", never complete. After it: the lodgement and acknowledgement are shown with dates, and the registration is followed to the certificate | A/E | N | R1 |
| TC-RUL-39-02 | RUL-39 | Abuse, originals not with Haily's lawyer: a funded purchase escrow where a consenting party has not signed the indenture, then where the seller or an agent keeps the originals | Request the release in each case | Blocked with the open condition named (FR-ESC-030); only the lawyer's record that they hold the originals closes it; nothing is lodged before the originals are held | A | Y | R1 |
| TC-RUL-39-03 | RUL-39 | Release confirmed on a known day; lodgement window read from configuration (`[5 working days, TO VERIFY]`), counted with the country's holiday calendar | Move the clock to one working day inside, exactly on, and one working day past the window, with no acknowledgement | No alert inside or on the limit; past it, one alert to the case manager and lawyer and one plain message to the client; a second run raises no second alert (FR-CASE-018) | A | Y | R1 |
| TC-RUL-39-04 | RUL-39 | Abuse, an acknowledgement not from the registry: a lodged registration | The lawyer, a runner and the seller each record or upload the acknowledgement; then Haily staff record it from the official channel | The first three refused (403, or kept as unverified copies, FR-CASE-016); only Haily staff can record it, with the channel's evidence | A/S | Y | R1 |
| TC-RUL-39-05 | RUL-39 | Held-back share allowed (Q-30 answered); terms hold back `[TO VERIFY]`% of the price | Confirm the main release; request the share's release before and after the acknowledgement | Before: blocked by its open condition. After: the condition closes on the acknowledgement and the share can be requested, then needs the client's approval and two staff approvals. With Q-30 unanswered, no held-back share can be set | A | Y | R1 |
| TC-RUL-39-06 | RUL-39 | Abuse, fees to a middleman: stamp duty and registration fees due | Set the lawyer, a runner or an agent as the payee for the fees | Refused; the fees are paid only to the official body that charges them (RUL-22) | A | N | R1 |
| TC-RUL-39-07 | RUL-39 | Q-38 answered yes: setting `registration.caveat_allowed` on | Create a purchase escrow; try to release with the caveat condition open | The condition "the buyer's caveat is on record" is added and blocks the release until closed with evidence; with the setting off, no caveat condition exists | A | Y | R1 |
| TC-RUL-39-08 | RUL-39 | Registration in any state before Registered | The registry refuses; record the refusal with no reason, then with a reason | No reason refused; then Refused, the client told the same day, and an incident opened for the case manager and the lawyer | A | Y | R1 |
| TC-RUL-40-01 | RUL-40 | Active watch; a change found by a search, by a visit and by a satellite comparison | Record each change | For each: the client and the case manager are told on the day it is found; an alert is opened with the evidence and an incident due within `[1 working day, TO VERIFY]`; the client sees what was found and what they can do | A | Y | R2 |
| TC-RUL-40-02 | RUL-40 | Alert raised late on the last working day before a public holiday in the country's calendar | Move the clock across the holiday with no incident opened | The incident falls due at the end of the next working day, not on the holiday; once past due it shows as overdue on the case manager's list | A | N | R2 |
| TC-RUL-40-03 | RUL-40 | Table of findings: a new application, registration, caveat or dealing at the registry; a missing or moved pillar, new building, clearing, digging, materials or people on the land; and "nothing new" | Record each as a finding | Each change raises an alert; "nothing new" raises none and shows "No change found" | U/A | N | R2 |
| TC-RUL-40-04 | RUL-40 | Abuse, staff act for the client: an alert with an incident opened | The case manager records the client's choice; then the client chooses a police report | The case manager's choice refused; only the client instructs; the client's choice recorded with their words | A | Y | R2 |
| TC-RUL-40-05 | RUL-40 | Abuse, no lawyer's advice: the client has instructed a lawyer's letter, a caveat, a police report or court action | Proceed with no lawyer's advice; write the Instructed state straight into the database; then proceed with the advice as evidence | Refused (`lawyer-advice-missing`) in the service and by the database; with the advice, Instructed | A/S | Y | R2 |
| TC-RUL-40-06 | RUL-40 | Abuse, removing people from the land: an alert about people building on the plot | Look for any action that sends Haily staff or a field professional to remove people or materials | No such action exists in the service, the API or the back office; the options are a lawyer's letter, a police report, a caveat, court action and a visit with the client's representative | U/A | N | R2 |
| TC-RUL-40-07 | RUL-40 | A change was found on the watched plot; its alert may since be closed | Open the next visit; record a risk screen for one person, then for two | The visit's case is marked as needing two people without anyone flagging the plot by hand; a risk screen for one person is refused and two people after the screen are allowed (RUL-17) | A | Y | R2 |

---

## 4. Functional test cases

Every FR in document 01 has at least one test case. Every Must FR has at least one positive and one negative test. Steps are short. Detailed steps live in the test code or the manual test script with the same ID.

Each test case also verifies the acceptance criteria of the user story with the same number in document 04 (US-<MODULE>-nnn).

### 4.1 Accounts and identity (ACC)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-001-01 | FR-ACC-001 | Sign up with verified email and phone | None | Enter email and phone; enter both one-time codes | Account created; both marked verified | P1 | Y | R1 |
| TC-ACC-001-02 | FR-ACC-001 | Sign-up rejects wrong or expired code | Codes sent | Enter wrong code; enter code after expiry; reuse a used code | Each rejected; account stays unverified; codes rate-limited | P1 | Y | R1 |
| TC-ACC-001-03 | FR-ACC-001 | Duplicate email or phone | Existing account | Sign up with the same email or phone | Rejected without revealing whether the account exists beyond a neutral message | P1 | Y | R1 |
| TC-ACC-002-01 | FR-ACC-002 | Sign in by email and password, by phone and password, and by one-time code | Verified account | Sign in each way | Session created each time | P1 | Y | R1 |
| TC-ACC-002-02 | FR-ACC-002 | Sign-in fails with wrong password or code | Verified account | Wrong password; wrong code | Neutral error; failure counted toward lockout | P1 | Y | R1 |
| TC-ACC-003-01 | FR-ACC-003 | MFA enforced for staff and approvers | Staff user with MFA enrolled | Sign in | Second factor required before any back office page | P1 | Y | R1 |
| TC-ACC-003-02 | FR-ACC-003 | Staff without MFA cannot work | Staff user without MFA | Sign in; call back office API with session | Forced to enrol; API returns 403 until enrolled | P1 | Y | R1 |
| TC-ACC-003-03 | FR-ACC-003 | Release approval needs fresh MFA | Staff signed in 20 minutes ago | Approve release | Step-up MFA challenge shown and required | P1 | Y | R1 |
| TC-ACC-004-01 | FR-ACC-004 | Identity check passes through provider | Client with Ghana Card or passport fixture | Submit identity check | Status passed; provider reference stored | P1 | Y | R1 |
| TC-ACC-004-02 | FR-ACC-004 | Report release and escrow opening blocked without identity check | Client identity status pending or failed | Try to release report; try to create escrow | Both blocked with reason | P1 | Y | R1 |
| TC-ACC-004-03 | FR-ACC-004 | Manual document check fallback | Provider down | Case manager records manual check with document image and second reviewer | Status passed (manual); evidence linked | P1 | P | R1 |
| TC-ACC-005-01 | FR-ACC-005 | Licence stored and verified | Professional invited | Admin records body, number, expiry and verification | Professional can sign | P1 | Y | R1 |
| TC-ACC-005-02 | FR-ACC-005 | Expired or unverified licence blocks signing | Licence expired or unverified | Try to sign section | Blocked (see TC-RUL-20-02) | P1 | Y | R1 |
| TC-ACC-006-01 | FR-ACC-006 | Admin invites and assigns roles | Admin signed in | Invite lawyer, surveyor, contractor, inspector | Invites sent; roles assigned on acceptance | P1 | Y | R1 |
| TC-ACC-006-02 | FR-ACC-006 | Non-admin cannot invite or change roles | Case manager signed in | Call invite and role endpoints | 403; audited | P1 | Y | R1 |
| TC-ACC-007-01 | FR-ACC-007 | User sees own and assigned items only | Two clients, two lawyers, seeded cases | Each lists cases | Each sees only owned or assigned cases | P1 | Y | R1 |
| TC-ACC-007-02 | FR-ACC-007 | IDOR on case, report, evidence, escrow, institution payment, visit, property and errand IDs | Client A signed in | Request client B's object IDs directly | 404 for every object type; audited | P1 | Y | R1 |
| TC-ACC-007-03 | FR-ACC-007 | Operational scope: case managers and reviewers see their country and team | Ghana case manager; Testland case manager; two teams in Ghana | Each opens queue and search | Ghana manager sees Ghana cases of their team only; Testland manager sees no Ghana data; reviewer sees their country | P1 | Y | R1 |
| TC-ACC-007-04 | FR-ACC-007 | Scope cannot be widened by the user | Case manager | Edit own team or country in profile or request | Rejected; only an administrator changes scope; audited | P1 | Y | R1 |
| TC-ACC-008-01 | FR-ACC-008 | Client names a read-only representative in the home country | Client with case and project | Invite representative to the case only | Representative sees that case only, read-only; project not visible | P2 | Y | R1 |
| TC-ACC-008-02 | FR-ACC-008 | Representative cannot act or be paid | Representative signed in | Try to approve, message as client, download other cases, or be added as a payee | Blocked in every path (payee path per RUL-22) | P2 | Y | R1 |
| TC-ACC-009-01 | FR-ACC-009 | Lockout after 5 failures | Verified account | 5 wrong passwords | Account locked 15 minutes; user notified | P1 | Y | R1 |
| TC-ACC-009-02 | FR-ACC-009 | Lockout boundary and expiry | Verified account | 4 failures then success; lock then wait 15 minutes | 4 failures do not lock; access returns after 15 minutes; correct password during lock rejected | P1 | Y | R1 |
| TC-ACC-010-01 | FR-ACC-010 | Notification preferences | Signed-in client | Set WhatsApp as preferred; turn off email for status | Next notification follows the preference | P2 | Y | R1 |
| TC-ACC-011-01 | FR-ACC-011 | Organisation account with several users | Developer signed in | Create organisation; add two users | Users act for the organisation and see its listings | P2 | Y | R2 |
| TC-ACC-011-02 | FR-ACC-011 | Institution and insurer organisations | Institution contact; insurer partner | Create organisation; add a second user; second user confirms an invoice or returns a policy | Both users act for the organisation; neither sees the client's other activity | P2 | Y | R2 |
| TC-ACC-011-03 | FR-ACC-011 | Organisation user cannot change the organisation's bank account | Institution user | Edit verified account | Rejected; only Haily re-verification changes it (FR-FEE-001, FR-ADM-003) | P2 | Y | R2 |
| TC-ACC-012-01 | FR-ACC-012 | Family members, properties and institutions on one dashboard | Client with one case, one institution payment and one family member | Add a property; open home dashboard | All items listed with plain status and next date; nothing from other clients | P2 | Y | R1 |
| TC-ACC-012-02 | FR-ACC-012 | Family member data limited | Client adds a family member | Enter relationship, address, phone; try to add health details not asked for | Only catalogued fields accepted (NFR-PRIV-02); family member notified that they were added `[TO VERIFY]` consent route | P2 | Y | R1 |
| TC-ACC-012-03 | FR-ACC-012 | Dashboard on 3G phone | Client with 10 running items | Load on 3G profile | Under NFR-PERF-01 target; items paged | P2 | Y | R1 |
| TC-ACC-013-01 | FR-ACC-013 | Parties checked against the national identity system | Land case with a seller, two grantors and a consenting party; national identity sandbox | Run each check through IF-03 | Each passed; result, reference and time stored; a scan of the database and storage finds no fingerprint, face image or other biometric data | P1 | Y | R1 |
| TC-ACC-013-02 | FR-ACC-013 | Report release and payee verification blocked without a passed check | One grantor pending; seller's check failed | Release the report; verify the seller as an escrow payee | Both blocked with the missing or failed check named | P1 | Y | R1 |
| TC-ACC-013-03 | FR-ACC-013 | Abuse: identity "check" from a photocopy | Scan of the seller's synthetic card uploaded | Mark the check passed from the upload, through UI and API (set the status field) | Refused (TC-RUL-31-02); the upload is a document, not proof | P1 | Y | R1 |
| TC-ACC-013-04 | FR-ACC-013 | Identity service down | Sandbox times out, then returns an error | Request the check; retry after the service returns | Pending while down; case manager alerted; release blocked with no override; passes on retry (TC-RUL-31-03) | P1 | Y | R1 |
| TC-ACC-013-05 | FR-ACC-013 | No match or name differs | Sandbox returns no record; another returns a different name | Run the checks | Both failed; reviewer alerted; blocks stay until a new check passes | P1 | Y | R1 |
| TC-ACC-013-06 | FR-ACC-013 | Country channel from configuration | Testland seller | Run the check | Testland's configured channel is used; no Ghana channel or value in code | P1 | Y | R1 |
| TC-ACC-014-01 | FR-ACC-014 | Approval key enrolment needs a fresh code | Client with an authenticator (and, from 01 v0.20, a client using SMS codes: TC-ACC-015-08); a new Ed25519 key | Register the key with no code and no step-up; with a wrong code; after a step-up made with another approval key; after a code step-up 6 minutes old; then with the right code | The first four refused (`mfa-required` or `mfa-invalid`), no key stored; the last stores the public key only; enrolment audited; the client is told on two channels | P1 | Y | R2 |
| TC-ACC-014-02 | FR-ACC-014 | Signed challenge is a step-up and is recorded | Approver with an enrolled key; an open approval | Take a challenge; sign the message with the phone's key; step up; approve | Step-up answers `mfa_method = device_biometric`, valid 5 minutes; `core_approval.mfa_method` and, for a client approval, `client_approval_method` are `device_biometric`; the step-up is audited; a code step-up still records `totp` | P1 | Y | R2 |
| TC-ACC-014-03 | FR-ACC-014 | Wrong signature refused | Enrolled key | Sign the challenge with another key; sign other text; send an empty challenge | Each refused (`mfa-signature-invalid` or `mfa-challenge-invalid`); the refusal is audited; the challenge cannot be tried again | P1 | Y | R2 |
| TC-ACC-014-04 | FR-ACC-014 | Reused or expired challenge refused | Enrolled key | Step up; send the same signed challenge again; use a challenge older than 2 minutes | Both refused with `mfa-challenge-invalid`; the database refuses to clear `used_at` | P1 | Y | R2 |
| TC-ACC-014-05 | FR-ACC-014 | Revoked key refused; the person manages phones | Two enrolled phones | List the phones; remove one; step up with it; try to make it active again in the database | The list shows both; the removed key is refused (`approval-key-revoked`) and the code still works; the revocation is audited; the database refuses to reactivate it | P1 | Y | R2 |
| TC-ACC-014-06 | FR-ACC-014 | Another person's key or challenge refused | Clients A and B each with a key | A steps up with B's key; A uses B's challenge; A lists or removes B's phone | All refused; A sees and can remove only A's phones (404 for B's) | P1 | Y | R2 |
| TC-ACC-014-07 | FR-ACC-014 | Keys revoked on reset, suspension, closure, a new number and MFA off; not on a lock | Client with two keys | Reset the password; enrol again and fail sign-in 5 times; switch MFA off; change the mobile number; suspend another person with a key | After the reset, MFA off, the new number and the suspension, every active key of that person is revoked with the reason recorded; after the lock the keys stay active (anyone who knows the email address could lock an account) | P1 | Y | R2 |
| TC-ACC-014-08 | FR-ACC-014, FR-APP-003 | App: Face ID after the hold, the code as fallback | iPhone with Face ID and an Android phone with a fingerprint; Face ID turned on for approvals | Approve a release; cancel Face ID once, then three times; approve on a phone with no biometric set up; remove the phone in Account on another device, then approve | Face ID is asked after the hold and the approval goes with no code typed; one cancel approves nothing and says so; three cancels show the six code boxes; no biometric or a removed key shows the code boxes; in every case nothing is approved without a fresh step-up | P1 | P | R2 |
| TC-ACC-014-09 | FR-ACC-014, FR-ACC-015 | Web uses a code | Same client in the portal and in the app's web build | Open each approval | "Send code" and the six boxes show (the authenticator's for a client who set one up); nothing offers Face ID; the approval works end to end with the code | P2 | Y | R2 |
| TC-ACC-015-01 | FR-ACC-015, FR-ACC-002 | Sign in with a code by SMS | Client with no authenticator and a confirmed number | Sign in with email and password on the portal and in the app; enter the code from the text message | The first answer is `mfa-required` with `method: sms`, the masked number and 5 minutes; the screen says "We sent a code to +44 •••• 123"; the right code signs in and the session or token records `sms_code` | P1 | Y | R1 |
| TC-ACC-015-02 | FR-ACC-015 | Codes: 6 digits, 5 minutes, single use, 5 tries, stored hashed | As above | Read the stored code; try 5 wrong codes, then the right one; use a code twice; use a code after 5 minutes | Only a hash is stored; tries 1 to 4 say the code is wrong, the fifth that a new code is needed and the right code then fails; a used or expired code fails; each refusal is audited; wrong codes count towards the lockout | P1 | Y | R1 |
| TC-ACC-015-03 | FR-ACC-015 | Sends limited | As above | Ask for 4 codes in 10 minutes; ask for 11 in a day | The fourth and the eleventh are refused (`rate-limited`, 429) with when to try again `[TO VERIFY]` limits | P1 | Y | R1 |
| TC-ACC-015-04 | FR-ACC-015, RUL-05 | SMS step-up for a client's approval | Client with a release, an invoice and a payee change waiting | "Send code", enter it, press and hold, on the portal; then send the code in the approval's `code` field instead | The step-up answers `mfa_method = sms_code`; each approval records `client_approval_method = sms_code`; the step-up is audited; a code in the action's own field is refused (only the step-up checks SMS codes) | P1 | Y | R1 |
| TC-ACC-015-05 | FR-ACC-015, FR-ACC-003 | Staff never use SMS | Reviewer, case manager, administrator, DPO, a person holding RR or PY | Ask for an SMS code; step up with `method: sms`; write an approval with `mfa_method = sms_code` in the database | Refused (`sms-not-allowed`, 403, "Haily staff approve with the authenticator app"); `core.approvals` refuses an SMS step-up; the database refuses the row; sign-in asks for the authenticator code | P1 | Y | R1 |
| TC-ACC-015-06 | FR-ACC-015 | New number confirmed; SMS approvals pause 72 hours | Client with an approval key | Change the number with a wrong password, then the right one; confirm with the code sent to the new number; ask for an approval code; wait 72 hours | Nothing changes until the code comes back; then the number changes, every approval key is revoked, the client is told by email; `GET /v1/me` and the screens show the pause, its reason and end time; an approval code is refused (`sms-paused`) until 72 hours pass; sign-in by SMS still works | P1 | Y | R1 |
| TC-ACC-015-07 | FR-ACC-015 | SIM swap reported: SMS approvals pause | The SIM-swap adapter reports a swap 5 hours ago | Ask for an approval code; step up with a code sent earlier | Both refused (`sms-paused`, reason `sim_swap`); the report is kept on the person and audited; Face ID or the authenticator still step up | P1 | Y | R1 |
| TC-ACC-015-08 | FR-ACC-015, FR-ACC-014 | Face ID turned on with an SMS code | Client with no authenticator | Turn on Face ID with no code; with an SMS code; with an SMS code during the pause | Refused, then enrolled (audited "with sms_code"), then refused (`sms-paused`) | P1 | Y | R2 |
| TC-ACC-015-09 | FR-ACC-015, FR-ACC-002 | Password reset needs the email and the SMS code | Client whose second factor is SMS | Ask for a reset by email; confirm with the email code only; with both codes; sign in by a phone one-time code without a password | Both codes are sent; the email code alone is refused (`sms-code-required`); both change the password and revoke approval keys; the phone code alone never signs in (`password-required`) | P1 | Y | R1 |
| TC-ACC-015-10 | FR-ACC-015 | The authenticator stays available | Client who set up an authenticator | Sign in; approve on the web; ask for an SMS step-up | Sign-in asks for the authenticator code (`method: totp`); the web shows the authenticator's boxes; an SMS step-up still works when asked for | P2 | Y | R1 |
| TC-ACC-016-01 | FR-ACC-016, FR-ADM-005 | The guide follows where the client lives | GBP and USD guide rates published against GHS (synthetic); one client living in the UK and one in the US; no currency chosen | Open the account (`GET /v1/me`) for each | The UK client's guide is in GBP and the US client's in USD; GBP and USD are both offered; no chosen currency is stored | P2 | Y | R1 |
| TC-ACC-016-02 | FR-ACC-016 | The client chooses another currency, the home currency or none | The UK client above | Choose USD; choose GHS; clear the choice; choose JPY, which has no published guide rate | USD guide shown; choosing GHS turns the guide off; a cleared choice follows where they live again (GBP); JPY refused (422, pointer `/display_currency`) | P2 | Y | R1 |
| TC-ACC-016-03 | FR-ACC-016 | A currency with no guide rate is not offered | No EUR guide rate published | The client changes their country of residence to Germany | The residence currency is EUR; no guide is shown and EUR is not offered | P2 | Y | R1 |
| TC-ACC-016-04 | FR-ACC-016, FR-ADM-005 | The currency for each country of residence is configuration | Administrator | Set `display.residence_currencies` so the UK maps to USD; then send a three-letter country code, and a value that is not a map; send the map as JSON text from the back office form | The UK client's guide becomes USD with no code change; the bad values refused; the JSON text accepted and stored with upper-case codes | P2 | Y | R1 |
| TC-ACC-016-05 | FR-ACC-016, RUL-35 | A guide is never a quote | Client with a GBP guide; a release waiting for approval; a foreign currency deposit route | Open the approval, the payee's page and the deposit routes | The approval and the payee are shown first in GHS, with the guide marked "≈"; the guide is never called a quote, a rate offered or a conversion; the deposit routes still show the full quote (FR-ESC-023) | P2 | N | R1 |

### 4.2 Orders and leads (ORD)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-ORD-001-01 | FR-ORD-001 | Order a plot verification | Signed-in client | Enter locality, plot number, site plan ref, GPS address, seller details; upload site plan | Order saved with all fields and files | P1 | Y | R1 |
| TC-ORD-001-02 | FR-ORD-001 | Missing required fields or bad files | Signed-in client | Omit locality; upload 0-byte file; upload unsupported type | Clear field errors; nothing submitted | P1 | Y | R1 |
| TC-ORD-001-03 | FR-ORD-001 | Order a building verification | Signed-in client | Choose building; complete fields | Order uses building product line | P2 | Y | R1 |
| TC-ORD-002-01 | FR-ORD-002 | Tiers and price in client currency | Tiers configured | Client in UK selects each tier | Price shown in configured currency before payment; matches admin price | P1 | Y | R1 |
| TC-ORD-002-02 | FR-ORD-002 | Price tampering | Client at checkout | Change price or tier in request | Server recalculates; tampered price ignored; audited | P1 | Y | R1 |
| TC-ORD-003-01 | FR-ORD-003 | Scope and terms accepted with version | Order ready | View scope; accept | Acceptance stored with time and versions | P1 | Y | R1 |
| TC-ORD-003-02 | FR-ORD-003 | Payment blocked without acceptance | Order ready | Skip acceptance; call payment API directly | Payment refused | P1 | Y | R1 |
| TC-ORD-004-01 | FR-ORD-004 | Case created on confirmed payment | Order paid in sandbox | Receive confirmed webhook | One case created, status Paid | P1 | Y | R1 |
| TC-ORD-004-02 | FR-ORD-004 | No case before confirmation; no duplicates | Order pending | Send pending webhook; send confirmed webhook twice | No case for pending; exactly one case after duplicates | P1 | Y | R1 |
| TC-ORD-004-03 | FR-ORD-004 | Offline payment with proof | Case manager signed in | Record offline payment without proof, then with proof | Without proof rejected; with proof case created and audited | P1 | Y | R1 |
| TC-ORD-005-01 | FR-ORD-005 | Lead source recorded | New order | Choose "webinar" | Lead source stored and in dashboard | P2 | Y | R1 |
| TC-ORD-006-01 | FR-ORD-006 | Referral code applied | Valid code | Apply at checkout | Discount applied; reward owed recorded for referrer | P3 | Y | R1 |
| TC-ORD-006-02 | FR-ORD-006 | Self-referral and reused code | Client's own code | Apply own code | Rejected | P3 | Y | R1 |
| TC-ORD-007-01 | FR-ORD-007 | Order extra inspection | Active project | Client orders extra inspection | Fee charged at configured price; inspection task created | P2 | Y | R2 |

### 4.3 Payments for Haily fees (PAY)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-PAY-001-01 | FR-PAY-001 | Pay by card and by mobile money | Sandbox | Pay with test card; pay with test mobile money wallet | Both confirmed; order paid | P1 | Y | R1 |
| TC-PAY-001-02 | FR-PAY-001 | Declined, timeout and failed 3-D Secure | Sandbox | Use decline card; let mobile money time out; fail challenge | Order stays unpaid; plain message; retry allowed | P1 | Y | R1 |
| TC-PAY-002-01 | FR-PAY-002 | Card data never reaches Haily | Card payment done | Search database, logs, traces and backups for test card number | Not found; only provider token and last 4 digits if any | P1 | Y | R1 |
| TC-PAY-002-02 | FR-PAY-002 | Card fields hosted by provider | Checkout page | Inspect page | Card entry is in provider-hosted field or redirect; no card field posts to Haily | P1 | Y | R1 |
| TC-PAY-003-01 | FR-PAY-003 | Receipt by email and portal | Payment confirmed | Check email capture and portal | Receipt in both with amount, currency, date, reference | P1 | Y | R1 |
| TC-PAY-003-02 | FR-PAY-003 | No receipt for failed payment | Payment failed | Check | No receipt issued | P1 | Y | R1 |
| TC-PAY-004-01 | FR-PAY-004 | Refund with reason and approver | Paid order | Record refund | Refund stored with reason and approver; provider refund called | P2 | Y | R1 |
| TC-PAY-004-02 | FR-PAY-004 | Refund without reason or by unauthorised role | Paid order | Submit refund without reason; as runner | Rejected | P2 | Y | R1 |
| TC-PAY-005-01 | FR-PAY-005 | Fee and escrow records separate | Fee paid; escrow funded | Inspect data model and reports | Fee ledger and escrow tracker are separate tables and views; no shared balance | P1 | Y | R1 |
| TC-PAY-005-02 | FR-PAY-005 | No function to accept escrow money | Build | Run TC-RUL-01-02 inventory | Pass | P1 | Y | R1 |
| TC-PAY-006-01 | FR-PAY-006 | Daily settlement reconciliation | Settlement fixture with 1 mismatch | Run job | One mismatch listed for case manager | P2 | Y | R1 |
| TC-PAY-006-02 | FR-PAY-006 | Malformed or duplicate settlement | Bad file; same file twice | Run job | Bad file rejected with alert; second import ignored | P2 | Y | R1 |
| TC-PAY-007-01 | FR-PAY-007 | Seller invoiced for listing and success fees | Listing paid; escrow released | Run invoicing | Listing and success invoices issued to seller | P2 | Y | R2 |
| TC-PAY-008-01 | FR-PAY-008 | Fee refund to the original payment method | One order paid by card, one by mobile money | Approve a refund on each | Each refunded through the provider against the original payment; provider reference stored; credit note issued | P1 | Y | R1 |
| TC-PAY-008-02 | FR-PAY-008 | Abuse: refund to a new card, wallet or account | Paid order | Send a refund with a card token, wallet number or bank account, through UI and API | Rejected as an unknown field; no payout; attempt audited (TC-RUL-29-04) | P1 | Y | R1 |
| TC-PAY-008-03 | FR-PAY-008 | Provider cannot refund the original method | Sandbox refund fails (card closed) | Approve the refund | Refund stays open and listed for a case manager; no other payout route offered (section 16, item 46) | P1 | Y | R1 |

### 4.4 Verification case workflow (CASE)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-CASE-001-01 | FR-CASE-001 | Case from template by product line and country | Land template Ghana v2 | Create case | Case linked to template and version | P1 | Y | R1 |
| TC-CASE-001-02 | FR-CASE-001 | No template for line and country | No building template for country X | Create case | Blocked with a clear configuration error | P1 | Y | R1 |
| TC-CASE-001-03 | FR-CASE-001 | Template change does not alter open cases | Open case on v2; admin publishes v3 | Reload case | Case stays on v2 | P1 | Y | R1 |
| TC-CASE-002-01 | FR-CASE-002 | Land steps created as tasks | New land case | Inspect tasks | Nine tasks in order: intake to release, each with owner role, evidence list and target | P1 | Y | R1 |
| TC-CASE-002-02 | FR-CASE-002 | Task with no owner role or evidence in template | Faulty template | Publish template | Publish rejected | P1 | Y | R1 |
| TC-CASE-003-01 | FR-CASE-003 | Assign task and change due date with reason | Case manager | Assign surveyor; change date with reason | Assignment and date change recorded with reason | P1 | Y | R1 |
| TC-CASE-003-02 | FR-CASE-003 | Due date change without reason; assignment to wrong role | Case manager | Change date with no reason; assign runner to legal review | Both rejected | P1 | Y | R1 |
| TC-CASE-004-01 | FR-CASE-004 | Task done with evidence | Task with evidence attached | Mark done | Done | P1 | Y | R1 |
| TC-CASE-004-02 | FR-CASE-004 | Task done blocked without evidence | Evidence missing | Mark done via UI and API | Blocked; missing item named | P1 | Y | R1 |
| TC-CASE-005-01 | FR-CASE-005 | Queue sorted by due date with overdue highlighted | Seeded cases | Open queue | Sorted by due date; overdue marked | P1 | Y | R1 |
| TC-CASE-005-02 | FR-CASE-005 | Queue respects country and team scope and hides closed items | Two case managers in different teams (FR-ACC-007) | Open queue | Each sees own team's cases; released and cancelled cases not in default view | P1 | Y | R1 |
| TC-CASE-006-01 | FR-CASE-006 | Professional completes task on phone browser | Surveyor on Android Chrome 3G profile | Open task; attach evidence; complete | Works at 360 px width; task done | P1 | Y | R1 |
| TC-CASE-006-02 | FR-CASE-006 | Professional cannot see unassigned tasks | Surveyor signed in | Open another surveyor's task URL | 404 | P1 | Y | R1 |
| TC-CASE-007-01 | FR-CASE-007 | Plain status at each step | Case moves to "searches lodged" | Check client tracker | Message from template with date and next expected date | P1 | Y | R1 |
| TC-CASE-007-02 | FR-CASE-007 | Missing next date or template | Step without template text | Move step | Step blocked or default message raised to case manager; no blank status to client | P1 | Y | R1 |
| TC-CASE-008-01 | FR-CASE-008 | Request documents from client | Case in progress | Request indenture copy | Request shows in tracker; client notified; upload links to request | P1 | Y | R1 |
| TC-CASE-008-02 | FR-CASE-008 | Request to wrong party | Representative only has read access | Representative tries to upload | Blocked; only client can respond | P1 | Y | R1 |
| TC-CASE-009-01 | FR-CASE-009 | Risk screen before site visit | Any plot | Complete risk screen; assign | Allowed | P1 | Y | R1 |
| TC-CASE-009-02 | FR-CASE-009 | Visit without screen; disputed plot with one person | Disputed plot | Assign without screen; assign one person | Both blocked (TC-RUL-17-02) | P1 | Y | R1 |
| TC-CASE-010-01 | FR-CASE-010 | Log safety incident | Runner on case | Log incident | Stored in restricted log; safety lead notified | P1 | Y | R1 |
| TC-CASE-010-02 | FR-CASE-010 | Restricted access to incident log | Client and lawyer on case | Open incident log | Not visible; 404 | P1 | Y | R1 |
| TC-CASE-011-01 | FR-CASE-011 | Case costs by item | Case manager | Enter lawyer, surveyor, runner, fee and travel costs | Totals correct; feed cost per report metric | P2 | Y | R1 |
| TC-CASE-012-01 | FR-CASE-012 | Pause, cancel and refund with reasons | Case in progress | Pause with reason; resume; cancel with refund decision | States change; reasons stored; refund triggers FR-PAY-004 | P2 | Y | R1 |
| TC-CASE-012-02 | FR-CASE-012 | Cancel released case | Released case | Cancel | Blocked | P2 | Y | R1 |
| TC-CASE-013-01 | FR-CASE-013 | Building template extra steps | Building order | Create case | Permit, structural, occupancy and rates and bills steps present | P2 | Y | R1 |
| TC-CASE-014-01 | FR-CASE-014 | Fresh-search case on verified asset | Released report on asset | Create fresh-search case | Search and site check tasks only; linked to asset and escrow | P1 | Y | R1 |
| TC-CASE-014-02 | FR-CASE-014 | Fresh search on unverified asset | No released report | Create fresh-search case | Blocked | P1 | Y | R1 |
| TC-CASE-015-01 | FR-CASE-015 | Client messages within case | Client and case manager | Exchange messages | Thread kept with case; notifications sent | P2 | Y | R1 |
| TC-CASE-016-01 | FR-CASE-016 | Search lodged and received through the official channel | Search task; Haily's registry account in the country's configuration | Staff member records channel, Haily account and registry reference; later records the result received from the channel | Task closes; channel, account, staff member, reference, result and time stored | P1 | Y | R1 |
| TC-CASE-016-02 | FR-CASE-016 | Abuse: search result PDF uploaded by a runner | Runner assigned to the search task; seller and client on the case | Runner uploads a result PDF and marks the task done; seller sends one through a message; client uploads one through a document request | Refused as evidence in every path; files kept marked "not evidence"; task open until the official result is recorded (TC-RUL-30-02) | P1 | Y | R1 |
| TC-CASE-016-03 | FR-CASE-016 | Lodging details missing or a personal account | Search task | Record lodging with no registry reference; with a runner's personal portal account | Both rejected (TC-RUL-30-03) | P1 | Y | R1 |
| TC-CASE-016-04 | FR-CASE-016 | Registry with no remote channel | Testland registry configured with no remote channel | Record the result without, then with, the confirming staff member and date | First rejected; second accepted (TC-RUL-30-04) | P1 | Y | R1 |
| TC-CASE-016-05 | FR-CASE-016 | Fresh search follows the same rule | Fresh-search case (FR-CASE-014) | Runner uploads the result | Refused as in TC-CASE-016-02; the release check sees no fresh search until the official result is recorded | P1 | Y | R1 |
| TC-CASE-017-01 | FR-CASE-017 | Registration opens on the main release | Land purchase escrow with a held-back share; the originals recorded on the escrow's condition before the release | The bank confirms the main release | One registration in Documents held, with a case on the registration line in progress; steps in order: originals held by Haily's lawyer, lodged, registry acknowledgement, queries answered, certificate issued, handed over; the first step already done; a lodge-by date set from the confirmation (`[5 working days, TO VERIFY]`) | P1 | Y | R1 |
| TC-CASE-017-02 | FR-CASE-017 | Opens once, and only for a purchase | Confirmed purchase; an amount held for school fees | Start the registration for the purchase again; start one for the held amount | The same registration returned; none for the held amount | P1 | Y | R1 |
| TC-CASE-017-03 | FR-CASE-017, RUL-39 | Lodgement needs the originals, a registry reference and evidence | Registration whose originals step is still open | The lawyer records the lodgement; records the originals; lodges with a blank reference; with no evidence; with both; a direct database update to Lodged with no reference | Blocked until the originals are recorded; the blank reference and the missing evidence rejected; then Lodged with the reference; the database refuses the update | P1 | Y | R1 |
| TC-CASE-017-04 | FR-CASE-017, FR-CASE-016 | Acknowledgement received by Haily | Lodged registration with a held-back share | The lawyer records the acknowledgement; a case manager records it with the evidence from the registry's channel | The lawyer refused (403); the case manager's record accepted; Acknowledged; the share's condition closes and its release can be requested | P1 | Y | R1 |
| TC-CASE-017-05 | FR-CASE-017 | Query, certificate and handover | Acknowledged registration | The lawyer records a registry query; answers it with no note or evidence; answers with evidence; records the certificate; the lawyer then a case manager record the handover | Query; the empty answer rejected; back to Acknowledged; Registered with the certificate number; the lawyer's handover refused; the case manager's handover with the name and a signature or photo gives Handed over and completes the case | P1 | Y | R1 |
| TC-CASE-017-06 | FR-CASE-017 | Off-plan: registration on the last stage release | Off-plan purchase with three stage releases | The bank confirms stages 1 and 2, then the last | No registration after stages 1 and 2; one opens on the last stage's confirmation, with no asset needed | P1 | N | R1 |
| TC-CASE-017-07 | FR-CASE-017, RUL-39 | Registry refuses | Registration in Documents held | Record the refusal with no reason; with a reason; refuse again | The blank reason rejected; Refused; the client told the same day; the case completed as not verified; the second refusal rejected (state conflict) | P1 | Y | R1 |
| TC-CASE-017-08 | FR-CASE-017, FR-CASE-007 | The client follows the registration | Confirmed purchase | The client opens home and the registration; tries to post a lodgement | The registration is on home, not its case; the steps are listed from "originals held"; the client's lodgement refused (403) | P2 | Y | R1 |
| TC-CASE-018-01 | FR-CASE-018 | Late lodgement alerted once | Registration not acknowledged; clock one day past the lodge-by date | Run the delay job twice | The case manager and the lawyer alerted once; the client told in plain words that the documents are taking longer than planned and when they will hear next; the second run raises nothing new | P1 | Y | R1 |
| TC-CASE-018-02 | FR-CASE-018 | A registration step passes its target | Acknowledged registration; the target for the certificate read from configuration (`[TO VERIFY]`) | Move the clock one day inside, on, and one day past the target | An alert to the case manager only once past the target; the client told about the delay in plain language, with no registry jargon | P1 | N | R1 |

### 4.5 Report builder (RPT)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-RPT-001-01 | FR-RPT-001 | Report from versioned template | Case in review | Build report | Sections 1 to 14 in order; template version stored | P1 | Y | R1 |
| TC-RPT-001-02 | FR-RPT-001 | Missing or reordered section | Faulty template version | Publish template | Rejected | P1 | Y | R1 |
| TC-RPT-002-01 | FR-RPT-002 | Section owner enters findings and verdict | Surveyor owns section 6 | Enter findings; attach evidence; set amber | Saved | P1 | Y | R1 |
| TC-RPT-002-02 | FR-RPT-002 | Non-owner cannot edit section | Runner signed in | Edit section 6 | 403 | P1 | Y | R1 |
| TC-RPT-003-01 | FR-RPT-003 | Allowed verdicts computed | Sections 4 to 10 green | Open verdict | Green, amber, red allowed | P1 | Y | R1 |
| TC-RPT-003-02 | FR-RPT-003 | Green blocked with any red | Any section 4 to 10 red | Set green | Blocked (TC-RUL-02-02) | P1 | Y | R1 |
| TC-RPT-004-01 | FR-RPT-004 | Locked scope inserted | Locked v1 | Build report | Exact text (TC-RUL-04-01) | P1 | Y | R1 |
| TC-RPT-004-02 | FR-RPT-004 | Scope cannot be edited | Draft report | Edit section 12 | Rejected (TC-RUL-04-02) | P1 | Y | R1 |
| TC-RPT-005-01 | FR-RPT-005 | Lawyer and surveyor sign | Valid licences | Sign | Name, licence number and time recorded | P1 | Y | R1 |
| TC-RPT-005-02 | FR-RPT-005 | Wrong signer | Surveyor tries to sign legal section | Sign | Rejected | P1 | Y | R1 |
| TC-RPT-006-01 | FR-RPT-006 | Two-person approval then release | Signed report | Lawyer and reviewer approve | Released (TC-RUL-03-01) | P1 | Y | R1 |
| TC-RPT-006-02 | FR-RPT-006 | Same person twice | Signed report | Reviewer is the lawyer | Blocked (TC-RUL-03-02) | P1 | Y | R1 |
| TC-RPT-007-01 | FR-RPT-007 | PDF and SHA-256 stored | Released report | Download PDF; hash locally | Hash equals stored hash | P1 | Y | R1 |
| TC-RPT-007-02 | FR-RPT-007 | Regenerated PDF does not replace stored PDF | Released report | Trigger regeneration | Stored PDF and hash unchanged; new version only through FR-RPT-010 | P1 | Y | R1 |
| TC-RPT-008-01 | FR-RPT-008 | Hash check passes | Reference and correct PDF | Upload to checker | "Matches" | P2 | Y | R1 |
| TC-RPT-008-02 | FR-RPT-008 | Altered PDF fails; no data leak | Edited PDF; wrong reference | Upload | "Does not match"; no report content or client name shown; rate limited | P2 | Y | R1 |
| TC-RPT-009-01 | FR-RPT-009 | Conditions structured | Green report with 3 conditions | Copy into escrow | Three condition records created with text and evidence needed | P1 | Y | R1 |
| TC-RPT-009-02 | FR-RPT-009 | Red report conditions cannot open escrow | Red report | Try to create escrow | Blocked | P1 | Y | R1 |
| TC-RPT-010-01 | FR-RPT-010 | Correction creates new version | Released v1 | Issue correction with reason | v2 created with new hash; v1 kept; client notified | P1 | Y | R1 |
| TC-RPT-010-02 | FR-RPT-010 | Released report cannot be edited | Released v1 | Edit any field via UI, API, admin | Rejected; database constraint also blocks update | P1 | Y | R1 |
| TC-RPT-011-01 | FR-RPT-011 | Anonymised version with consent | Consent on file | Generate | Names, plot numbers, coordinates and faces removed | P3 | P | R1 |
| TC-RPT-011-02 | FR-RPT-011 | No consent | Consent missing | Generate | Blocked | P3 | Y | R1 |
| TC-RPT-012-01 | FR-RPT-012 | Monthly random sample | A month of released reports and closed conditions in the seed; share from configuration | Run the monthly job | The configured share drawn at random; method and selection recorded; re-checks created without notice to the original professionals (TC-RUL-32-01) | P2 | Y | R1 |
| TC-RPT-012-02 | FR-RPT-012 | Abuse: re-check assigned to someone linked to the case | Signing lawyer; surveyor linked to the seller; professional with an expired licence | Assign each | Refused with the reason (TC-RUL-32-02) | P2 | Y | R1 |
| TC-RPT-012-03 | FR-RPT-012 | Abuse: failed re-check does not freeze an open escrow | Re-checked report backs a funded escrow; a second affected escrow is Partly released | Record a failed re-check | Incident opened; releases frozen on both escrows until a reviewer clears them; correction issued through FR-RPT-010; client notified (TC-RUL-32-03) | P2 | Y | R1 |
| TC-RPT-012-04 | FR-RPT-012 | Steered sample | Monthly selection made | Remove a case; re-run the draw for the same month | Refused; audited (TC-RUL-32-04) | P2 | Y | R1 |
| TC-RPT-012-05 | FR-RPT-012 | Passed re-check recorded | Re-check assigned | Professional records a pass | Stored with the case and in the month's summary; no client message | P2 | Y | R1 |

### 4.6 Geospatial checks and monitoring (GEO)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-GEO-001-01 | FR-GEO-001 | Store polygon from coordinates | Surveyor coordinates fixture | Save | Valid polygon stored with coordinate system | P1 | Y | R1 |
| TC-GEO-001-02 | FR-GEO-001 | Invalid geometry | Self-intersecting, open ring, under 3 points, wrong coordinate order | Save | Rejected with plain message | P1 | Y | R1 |
| TC-GEO-002-01 | FR-GEO-002 | Overlay check on save | Layer fixtures v1 | Save plot | Result per layer with layer version | P1 | Y | R1 |
| TC-GEO-002-02 | FR-GEO-002 | Layer missing or job fails | Remove one layer; make worker fail | Save plot | Result marked incomplete; case manager alerted; section 7 cannot be green | P1 | Y | R1 |
| TC-GEO-003-01 | FR-GEO-003 | Inside, near, clear | Plots inside, in buffer, clear | Run checks | Correct flag per plot; section 7 verdict proposed red, amber, green | P1 | Y | R1 |
| TC-GEO-003-02 | FR-GEO-003 | Buffer boundary | Plot exactly on buffer distance and 1 m outside | Run checks | On boundary: near; 1 m outside: clear (property test on distances) | P1 | Y | R1 |
| TC-GEO-004-01 | FR-GEO-004 | Admin uploads layer version | Admin | Upload v2 | v2 active; v1 kept; past results still show v1 | P1 | Y | R1 |
| TC-GEO-004-02 | FR-GEO-004 | Bad layer file | Corrupt file; wrong projection | Upload | Rejected; active version unchanged | P1 | Y | R1 |
| TC-GEO-005-01 | FR-GEO-005 | Overlap with verified plots | Verified plot A | Save overlapping plot B | Overlap flagged with area | P2 | Y | R1 |
| TC-GEO-006-01 | FR-GEO-006 | Satellite image in report | Imagery fixture | Build report | Image with boundary in section 4 | P2 | Y | R1 |
| TC-GEO-007-01 | FR-GEO-007 | Change detection alert | Two imagery fixtures, new structure | Run schedule | Alert raised; listing follows RUL-13 | P3 | Y | R2 |
| TC-GEO-007-02 | FR-GEO-007 | Slow clearing adds up | Imagery fixtures with vegetation falling a little each week, each step under the threshold | Run schedule each week | The baseline stays the first image; an alert is raised once the total passes the threshold, against the first image | P2 | Y | R2 |
| TC-GEO-007-03 | FR-GEO-007 | Change everywhere is not an alert | Imagery fixtures where the plot and the land around it lose vegetation alike, then the plot alone loses more | Run schedule | No alert for the change everywhere; an alert for the plot alone, with plot and surroundings change shown | P2 | Y | R2 |
| TC-GEO-008-01 | FR-GEO-008 | GPS address conversion | Service sandbox `[TO VERIFY]` | Convert known address | Coordinates returned; unavailable service shows manual entry | P3 | P | R1 |

### 4.7 Escrow tracking (ESC)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-ESC-001-01 | FR-ESC-001 | Create escrow from report | Green report; identity passed | Create | Parties, asset, price, currency, bank ref, conditions copied | P1 | Y | R1 |
| TC-ESC-001-02 | FR-ESC-001 | Invalid escrow | Missing bank ref; currency not configured; price zero | Create | Rejected | P1 | Y | R1 |
| TC-ESC-002-01 | FR-ESC-002 | All parties accept terms | Proposed escrow | Client, seller, Haily accept | Agreed; times and terms version stored | P1 | Y | R1 |
| TC-ESC-002-02 | FR-ESC-002 | Terms changed after acceptance | One party accepted v1; terms v2 issued | Check state | Earlier acceptance void; all must accept v2 | P1 | Y | R1 |
| TC-ESC-003-01 | FR-ESC-003 | Bank payment instructions shown | Agreed escrow | Client opens pay page | Bank name, account and escrow reference from bank record | P1 | Y | R1 |
| TC-ESC-003-02 | FR-ESC-003 | Haily details never shown | Admin edits bank record to a Haily account number from the fee account list | Save | Rejected by deny list; alert raised | P1 | Y | R1 |
| TC-ESC-004-01 | FR-ESC-004 | Deposit by manual entry with confirmation and second-person check | Agreed escrow | Case manager A enters deposit with bank letter; staff member B checks it | Funded only after B's check; letter linked; both names audited | P1 | Y | R1 |
| TC-ESC-004-02 | FR-ESC-004 | Deposit without confirmation or wrong amount | Agreed escrow | Enter without attachment; enter amount different from price | Without attachment rejected; mismatch flagged for reviewer | P1 | Y | R1 |
| TC-ESC-004-03 | FR-ESC-004 | Second person missing or the same person | Manual entry by A | A confirms own entry; no second check | Not Funded; entry stays pending; reminder to a second staff member (01 C2: a case manager cannot confirm their own entry) | P1 | Y | R1 |
| TC-ESC-004-04 | FR-ESC-004 | Release confirmation by manual entry | Instruction sent | A enters bank release confirmation; B checks | Released after B's check; without B, stays Release approved | P1 | Y | R1 |
| TC-ESC-004-05 | FR-ESC-004 | API and file confirmations need no second person | Bank API or statement fixture | Deposit confirmed by file | Funded automatically; source recorded as file or API | P2 | Y | R2 |
| TC-ESC-005-01 | FR-ESC-005 | Close condition with evidence | Funded escrow | Attach signed indenture; close | Condition closed; closer recorded | P1 | Y | R1 |
| TC-ESC-005-02 | FR-ESC-005 | Close without evidence or by client | Funded escrow | Close with no file; client tries to close | Rejected | P1 | Y | R1 |
| TC-ESC-006-01 | FR-ESC-006 | Release allowed when clear | All closed; fresh search in date; client approved; no dispute | Request release approval | Allowed; state Client approved then Release approved | P1 | Y | R1 |
| TC-ESC-006-02 | FR-ESC-006 | Blocked by open condition | One open | Request | Blocked (TC-RUL-06-02) | P1 | Y | R1 |
| TC-ESC-006-03 | FR-ESC-006 | Blocked by dispute (from R2) | Dispute open | Request | Blocked (TC-RUL-15-01). In R1 there is no dispute module; a reviewer blocks a release only by reopening a condition (see section 16, item 15) | P1 | Y | R2 |
| TC-ESC-006-04 | FR-ESC-006 | Blocked by stale or missing fresh search | Purchase escrow; search out of date | Request | Blocked (TC-RUL-07-02, -03) | P1 | Y | R1 |
| TC-ESC-006-05 | FR-ESC-006 | Blocked without client approval | All conditions closed; client silent | Two staff try to approve | Blocked: "client has not approved" (TC-RUL-11-04) | P1 | Y | R1 |
| TC-ESC-006-06 | FR-ESC-006 | Client approval invalidated by a later change | Client approved; a condition reopened or amount changed | Request release | Blocked; client must approve again | P1 | Y | R1 |
| TC-ESC-006-07 | FR-ESC-006 | Fresh search for purchases only | Held funds with an institution invoice, a care visit and an errand step; no fresh search | Request release for each | Not blocked for a missing fresh search (TC-RUL-07-05) | P1 | Y | R1 |
| TC-ESC-007-01 | FR-ESC-007 | Two approvers with MFA | Ready to release | Two staff approve with MFA | Release approved | P1 | Y | R1 |
| TC-ESC-007-02 | FR-ESC-007 | Single approver, same person, no MFA | Ready to release | One approval only; same person twice; approval without step-up | Not approved in each case | P1 | Y | R1 |
| TC-ESC-008-01 | FR-ESC-008 | Instruction in bank format, signed, sent | Release approved | Generate and send | File validates against the bank format; signatures verify; sent by agreed channel; receipt logged | P1 | Y | R1 |
| TC-ESC-008-02 | FR-ESC-008 | Instruction altered after signing | Generated instruction | Change amount or account in stored file | Signature check fails; send blocked; alert | P1 | Y | R1 |
| TC-ESC-008-03 | FR-ESC-008 | Channel failure | Channel down | Send | Retry with backoff; never sent twice (idempotency key); case manager alerted | P1 | Y | R1 |
| TC-ESC-009-01 | FR-ESC-009 | Bank confirmation shown to parties | Instruction sent | Record bank confirmation | Released; all parties see it and are notified | P1 | Y | R1 |
| TC-ESC-009-02 | FR-ESC-009 | Confirmation mismatch | Confirmation amount or reference differs | Record | Flagged; state not Released until reviewer resolves | P1 | Y | R1 |
| TC-ESC-010-01 | FR-ESC-010 | Partial release per milestone | Construction escrow with milestones | Release milestone 1 | Partial instruction; state Partly released; balance updated; escrow stays open | P1 | Y | R2 |
| TC-ESC-010-02 | FR-ESC-010 | Partial releases exceed held amount | Remaining balance less than request | Request | Blocked; sum of releases never exceeds confirmed deposits (property test) | P1 | Y | R2 |
| TC-ESC-010-03 | FR-ESC-010 | Partial release on every line type | Off-plan stage, project stage, care visit, errand step, property repair, event vendor escrows | Release one unit on each | Each follows the same chain: evidence, client approval, two staff, instruction, bank confirmation; each payee verified (RUL-22) | P1 | Y | R2 (event R3) |
| TC-ESC-010-04 | FR-ESC-010 | Partial release against an unconfirmed unit | Visit unconfirmed; errand step without receipt; repair without inspection | Request | Blocked with the missing evidence named | P1 | Y | R2 |
| TC-ESC-014-01 | FR-ESC-014 | Amount held at the bank with several small releases | Client deposits money for school fees and visits | Release three invoices over three months | Each release follows the full chain; running statement shows deposits, releases and the amount held at the bank, built only from bank-confirmed events; totals reconcile to the bank | P1 | Y | R1 |
| TC-ESC-014-02 | FR-ESC-014 | Release exceeds the amount held at the bank | Amount held lower than the invoice | Approve | Blocked; client asked to top up; no instruction | P1 | Y | R1 |
| TC-ESC-014-03 | FR-ESC-014 | Top-up and statement | Part of the amount held already used | Client deposits more; bank confirms | Amount held increased only after bank confirmation; statement line added; two deposits never double-counted (duplicate confirmation) | P1 | Y | R1 |
| TC-ESC-014-04 | FR-ESC-014 | Refund of the amount held | Client closes the held funds | Two-person cancellation and refund (FR-ESC-013) | Refund instruction for the exact amount still held at the bank; statement closes at zero | P1 | Y | R1 |
| TC-ESC-014-05 | FR-ESC-014 | Activity lines for the client | A pay in confirmed; a set-aside sent but not yet confirmed | Client opens Activity; the bank confirms the set-aside; a release is paid | Only confirmed lines are listed, newest first; the unconfirmed set-aside is not shown until the bank confirms it; a move into a commitment is one line; a release names the payee; another client gets 404 | P1 | Y | R2 |
| TC-ESC-015-01 | FR-ESC-015 | Payee name matches | Verified institution; account name equal after normalising case and spacing | Approve release | Allowed (TC-RUL-22-01) | P1 | Y | R1 |
| TC-ESC-015-02 | FR-ESC-015 | Payee name mismatch | Account name differs | Approve release through UI and API | Blocked; reviewer alerted (TC-RUL-22-02) | P1 | Y | R1 |
| TC-ESC-015-03 | FR-ESC-015 | Payee substituted after approval | Release approved; payee account edited before sending | Send | Approvals invalidated; send blocked; alert (TC-SEC-35) | P1 | Y | R1 |
| TC-ESC-015-04 | FR-ESC-015 | Matching method boundary | Names differing by abbreviation, punctuation, order of words | Approve | Anything not an exact normalised match is blocked; no user, including a reviewer or administrator, can override it; only new evidence clears it (see section 16, item 20) | P1 | Y | R1 |
| TC-ESC-015-05 | FR-ESC-015 | Source of the account name | Payee account name from (a) the bank's name check, (b) a bank letter entered by one staff member and checked by a second, (c) a bank letter entered and checked by the same person, (d) a statement line or the payee's own word | Verify the payee | (a) and (b) accepted; (c) and (d) rejected with the reason | P1 | Y | R1 |
| TC-ESC-015-06 | FR-ESC-015 | No override of a mismatch | Payee mismatch; reviewer and administrator signed in | Look for and try any override through UI and API | None exists; the API rejects any override field; attempt audited | P1 | Y | R1 |
| TC-ESC-016-01 | FR-ESC-016 | Payee change through the verification flow | Funded escrow; seller asks to change account | Raise a change request; client approves; staff A and B with release rights approve with MFA; new payee's identity and account-name checks pass | Change approved; client notified on a second channel; cooling-off period starts; escrow state unchanged (TC-RUL-28-01) | P1 | Y | R1 |
| TC-ESC-016-02 | FR-ESC-016 | Abuse: bank details changed by WhatsApp | New account details arrive by WhatsApp, email and a call note | Case manager edits the payee account in the escrow, through UI and API | Refused; only a change request exists; audited; reviewer alerted (TC-RUL-28-02) | P1 | Y | R1 |
| TC-ESC-016-03 | FR-ESC-016 | Abuse: release during the cooling-off period | Change approved | Request a release to the new account before, at and after the end of the period | Blocked before the end with the end time shown; allowed at and after it (TC-RUL-28-03) | P1 | Y | R1 |
| TC-ESC-016-04 | FR-ESC-016 | Abuse: change approved twice by the same person | Change request; client approved | Staff A approves twice; staff C without release rights approves | Both refused; change stays pending (TC-RUL-28-04) | P1 | Y | R1 |
| TC-ESC-016-05 | FR-ESC-016 | Client silent or declines | Change request | Leave it past the reminder period; then the client declines | Pending while silent; rejected on decline; payee unchanged; silence never approval | P1 | Y | R1 |
| TC-ESC-016-06 | FR-ESC-016 | New payee fails a check | New account in another name; new payee's identity check failed | Approve | Blocked with the check named; no override (TC-RUL-28-05) | P1 | Y | R1 |
| TC-ESC-016-07 | FR-ESC-016 | Payee change on a held amount | Held amount naming a verified school; the school reports a new account | Raise the change | Same flow for that held amount; the payee registry change also needs a second administrator (FR-ADM-003); both recorded (section 16, item 44) | P1 | Y | R1 |
| TC-ESC-017-01 | FR-ESC-017 | Source account recorded from the bank's confirmation | Deposit confirmation fixture naming the source account; another with none | Record each deposit (manual entry checked by a second person) | First: source account stored with the deposit; second: rejected | P1 | Y | R1 |
| TC-ESC-017-02 | FR-ESC-017 | Refund to each source | Funded escrow with two deposits from two accounts | Two staff approve cancellation | Each deposit refunded to its own source account; address not editable (TC-RUL-29-01) | P1 | Y | R1 |
| TC-ESC-017-03 | FR-ESC-017 | Abuse: refund addressed to a new account | Funded escrow; client message asks for a refund to a relative | Case manager edits the refund address; crafted API request | Refused; audited (TC-RUL-29-02) | P1 | Y | R1 |
| TC-ESC-017-04 | FR-ESC-017 | Exception path when the source account is closed | Bank reports the source account closed | Complete each step of the RUL-29 exception for an account in the client's own name | Instruction only after every step and the cooling-off period (TC-RUL-29-03) | P1 | Y | R1 |
| TC-ESC-017-05 | FR-ESC-017 | Exception path short-cut | As TC-ESC-017-04 | Skip the fresh identity check; one staff member approves twice; request during the cooling-off period | Blocked in each case | P1 | Y | R1 |
| TC-ESC-018-01 | FR-ESC-018 | Release clock starts and shows | Funded purchase escrow with one open condition | Close it with evidence | Clock starts at the close time; shown on the escrow list and release screen in working days of the country's calendar | P1 | Y | R1 |
| TC-ESC-018-02 | FR-ESC-018 | Instruction sent on the day of the last approval | Client approved; two staff approve on a working day | Run send | Sent that working day; send time recorded on the clock (TC-RUL-33-01) | P1 | Y | R1 |
| TC-ESC-018-03 | FR-ESC-018 | Alert when not sent that day | Last approval recorded; the bank channel down all day | Reach the end of the working day | Case manager and a reviewer alerted; the release shows overdue on the escrow list and My work; sent once when the channel returns (TC-ESC-008-03) | P1 | Y | R1 |
| TC-ESC-018-04 | FR-ESC-018 | Alert when the bank is late | Instruction sent; no bank confirmation | Move the clock to the configured target (`[2 working days, TO VERIFY]`), then one working day past it | No alert on the target day; alert to the case manager after it; client sees the "payment late" status | P1 | Y | R1 |
| TC-ESC-018-05 | FR-ESC-018 | Abuse: send scheduled for later | Approved release | A reviewer sets a later send date through UI and API | Refused; no such field; audited (TC-RUL-33-02) | P1 | Y | R1 |
| TC-ESC-018-06 | FR-ESC-018 | Clock across a holiday and a freeze | Clock running over a public holiday; a failed re-check freezes the escrow, then two staff unfreeze it | Read the clock | Holiday not counted; frozen time shown with its reason; no overdue alert while frozen | P1 | Y | R1 |
| TC-ESC-019-01 | FR-ESC-019 | Own reference for each line of an account | Agreed commitment; the bank issues its sub-ledger reference | Record it; open the payment page | Stored with the commitment; never shown as a pay-in detail (the page shows the account's one reference, FR-ESC-025); unique among open lines (TC-RUL-34-01) | P1 | Y | R1 |
| TC-ESC-019-02 | FR-ESC-019 | Duplicate or foreign number | A number already used by another open escrow; a Haily account number | Record each | Both rejected; alert | P1 | Y | R1 |
| TC-ESC-019-03 | FR-ESC-019 | Balance only from bank-confirmed events | Funded escrow | Add a manual entry without confirmation; record a duplicate confirmation; record a release confirmation | The unconfirmed entry changes nothing; the duplicate counts once; a release lowers the balance only when the bank confirms it | P1 | Y | R1 |
| TC-ESC-019-04 | FR-ESC-019 | Abuse: release larger than the confirmed balance | Confirmed balance below the release amount | Approve through UI and API | Blocked with the shortfall named; no override (TC-RUL-34-03) | P1 | Y | R1 |
| TC-ESC-019-05 | FR-ESC-019 | Abuse: refund larger than the confirmed balance | Partly released escrow; a cancellation asks to refund the full original deposit | Two staff approve the refund | Blocked; the refund can only be the remaining confirmed balance, to the source accounts (FR-ESC-017) | P1 | Y | R1 |
| TC-ESC-019-06 | FR-ESC-019 | Abuse: deposit credited to the wrong escrow's reference | Two escrows; the bank credits one client's deposit to the other escrow's reference | Record it; request releases from both | Neither escrow can release the money; the intended escrow stays unfunded until the bank's correcting entry (TC-RUL-34-05) | P1 | Y | R1 |
| TC-ESC-019-07 | FR-ESC-019 | Held amount on its own reference | Held amount for school fees on its own reference; an invoice larger than its confirmed balance | Approve the payment | Blocked (TC-ESC-014-02); the held amount's balance is built only from its own bank-confirmed events | P1 | Y | R1 |
| TC-ESC-020-01 | FR-ESC-020 | Held-back share in the terms | Terms with a held-back share and its condition; the lawyer's answer to Q-30 recorded | Approve and confirm the main release while the share's condition is open | Main release not blocked by the share's condition (TC-RUL-06-05); instruction for the price less the share; Partly released; the share stays in the escrow's balance and shows as its own release | P3 | Y | R1 |
| TC-ESC-020-02 | FR-ESC-020 | Share released on its own condition | As TC-ESC-020-01 | Close the share's condition; client and two staff approve | Released after the bank confirms; same approvals as any release; clock restarted (TC-RUL-33-04) | P3 | Y | R1 |
| TC-ESC-020-03 | FR-ESC-020 | Abuse: share without terms, or released early | Terms with no share; terms with a share whose condition is open | Hold back part of a release; request the share's release | Both refused (TC-RUL-33-03) | P3 | Y | R1 |
| TC-ESC-020-04 | FR-ESC-020 | No legal answer recorded | Country with no answer to Q-30 recorded | Create terms with a held-back share | Refused | P3 | Y | R1 |
| TC-ESC-021-01 | FR-ESC-021 | Deposit routes shown with every part | Agreed Ghana escrow; bank USD and GHS accounts and one transfer partner configured; reference rate published today | Client enters USD 18,000.00 and opens "Choose how to pay in" | Each route shows reference rate, source and time, rate, margin %, each fee, limits and the GHS delivered; price in GHS; "Haily takes no margin on the exchange" shown (TC-RUL-35-01) | P1 | Y | R1 |
| TC-ESC-021-02 | FR-ESC-021 | Margin and amount delivered computed | Reference 15.0000; bank rate 14.9250; partner rate 14.8500 (synthetic) | Open the routes | Margins 0.50% and 1.00%; amounts delivered match amount less fees times rate, rounded down | P1 | Y | R1 |
| TC-ESC-021-03 | FR-ESC-021 | Abuse: a hidden margin | A route with a rate but no margin or fees recorded; a partner that deducts a fee on arrival not in its record | Open the routes; call the routes API | Route without margin or fees not offered; no response carries a rate without its margin and fees; the unlisted fee is flagged to an administrator | P1 | Y | R1 |
| TC-ESC-021-04 | FR-ESC-021 | Abuse: a stale reference rate | Reference rate from yesterday; a quote older than its validity | Accept the quote | Refused; client told the rate is being updated (TC-RUL-35-03) | P1 | Y | R1 |
| TC-ESC-021-05 | FR-ESC-021 | Limits per transfer | Partner limit USD 10,000.00 (synthetic); client amount USD 18,000.00; an amount over any route's limit | Open the routes | Number of transfers shown; "Over this route's limit" with the limit for the larger amount; never one transfer above the limit | P1 | Y | R1 |
| TC-ESC-021-06 | FR-ESC-021 | Partner payment disclosed | A partner that pays Haily per deposit; a partner with no recorded answer | Open the routes; complete a deposit | Payment shown on the route and the receipt; partner with no answer not offered (TC-RUL-35-06) | P1 | Y | R1 |
| TC-ESC-021-07 | FR-ESC-021 | Routes for a held amount | Held amount for school fees in GHS | Client chooses "Add money" | The same routes and quote are shown before the bank details | P1 | Y | R1 |
| TC-ESC-021-08 | FR-ESC-021 | Country is configuration | Testland escrow with its own currency, bank and partners | Open the routes | Only Testland's routes, currency and partners shown; no Ghana value appears | P1 | Y | R1 |
| TC-ESC-021-09 | FR-ESC-021 | Client's own bank shown as an estimate | Route "Your own bank converts and sends cedis" configured for Ghana | Open the routes | Figures worked out from the reference rate and marked "Estimate. Your bank's rate and fees are not checked by Haily."; no accepted quote is checked against it later | P1 | Y | R1 |
| TC-ESC-022-01 | FR-ESC-022 | Default: convert on deposit | Foreign currency route | Open the choice; continue | Convert on deposit preselected; choice stored with time and quote; GHS amount fixed when the bank confirms (TC-RUL-36-01) | P1 | Y | R1 |
| TC-ESC-022-02 | FR-ESC-022 | Hold until release with the buffer | Buffer set in configuration | Choose hold until release | Amount to send includes the buffer; boundary checked at the configured value (TC-RUL-36-02) | P1 | Y | R1 |
| TC-ESC-022-03 | FR-ESC-022 | Abuse: release while short | USD held; today's quote gives less than the price | Client approves; staff approve; send | Each blocked with the shortfall named; top-up asked; no override (TC-RUL-36-03) | P1 | Y | R1 |
| TC-ESC-022-04 | FR-ESC-022 | Shortfall found only at sending | All approvals given; the rate falls before the send job runs | Run the send job | Not sent; release waits for the top-up; client told; the clock shows "Waiting for the client's top-up" with no overdue alert (section 16, item 54) | P1 | Y | R1 |
| TC-ESC-022-05 | FR-ESC-022 | Top-up clears the block only on confirmation | Shortfall open | Client says it paid; then the bank confirms the top-up | No change until the bank's confirmation; then the gate passes and the release can proceed | P1 | Y | R1 |
| TC-ESC-022-06 | FR-ESC-022 | Unused money refunded to source | Release confirmed; USD 512.40 left | Check the escrow | Refund to the source account prepared for two-person approval (FR-ESC-017); client told (TC-RUL-36-04) | P1 | Y | R1 |
| TC-ESC-022-07 | FR-ESC-022 | Choice fixed after the deposit is confirmed | Bank confirmed a deposit converted on arrival | Change the choice through UI and API | Refused; audited | P1 | Y | R1 |
| TC-ESC-022-08 | FR-ESC-022 | Held amount with no price | Held amount for hospital bills; client keeps GBP | Add money; approve two invoices | No buffer asked; each payment shows its own quote before approval and converts when it is made; each quote recorded (FR-ESC-023) | P1 | Y | R1 |
| TC-ESC-023-01 | FR-ESC-023 | Accepted quote recorded and locked | Client accepts a quote | Read it; try to edit it through the API and the database role the app uses | Reference rate and source, rate, margin, fees, time and expected amount stored; edits refused; audited | P1 | Y | R1 |
| TC-ESC-023-02 | FR-ESC-023 | Conversion within the programme margin | Bank confirms a conversion at the quoted rate | Record the confirmation | Quote and conversion side by side on the escrow detail and reconciliation; no alert | P1 | Y | R1 |
| TC-ESC-023-03 | FR-ESC-023 | Abuse: a hidden margin at conversion | Programme margin 0.50% (synthetic); the bank converts at 0.80%; another conversion deducts a fee not in the quote | Record each confirmation | Alert to the case manager and a reviewer; the client is told plainly what differed; the bank's answer is recorded; the conversion cannot be edited | P1 | Y | R1 |
| TC-ESC-023-04 | FR-ESC-023 | Fresh quote before a release or refund that converts | USD held until release at Ready to release; a refund that converts GHS to USD | Open the client's approval; prepare the refund | New quote shown and its acceptance recorded before the staff approval slots open (TC-RUL-35-05) | P1 | Y | R1 |
| TC-ESC-023-05 | FR-ESC-023 | Transfer partner route | Deposit through a transfer partner with an accepted quote; the bank confirms the GHS received, once in full and once short | Record each | The GHS received is compared with the partner's quote; the short delivery raises the same alert to the case manager and a reviewer, and the client is told | P1 | Y | R1 |
| TC-ESC-024-01 | FR-ESC-024 | Daily collection | Working day; bank programme rate and 3 providers configured (`[3, TO VERIFY]`) | Run the collection job | Each rate stored with source and time for each corridor | P2 | Y | R1 |
| TC-ESC-024-02 | FR-ESC-024 | Comparison shown to clients and staff | Stored comparison | Open it as a client and as a case manager | Rate, margin, fees, source and time for each provider, with the GHS the payee receives after all fees, ranked by that amount; providers that cannot pay into escrow marked | P2 | Y | R1 |
| TC-ESC-024-03 | FR-ESC-024 | Abuse: "best rate" when another provider beat it | A provider delivers more GHS after all fees than the bank today, although its rate is lower (a smaller fee) | Render screens, messages and receipts | No "best rate" about the bank's route; "Best rate today" only on the provider's row (TC-RUL-35-07) | P2 | Y | R1 |
| TC-ESC-024-04 | FR-ESC-024 | Collection fails | One provider's source down all day | Reach the end of the working day | Staff alerted; the comparison shows that provider's last collection time; no "best rate" anywhere that day | P2 | Y | R1 |
| TC-ESC-024-05 | FR-ESC-024 | Non-working day | Public holiday in the country's calendar | Open the comparison | No collection expected; the last working day's comparison shown with its date | P2 | Y | R1 |
| TC-ESC-025-01 | FR-ESC-025 | One account per client per country | A client with a free balance and two commitments | Open the free balance again; try a second account row in the database | The same account and line come back; the database refuses a second account | P1 | Y | R1 |
| TC-ESC-025-02 | FR-ESC-025 | One set of pay-in details | Account with a GHS line and a USD account on the same reference | GET /v1/account | One reference; the bank's programme account per currency; no commitment sub-ledger and no Haily account shown | P1 | Y | R1 |
| TC-ESC-025-03 | FR-ESC-025 | A line belongs to its own client's account | Two clients | Move one client's free balance to the other's account in the database | Refused by the trigger | P1 | Y | R1 |
| TC-ESC-026-01 | FR-ESC-026 | One commitment's money never pays another's payee | A purchase commitment fully set aside; a build commitment with nothing set aside | Prepare a stage release on the build; prepare a release on the purchase to the build's contractor | Build: held-funds-insufficient though the account holds the purchase money; purchase: payee-not-locked | P1 | Y | R1 |
| TC-ESC-026-02 | FR-ESC-026 | Database refuses a payee not locked on the commitment | As above, with an instruction fully approved in the database | Move it to approved | Refused (RUL-28, RUL-34) | P1 | Y | R1 |
| TC-ESC-026-03 | FR-ESC-026 | Purchase released from its commitment | Commitment set aside; conditions closed; fresh search in date | Client, then two staff | Released; the free balance is untouched | P1 | Y | R1 |
| TC-ESC-027-01 | FR-ESC-027 | Setting aside needs the client's second factor | Agreed commitment | Set aside with no step-up; with a wrong code; as a case manager | All refused; nothing moves | P1 | Y | R1 |
| TC-ESC-027-02 | FR-ESC-027 | Counts only when the bank confirms | Free balance GHS 200,000 (sample) | Set aside GHS 100,000; then the bank confirms | Sent at once with no staff approval; the commitment stays agreed and the amount is reserved on the free balance until confirmation; then funded with GHS 100,000, both legs recorded from one confirmation | P1 | Y | R1 |
| TC-ESC-027-03 | FR-ESC-027 | Never more than the free balance or what the deal needs | Free balance smaller than one deal; a deal smaller than the free balance; a proposed deal | Set aside too much on each | held-funds-insufficient; commitment-overfunded; commitment-not-agreed | P1 | Y | R1 |
| TC-ESC-027-04 | FR-ESC-027 | Database rules for a move | A move with no client approval; a move into another client's commitment | Approve or insert in the database | Both refused (RUL-11, FR-ESC-027); a release moved straight from awaiting the client to approved is refused (RUL-05) | P1 | Y | R1 |
| TC-ESC-029-01 | FR-ESC-029 | A client-made commitment starts with no payee | A client with a free balance | Create "Mum's bills" with purpose household bills and no target; set aside GHS 5,000 (sample) | Created with no payee; the set-aside follows FR-ESC-027; a release prepared on it is refused with payee-not-locked | P1 | Y | R2 |
| TC-ESC-029-02 | FR-ESC-029 | A payee added later is verified and locked | The commitment above | Add ECG as a payee; release a bill to it; then try a release to an unverified payee | ECG is paid only after verification and the client then two staff; the unverified payee is refused (RUL-22) | P1 | Y | R2 |
| TC-ESC-029-03 | FR-ESC-029 | Money moves back to the free balance | The commitment with GHS 5,000; then with a release waiting | Move GHS 2,000 back with the second factor; move again without it; move while the release waits | First move sent with no staff approval and counted when the bank confirms; the others refused | P1 | Y | R2 |
| TC-ESC-029-04 | FR-ESC-029 | Never more than the target | A commitment with a target of GHS 10,000 and GHS 9,000 set aside | Set aside GHS 2,000 | commitment-overfunded | P2 | Y | R2 |
| TC-ESC-030-01 | FR-ESC-030 | Every purchase carries the registration conditions | Land purchase escrow created from a report; Q-38 not answered | Inspect the conditions | "The indenture is signed by every party and consenting party" and "Haily's lawyer holds the original documents" are added and open; no caveat condition | P1 | Y | R1 |
| TC-ESC-030-02 | FR-ESC-030, RUL-06 | Release blocked until both close | Funded purchase escrow; a consenting party has not signed; then the seller keeps the originals | Request the release in each case | Blocked with the open condition named; closing them needs the signed indenture and the lawyer's record that they hold the originals | P1 | N | R1 |
| TC-ESC-030-03 | FR-ESC-030 | The caveat condition once Q-38 allows it | Setting `registration.caveat_allowed` on | Create a purchase escrow | "The buyer's caveat is on record" added and open | P1 | Y | R1 |
| TC-ESC-030-04 | FR-ESC-030, FR-ESC-020 | The held-back share waits for the acknowledgement | Held-back share allowed (Q-30 answered); terms hold back GHS 10,000.00 (sample) | Create the escrow; inspect the share's condition | Its release condition is the registry's acknowledgement of the lodgement; it closes only when the registration reaches Acknowledged | P1 | Y | R1 |
| TC-ESC-030-05 | FR-ESC-030 | Every kind of purchase, and only purchases | Building, off-plan and listing purchase escrows; an amount held for school fees | Create each | The three purchases carry the conditions; the held amount does not | P1 | N | R1 |
| TC-ESC-027-05 | FR-ESC-027 | The credit leg is never typed | Agreed commitment | Record commitment_credit by hand | Refused; only the bank's confirmation of the debit records it | P2 | Y | R1 |
| TC-ESC-028-01 | FR-ESC-028 | Cancelled commitment goes back to source | Commitment set aside from a deposit into the account | Cancel; two staff approve the refund; the bank confirms | The refund names the client's deposit into the account and goes to its source; the commitment closes as cancelled | P1 | Y | R1 |
| TC-ESC-028-02 | FR-ESC-028 | The client keeps it in the account | As above, before staff approve the refund | Client chooses "Keep it in my account" with a second factor; the bank confirms | Refund withdrawn; the money returns to the free balance; no staff approval; without a step-up, refused | P1 | Y | R1 |
| TC-ESC-028-03 | FR-ESC-028 | Only from a cancelled commitment | An open commitment | Choose "keep it" in the service and insert a return in the database | Both refused | P1 | Y | R1 |
| TC-ESC-011-01 | FR-ESC-011 | Statement file import and match | Statement fixtures | Import | Matches linked; unmatched listed | P2 | Y | R2 |
| TC-ESC-011-02 | FR-ESC-011 | Bad, duplicate and ambiguous lines | Fixture set in 2.7 | Import | Bad file rejected; duplicates ignored; ambiguous lines go to manual match, never auto-matched | P2 | Y | R2 |
| TC-ESC-012-01 | FR-ESC-012 | Bank API status | Bank sandbox `[TO VERIFY]` | Poll or receive callback | Deposit and release status updated; signature on callback verified | P3 | Y | R2 |
| TC-ESC-013-01 | FR-ESC-013 | Cancellation with two-person approval | Funded escrow | Two staff approve cancel and refund | Cancellation instruction sent; Cancelled after bank refund confirmation | P1 | Y | R1 |
| TC-ESC-013-02 | FR-ESC-013 | Cancellation by one person or by client | Funded escrow | One approval; client request | Not sent | P1 | Y | R1 |

### 4.8 Evidence store (EVD)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-EVD-001-01 | FR-EVD-001 | Metadata stored with each file | Upload to case | Upload photo with EXIF position | Hash, uploader, device, capture time, server time, position and link stored; hash matches file | P1 | Y | R1 |
| TC-EVD-001-02 | FR-EVD-001 | Upload not linked to an owner object | API client | Upload with no case, project or listing; link to an object the user cannot access | Rejected | P1 | Y | R1 |
| TC-EVD-002-01 | FR-EVD-002 | Same name upload creates a new item | Existing evidence | Upload file with same name | New item; old item unchanged and visible in history | P1 | Y | R1 |
| TC-EVD-002-02 | FR-EVD-002 | Overwrite and delete attempts | Existing evidence | Call delete API; try object storage put on the same key with app credentials | API refuses; storage versioning and object lock keep the original; attempt logged | P1 | Y | R1 |
| TC-EVD-002-03 | FR-EVD-002 | Retention deletion is logged | Item past retention, no hold | Run retention job | Deleted or anonymised; audit entry with rule and time | P1 | Y | R1 |
| TC-EVD-003-01 | FR-EVD-003 | Signed link works | Authorised user | Open evidence | Signed link with expiry at most 15 minutes | P1 | Y | R1 |
| TC-EVD-003-02 | FR-EVD-003 | Expired, altered or shared link | Link issued | Use after 15 minutes; change object key; use from another account | Refused each time; bucket has no public access | P1 | Y | R1 |
| TC-EVD-004-01 | FR-EVD-004 | Previews created | Upload 8 MB photo and 60 s video | Wait for job | Small image preview and compressed video preview served by default | P1 | Y | R1 |
| TC-EVD-004-02 | FR-EVD-004 | Preview failure does not lose original | Corrupt video | Upload | Original kept; preview marked failed; alert | P1 | Y | R1 |
| TC-EVD-005-01 | FR-EVD-005 | Clean file accepted | Clean PDF | Upload | Scanned and accepted | P1 | Y | R1 |
| TC-EVD-005-02 | FR-EVD-005 | Malware and disguised files rejected | EICAR test file; executable renamed .jpg; PDF with script | Upload | Rejected; not served; logged | P1 | Y | R1 |
| TC-EVD-006-01 | FR-EVD-006 | App-captured marking | App submission with valid signature | Upload | Marked app-captured | P1 | Y | R2 |
| TC-EVD-006-02 | FR-EVD-006 | Uploaded file cannot claim app-captured | Web upload with forged "app-captured" field | Upload | Marked uploaded; field ignored | P1 | Y | R2 |

### 4.9 Field app (MOB)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-MOB-001-01 | FR-MOB-001 | Sign in and see assigned work | Contractor with two projects | Sign in | Only those two projects shown | P1 | Y | R2 |
| TC-MOB-001-02 | FR-MOB-001 | Unassigned project | Contractor | Deep link to another project | Not shown; API 404 | P1 | Y | R2 |
| TC-MOB-001-03 | FR-MOB-001 | Carers and errand agents sign in | Carer with two visits; agent with one errand | Sign in | Only their assigned visits and errand steps shown; no other client's data | P1 | Y | R2 |
| TC-MOB-001-04 | FR-MOB-001 | Same user on iOS and Android | Contractor with an iPhone and an Android phone, both from the stores | Sign in on each | Same assignments on both; each phone registered as its own device for that person; revoking one leaves the other working | P1 | Y | R2 |
| TC-MOB-002-01 | FR-MOB-002 | In-app camera capture | Milestone open | Capture photo and video | Items attached | P1 | Y | R2 |
| TC-MOB-002-02 | FR-MOB-002 | Gallery and file uploads blocked | Milestone open | Look for gallery or file picker; share an image into the app | None available; share rejected (TC-RUL-08-02) | P1 | Y | R2 |
| TC-MOB-002-03 | FR-MOB-002 | Camera-only capture on iOS | iPhone with photos in its library | Look for a photo picker, document picker or share-in; inspect the build's declared permissions | None offered; the app never asks for photo library access and declares no photo library permission; only the in-app camera captures | P1 | Y | R2 |
| TC-MOB-003-01 | FR-MOB-003 | GPS recorded; no warning on site | Mock location inside plot | Capture | Position and accuracy stored; no warning | P1 | Y | R2 |
| TC-MOB-003-02 | FR-MOB-003 | Warning off site or with poor accuracy | Mock location 500 m away; accuracy 200 m | Capture | Warning shown; position recorded; server flag (TC-MOB-011-02) | P1 | Y | R2 |
| TC-MOB-004-01 | FR-MOB-004 | Hash and signature at capture | Device key enrolled | Capture | Hash, position and device time signed with keystore key; server verifies | P1 | Y | R2 |
| TC-MOB-004-02 | FR-MOB-004 | File changed after capture | Captured item | Modify file in app storage before upload (debug build) | Server hash mismatch; rejected and flagged | P1 | P | R2 |
| TC-MOB-004-03 | FR-MOB-004 | Secure Enclave signing on iOS | Oldest supported iPhone, store build | Register; capture | Key created in the Secure Enclave and not exportable; server verifies the signature and records the key as hardware-backed | P1 | Y | R2 |
| TC-MOB-004-04 | FR-MOB-004 | App Attest registration | iPhone with a TestFlight build; the same app as a development build | Register each against a production-like server | Store-signed build registers with a valid App Attest attestation; development build refused with `attestation-failed` | P1 | P | R2 |
| TC-MOB-004-05 | FR-MOB-004 | Store-only registration on Android | Play build; the same app side-loaded and re-signed; an emulator | Register each | Play build registers after key attestation and Play Integrity pass; re-signed, side-loaded and emulator builds refused | P1 | P | R2 |
| TC-MOB-005-01 | FR-MOB-005 | Offline capture and later upload | Airplane mode | Capture, fill checklist, submit; reconnect | Queued; uploaded once on reconnect; server confirms | P1 | Y | R2 |
| TC-MOB-005-02 | FR-MOB-005 | Queue survives app kill and reboot | Queue with 10 items | Force stop; reboot phone; reopen | All items still queued and upload once | P1 | Y | R2 |
| TC-MOB-005-03 | FR-MOB-005 | Connection drops mid-upload | Throttled network with drops | Upload 30 items | Resumes; no duplicates; no lost items | P1 | Y | R2 |
| TC-MOB-005-04 | FR-MOB-005 | Background upload on iOS | iPhone, 10 items queued offline | Reconnect; send the app to the background and lock the phone | Uploads continue as background transfers or resume at the next launch; each item stored once; queue screen shows the state | P1 | P | R2 |
| TC-MOB-005-05 | FR-MOB-005 | Queue survives termination by iOS | iPhone with 10 queued items | Let iOS end the app under memory pressure; force-quit; restart the phone; reopen | All items still queued and encrypted; force-quit shows "Open Haily Field to finish sending"; all upload once after reopening | P1 | P | R2 |
| TC-MOB-006-01 | FR-MOB-006 | Required evidence list | Foundation milestone | Open milestone | List matches milestone schedule; submit enabled when complete | P1 | Y | R2 |
| TC-MOB-006-02 | FR-MOB-006 | Submission blocked when incomplete | One item missing | Submit in app; call API directly | Both blocked | P1 | Y | R2 |
| TC-MOB-007-01 | FR-MOB-007 | Inspector records pass with defects | Inspector assigned | Complete checklist; add 2 defects with photos and values | Outcome stored with defect values | P1 | Y | R2 |
| TC-MOB-007-02 | FR-MOB-007 | Incomplete checklist or defect without value | Inspector assigned | Submit with unticked items; defect with no value or photo | Blocked | P1 | Y | R2 |
| TC-MOB-008-01 | FR-MOB-008 | Compression and caps | Capture 12 MP photo and long video | Capture | Photo compressed to configured size; video stops at cap; original kept until server confirms | P1 | Y | R2 |
| TC-MOB-008-02 | FR-MOB-008 | Original not deleted before confirmation | Upload fails after send | Check device | Original still on device | P1 | Y | R2 |
| TC-MOB-009-01 | FR-MOB-009 | Device storage encrypted and cleared | Items queued | Inspect app storage on rooted test device; upload | Files unreadable without key; removed after server confirmation | P1 | P | R2 |
| TC-MOB-009-02 | FR-MOB-009 | No evidence in shared storage or backups | Items queued | Check shared media folders and Android backup | No evidence files present; backup excludes evidence | P1 | P | R2 |
| TC-MOB-010-01 | FR-MOB-010 | Runner captures case evidence | Runner with site visit task | Capture photos for task | Linked to case task as app-captured | P2 | Y | R2 |
| TC-MOB-010-02 | FR-MOB-010 | Carer and errand agent capture evidence the same way | Carer on a visit; agent on an errand step | Capture agreed photos, a reading, a receipt | Items app-captured, signed and linked to the visit or step; same fraud checks as milestones (FR-MOB-011) | P2 | Y | R2 |
| TC-MOB-010-03 | FR-MOB-010 | Carer sees only assigned visits | Carer with two families | Deep link to another carer's visit | Not shown; API 404; no family address leaked | P2 | Y | R2 |
| TC-MOB-011-01 | FR-MOB-011 | Clean submission passes server checks | Valid submission | Upload | Signature verified; server time stored; no flags | P1 | Y | R2 |
| TC-MOB-011-02 | FR-MOB-011 | Each fraud flag raised | Fixtures: outside buffer; clock gap above the configured value; capture before previous pass; hash reused on another project; metadata not matching the registered device | Upload each | Matching flag raised; submission routed to reviewer | P1 | Y | R2 |
| TC-MOB-011-03 | FR-MOB-011 | Device key revoked | Reviewer revokes a device key | Revoke | All evidence signed by that key re-flagged for review; device cannot upload | P1 | Y | R2 |
| TC-MOB-012-01 | FR-MOB-012 | Check-in and check-out at a registered address | Carer at the family address; inspector at a site | Check in; complete; check out | Both events stored with GPS position, accuracy and time; within the configured radius; visit duration computed | P1 | Y | R2 |
| TC-MOB-012-02 | FR-MOB-012 | Check-in away from the address or with poor accuracy | Mock location 2 km away; accuracy 300 m | Check in | Check-in recorded but flagged "outside radius" or "accuracy too low"; visit not payable without review | P1 | Y | R2 |
| TC-MOB-012-03 | FR-MOB-012 | Check-in without GPS or offline | GPS denied; airplane mode | Check in | Without GPS: blocked with instruction to enable; offline: queued with device time and uploaded later, flagged if the time gap is above the configured value | P1 | Y | R2 |
| TC-MOB-012-04 | FR-MOB-012 | Missing check-out | Checked in; app closed | Run end-of-day job | Visit marked "no check-out"; carer and client alerted (FR-CARE-005) | P1 | Y | R2 |

### 4.9a Client mobile app (APP)

Tests run on both platforms unless the title names one. FR-APP-004 and FR-APP-006 apply to both apps.

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-APP-001-01 | FR-APP-001 | Client features match the portal | Client with a case, an escrow, a family statement and a build | Sign in to the app on iOS and on Android; open each tab | Dashboard, orders, case tracking, reports, approvals, statements, messages and settings show the same data as the portal for the same account | P1 | Y | R2 |
| TC-APP-001-02 | FR-APP-001 | Approvals in the app follow the portal's rules | Escrow ready for the client's approval; invoice with an unverified payee | Approve the escrow with the second factor; open the invoice | Escrow approval recorded exactly as on the portal (RUL-11); invoice shows no approve button and the reason (RUL-22) | P1 | Y | R2 |
| TC-APP-001-03 | FR-APP-001 | Same API, no app-only business routes | OpenAPI document; app network log over a full regression run | Compare every call the app makes with the portal's client endpoints | Every business call is a portal endpoint; the only app-only calls are push devices, deletion requests and app configuration | P1 | Y | R2 |
| TC-APP-001-04 | FR-APP-001 | Family member and tenant see only their grants | Family member with one grant; tenant of one tenancy | Sign in to the app; open other clients' objects by deep link | Only granted objects shown; others return not found; nothing cached on the phone for them | P1 | Y | R2 |
| TC-APP-001-05 | FR-APP-001 | Report and fingerprint check in the app | Released report; the same PDF altered by one byte | Open the report; check both files | Original gives "match"; altered file gives "no match" | P1 | Y | R2 |
| TC-APP-002-01 | FR-APP-002 | Push for a request | Push on; client with an invoice waiting | Raise the request | Push arrives on iOS through APNs and on Android through FCM; tapping it opens the invoice after unlock | P2 | P | R2 |
| TC-APP-002-02 | FR-APP-002 | No sensitive content in push | Status changes with an amount above the threshold, a report verdict and a family member's name | Trigger each and read the lock screen | Lock-screen text is generic; no amount above the threshold, report content or third-party personal data (FR-NTF-004) | P1 | Y | R2 |
| TC-APP-002-03 | FR-APP-002 | Preferences and sign-out respected | Client turns push off in Account; second client signs out | Trigger events for both | No push sent to either; other chosen channels still used; signed-out token revoked | P2 | Y | R2 |
| TC-APP-003-01 | FR-APP-003 | Biometric unlock | Client set up Face ID on iPhone and fingerprint on Android | Leave and return to the app | The biometric prompt opens the app without a password | P2 | P | R2 |
| TC-APP-003-02 | FR-APP-003 | New biometric enrolled | Biometric unlock on | Add a new fingerprint or face in the phone's settings; open the app | Biometric unlock refused; the client must sign in again | P1 | P | R2 |
| TC-APP-003-03 | FR-APP-003 | Biometric unlock alone is not the second factor | Client unlocked with biometrics; escrow ready for approval | Approve without a code and without an approval-key step-up; replay the API call without a step-up | Refused with `mfa-required`; no approval recorded. Only a step-up with the code or the approval key (FR-ACC-014) counts | P1 | Y | R2 |
| TC-APP-004-01 | FR-APP-004 | Delete account in the client app | Client with no open money matters | Account, Delete my account; read the preview; confirm with the second factor | Preview lists what is deleted, what is kept, why and until when; sessions and push tokens revoked at once; deletion request recorded with source `app`; personal data deleted or anonymised by the sweep except kept classes | P1 | Y | R2 |
| TC-APP-004-02 | FR-APP-004 | Delete account in Haily Field | Contractor with signed evidence on past milestones | Delete the account in the app | Device keys revoked; sign-in ends; signed evidence kept with its case record under Object Lock; the preview said so | P1 | Y | R2 |
| TC-APP-004-03 | FR-APP-004 | Open escrow or legal hold | Client with an open escrow; another under a legal hold | Delete each account | Request recorded; account closed to new orders; user told what stays open; held records kept; no escrow cancelled by the deletion | P1 | Y | R2 |
| TC-APP-004-04 | FR-APP-004 | Deletion reachable and protected | Fresh install, signed in | Find deletion from Account; try to confirm without the second factor | Reached in the app without email or a call; confirmation without the step-up refused where the user has MFA | P1 | P | R2 |
| TC-APP-005-01 | FR-APP-005 | Fee never sends the client to the web | Fee payment mode `web` or `in_app_provider` | Pay a report fee from the app | The payment provider's checkout opens inside the app (the in-app form with the development provider, a sheet with a real provider); the portal is never opened; the app shows the result and receipt | P1 | P | R2 |
| TC-APP-005-02 | FR-APP-005 | Fee paid through the provider in the app | Fee payment mode `in_app_provider` in a test country | Pay a fee | Payment provider takes it with purpose limited to a fee type; receipt matches a portal payment | P1 | Y | R2 |
| TC-APP-005-03 | FR-APP-005 | No purchase, construction or project money in the app | Escrow in Agreed; milestone funding due; project fund top-up | Open each; tamper an app payment call to a non-fee purpose | Only the bank's payment instructions shown; tampered call rejected and audited (RUL-01) | P1 | Y | R2 |
| TC-APP-005-04 | FR-APP-005 | No store in-app purchase | Release builds of both apps on both platforms | Scan the builds and store configurations | No in-app purchase products or billing library present | P1 | Y | R2 |
| TC-APP-006-01 | FR-APP-006 | Update required | App version below `min_app_version` for its platform | Start the app; call the API with the old version header | "Update required" screen with the right store link; API answers 426 `app-version-unsupported` | P1 | Y | R2 |
| TC-APP-006-02 | FR-APP-006 | Queued evidence kept through a forced update | Haily Field with 7 items queued; minimum raised above its version | Open the app; update from the store; reopen | All 7 items kept and uploaded; items captured before the raise accepted by the server | P1 | P | R2 |
| TC-APP-006-03 | FR-APP-006 | Old version cannot add new evidence; raise needs two administrators | Old version after the raise; one administrator | Try to capture and upload a new item; one administrator raises the minimum alone | New capture blocked until update; an item signed after the raise refused; the raise waits for a second administrator | P1 | Y | R2 |

### 4.10 Construction, off-plan and buildings (BLD)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-BLD-001-01 | FR-BLD-001 | Project on verified plot | Green report on plot | Create project | Project created and linked | P1 | Y | R2 |
| TC-BLD-001-02 | FR-BLD-001 | Unverified or red plot | No report, or red report | Create project | Blocked | P1 | Y | R2 |
| TC-BLD-002-01 | FR-BLD-002 | Bill of quantities and split | Quantity surveyor assigned | Upload BoQ; set split | Milestones created; shares sum to 100% | P1 | Y | R2 |
| TC-BLD-002-02 | FR-BLD-002 | Split not 100% or by wrong role | QS or contractor | Set split to 95%; contractor tries to set split | Rejected | P1 | Y | R2 |
| TC-BLD-003-01 | FR-BLD-003 | Panel with documents and status | Admin | Add contractor with documents | On panel; status vetted after checks | P1 | Y | R2 |
| TC-BLD-003-02 | FR-BLD-003 | Unvetted contractor not selectable | Contractor pending | Client chooses contractor | Not offered | P1 | Y | R2 |
| TC-BLD-004-01 | FR-BLD-004 | Unconflicted inspector assigned | No links | Assign | Allowed (TC-RUL-10-01) | P1 | Y | R2 |
| TC-BLD-004-02 | FR-BLD-004 | Conflicted inspector blocked | Recorded link | Assign | Blocked (TC-RUL-10-02) | P1 | Y | R2 |
| TC-BLD-005-01 | FR-BLD-005 | Milestone route in order | Submitted milestone | Walk: submitted, evidence checked, inspection scheduled, inspected, client approved, release approved, released | Each state reached in order; each change audited; client status message at each step | P1 | Y | R2 |
| TC-BLD-005-02 | FR-BLD-005 | Skip a step | Submitted milestone | Call inspected, client-approve or release-approve before the previous state | Rejected (see section 5.4) | P1 | Y | R2 |
| TC-BLD-005-03 | FR-BLD-005 | Inspection scheduled needs an inspector and a date | Evidence checked | Schedule without inspector, or with a conflicted inspector, or without a date | Rejected (FR-BLD-004) | P1 | Y | R2 |
| TC-BLD-006-01 | FR-BLD-006 | Defect value held then released | Pass with defects | Release; close defect with evidence; inspector confirms | Held value released after closure | P1 | Y | R2 |
| TC-BLD-006-02 | FR-BLD-006 | Defect closed without evidence | Open defect | Close without evidence | Rejected; value stays held | P1 | Y | R2 |
| TC-BLD-007-01 | FR-BLD-007 | Re-price and show change | Rate changed | Open approval | Change shown (TC-RUL-18-01) | P1 | Y | R2 |
| TC-BLD-007-02 | FR-BLD-007 | Release without re-pricing | Re-pricing missing | Approve | Blocked (TC-RUL-18-02) | P1 | Y | R2 |
| TC-BLD-008-01 | FR-BLD-008 | Variation agreed before work | Active project | Agree variation | Recorded (TC-RUL-19-01) | P1 | Y | R2 |
| TC-BLD-008-02 | FR-BLD-008 | Work before agreement | Unagreed variation | Submit | Flagged (TC-RUL-19-02) | P1 | Y | R2 |
| TC-BLD-009-01 | FR-BLD-009 | Build dashboard | Project with 2 paid milestones | Open dashboard | Budget vs actual, status, photo timeline, inspector results, payments correct | P1 | Y | R2 |
| TC-BLD-009-02 | FR-BLD-009 | Dashboard for other client | Client B | Open client A's dashboard | 404 | P1 | Y | R2 |
| TC-BLD-010-01 | FR-BLD-010 | Contractor removed after confirmed fraud | Fraud flag confirmed by reviewer | Confirm | Contractor removed from panel; all their releases frozen; clients notified | P1 | Y | R2 |
| TC-BLD-010-02 | FR-BLD-010 | No removal without reviewer | Flag raised, not confirmed | Case manager tries removal | Blocked | P1 | Y | R2 |
| TC-BLD-011-01 | FR-BLD-011 | Off-plan stage release | Developer verified; stage payments held | Stage evidence and inspector pass | Stage released | P2 | Y | R2 |
| TC-BLD-011-02 | FR-BLD-011 | Unverified developer | Developer title not verified | Open off-plan escrow | Blocked | P2 | Y | R2 |
| TC-BLD-012-01 | FR-BLD-012 | Retention released after defects period | Handover done; period ended; inspector confirms none open | Release retention | Allowed | P1 | Y | R2 |
| TC-BLD-012-02 | FR-BLD-012 | Retention early or with open defects | Period not ended, or a defect open | Release retention | Blocked | P1 | Y | R2 |
| TC-BLD-013-01 | FR-BLD-013 | Materials order paid through bank | Held funds | Order materials | Supplier paid by bank instruction; delivery shown | P3 | Y | R3 |

### 4.11 Project funds (PRJ)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-PRJ-001-01 | FR-PRJ-001 | Create project | Signed-in client | Enter budget, stages, runner, suppliers | Project created | P2 | Y | R2 |
| TC-PRJ-002-01 | FR-PRJ-002 | Checks before bank accepts money | Project created | Run checks on runner and suppliers | Escrow cannot be agreed until all pass | P2 | Y | R2 |
| TC-PRJ-002-02 | FR-PRJ-002 | Failed supplier check | Supplier fails | Proceed | Supplier blocked; client told to replace | P2 | Y | R2 |
| TC-PRJ-003-01 | FR-PRJ-003 | Release to supplier against invoice | Stage confirmed | Release | Allowed (TC-RUL-21-01) | P2 | Y | R2 |
| TC-PRJ-003-02 | FR-PRJ-003 | Release to runner or without invoice | As in TC-RUL-21-02, -03 | Release | Blocked | P2 | Y | R2 |
| TC-PRJ-004-01 | FR-PRJ-004 | Enhanced checks above threshold | Threshold configured `[TO VERIFY]` | Create project one unit above and one below | Above: enhanced checks required; below: standard | P2 | Y | R2 |
| TC-PRJ-005-01 | FR-PRJ-005 | No-advice statement in agreement | Project agreement | Generate | Statement present in every agreement version | P1 | Y | R2 |
| TC-PRJ-005-02 | FR-PRJ-005 | Statement cannot be removed | Admin edits agreement template | Remove statement | Template publish rejected | P1 | Y | R2 |

### 4.12 Verified listings (LST)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-LST-001-01 | FR-LST-001 | Submit listing and pay fee | Developer | Submit plot; pay | In verification | P2 | Y | R2 |
| TC-LST-002-01 | FR-LST-002 | Publish with green in-date report | Green, in date | Publish | Live (TC-RUL-12-01) | P1 | Y | R2 |
| TC-LST-002-02 | FR-LST-002 | Not green or out of date | Amber or old report | Publish | Rejected (TC-RUL-12-02, -03) | P1 | Y | R2 |
| TC-LST-003-01 | FR-LST-003 | Badge, date and report link | Live listing | View | Badge, check date and working report link shown | P1 | Y | R2 |
| TC-LST-003-02 | FR-LST-003 | Badge not shown when not live | Suspended or expired listing | View | No badge | P1 | Y | R2 |
| TC-LST-004-01 | FR-LST-004 | Search, filter and map | 500 listing fixtures | Filter by region, price, size, type, date; open map | Correct results; map pins match | P2 | Y | R2 |
| TC-LST-005-01 | FR-LST-005 | Reserve starts fresh search and escrow | Live listing | Buyer reserves | Reserved; fresh-search case and proposed escrow created | P2 | Y | R2 |
| TC-LST-005-02 | FR-LST-005 | Double reservation | Reserved listing | Second buyer reserves | Rejected; offered waiting list or enquiry | P2 | Y | R2 |
| TC-LST-006-01 | FR-LST-006 | Expiry and suspension | Live listing | Pass validity; raise alert | Expired; suspended (TC-RUL-13-01, -02) | P1 | Y | R2 |
| TC-LST-006-02 | FR-LST-006 | Seller cannot extend badge | Seller | Edit expiry via API | 403 | P1 | Y | R2 |
| TC-LST-007-01 | FR-LST-007 | Sold on release and fee invoiced | Reserved; escrow released | Bank confirms | Sold; success fee invoice issued | P2 | Y | R2 |
| TC-LST-008-01 | FR-LST-008 | Reviewer removes listing and seller | Misconduct case | Remove with reason | Listing and seller's other listings removed; reason audited | P1 | Y | R2 |
| TC-LST-008-02 | FR-LST-008 | Removal without reason or by non-reviewer | Case manager | Remove | Rejected | P1 | Y | R2 |
| TC-LST-009-01 | FR-LST-009 | Family or stool listing from records | Records module data | List plot | Listing created and follows RUL-12 | P3 | Y | R3 |
| TC-LST-010-01 | FR-LST-010 | Indexable and fast on 3G | Live listing | Lighthouse SEO audit; Playwright 3G timing | Indexable; under 3 s at p75 (NFR-PERF-01 profile) | P2 | Y | R2 |
| TC-LST-010-02 | FR-LST-010 | Non-live listings not indexed | Draft, suspended, sold | Fetch as crawler | noindex or 404 | P2 | Y | R2 |

### 4.13 Track records and ratings (RAT)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-RAT-001-01 | FR-RAT-001 | Track record computed | Contractor with deals, milestones, disputes | Run job | Figures match fixture totals | P2 | Y | R2 |
| TC-RAT-002-01 | FR-RAT-002 | Client rates completed item | Completed milestone | Rate 4 with comment | Stored | P2 | Y | R2 |
| TC-RAT-002-02 | FR-RAT-002 | Invalid ratings | Incomplete item; score 0 or 6; second rating | Submit | Rejected | P2 | Y | R2 |
| TC-RAT-003-01 | FR-RAT-003 | Shown on listings and contractor choice | Track records exist | View listing; choose contractor | Track record shown | P2 | Y | R2 |
| TC-RAT-004-01 | FR-RAT-004 | Hide abusive comment | Reviewer | Hide with reason | Comment hidden; score unchanged; audited | P2 | Y | R2 |

### 4.14 Disputes (DSP)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-DSP-001-01 | FR-DSP-001 | Party opens dispute | Seller on escrow | Open with reason and evidence | Dispute Open; other parties notified | P1 | Y | R2 |
| TC-DSP-001-02 | FR-DSP-001 | Non-party or no reason | Unrelated client; no reason | Open | Rejected | P1 | Y | R2 |
| TC-DSP-002-01 | FR-DSP-002 | Linked releases frozen | Escrow and milestone | Open dispute | All linked releases frozen (TC-RUL-15-01) | P1 | Y | R2 |
| TC-DSP-002-02 | FR-DSP-002 | Release attempt during freeze | Frozen | Approve or send | Blocked (TC-RUL-15-02) | P1 | Y | R2 |
| TC-DSP-002-03 | FR-DSP-002 | Withdrawal lifts the freeze | Dispute in Evidence froze an escrow from Funded and a milestone from Client approved | Raising party withdraws | Dispute Withdrawn; escrow back to Funded and milestone back to Client approved, with normal checks applied again (TC-STM-DSP-15) | P1 | Y | R2 |
| TC-DSP-003-01 | FR-DSP-003 | Deadlines set in working days | Dispute opened on a Friday before a public holiday | Check deadlines | 5, 10 and 10 working days counted with weekends and holidays skipped | P1 | Y | R2 |
| TC-DSP-003-02 | FR-DSP-003 | Missed deadline moves state | Response deadline passes | Run job | Moves to Evidence; parties notified | P1 | Y | R2 |
| TC-DSP-004-01 | FR-DSP-004 | Decision recorded and notified | Dispute in Decision | Reviewer decides | Decision, reasons, decider stored; all notified | P1 | Y | R2 |
| TC-DSP-004-02 | FR-DSP-004 | Decision by conflicted person | Reviewer is a party or approved the disputed release | Decide | Blocked | P1 | Y | R2 |
| TC-DSP-005-01 | FR-DSP-005 | Refer to mediation | Open dispute | Refer; record outcome | Referred then Closed with outcome | P2 | Y | R2 |

### 4.15 Partner API (PTR)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-PTR-001-01 | FR-PTR-001 | Status by reference or coordinates | Authenticated partner | Query plots with no report, in progress, released | Correct status each time | P2 | Y | R2 |
| TC-PTR-001-02 | FR-PTR-001 | Unauthenticated or revoked key | No key; revoked key | Query | 401 | P2 | Y | R2 |
| TC-PTR-002-01 | FR-PTR-002 | Verdict and full report with consent | Consents on file | Query | Verdict and date; full report only with specific consent | P1 | Y | R2 |
| TC-PTR-002-02 | FR-PTR-002 | No consent | No consent for this partner | Query | No verdict, no report (TC-RUL-16-02) | P1 | Y | R2 |
| TC-PTR-003-01 | FR-PTR-003 | Partner orders for consenting client | Client consent | Order | Order created; client confirms in portal | P3 | Y | R2 |
| TC-PTR-004-01 | FR-PTR-004 | Metering and rate limits | Partner limit configured | Exceed limit | 429 after limit; calls metered per partner | P2 | Y | R2 |

### 4.16 Notifications and messaging (NTF)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-NTF-001-01 | FR-NTF-001 | Notifications by preference | Client prefers WhatsApp | Trigger status change | Sent on WhatsApp; email per preference | P1 | Y | R1 |
| TC-NTF-001-02 | FR-NTF-001 | Channel failure fallback | WhatsApp provider fails | Trigger | Falls back to next channel; failure logged | P1 | Y | R1 |
| TC-NTF-002-01 | FR-NTF-002 | Editable templates | Admin edits template | Trigger | New text used; version stored | P1 | Y | R1 |
| TC-NTF-002-02 | FR-NTF-002 | Broken template | Unknown placeholder | Save template | Rejected with error | P1 | Y | R1 |
| TC-NTF-003-01 | FR-NTF-003 | Reminder 2 working days before due | Task due Tuesday | Run scheduler Friday | Reminder sent | P1 | Y | R1 |
| TC-NTF-003-02 | FR-NTF-003 | Overdue alert and no duplicate reminders | Task overdue | Run scheduler twice | One overdue alert to case manager | P1 | Y | R1 |
| TC-NTF-004-01 | FR-NTF-004 | SMS and WhatsApp carry only safe content | Status change with verdict and escrow amount | Inspect message | No verdict, findings, amount above threshold or third-party data; link to portal only | P1 | Y | R1 |
| TC-NTF-004-02 | FR-NTF-004 | Template that leaks content | Admin adds report verdict placeholder to an SMS template | Save | Rejected by placeholder allow list per channel | P1 | Y | R1 |
| TC-NTF-005-01 | FR-NTF-005 | Notification log | Sends done | Open log | Each send with channel and delivery status | P2 | Y | R1 |

### 4.17 Administration (ADM)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-ADM-001-01 | FR-ADM-001 | Versioned templates and schedules | Admin | Publish new case template and milestone schedule | New version active for new items; history kept | P1 | Y | R1 |
| TC-ADM-001-02 | FR-ADM-001 | Edit a published version | Admin | Edit v1 in place | Rejected; must create v2 | P1 | Y | R1 |
| TC-ADM-002-01 | FR-ADM-002 | Prices, tiers, currencies, rate guides | Admin | Change diaspora price; add rate guide | New orders use new price; open orders unchanged | P1 | Y | R1 |
| TC-ADM-002-02 | FR-ADM-002 | Invalid price or rate | Admin | Negative price; zero rate | Rejected | P1 | Y | R1 |
| TC-ADM-003-01 | FR-ADM-003 | Manage partners | Admin | Add bank, professional, contractor, inspector, supplier, API partner | Created with status | P1 | Y | R1 |
| TC-ADM-003-02 | FR-ADM-003 | Bank account change needs a second administrator | Admin A | Change a partner's bank account details; admin B approves | Change pending until B approves; old details used until then; both names audited; founder alerted (TC-SEC-21) | P1 | Y | R1 |
| TC-ADM-003-03 | FR-ADM-003 | Same administrator or non-administrator approves | Admin A | A approves own change; case manager approves | Rejected in both paths; change stays pending | P1 | Y | R1 |
| TC-ADM-003-04 | FR-ADM-003 | Non-bank partner fields need one administrator | Admin A | Change a supplier's phone number | Applied at once; audited; no second approval asked | P1 | Y | R1 |
| TC-ADM-004-01 | FR-ADM-004 | Scope change with two admins and approvals | Lawyer and insurer approvals uploaded | Admin A proposes; admin B approves | New version active for new reports only | P1 | Y | R1 |
| TC-ADM-004-02 | FR-ADM-004 | Scope change by one admin or without approvals | Admin | Approve own change; omit insurer approval | Rejected | P1 | Y | R1 |
| TC-ADM-005-01 | FR-ADM-005 | Configurable values | Admin | Set every value listed in FR-ADM-005 | Values used by rules; change audited | P1 | Y | R1 |
| TC-ADM-005-02 | FR-ADM-005 | Unsafe values | Admin | Set window to 0 or negative; buffer above maximum | Rejected with allowed range | P1 | Y | R1 |
| TC-ADM-005-03 | FR-ADM-005 | Release-affecting value needs a second administrator | Admin A | Change fresh-search window, listing report age, badge validity, dispute deadlines, approval reminder period, project fund threshold or foreign currency buffer; admin B approves | Pending until B approves; rules use the old value until then; both audited | P1 | Y | R1 |
| TC-ADM-005-04 | FR-ADM-005 | Second administrator missing or the same person | Admin A | A approves own change; no B | Not applied; pending list shows it | P1 | Y | R1 |
| TC-ADM-005-05 | FR-ADM-005 | Value that does not affect a release | Admin A | Change the SMS money threshold | Applied by one administrator; audited (classification of each value, see section 16) | P1 | Y | R1 |
| TC-ADM-005-06 | FR-ADM-005 | Buffer and comparison providers | Admin A | Set the foreign currency buffer and the comparison providers; change each; admin B approves | Each change pending until B approves; a buffer change applies to new deposits only; providers used from the next collection after approval; both audited (01 FR-ADM-005) | P1 | Y | R1 |

### 4.18 Audit (AUD)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-AUD-001-01 | FR-AUD-001 | Every action logged | Seeded actions | Create, change, approve, release, export, sign in | One entry each with who, when, what, from where | P1 | Y | R1 |
| TC-AUD-001-02 | FR-AUD-001 | Audit write failure blocks action | Audit store unavailable | Approve release | Action fails safe; nothing changes without its audit entry | P1 | Y | R1 |
| TC-AUD-002-01 | FR-AUD-002 | Admin cannot edit or delete | Admin | Try UI and API | No function exists; API 405 | P1 | Y | R1 |
| TC-AUD-002-02 | FR-AUD-002 | Database role cannot update or delete | Application database role | Run UPDATE and DELETE on audit table | Permission denied | P1 | Y | R1 |
| TC-AUD-003-01 | FR-AUD-003 | Search audit log | Reviewer | Search by case, user, date, action | Correct results | P2 | Y | R1 |
| TC-AUD-004-01 | FR-AUD-004 | Hash chain verifies | Seeded log | Run verifier | Chain valid | P2 | Y | R1 |
| TC-AUD-004-02 | FR-AUD-004 | Tampering detected | Superuser edits one entry in a test copy | Run verifier | Break detected at that entry; alert raised | P2 | Y | R1 |

### 4.19 Analytics and reporting (ANL)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-ANL-001-01 | FR-ANL-001 | Dashboard metrics and filters | `seed-r1` | Open dashboard; filter by date, country, line, tier | Each A9 metric matches a hand-computed fixture value | P2 | Y | R1 |
| TC-ANL-002-01 | FR-ANL-002 | CSV export logged | Reviewer | Export | CSV matches dashboard; export audited | P2 | Y | R1 |
| TC-ANL-003-01 | FR-ANL-003 | Role-limited dashboard | Case manager | Open dashboard | Aggregates only; no client names unless role allows | P1 | Y | R1 |
| TC-ANL-003-02 | FR-ANL-003 | Small-number re-identification | Filter to one client | Open | Values for groups under a minimum size suppressed `[TO VERIFY]` size | P1 | Y | R1 |

### 4.20 Data protection and retention (DPR)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-DPR-001-01 | FR-DPR-001 | Privacy notice at sign-up | New user | Sign up | Notice shown; acceptance with version stored | P1 | Y | R1 |
| TC-DPR-001-02 | FR-DPR-001 | Sign-up without acceptance; new version | New user; notice v2 published | Skip; sign in after v2 | Sign-up blocked; v2 acceptance requested | P1 | Y | R1 |
| TC-DPR-002-01 | FR-DPR-002 | Consent linked to video | Consent video uploaded | Record consents for 3 people | Each consent linked to the recording | P1 | Y | R1 |
| TC-DPR-002-02 | FR-DPR-002 | Video without consent | Video uploaded | Close consent task without consents | Blocked | P1 | Y | R1 |
| TC-DPR-003-01 | FR-DPR-003 | Access and correction requests | Admin | Export person's data; correct phone | Export complete; correction applied; request logged | P1 | Y | R1 |
| TC-DPR-003-02 | FR-DPR-003 | Export leaks other people's data | Person on a case with others | Export | Only that person's data; third parties redacted | P1 | Y | R1 |
| TC-DPR-004-01 | FR-DPR-004 | Retention applied | Items past period | Run job | Deleted or anonymised per class | P1 | Y | R1 |
| TC-DPR-004-02 | FR-DPR-004 | Legal hold respected | Item past period with hold | Run job | Kept; hold reason logged | P1 | Y | R1 |
| TC-DPR-004-03 | FR-DPR-004 | Data classes added in 01 C5.2 | Health and care, tenancy, identity document and insurance items past their periods; identity documents from an errand past the configured days after handover | Run job | Each class follows its own configured period `[TO VERIFY]`; identity documents deleted from Haily storage after handover; health and care data stored under its own encryption key | P1 | Y | R2 |
| TC-DPR-005-01 | FR-DPR-005 | Bulk export with two approvals | Admins A and B | A requests; B approves | Export produced, logged, link expires | P1 | Y | R1 |
| TC-DPR-005-02 | FR-DPR-005 | Single-person bulk export | Admin A | Approve own request; use CSV export to pull all clients | Blocked; ANL export cannot exceed role or size limit | P1 | Y | R1 |

### 4.20a Professional payments (PRO)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-PRO-001-01 | FR-PRO-001 | Agreement and rate card version | Professional with signed agreement and verified payee | Administrator A drafts a rate card version with a start date; administrator B approves | Approved; applies to work assigned from the start date; earlier work keeps its rate | P1 | Y | R1 |
| TC-PRO-001-02 | FR-PRO-001 | One administrator, or an edit after approval | Draft by A | A approves own draft; anyone edits an approved rate | Both refused; a change needs a new version | P1 | Y | R1 |
| TC-PRO-001-03 | FR-PRO-001 | Work assigned without an agreement | Professional with no active agreement or no verified payee | Assign a task | Refused with the reason | P1 | Y | R1 |
| TC-PRO-002-01 | FR-PRO-002 | Payable on an accepted section | Lawyer assigned under a card | Sign the section; reviewer passes second review | One payable at the card in force at assignment, with due date; visible in My pay | P1 | Y | R1 |
| TC-PRO-002-02 | FR-PRO-002 | No payable before acceptance | Section signed, not reviewed; another returned with comments | Check payables | None for either | P1 | Y | R1 |
| TC-PRO-002-03 | FR-PRO-002 | Duplicate acceptance | Event delivered twice; replayed with a new event ID | Process | One payable (TC-RUL-26-06) | P1 | Y | R1 |
| TC-PRO-002-04 | FR-PRO-002 | Runner month | Runner with a monthly fee | Case manager closes May; closes May again; runner started on 11 May | One payable; the second close refused; part month pro rata by calendar days (assumption) | P1 | Y | R1 |
| TC-PRO-002-05 | FR-PRO-002 | R2 sources | Inspection checklist submitted; bill of quantities accepted; errand document checked | Process each | Payable for the inspector, the quantity surveyor and the agent | P1 | Y | R2 |
| TC-PRO-003-01 | FR-PRO-003 | Flat rate per unit | Administrator | Create a card with a unit and a scope key from the fixed list | Saved | P1 | Y | R1 |
| TC-PRO-003-02 | FR-PRO-003 | Result-linked rate refused | Administrator | Add a rate by verdict or outcome | Refused (TC-RUL-26-02) | P1 | Y | R1 |
| TC-PRO-004-01 | FR-PRO-004 | Claim with receipt within the limit | Runner on an assigned case | Claim an official search fee with a receipt photo; case manager approves | Approved; joins the next run | P2 | Y | R1 |
| TC-PRO-004-02 | FR-PRO-004 | Over the limit or no receipt | As above | Claim above the limit; another with no receipt; one approval each | Both wait for a second, different staff approval (TC-RUL-27-06) | P2 | Y | R1 |
| TC-PRO-004-03 | FR-PRO-004 | Reused receipt; self-approval | Receipt already on a paid claim; staff member who is the claimant | Submit; approve own claim | Both refused | P2 | Y | R1 |
| TC-PRO-005-01 | FR-PRO-005 | Prepare and approve a run | Approved payables and expenses | Case manager prepares to a cut-off; a different person with payment rights approves with MFA | Lines per professional; bulk file in the operating bank's format; SHA-256 stored and shown | P1 | Y | R1 |
| TC-PRO-005-02 | FR-PRO-005 | Wrong approver | Prepared run | Preparer approves; a staff member without payment rights approves | Both refused (TC-RUL-27-05) | P1 | Y | R1 |
| TC-PRO-005-03 | FR-PRO-005 | Change after approval | Approved run | Edit a line or a payee | Approval withdrawn; run back to draft; file not downloadable | P1 | Y | R1 |
| TC-PRO-005-04 | FR-PRO-005 | File matches the approved run | Approved run | Compare file lines and totals with the run; alter the stored file | Match; an altered file fails its hash check and cannot be downloaded | P1 | Y | R1 |
| TC-PRO-006-01 | FR-PRO-006 | Own verified account, operating account only | Approved run | Build the file | Debit is the operating account; each credit account matches the verified payee name (TC-RUL-27-01) | P1 | Y | R1 |
| TC-PRO-006-02 | FR-PRO-006 | Unverified or mismatched payee | Payee pending; account name differs; account in a relative's name | Prepare a run | Items left out with the reason; no override | P1 | Y | R1 |
| TC-PRO-006-03 | FR-PRO-006 | No path from escrow | Held-funds escrow; lawyer's payee | Release instruction to the lawyer | Refused (TC-RUL-27-02) | P1 | Y | R1 |
| TC-PRO-007-01 | FR-PRO-007 | Withholding from configuration | Ghana configuration with a synthetic test rate | Create and pay a payable | Withholding from the configuration; its version stored; remittance advice shows gross, each deduction and net | P1 | Y | R1 |
| TC-PRO-007-02 | FR-PRO-007 | Country rules, not hard-coded | Testland professional | Create and pay a payable | Testland's rules apply; a scan finds no Ghana value in code | P1 | Y | R1 |
| TC-PRO-007-03 | FR-PRO-007 | Yearly statement | A tax year of paid lines | Generate statements | Totals equal the remittance advices; PDF hashed | P1 | Y | R1 |
| TC-PRO-007-04 | FR-PRO-007 | Tax rules change mid-year | New configuration published | Create payables before and after | Old payables keep their version; corrections are new lines, never edits | P1 | Y | R1 |
| TC-PRO-008-01 | FR-PRO-008 | Due date | Accepted payable before a public holiday | Read due date | Acceptance date plus 10 working days (assumption), skipping the country's holidays | P2 | Y | R1 |
| TC-PRO-008-02 | FR-PRO-008 | Overdue alert | Payable past due, unpaid | Run the daily job | Operations alerted; payable shows overdue | P2 | Y | R1 |
| TC-PRO-009-01 | FR-PRO-009 | Confirmation matched | Issued run | Import the bank's confirmation | Lines confirmed; remittance advices sent | P2 | Y | R1 |
| TC-PRO-009-02 | FR-PRO-009 | Failed line paid once | One line failed (closed account) | Move it to the next run; import both confirmations | Paid once only; payables back to approved, then paid | P2 | Y | R1 |
| TC-PRO-009-03 | FR-PRO-009 | Unconfirmed line closed by a bank letter | Line unconfirmed | Staff A records a bank letter | Not confirmed until staff B checks it | P2 | Y | R1 |
| TC-PRO-010-01 | FR-PRO-010 | Case cost record | Accepted payable and approved expense on a case | Open the case costs | Two entries with amounts and sources; cost per report on the dashboard uses them | P2 | Y | R1 |
| TC-PRO-010-02 | FR-PRO-010 | No double counting | A failed line moved to the next run | Open the case costs | One entry per source | P2 | Y | R1 |
| TC-PRO-011-01 | FR-PRO-011, RUL-38 | Allowance from the last check-in | Errand agent with two jobs in one day; fare table with bands; sample distances | Check in at job 1, then at job 2 | Job 1 measured from the registered base, job 2 from the job 1 check-in; each amount equals its band's amount | P2 | Y | R2 |
| TC-PRO-011-02 | FR-PRO-011, RUL-38 | No check-in, no allowance; no typed amount | Job with no site check-in; API client | Open travel for the job; post a confirm with an amount in the body | No allowance exists; the amount in the body is ignored or rejected | P2 | Y | R2 |
| TC-PRO-011-03 | FR-PRO-011 | Fare table versions | New fare table version with a later start date | Publish with one administrator; then with a second; check in before and after the start date | One administrator cannot publish; each allowance uses the version in force on its check-in date | P2 | Y | R2 |
| TC-PRO-011-04 | FR-PRO-011 | Base change checked by staff | Professional proposes a new base | Check in for the first job of the day before staff check it | Measured from the old active base until staff activate the new one | P2 | Y | R2 |
| TC-PRO-012-01 | FR-PRO-012 | Ride-hailing at cost | Trip receipt from the provider's app within the limit | Claim it for a job; approve | Paid at cost; the job's allowance is marked replaced and not paid twice | P2 | Y | R2 |
| TC-PRO-012-02 | FR-PRO-012 | Hired taxi needs approval before the trip | No pre-approval; then a pre-approval | Claim a hired taxi | Refused without pre-approval; with it, waits for a second, different staff approval | P2 | Y | R2 |
| TC-PRO-013-01 | FR-PRO-013 | Outliers flagged | Seeded professional far above others on the same bands; a base moved further away; two next-door jobs both from base; a check-in outside the radius | Run the travel checks | Each item flagged with its reason | P2 | Y | R2 |
| TC-PRO-013-02 | FR-PRO-013 | Flagged travel held out of the run | One flagged allowance | Prepare a run; clear the flag; prepare again | Left out the first time; included after clearing | P2 | Y | R2 |

### 4.21 Payments to institutions (FEE)

The R1 money line for family supporters (P-15). Every test here also serves RUL-22.

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-FEE-001-01 | FR-FEE-001 | Register and verify an institution | Client signed in; institution fixture with registration, account in its name, contact | Client registers; staff verify | Institution status Verified with the three checks recorded, who verified and when; client told | P1 | Y | R1 |
| TC-FEE-001-02 | FR-FEE-001 | Payment blocked before verification | Institution pending or failed | Submit and approve an invoice | Invoice accepted for later; approval and payment blocked with "institution not verified" | P1 | Y | R1 |
| TC-FEE-001-03 | FR-FEE-001 | Verification fails on any check | Registration not found; account in a person's name; no named contact | Verify | Each fails with the check named; institution not verified (TC-RUL-22-03) | P1 | Y | R1 |
| TC-FEE-001-04 | FR-FEE-001 | Duplicate and look-alike institutions | Institution already verified | Register the same registration number again; register a name one letter different with a different account | Duplicate linked to the existing record; look-alike flagged for a reviewer (TC-SEC-33) | P1 | Y | R1 |
| TC-FEE-001-05 | FR-FEE-001 | All institution types | School, hospital, clinic, pharmacy, government agency, utility | Register one of each | Each type available with its own fields; same verification steps | P1 | Y | R1 |
| TC-FEE-002-01 | FR-FEE-002 | Client uploads an invoice | Verified institution; family member on account | Upload invoice with reference | Invoice stored, hashed, linked to institution and family member; checks pass | P1 | Y | R1 |
| TC-FEE-002-02 | FR-FEE-002 | Institution submits an invoice to Haily's reference | Institution contact signed in (R2) or file received (R1 manual upload by staff, IF-10) | Submit | Invoice linked to the right client and family member by reference; client notified; nothing shown to the institution beyond its own invoices | P1 | Y | R1 |
| TC-FEE-002-03 | FR-FEE-002 | Invoice fails the checks | Invoice names a different patient or student; institution name differs; amount altered after upload; reference reused | Submit each | Each flagged with reason; cannot be approved until a staff member resolves it (TC-SEC-34) | P1 | Y | R1 |
| TC-FEE-003-01 | FR-FEE-003 | Client approves and pays into the partner bank | Checked invoice | Client approves; bank payment instructions shown; deposit confirmed | Payment page shows the bank's details only (TC-RUL-01-01); after deposit, two staff approve; instruction names the institution's verified account | P1 | Y | R1 |
| TC-FEE-003-02 | FR-FEE-003 | Payment to any other account blocked | Checked invoice | Change payee to the family member, the client's representative or an unverified account, through UI and API | Rejected (TC-RUL-22-02, TC-RUL-22-05); audited | P1 | Y | R1 |
| TC-FEE-003-03 | FR-FEE-003 | Payment without client approval | Checked invoice; client has not approved | Staff approve | Blocked (RUL-11) | P1 | Y | R1 |
| TC-FEE-003-04 | FR-FEE-003 | Payment from the amount held at the bank | Client has money held at the bank (FR-ESC-014) | Approve invoice | Paid from the amount held; statement updated; blocked if the amount held is too low | P1 | Y | R1 |
| TC-FEE-004-01 | FR-FEE-004 | Receipt returned to the dashboard | Payment confirmed by the bank | Institution returns receipt; staff or institution upload it | Receipt hashed and linked to the payment; client notified; shows on the family member statement | P1 | Y | R1 |
| TC-FEE-004-02 | FR-FEE-004 | Receipt missing past the target | Payment confirmed; no receipt within the configured target `[TO VERIFY]` | Run job | Payment marked "receipt overdue"; case manager task to chase; client told; A9 metric counts it | P1 | Y | R1 |
| TC-FEE-004-03 | FR-FEE-004 | Confirmation of enrolment or treatment only with the institution's agreement | Institution flagged "does not share confirmations" | Request confirmation | Not requested; client sees receipt only; no health detail stored | P1 | Y | R1 |
| TC-FEE-005-01 | FR-FEE-005 | Recurring fee schedule with approval each time | Per-term schedule | Clock to reminder date; client approves; pay | Reminder sent; payment only after this term's approval; schedule advances | P2 | Y | R1 |
| TC-FEE-005-02 | FR-FEE-005 | No approval, no payment | Schedule due; client silent | Clock past due date | Nothing paid; reminders sent; silence is never approval (RUL-11) | P2 | Y | R1 |
| TC-FEE-006-01 | FR-FEE-006 | Institution marked not eligible for direct payment | Institution that cannot receive a bank transfer into an account in its own name | Case manager records it; reviewer checks; client opens the institution and tries to pay an invoice | Marked "Not eligible for direct payment" with the reason; client told plainly that Haily cannot pay it and never pays cash; no invoice for it can be checked, approved or instructed | P2 | Y | R1 |
| TC-FEE-006-02 | FR-FEE-006 | No cash path exists | Build inventory; a not-eligible institution | Scan UI, API routes, tasks, instruction templates and settings for any cash, voucher or in-person payment; try to create a release to a runner | None exists; any release naming a runner is blocked (TC-RUL-22-07) | P1 | Y | R1 |
| TC-FEE-006-03 | FR-FEE-006 | Runner collects an invoice and delivers a receipt | Eligible institution that hands out invoices and receipts on paper only | Runner task to collect the invoice; normal payment by bank transfer; runner task to deliver the receipt | Both tasks carry no amount; the collected invoice goes through the normal checks; the receipt is delivered and recorded with evidence; no money passes through the runner | P2 | Y | R1 |
| TC-FEE-007-01 | FR-FEE-007 | Statement per family member | Family member with 3 invoices, 2 payments, 2 receipts | Open statement | Invoices, payments, receipts and the amount held at the bank correct; totals match the escrow tracker | P1 | Y | R1 |
| TC-FEE-007-02 | FR-FEE-007 | Statement for another client's family member | Client B | Open client A's family member statement | 404 | P1 | Y | R1 |

### 4.22 Care visits (CARE)

Safety of a vulnerable person is the impact here. Tests that affect safety alerts are P1 even where the FR is Should.

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-CARE-001-01 | FR-CARE-001 | Create a care plan | Client with family member | Enter address, two visits a week, tasks, two confirmers | Plan created; schedule generated; family member and confirmers notified | P2 | Y | R2 |
| TC-CARE-001-02 | FR-CARE-001 | Plan without a confirmer or address | Client | Omit confirmer; omit address | Rejected; at least one confirmer and one registered address required | P1 | Y | R2 |
| TC-CARE-001-03 | FR-CARE-001 | Standing approval on a care plan | Client creates a plan | Set a standing approval up to a monthly amount; later withdraw it | Stored with amount, time and the client's one-time code; withdrawal applies at once to payments not yet approved (TC-RUL-11-07, TC-RUL-11-08) | P2 | Y | R2 |
| TC-CARE-002-01 | FR-CARE-002 | Vetted carer panel and assignment | Carer with identity, references, background check, training | Add to panel; assign to plan | Status Vetted; assignment allowed; family told who to expect with photo | P1 | Y | R2 |
| TC-CARE-002-02 | FR-CARE-002 | Unvetted or lapsed carer cannot be assigned | Background check pending, failed or expired | Assign through UI and API | Blocked with reason; existing assignments suspended when a check expires | P1 | Y | R2 |
| TC-CARE-003-01 | FR-CARE-003 | Carer completes a visit in the field app | Assigned visit | Check in; tick plan items; attach agreed photos and a reading; check out | Visit submitted with all items; evidence app-captured and signed | P1 | Y | R2 |
| TC-CARE-003-02 | FR-CARE-003 | Visit incomplete | Assigned visit | Skip a plan item; attach a gallery photo; skip check-out | Submission blocked until items done; gallery blocked (RUL-08); missing check-out flagged | P1 | Y | R2 |
| TC-CARE-003-03 | FR-CARE-003 | Photos limited to those agreed | Plan allows "medicine and meal" photos | Capture extra photos of the person | Only the agreed photo types can be attached; others rejected with a privacy message | P1 | Y | R2 |
| TC-CARE-004-01 | FR-CARE-004 | Family confirms by code, call or app | Visit submitted | Confirm by one-tap code; by call logged by staff and checked by a second; by app | Each path records who confirmed and how; carer payable | P1 | Y | R2 |
| TC-CARE-004-02 | FR-CARE-004 | Unconfirmed visit not paid | Visit submitted; no confirmation | Run carer payment | Not paid (TC-RUL-23-04) | P1 | Y | R2 |
| TC-CARE-004-03 | FR-CARE-004 | Confirmation by the wrong person | Family member not marked "may confirm"; the carer; the client's representative | Confirm | Rejected; flagged (TC-RUL-23-02) | P1 | Y | R2 |
| TC-CARE-004-04 | FR-CARE-004 | Confirmation code guessed | Attacker tries codes | Enter 4, then 5, then 6 wrong codes; then the right code | Accepted attempts up to 4; locked at the 5th wrong attempt; the right code is refused once locked; family offered the app or a call; alert (TC-SEC-37) | P1 | Y | R2 |
| TC-CARE-004-05 | FR-CARE-004 | Call confirmation needs a second staff check | Family confirms by phone | Staff member A records the call; A tries to check it; staff member B checks it | Not payable on A's record alone; A cannot check their own record; payable after B checks | P1 | Y | R2 |
| TC-CARE-004-06 | FR-CARE-004 | Unconfirmed visit goes to a reviewer at 72 hours | Visit checked out; no confirmation | Clock to 71 and 72 hours after check-out; reviewer decides with the check-in evidence and a call to the family | At 71 hours no change; at 72 hours in the reviewer's queue; "confirmed" makes it payable, "not confirmed" means no payment; a decision without a note of the evidence and the call is rejected | P1 | Y | R2 |
| TC-CARE-005-01 | FR-CARE-005 | Missed, late and unconfirmed visit alerts | Scheduled visit | No check-in by schedule plus grace; check-in late; no confirmation after 24 hours | Client and Haily alerted in each case within the configured time; alert names the person and plan | P1 | Y | R2 |
| TC-CARE-005-02 | FR-CARE-005 | No false alerts and no missed alerts | Visit on time and confirmed; alert job fails once | Run | No alert for the good visit; failed job retried and alert still sent (property test on schedules across holidays and time zones) | P1 | Y | R2 |
| TC-CARE-006-01 | FR-CARE-006 | Carer raises a concern | Carer on a visit | Raise health, safety or welfare concern with a note and photo | Client and a Haily reviewer notified the same day; concern in a restricted log; follow-up task created | P1 | Y | R2 |
| TC-CARE-006-02 | FR-CARE-006 | Concern not visible to the wrong people | Concern raised | Tenant, other carers, institution contact, other clients | Not visible; 404 | P1 | Y | R2 |

### 4.23 Property management (PMG)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-PMG-001-01 | FR-PMG-001 | Register a property and record its condition | Owner signed in | Register house in Tema; inspector records condition with photos | Property registered; inspection report with app-captured photos before management starts | P2 | Y | R2 |
| TC-PMG-001-02 | FR-PMG-001 | Management cannot start without an inspection | Property registered; no inspection | Add tenant | Blocked until the condition inspection is recorded | P2 | Y | R2 |
| TC-PMG-002-01 | FR-PMG-002 | Tenant, agreement, rent and owner's account recorded | Property inspected | Enter tenant, agreement, rent, owner's account at the partner bank | Recorded; account verified in the owner's name; tenant sees agreement and rent account | P1 | Y | R2 |
| TC-PMG-002-02 | FR-PMG-002 | Rent account not in the owner's name | Property | Enter a Haily account, a staff account, the tenant's account, an uncle's account | Rejected each time (TC-RUL-24-02) | P1 | Y | R2 |
| TC-PMG-002-03 | FR-PMG-002 | Agreement missing | Property | Add tenant without an agreement document | Rejected | P1 | Y | R2 |
| TC-PMG-003-01 | FR-PMG-003 | Rent due and received | Statement fixture with the tenant's payment | Import statement | Rent marked received on the right month; owner's timeline updated | P1 | Y | R2 |
| TC-PMG-003-02 | FR-PMG-003 | Late rent alert | Due date passed; no line | Run job | Owner and Haily alerted; no alert when paid on time (boundary: due date, one day after) | P1 | Y | R2 |
| TC-PMG-003-03 | FR-PMG-003 | Statement lines for that account only | Statement file with lines for the owner's rent account and for another account | Import | Only the rent account's lines are read; lines for any other account are refused at import and not logged in full | P1 | P | R2 |
| TC-PMG-003-04 | FR-PMG-003 | No written mandate, no matching | Owner has not signed the written mandate allowing the bank to share the lines | Import a statement; run matching | Nothing is read or matched; owner asked to sign the mandate; rent shows "Not yet confirmed by the bank" | P1 | Y | R2 |
| TC-PMG-004-01 | FR-PMG-004 | Repair with two quotes and owner approval | Tenant reports a leak | Two vetted contractors quote; owner approves one | Repair approved with the chosen quote; money request created | P2 | Y | R2 |
| TC-PMG-004-02 | FR-PMG-004 | One quote or unvetted contractor | Repair reported | Approve with one quote; add an unvetted contractor | Blocked until two quotes from vetted contractors, unless a reviewer records an exception with reason | P2 | Y | R2 |
| TC-PMG-005-01 | FR-PMG-005 | Repair paid after inspection | Money held at the bank; work done | Inspector records completion with photos; owner approves; two staff approve | Contractor paid; receipt and photos on the timeline | P1 | Y | R2 |
| TC-PMG-005-02 | FR-PMG-005 | Repair release without inspection or to the wrong payee | Money held | Request release before inspection; change payee to the tenant or the uncle | Blocked in each case (RUL-22) | P1 | Y | R2 |
| TC-PMG-006-01 | FR-PMG-006 | Periodic inspections and timeline | Property under management | Clock through two periods | Inspection tasks created on schedule; timeline shows rent, repairs and inspections in order | P2 | Y | R2 |
| TC-PMG-006-02 | FR-PMG-006 | Tenant and owner views separated | Tenant signed in | Open owner's timeline and other properties | Tenant sees own agreement, rent record and repair requests only | P2 | Y | R2 |

### 4.24 Paperwork and errands (TSK)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-TSK-001-01 | FR-TSK-001 | Errand catalogue per country | Ghana and Testland catalogues | Client in each country opens catalogue | Own country's errands only, each with checklist, official fees, Haily's charge and target time | P2 | Y | R2 |
| TC-TSK-001-02 | FR-TSK-001 | Catalogue item incomplete | Admin | Publish an errand without fees or checklist | Rejected | P2 | Y | R2 |
| TC-TSK-002-01 | FR-TSK-002 | Upload checklist documents and pay | Errand ordered | Upload each document; pay official fees into the partner bank and Haily's charge by card or mobile money through the payment provider | Documents hashed and linked; official fees: bank details only (RUL-01); Haily's charge: provider receipt, never paid into the partner bank; errand funded after bank confirmation | P1 | Y | R2 |
| TC-TSK-002-02 | FR-TSK-002 | Checklist incomplete or payment short | Errand ordered | Omit one document; deposit less than the official fees; Haily's charge payment fails | Errand cannot be assigned; client told what is missing | P1 | Y | R2 |
| TC-TSK-002-03 | FR-TSK-002 | Identity documents protected | Documents uploaded | Agent, other clients and institution contact try to open them | Agent sees only the documents the step needs, by signed link; others 404 | P1 | Y | R2 |
| TC-TSK-002-04 | FR-TSK-002 | Each payment by its own route | Errand ordered | Pay Haily's charge into the held-funds account; pay official fees through the payment provider | Both refused: Haily's charge only through the provider (FR-PAY-005), official fees only into the partner bank (RUL-01) | P1 | Y | R2 |
| TC-TSK-003-01 | FR-TSK-003 | Vetted agent assigned; fees paid to the agency | Funded errand; agency verified | Assign; agent lodges application; receipt uploaded | Official fee instruction names the agency's verified account; step recorded with receipt | P1 | Y | R2 |
| TC-TSK-003-02 | FR-TSK-003 | Fee to the agent or an unverified agency | Funded errand | Payee set to the agent's personal account; agency unverified | Blocked (RUL-22); agent asking for cash recorded as a flag | P1 | Y | R2 |
| TC-TSK-003-03 | FR-TSK-003 | Unvetted agent | Agent vetting pending | Assign | Blocked | P1 | Y | R2 |
| TC-TSK-003-04 | FR-TSK-003 | Step without receipt | Agent marks step done | No receipt or acknowledgement attached | Step not recorded as done; client status unchanged | P1 | Y | R2 |
| TC-TSK-003-05 | FR-TSK-003 | Step fee under a standing approval | Errand with an active standing approval up to a monthly amount | Prepare a step fee within the amount, then one above it | Within: no new client approval; receipt and two staff approvals still required. Above: the client must approve that fee (TC-RUL-11-08) | P1 | Y | R2 |
| TC-TSK-003-06 | FR-TSK-003 | Agent paid by Haily, not from client money | Errand complete; document checked | Run payables and a payment run; try a release from the errand's held funds to the agent | Agent's payable at the per-errand rate, paid in a payment run from the operating account; the release is refused (TC-RUL-27-02) | P1 | Y | R2 |
| TC-TSK-003-07 | FR-TSK-003 | Agent without an agreement | Vetted agent with no active agreement or verified payee | Assign | Refused: an agent needs an agreement and a verified payee before assignment (FR-PRO-001) | P1 | Y | R2 |
| TC-TSK-004-01 | FR-TSK-004 | Completion confirmed by the resulting document | All steps done | Agent uploads the new Ghana Card image; staff check it | Errand Complete; the agent's payable is created (FR-PRO-002); client notified | P1 | Y | R2 |
| TC-TSK-004-02 | FR-TSK-004 | Completion without the document or without Haily's check | Steps done | Agent marks complete with no document; document uploaded but unchecked | Not Complete in either case (TC-RUL-23-05) | P1 | Y | R2 |
| TC-TSK-004-03 | FR-TSK-004 | Reused or altered document | Document image reused from another errand; image metadata altered | Upload | Flagged; not confirmed (TC-RUL-23-06) | P1 | Y | R2 |
| TC-TSK-005-01 | FR-TSK-005 | Handover recorded | Errand complete | Hand to the representative with signature; courier with photo of the waybill | Handover stored with signature or photo and time; client sees it | P2 | Y | R2 |
| TC-TSK-005-02 | FR-TSK-005 | Handover to an unnamed person | Errand complete | Record handover to someone not the named representative or courier | Rejected | P2 | Y | R2 |
| TC-CHT-001-01 | FR-CHT-001 | Chat opens at check-in and closes at the end | Errand step assigned to an agent | Agent checks in; client sends a message; agent marks the step done; client opens the chat | Open after check-in; message delivered; after done the chat is read-only with every message kept | P1 | Y | R2 |
| TC-CHT-001-02 | FR-CHT-001 | No chat for other roles | An inspection, a surveyor's site visit, a lawyer's task | Open a chat from each | No chat offered; API refuses with role-not-allowed | P1 | Y | R2 |
| TC-CHT-002-01 | FR-CHT-002 | Worker cannot message outside the window | Step not yet started; step done | Agent sends a message in each state | Refused; a client's message in either state goes to the case manager thread | P1 | Y | R2 |
| TC-CHT-003-01 | FR-CHT-003 | Contact details and payment requests blocked | Open chat | Send "call me on 024 000 0000", "my account is 1021330000", "MoMo me the fee" (samples) | Each blocked with its reason; not delivered; the client sees that Haily never asks them to pay an agent directly | P1 | Y | R2 |
| TC-CHT-003-02 | FR-CHT-003 | Offensive words blocked per language | Country lists for English and one local language | Send a listed word in each; then disguised: spaced ("f u c k"), dotted, symbols or digits ("f*ck", "sh1t"), repeated letters ("fuuuck"), inside a longer word ("bullshit"); a mild word aimed at a person ("you are useless"); the same word with a changed letter | All but the changed letter blocked with reason offensive; the changed-letter result recorded to improve the list | P2 | Y | R2 |
| TC-CHT-003-03 | FR-CHT-003, RUL-37 | Server enforces the check | Open chat | Post a blocked message straight to the API, bypassing the app | 422 message_blocked; stored as blocked; never delivered | P1 | Y | R2 |
| TC-CHT-003-04 | FR-CHT-003 | Ordinary messages still sent | Open chat; the country's allow list | Send "The old form is useless now", "This hit the deadline", "Assess the wall cracks", a street name and a word on the allow list | All sent; none blocked | P2 | Y | R2 |
| TC-CHT-003-05 | FR-CHT-003 | Twi, Fante, Ga and Ewe, mixed with English | Country lists for English, Twi, Fante, Ga and Ewe checked by native speakers (Q-37) | Send a listed word in each language inside English sentences; the same words typed with ɛ, e and 3, and Ewe words with ɖ, ƒ, ɣ, ʋ, ŋ typed as d, f, g or gh, v, n or ng, with and without tone marks; a word aimed at a person ("wo yɛ ...") and the same word used of a thing; ordinary Twi and Fante greetings | Listed and aimed words blocked whatever the spelling; the word used of a thing and the greetings sent | P2 | Y | R2 |
| TC-CHT-004-01 | FR-CHT-004 | Report and mute | Open chat with messages | Client reports a message and mutes the chat | Case manager has the report the same day; no push while muted; messages still arrive in the thread | P2 | Y | R2 |
| TC-CHT-005-01 | FR-CHT-005 | Staff oversight and alert | Three blocked messages from one worker in a month (sample threshold) | Case manager opens the chats; another case manager tries | Own cases readable and writable; other cases refused; alert raised | P2 | Y | R2 |
| TC-CHT-006-01 | FR-CHT-006 | Messages sealed | Closed chat | Change one stored message in the database; run the check | Seal broken and reported | P1 | Y | R2 |

### 4.25 Insurer partner lines (INS)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-INS-001-01 | FR-INS-001 | Products shown as the insurer's | Insurer configured with two products | Client opens cover page | Insurer's name, policy terms and "this policy is issued by" text shown for each product (TC-RUL-25-04) | P3 | Y | R2 |
| TC-INS-001-02 | FR-INS-001 | Unlicensed or unconfigured insurer | Insurer without licence record for the country | Publish product | Rejected (C-11) | P3 | Y | R2 |
| TC-INS-002-01 | FR-INS-002 | Application passed to the insurer; premium to the insurer's account | Client applies | Submit; pay premium | Application sent to the insurer (IF-11); premium instruction names the insurer's verified account; nothing enters a Haily account | P1 | Y | R2 |
| TC-INS-002-02 | FR-INS-002 | Premium to Haily blocked | Admin or staff | Set premium account to a Haily account; create a fee order of type "premium" | Rejected (TC-RUL-25-02) | P1 | Y | R2 |
| TC-INS-002-03 | FR-INS-002 | Application data goes to the right insurer only | Two insurers configured | Apply for insurer A's product | Insurer B cannot see the application; insurer A sees only applicants for its products | P1 | Y | R2 |
| TC-INS-002-04 | FR-INS-002 | Both premium routes | Policy A: the client pays the insurer directly. Policy B: the bank pays the insurer from money held for that purpose | Pay a premium on each | A: client shown the insurer's account only; no Haily instruction. B: instruction from the money held, payee the insurer's verified account, client approval and two staff approvals. Neither route touches a Haily account | P1 | Y | R2 |
| TC-INS-003-01 | FR-INS-003 | Policy document, renewal and claim contact stored | Policy issued | Insurer returns policy | Document hashed and shown; renewal reminder sent at the configured lead time; claim contact shown | P2 | Y | R2 |
| TC-INS-003-02 | FR-INS-003 | Renewal lapses | Renewal date passed; no premium | Clock past date | Policy shown as lapsed per the insurer's response; no cover implied by Haily | P2 | Y | R2 |
| TC-INS-004-01 | FR-INS-004 | Client starts a claim; insurer's response tracked | Active policy | Start claim; insurer records outcome | Claim status follows the insurer's responses; Haily records only | P3 | Y | R2 |
| TC-INS-004-02 | FR-INS-004 | Haily cannot decide a claim | Open claim | Staff tries to approve or pay a claim | No such function (TC-RUL-25-03) | P1 | Y | R2 |

### 4.26 Events and ceremonies (EVT)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-EVT-001-01 | FR-EVT-001 | Event with budget and verified vendors | Client | Create event; add three vendors | Each vendor's registration and account verified before any payment; event budget set | P3 | Y | R3 |
| TC-EVT-001-02 | FR-EVT-001 | Unverified vendor | Vendor fails verification | Add to event | Vendor listed as unverified; no payment possible | P3 | Y | R3 |
| TC-EVT-002-01 | FR-EVT-002 | Vendor paid against invoice and delivery evidence; deposit against signed quote | Funded event | Deposit with signed quote; final payment with invoice, photos, delivery note, family confirmation | Both released through the full chain to the vendor's verified account | P3 | Y | R3 |
| TC-EVT-002-02 | FR-EVT-002 | Payment without evidence or to a relative | Funded event | Final payment with no delivery evidence; payee set to a family member | Blocked (RUL-22) | P3 | Y | R3 |
| TC-EVT-003-01 | FR-EVT-003 | Budget against actual and receipts | Two payments made | Open event dashboard | Budget, actual and a receipt per payment shown | P3 | Y | R3 |

### 4.27 Records programme (REC)

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-REC-001-01 | FR-REC-001 | Capture allocation records | Authority records fixture | Capture plots with boundaries, allottees, dates, documents | Stored and searchable | P2 | Y | R3 |
| TC-REC-002-01 | FR-REC-002 | Match and pre-fill chain | Matching record | Create case | Chain pre-filled and marked as from records; lawyer must confirm | P2 | Y | R3 |
| TC-REC-002-02 | FR-REC-002 | Near match | Plot overlaps record partly | Create case | Flag for review; no automatic pre-fill | P2 | Y | R3 |
| TC-REC-003-01 | FR-REC-003 | Revenue share | Cases used records | Run calculation | Share per authority correct | P2 | Y | R3 |
| TC-REC-004-01 | FR-REC-004 | Authority representative views own records | Representative | View and confirm | Only own authority's records visible | P2 | Y | R3 |

### 4.28 Multi-country (CTY)

Country is configuration from R1 (BR-14, FR-CTY-001). Tests use the synthetic test country "Testland" (section 2.7) until the founder confirms country 2 (Q-15). A real country-2 configuration replaces Testland in staging once that country passes its day-90 gate (AS-13, C-13).

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-CTY-001-01 | FR-CTY-001 | Country as configuration | Testland configuration in staging | Create a Testland case, institution payment and errand | Testland template, scope, layers, currency, partners, licence bodies, legal texts, holiday calendar and errand catalogue used; no code change | P1 | Y | R1 |
| TC-CTY-001-02 | FR-CTY-001 | Mixing countries | Ghana case | Use Testland scope text, licence body or holiday calendar | Rejected | P1 | Y | R1 |
| TC-CTY-001-03 | FR-CTY-001 | Country isolation: a Ghana user cannot see country-2 data | Ghana case manager, reviewer, client, lawyer; Testland data seeded | List, search, open by ID, export, dashboard, partner API | No Testland object returned in any path; 404 on direct IDs; generated matrix over every object type and role | P1 | Y | R1 |
| TC-CTY-001-04 | FR-CTY-001 | Every object belongs to one country | API client | Create a case, payment, listing or user with no country, or with two | Rejected; country taken from configuration, never from the request body alone | P1 | Y | R1 |
| TC-CTY-001-05 | FR-CTY-001 | Nothing about Ghana is hard-coded | Build | Run the hard-coded country check (section 2.9); run the full `rul` suite under Testland settings | No hard-coded country values; every rule passes under Testland | P1 | Y | R1 |
| TC-CTY-002-01 | FR-CTY-002 | Data location per country | Data location rules `[TO VERIFY]` | Create a Testland case with evidence | Stored in the configured location; data location register updated | P1 | P | R2 |
| TC-CTY-002-02 | FR-CTY-002 | No cross-country leakage | Testland evidence | Check backups, logs, analytics stores, search indexes | No copy outside allowed locations | P1 | P | R2 |
| TC-CTY-003-01 | FR-CTY-003 | Metrics by country | Two countries seeded | Open dashboard | Every A9 metric splits by country; a Ghana-scoped viewer sees Ghana only | P1 | Y | R1 |
| TC-CTY-003-02 | FR-CTY-003 | Currency not mixed | GHS and Testland currency orders | View revenue metric | Shown per currency or converted with stated rate; never summed raw | P1 | Y | R1 |
| TC-CTY-004-01 | FR-CTY-004 | Open a new country by copying another | Admin | Copy Ghana configuration to a new country; edit currency, templates, partners | New country created in a "not open" state; configuration version recorded; no code change other than integrations | P1 | Y | R2 |
| TC-CTY-004-02 | FR-CTY-004 | Country cannot open before its gate | New country configured | Set to open without the gate record (manual phase and 90-day validation, C-13) | Blocked; needs two administrators and the founder's recorded gate decision | P1 | Y | R2 |
| TC-CTY-004-03 | FR-CTY-004 | Copy does not carry Ghana data or partners' bank details | Copy made | Inspect new country | Templates and settings copied; no cases, users, bank accounts or licence records copied; bank details must be re-entered and approved (FR-ADM-003) | P1 | Y | R2 |

### 4.29 Land watch (WCH)

From 01 v0.29 (F-40, RUL-40, J-13). Auto Y marks tests automated in `api/ownership/tests/test_ownership.py`; N marks tests not yet automated. The report age for a watch, the search and visit intervals and the price are not set (Q-40): proposed an official search every `[6 months, TO VERIFY]` and a site visit every `[3 months, TO VERIFY]`. Tests read the configured values.

| TC ID | FR | Title | Preconditions | Steps | Expected result | Pri | Auto | Rel |
|---|---|---|---|---|---|---|---|---|
| TC-WCH-001-01 | FR-WCH-001 | Watch a plot verified through Haily | Client with a released Haily land report on the plot, not older than `[TO VERIFY]` days | Put the plot on watch; ask again; pay the fee order | Awaiting payment with a fee order; asking again returns the same watch (one live watch per client and plot); once paid, Active with a paid-until date; the starting point records the last official search, the boundary polygon and photos of each pillar and of the land | P2 | Y | R2 |
| TC-WCH-001-02 | FR-WCH-001 | A plot Haily has not verified | A plot with no Haily purchase, registration or report for this client | Put it on watch | Refused (`watch-not-eligible`); the client is offered a verification case first | P2 | Y | R2 |
| TC-WCH-001-03 | FR-WCH-001 | Report too old; plot bought through Haily | A report one day older than the configured age; a plot whose registration came from a Haily purchase | Put each on watch | The old report refused with the verification offer; the purchased plot accepted, its starting point taken from the registration | P2 | N | R2 |
| TC-WCH-001-04 | FR-WCH-001 | Monthly and yearly plans with a setup fee on the first payment | Default prices: 18.99 USD a month, a year at 15% off twelve months; setup fee `[TO VERIFY]` | Read the plans; start a monthly watch; try plan "weekly" | Two plans, 1 and 12 months; 18.99 a month and 193.70 a year; the first order is the month plus the setup fee; "weekly" refused; once paid, watched for one month | P2 | Y | R2 |
| TC-WCH-002-01 | FR-WCH-002, RUL-30 | Scheduled search through the official channel | Active watch with its search due today | Run the schedule | A search check opens as a case on the `watch_search` line; the search is lodged from Haily's registry account and the result recorded as received from the channel (TC-CASE-016-01); the next search date moves on by the interval | P1 | Y | R2 |
| TC-WCH-002-02 | FR-WCH-002, RUL-40 | A new dealing raises an alert | Last search clean; the new result shows a new application, then a registration, a caveat and a dealing (one fixture each) | A reviewer compares the result with the last one and records "Change found" with the finding | For each, an alert opens with the search as evidence (TC-WCH-005-01) | P1 | N | R2 |
| TC-WCH-002-03 | FR-WCH-002, FR-CASE-016 | A search handed in is not evidence | Open search check | A runner or the client uploads a search result | Refused as evidence; kept unverified; the check stays open until the official result is recorded | P1 | N | R2 |
| TC-WCH-002-04 | FR-WCH-002, FR-WCH-003 | An overdue search or visit is reported once (06 AL-65) | Open search due 2 days ago, then 20 days ago | Run the follow-up job; run it again | Nothing within the working-day margin; the case manager told once when past it | P3 | Y | R2 |
| TC-WCH-003-01 | FR-WCH-003, RUL-17 | A visit is booked after a risk screen | Active watch with its visit due today | Run the schedule; assign a field professional with and without a risk screen | A visit check opens as a case on the `watch_visit` line with a site-visit task; assignment blocked without the risk screen, and with one person on a disputed plot (FR-CASE-009) | P1 | Y | R2 |
| TC-WCH-003-02 | FR-WCH-003, RUL-08 | Captured in Haily Field | Visit assigned | Capture in Haily Field; try a gallery upload | Photos at each pillar and from the fixed points, whether each pillar is present and in place, and any new building, clearing, digging, materials or people, each sealed with time and place; the gallery upload refused | P1 | N | R2 |
| TC-WCH-003-03 | FR-WCH-003, RUL-40 | A reviewer decides only after the visit | Open visit check | A case manager records a finding; a reviewer records one before the visit is done; after it, "Change found" with no finding; then with "Two pillars are missing on the east side" | The case manager refused (403); the reviewer blocked until the visit is done; the empty finding rejected; then Change found, the visit case completed and an alert opened | P1 | Y | R2 |
| TC-WCH-003-04 | FR-WCH-003 | Compared with the starting point and the last visit | Starting point with four pillars; last visit four in place; this visit three, one moved | The reviewer opens the comparison | The starting point, the last visit and this visit side by side; the missing and the moved pillar named | P1 | N | R2 |
| TC-WCH-004-01 | FR-WCH-004, FR-GEO-007 | A satellite change becomes an alert and a visit | Active watch; satellite monitoring reports a new structure on the plot | Receive the monitoring alert | A satellite check recorded as Change found; an alert from the satellite; a visit check opened to look on the ground | P3 | Y | R2 |
| TC-WCH-004-02 | FR-WCH-004, FR-GEO-007 | The watch starts and stops satellite monitoring | Watch becomes Active; later Ended | Inspect monitoring for the plot | The plot is compared from the start of the watch; monitoring ends when the watch ends or lapses | P3 | N | R2 |
| TC-WCH-005-01 | FR-WCH-005, RUL-40 | Told the same day, with the options | An alert from a visit | Inspect messages and the client's land watch page | The client and the case manager told the same day; the incident is due within `[1 working day, TO VERIFY]`; the client sees in plain words what was found, the photos, and the options (a lawyer's letter, a police report, a caveat, court action, a visit with their representative), with a way to engage a lawyer | P1 | Y | R2 |
| TC-WCH-005-02 | FR-WCH-005 | Only the case manager opens the incident | Open alert | A reviewer opens the incident; the case manager opens it with a note | The reviewer refused; Incident opened with the note | P1 | Y | R2 |
| TC-WCH-005-03 | FR-WCH-005, RUL-40 | Nothing done without the client's instruction and a lawyer's advice | Incident opened | Proceed with no instruction; the case manager records a choice for the client; the client chooses a police report; proceed with no lawyer's advice; then with it; close | Blocked; refused; recorded; blocked (`lawyer-advice-missing`); Instructed with the advice linked; Closed with a note | P1 | Y | R2 |
| TC-WCH-005-04 | FR-WCH-005, RUL-40 | The database holds the lawyer rule | Alert with the client's choice of court action and no lawyer's advice | Set the state to Instructed straight in the database | Refused by the database | P1 | Y | R2 |
| TC-WCH-006-01 | FR-WCH-006 | Timeline with no change | Watch with two searches and a visit with photos, none with a change | The client opens the plot's land watch | Each check with its date, photos where taken, and "No change found"; the next search and visit dates shown | P2 | N | R2 |
| TC-WCH-006-02 | FR-WCH-006 | A change shown first | A check with a change found | The client opens the plot's land watch and home | "Change found" shown first, in gold, with "Choose what to do"; the item is in Needs you | P2 | N | R2 |
| TC-WCH-007-01 | FR-WCH-007, RUL-22 | Protective work paid against evidence | Active watch; a licensed surveyor and a builder verified as payees | Order pillars replaced, a signboard with the owner's name, and a fence | Each runs as an errand or a small build; paid only to the verified payee, against evidence, after the client approves and then two staff approve | P3 | N | R2 |
| TC-WCH-007-02 | FR-WCH-007, RUL-22 | No unlicensed surveyor, no relative | As above | Name an unlicensed person for the pillars; name the client's cousin as the payee for the fence | Both refused; nothing payable (RUL-22) | P3 | N | R2 |
| TC-WCH-008-01 | FR-WCH-008 | A watch lapses unpaid | Active watch paid until yesterday | Run the schedule; then renew and pay | Lapsed; the client told the plot is no longer watched, with the date of the last search and the last visit ("none yet" where none); after paying, Active again | P2 | Y | R2 |
| TC-WCH-008-02 | FR-WCH-008 | The client ends a watch | Active watch with an open visit check; another client | The other client tries to end it; the owner ends it | The other client refused; Ended; the open check cancelled; the notice sent with the dates of the last search and visit | P2 | N | R2 |
| TC-WCH-008-03 | FR-WCH-008 | Watches ending soon or lapsed are listed for staff (06 AL-65) | Active watch paid until 200 days, then 10 days ahead; later past its paid date; then renewed and lapsed again | Run the follow-up job each time, twice | Not listed at 200 days; listed once at 10 days; listed once when it lapses; listed again after a renewal lapses | P3 | Y | R2 |
| TC-WCH-008-04 | FR-WCH-008 | No grace period on a monthly plan | Monthly watch paid until today | Run the schedule today, then tomorrow | Still active today; lapsed tomorrow | P2 | Y | R2 |
| TC-WCH-009-01 | FR-WCH-009 | The client is reminded before the watch ends, once at each step | Active watch paid until 45 days ahead, then 30; setting `watch.renewal_reminder_days` [30, 7] | Run the follow-up job at 45, 30, 29, 7 and 6 days before the paid date | No reminder at 45 days; one at 30 days and one at 7 days, each with the end date and a way to renew; none on the days after; the watch shows Renew from 30 days | P2 | Y | R2 |
| TC-WCH-009-02 | FR-WCH-009 | A renewal runs on without a gap and stops the reminders; the setting is checked | Active watch reminded at 30 and 7 days | Renew and pay; run the follow-up job; then set `watch.renewal_reminder_days` to [], [0], [91], ["30"], [7.5] | The new period starts on the old paid date; no reminder and no Renew prompt until the new end is near; each invalid setting refused | P2 | Y | R2 |
| TC-WCH-009-03 | FR-WCH-009 | Monthly reminders, one waiting order, switching plan | Monthly watch paid until 10 days ahead | Run the follow-up job at 10, 5 and 1 days before, twice on the last; renew twice; renew for a year; pay | No reminder at 10 days; one at 5 and one at 1 day, saying the watch stops if unpaid; staff not listed; the second renewal returns the same order with no setup fee; switching cancels it; once paid, yearly, run on 12 months from the old paid date | P2 | Y | R2 |

---

## 5. State-transition tests

### 5.1 Approach

Each state model in 01 C8 is coded as one transition table. Two kinds of test run against it:

1. **Matrix test (automated, every PR).** A generated test walks every pair of states (from, to). Pairs listed in 01 C8 must succeed when their trigger is met and fail when it is not. Every other pair must be rejected with an error, leave the state unchanged and write an audit entry for the attempt. This catches any transition added in code but not in the specification.
2. **Named tests (below).** Each valid transition and the riskiest invalid ones have a named test that checks the trigger, side effects (notifications, audit, linked records) and the client-facing status message.

Concurrency: every money-moving transition is also tested with two parallel requests. Exactly one may succeed.

### 5.2 Case

| ID | From | To | Valid | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-STM-CASE-01 | Draft | Paid | Yes | Payment confirmed webhook | Paid; receipt issued | Y | R1 |
| TC-STM-CASE-02 | Paid | In progress | Yes | Case manager accepts | In progress; tasks created | Y | R1 |
| TC-STM-CASE-03 | In progress | On hold | Yes | Pause with reason | On hold; client status shows reason | Y | R1 |
| TC-STM-CASE-04 | On hold | In progress | Yes | Clear blocker | In progress; due dates recalculated or kept as configured | Y | R1 |
| TC-STM-CASE-05 | In progress | In review | Yes | All tasks done; report drafted | In review | Y | R1 |
| TC-STM-CASE-06 | In review | In progress | Yes | Reviewer returns with comments | In progress; comments stored; approvals cleared | Y | R1 |
| TC-STM-CASE-07 | In review | Released | Yes | Lawyer and different reviewer approve | Released; PDF and hash stored | Y | R1 |
| TC-STM-CASE-08 | Draft, Paid, In progress, On hold, In review | Cancelled | Yes | Cancel with reason and refund decision, from each state | Cancelled; refund flow started where decided | Y | R1 |
| TC-STM-CASE-09 | Draft | In progress | No | Accept unpaid case | Rejected | Y | R1 |
| TC-STM-CASE-10 | In progress | In review | No (trigger missing) | Move with one task open | Rejected | Y | R1 |
| TC-STM-CASE-11 | In progress, On hold | Released | No | Call release | Rejected | Y | R1 |
| TC-STM-CASE-12 | In review | Released | No (trigger missing) | One approval only, or same person twice | Rejected | Y | R1 |
| TC-STM-CASE-13 | Released | Any | No | Cancel, reopen or edit | Rejected; corrections only via new report version | Y | R1 |
| TC-STM-CASE-14 | Cancelled | Any | No | Reopen | Rejected | Y | R1 |
| TC-STM-CASE-15 | In review | Released | Race | Two final approvals in parallel | One release, one PDF, one hash | Y | R1 |

### 5.3 Escrow

| ID | From | To | Valid | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-STM-ESC-01 | Proposed | Agreed | Yes | All parties accept current terms | Agreed | Y | R1 |
| TC-STM-ESC-02 | Agreed | Funded | Yes | Bank deposit confirmation recorded (manual entry checked by a second person) | Funded | Y | R1 |
| TC-STM-ESC-03 | Funded | Ready to release | Yes | Last condition closed; fresh search in date | Ready to release; client asked to approve | Y | R1 |
| TC-STM-ESC-04 | Ready to release | Client approved | Yes | Client approves the release (RUL-11) | Client approved; staff notified | Y | R1 |
| TC-STM-ESC-05 | Client approved | Release approved | Yes | Two different staff approve with MFA | Release approved; instruction generated with the verified payee (FR-ESC-015) | Y | R1 |
| TC-STM-ESC-06 | Release approved | Released | Yes | Bank confirms the final payment | Released; parties notified | Y | R1 |
| TC-STM-ESC-07 | Release approved | Partly released | Yes | Bank confirms a stage, milestone, visit or invoice payment and money remains | Partly released; amount held at the bank and running statement updated (FR-ESC-010, FR-ESC-014) | Y | R1 (held balance), R2 (milestones) |
| TC-STM-ESC-08 | Partly released | Ready to release | Yes | Conditions for the next stage closed | Ready to release; client asked to approve the next stage | Y | R1 |
| TC-STM-ESC-09 | Funded, Ready to release, Client approved, Release approved, Partly released | Frozen | Yes | Dispute opened, from each of the five states | Frozen; state it came from recorded; any approvals cleared; a Release approved instruction not yet confirmed is recalled per Q-12 `[TO VERIFY]` | Y | R2 |
| TC-STM-ESC-10 | Frozen | The state it came from | Yes | Dispute resolved in favour of continuing, from each origin | Returns to the recorded origin; conditions, fresh search and client approval re-checked before any release | Y | R2 |
| TC-STM-ESC-11 | Frozen | Cancelled | Yes | Dispute resolved in favour of a refund; two-person approval; bank confirms refund | Cancelled only after bank refund confirmation | Y | R2 |
| TC-STM-ESC-12 | Agreed | Cancelled | Yes | Two-person approved cancellation | Cancelled (no money held) | Y | R1 |
| TC-STM-ESC-13 | Funded, Ready to release, Partly released | Cancelled | Yes | Two-person cancellation; bank confirms refund of the remaining balance | Cancelled only after bank refund confirmation; refund equals the remaining balance and goes to the source account of each deposit (RUL-29) | Y | R1 |
| TC-STM-ESC-14 | Proposed | Funded | No | Record deposit before agreement | Rejected; deposit held as unmatched for review | Y | R1 |
| TC-STM-ESC-15 | Agreed | Ready to release | No | Close all conditions before funding | Stays Agreed | Y | R1 |
| TC-STM-ESC-16 | Funded | Release approved | No | Approve with open condition | Rejected | Y | R1 |
| TC-STM-ESC-17 | Ready to release | Release approved | No (trigger missing) | Two staff approve without the client's approval | Rejected (TC-RUL-11-04) | Y | R1 |
| TC-STM-ESC-18 | Client approved | Released | No | Record bank payment without staff approvals | Rejected; alert | Y | R1 |
| TC-STM-ESC-19 | Client approved, Release approved | Cancelled | No (not in C8) | Two-person cancellation | Rejected; the escrow must first be frozen or returned to Ready to release (see section 16) | Y | R1 |
| TC-STM-ESC-20 | Frozen | Release approved, Released, Partly released | No | Approve or confirm release while frozen | Rejected | Y | R2 |
| TC-STM-ESC-21 | Partly released | Released | No (trigger missing) | Bank confirms a payment while conditions for the last stage are open | Rejected; recorded as unmatched; alert | Y | R2 |
| TC-STM-ESC-22 | Released | Any | No | Cancel, freeze or approve again | Rejected | Y | R1 |
| TC-STM-ESC-23 | Cancelled | Any | No | Fund or release | Rejected | Y | R1 |
| TC-STM-ESC-24 | Client approved | Release approved | Race | Two second-approvals in parallel | One instruction only | Y | R1 |
| TC-STM-ESC-25 | Release approved | Released or Partly released | Race | Bank confirmation received twice | Recorded once; duplicate logged | Y | R1 |
| TC-STM-ESC-26 | Release approved | Frozen then Released | Race | Dispute opened and bank confirmation arrive together | Exactly one outcome; if the bank paid first, state Released and the dispute is recorded against a released escrow with an alert | Y | R2 |
| TC-STM-ESC-27 | Funded, Ready to release, Client approved, Partly released | Same state | Yes (no transition) | Payee change requested, approved, then the cooling-off period ends, from each state | State never changes; a release to the new account is blocked until the change is approved and the period has ended (01 C8 note, RUL-28) | Y | R1 |
| TC-STM-ESC-28 | Funded, Partly released | Cancelled | No (destination) | Two-person cancellation with the refund addressed to an account that is not a source account and no completed exception | Rejected; state unchanged (RUL-29) | Y | R1 |
| TC-STM-ESC-29 | Release approved | Partly released | Yes | The bank confirms the main payment of a purchase escrow whose terms set a held-back share | Partly released; the share stays in the escrow's confirmed balance with its own condition (FR-ESC-020) | Y | R1 |
| TC-STM-ESC-30 | Agreed | Funded | No (wrong escrow) | The bank credits this escrow's deposit to another escrow's virtual account or reference | Stays Agreed; the other escrow shows the money as credited but not matched, with no state change there either (RUL-34) | Y | R1 |
| TC-STM-ESC-31 | Ready to release | Client approved | No (converted amount short) | Money held in USD until release converts below the price at today's quote; the client tries to approve | Rejected; stays Ready to release; top-up requested (RUL-36) | Y | R1 |
| TC-STM-ESC-32 | Release approved | Released | No (short at sending) | The rate falls after the last approval; the send job runs | Not sent; stays Release approved waiting for the top-up; once the bank confirms it, sent that working day | Y | R1 |
| TC-STM-ESC-33 | Agreed | Funded | Yes (with a margin alert) | The bank confirms a deposit converted on arrival at a margin above the programme margin | Funded, because the money is at the bank; margin alert raised; nothing else blocked (FR-ESC-023) | Y | R1 |

### 5.4 Milestone

| ID | From | To | Valid | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-STM-MIL-01 | Not started | Submitted | Yes | Contractor submits complete evidence | Submitted | Y | R2 |
| TC-STM-MIL-02 | Submitted | Evidence checked | Yes | No flags; Haily accepts | Evidence checked | Y | R2 |
| TC-STM-MIL-03 | Submitted | Evidence checked | Yes | Flags present; reviewer clears each | Evidence checked; reviewer recorded | Y | R2 |
| TC-STM-MIL-04 | Submitted | Returned | Yes | Evidence incomplete or flag upheld | Returned with reasons | Y | R2 |
| TC-STM-MIL-05 | Returned | Submitted | Yes | Contractor resubmits | Submitted; resubmission count and earlier reasons kept | Y | R2 |
| TC-STM-MIL-06 | Evidence checked | Inspection scheduled | Yes | Unconflicted inspector assigned with a visit date | Inspection scheduled; inspector and client notified | Y | R2 |
| TC-STM-MIL-07 | Inspection scheduled | Inspected | Yes | Inspector records outcome | Inspected with outcome | Y | R2 |
| TC-STM-MIL-08 | Inspected (fail) | Returned | Yes | Fail recorded | Returned; contractor told what to fix | Y | R2 |
| TC-STM-MIL-09 | Inspected (pass, pass with defects) | Client approved | Yes | Client approves; re-priced amount shown (RUL-18) | Client approved | Y | R2 |
| TC-STM-MIL-10 | Client approved | Release approved | Yes | Two staff approve | Release approved | Y | R2 |
| TC-STM-MIL-11 | Release approved | Paid | Yes | Bank confirms | Paid; any defect value stays held (FR-BLD-006); dashboard updated | Y | R2 |
| TC-STM-MIL-12 | Not started (milestone 0, mobilisation) | Client approved | Yes | Contract signed; Haily staff confirm site handover | Client approved without evidence or inspection (RUL-09 exception); then normal staff approvals | Y | R2 |
| TC-STM-MIL-13 | Any before Paid | Frozen | Yes | Dispute opened, from each state | Frozen; origin recorded; scheduled inspection kept or cancelled per reviewer | Y | R2 |
| TC-STM-MIL-14 | Frozen | The state it came from | Yes | Dispute resolved | Returns to origin; approvals re-checked | Y | R2 |
| TC-STM-MIL-15 | Inspected (pass) | Inspected (pass) | Yes (no change) | Client silent past the configured reminder period (Q-13) | Stays Inspected; reminders sent; silence is never approval (RUL-11); escalation per Q-13 `[TO VERIFY]` | Y | R2 |
| TC-STM-MIL-16 | Not started (milestone 1 or later) | Client approved | No | Apply the mobilisation shortcut to any milestone other than 0 | Rejected (TC-RUL-09-07) | Y | R2 |
| TC-STM-MIL-17 | Not started | Evidence checked, Inspection scheduled, Inspected | No | Skip submission | Rejected | Y | R2 |
| TC-STM-MIL-18 | Submitted (flagged) | Evidence checked | No (trigger missing) | Case manager accepts without reviewer | Rejected | Y | R2 |
| TC-STM-MIL-19 | Evidence checked | Inspected | No | Record outcome without scheduling, or by an unassigned inspector | Rejected | Y | R2 |
| TC-STM-MIL-20 | Inspected (fail) | Client approved | No | Client approves a fail | Rejected | Y | R2 |
| TC-STM-MIL-21 | Evidence checked, Inspection scheduled | Client approved | No | Approve before inspection | Rejected | Y | R2 |
| TC-STM-MIL-22 | Client approved | Paid | No | Record bank payment without staff approvals | Rejected; alert | Y | R2 |
| TC-STM-MIL-23 | Frozen | Release approved, Paid | No | Approve or pay while frozen | Rejected | Y | R2 |
| TC-STM-MIL-24 | Paid | Any | No | Resubmit or re-approve | Rejected | Y | R2 |
| TC-STM-MIL-25 | Not started | Submitted | No (order) | Submit milestone 3 before milestone 2 passed | Rejected, or flagged per FR-MOB-011 | Y | R2 |
| TC-STM-MIL-26 | Client approved | Release approved | Race | Two second-approvals in parallel | One instruction only | Y | R2 |

### 5.5 Listing

| ID | From | To | Valid | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-STM-LST-01 | Draft | In verification | Yes | Listing fee paid | In verification | Y | R2 |
| TC-STM-LST-02 | In verification | Rejected | Yes | Report amber or red | Rejected; seller told why | Y | R2 |
| TC-STM-LST-03 | In verification | Live | Yes | Report green and in date | Live with badge | Y | R2 |
| TC-STM-LST-04 | Live | Suspended | Yes | Monitoring alert, dispute, failed fresh search, or misconduct (four sub-cases) | Suspended; badge hidden | Y | R2 |
| TC-STM-LST-05 | Reserved | Suspended | Yes | Fresh search fails after reservation, or monitoring alert, dispute or misconduct | Suspended; reservation ended; buyer told; proposed escrow cancelled before funding | Y | R2 |
| TC-STM-LST-06 | Suspended | Live | Yes | Issue resolved and report still in date | Live | Y | R2 |
| TC-STM-LST-07 | Live | Expired | Yes | Badge validity ends | Expired | Y | R2 |
| TC-STM-LST-08 | Reserved | Expired | Yes | Badge validity ends while reserved | Expired; reservation ended; buyer told to wait for re-verification | Y | R2 |
| TC-STM-LST-09 | Expired | In verification | Yes | Seller orders re-verification | In verification | Y | R2 |
| TC-STM-LST-10 | Live | Reserved | Yes | Buyer reserves | Reserved; fresh search started | Y | R2 |
| TC-STM-LST-11 | Reserved | Sold | Yes | Escrow released | Sold | Y | R2 |
| TC-STM-LST-12 | Reserved | Live | Yes | Buyer withdraws or reservation lapses, with the fresh search passed | Live; the passed fresh search date shown on the listing | Y | R2 |
| TC-STM-LST-13 | Reserved | Live | No (trigger missing) | Buyer withdraws before the fresh search result, or after it failed | Rejected; stays Reserved until the search result, or goes to Suspended on a fail | Y | R2 |
| TC-STM-LST-14 | Draft | Live | No | Publish without fee or verification | Rejected | Y | R2 |
| TC-STM-LST-15 | Rejected, Expired | Live | No | Republish directly | Rejected | Y | R2 |
| TC-STM-LST-16 | Suspended | Live | No (trigger missing) | Seller lifts suspension | Rejected; reviewer only | Y | R2 |
| TC-STM-LST-17 | Suspended, Expired | Reserved | No | Buyer reserves | Rejected | Y | R2 |
| TC-STM-LST-18 | Sold | Any | No | Relist the same listing | Rejected; new listing needed | Y | R2 |
| TC-STM-LST-19 | Live | Reserved | Race | Two buyers reserve at once | One reservation | Y | R2 |
| TC-STM-LST-20 | Reserved | Sold then Expired | Race | Escrow release and badge expiry on the same day | Sold wins if the bank confirmed before expiry; otherwise Expired and the escrow needs re-verification before release | Y | R2 |

### 5.6 Dispute

| ID | From | To | Valid | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-STM-DSP-01 | Open | Awaiting response | Yes | Other party notified | Awaiting response; deadline set | Y | R2 |
| TC-STM-DSP-02 | Awaiting response | Evidence | Yes | Response received | Evidence | Y | R2 |
| TC-STM-DSP-03 | Awaiting response | Evidence | Yes | Response deadline passes | Evidence; non-response recorded | Y | R2 |
| TC-STM-DSP-04 | Evidence | Decision | Yes | Evidence deadline passes | Decision | Y | R2 |
| TC-STM-DSP-05 | Evidence | Decision | Yes (early) | All parties confirm their evidence is complete before the deadline | Decision; early move recorded with each party's confirmation | Y | R2 |
| TC-STM-DSP-06 | Decision | Closed | Yes | Decision recorded and notified | Closed; linked freezes lifted or outcome applied | Y | R2 |
| TC-STM-DSP-07 | Decision | Decision (escalated) | Yes (no state change) | Decision deadline passes | Stays in Decision; escalated to the founder; escalation and date recorded; parties told | Y | R2 |
| TC-STM-DSP-08 | Open, Awaiting response, Evidence, Decision | Referred | Yes | Reviewer refers to mediation, from each state | Referred; releases stay frozen | Y | R2 |
| TC-STM-DSP-09 | Referred | Closed | Yes | Mediation outcome recorded | Closed | Y | R2 |
| TC-STM-DSP-10 | Open | Decision, Closed | No | Decide before response stage | Rejected | Y | R2 |
| TC-STM-DSP-11 | Evidence | Decision | No (trigger missing) | One party confirms complete; the other has not and the deadline has not passed | Rejected; stays in Evidence | Y | R2 |
| TC-STM-DSP-12 | Decision | Closed | No (trigger missing) | Close with no reasons or no notification | Rejected | Y | R2 |
| TC-STM-DSP-13 | Decision | Closed | No (conflict) | Decider is a party or approved the disputed release | Rejected (TC-DSP-004-02) | Y | R2 |
| TC-STM-DSP-14 | Closed | Any, including Referred | No | Reopen or refer | Rejected; new dispute needed | Y | R2 |
| TC-STM-DSP-15 | Open, Awaiting response, Evidence | Withdrawn | Yes | The party who raised the dispute withdraws it, from each state | Withdrawn; each frozen release returns to the state it came from; parties told | Y | R2 |
| TC-STM-DSP-16 | Open, Awaiting response, Evidence | Withdrawn | No (wrong actor) | The other party, or a reviewer, tries to withdraw | Rejected; dispute unchanged | Y | R2 |
| TC-STM-DSP-17 | Decision, Referred, Closed, Withdrawn | Withdrawn, or any state from Withdrawn | No | Withdraw from a later state; reopen a withdrawn dispute | Rejected; a new dispute is needed | Y | R2 |

### 5.7 Registration

From 01 v0.29 (C8 Registration, RUL-39). A registration starts in Documents held when the bank confirms the main release of a purchase, or the last stage release of an off-plan purchase (FR-CASE-017). Auto Y marks tests automated in `api/ownership/tests/test_ownership.py`.

| ID | From | To | Valid | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-STM-REG-01 | Documents held | Lodged | Yes | Haily's lawyer, holding the originals, records the lodgement with the registry's reference and evidence | Lodged; reference stored; the client's status updated | Y | R1 |
| TC-STM-REG-02 | Lodged | Acknowledged | Yes | Haily staff record the registry's acknowledgement from its official channel | Acknowledged; a held-back share's condition closes (RUL-39) | Y | R1 |
| TC-STM-REG-03 | Acknowledged | Query | Yes | The registry raises a query | Query; the text and date stored; the client told in plain words | Y | R1 |
| TC-STM-REG-04 | Query | Acknowledged | Yes | The lawyer answers with evidence and the registry accepts | Acknowledged | Y | R1 |
| TC-STM-REG-05 | Acknowledged | Registered | Yes | The certificate is issued and recorded with its number and evidence | Registered | Y | R1 |
| TC-STM-REG-06 | Registered | Handed over | Yes | Haily staff record the handover to the client or their representative, with a signature or photo | Handed over; the registration case completed | Y | R1 |
| TC-STM-REG-07 | Documents held, Lodged, Acknowledged, Query | Refused | Yes | The registry refuses, from each state, with a reason | Refused; the client told the same day; an incident for the case manager and the lawyer | Y | R1 |
| TC-STM-REG-08 | Documents held | Lodged | No (trigger missing) | Lodge with the originals not held, with no registry reference, or with no evidence; update the state straight in the database with no reference | Rejected; stays Documents held; the database refuses the update | Y | R1 |
| TC-STM-REG-09 | Lodged | Acknowledged | No (wrong actor) | The lawyer or a runner records the acknowledgement | Rejected (403); stays Lodged; the held-back share stays blocked | Y | R1 |
| TC-STM-REG-10 | Documents held, Lodged, Query | Registered | No | Record a certificate before the acknowledgement, or with a query open | Rejected | N | R1 |
| TC-STM-REG-11 | Registered, Handed over, Refused | Refused, or any state from Refused | No | Refuse after the certificate; refuse twice; reopen a refused registration | Rejected (state conflict); a new purchase is needed | Y | R1 |
| TC-STM-REG-12 | None | Documents held | Race | The bank's confirmation of the main release is recorded twice in parallel | One registration per escrow | Y | R1 |

### 5.8 Land watch

01 C8 has no land watch model (section 16, item 55). These tests follow the states in document 02 (`own_land_watch`, `own_watch_check`, `own_watch_alert`) and the build. A watch is Awaiting payment, Active, Lapsed or Ended. Each check is Open, then No change, Change found or Cancelled. An alert is Open, Incident opened, Instructed or Closed.

| ID | From | To | Valid | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-STM-WCH-01 | Awaiting payment | Active | Yes | The watch's fee order is paid | Active; paid until set; starting point recorded; searches and visits booked | Y | R2 |
| TC-STM-WCH-02 | Active | Lapsed | Yes | The paid-until date passes with no renewal | Lapsed; the client told with the dates of the last search and visit | Y | R2 |
| TC-STM-WCH-03 | Lapsed | Active | Yes | The client renews and pays | Active again | Y | R2 |
| TC-STM-WCH-04 | Awaiting payment, Active, Lapsed | Ended | Yes | The client or a case manager ends the watch, from each state | Ended; open checks cancelled; satellite monitoring ends; the client told | N | R2 |
| TC-STM-WCH-05 | Awaiting payment | Active | No (trigger missing) | Activate with the order unpaid; write Active with no paid-until date in the database | Rejected; the database refuses | N | R2 |
| TC-STM-WCH-06 | Ended | Any | No | Reopen or renew an ended watch | Rejected; a new watch is needed | N | R2 |
| TC-STM-WCH-07 | None | Awaiting payment | No (duplicate) | Start a second watch on the same plot for the same client while one is Awaiting payment or Active | The existing watch returned; the database allows only one live watch per client and plot | Y | R2 |
| TC-STM-WCH-08 | Open (check) | Change found | Yes | A reviewer records the finding after the visit's work is done | Change found; an alert opened; the client and case manager told the same day | Y | R2 |
| TC-STM-WCH-09 | Open (check) | No change, Change found | No (trigger missing) | A case manager decides; a reviewer decides before the work is done; Change found with no finding | Rejected; the check stays Open; the database refuses a change with no finding | Y | R2 |
| TC-STM-WCH-10 | Open (alert) | Incident opened | Yes | The case manager opens the incident with a note | Incident opened within the due time | Y | R2 |
| TC-STM-WCH-11 | Incident opened | Instructed | Yes | The client instructs and the lawyer's advice is linked as evidence | Instructed | Y | R2 |
| TC-STM-WCH-12 | Incident opened | Instructed | No (trigger missing) | No client instruction; an instruction recorded by staff; no lawyer's advice; a direct database update | Rejected in the service and by the database (RUL-40) | Y | R2 |
| TC-STM-WCH-13 | Open (alert), Incident opened, Instructed | Closed | Yes | The case manager closes with a note | Closed | Y | R2 |
| TC-STM-WCH-14 | Open (alert) | Instructed | No | Skip the incident | Rejected | N | R2 |
| TC-STM-WCH-15 | Closed (alert) | Any | No | Reopen a closed alert | Rejected; a new change raises a new alert | N | R2 |

---

## 6. End-to-end journey tests

Run in Playwright on staging against provider sandboxes. Mobile steps in J-03, J-05, J-10, J-11, J-12 and J-13 run with the field app on an emulator or real device. Each journey has a happy path (`-01`) and unhappy paths. J-09 to J-12 come from the redefinition in `docs/decisions/2026-11-01-diaspora-platform.md`; their unhappy paths are the abuse cases that matter most: money reaching a relative, a visit or errand that did not happen, and rent or premiums touching a Haily account. TC-E2E-J02-15 to -19 cover step 7 of J-02 and J-13 covers land watch, both from 01 v0.29; they are marked N until the Playwright journeys are written (the API paths are automated in `api/ownership/tests/test_ownership.py`).

| ID | Journey | Scenario | Personas | Steps (short) | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|---|
| TC-E2E-J01-01 | J-01 | Diaspora buyer orders on a phone, report released | P-01, P-03, P-04, P-05, P-06, P-07 | Sign up; identity check; order; pay by card; case accepted; tasks done; report signed; two approvals; download PDF; check hash; escrow offered | Each status visible in tracker with dates; PDF hash matches; escrow offer shown for green | Y | R1 |
| TC-E2E-J01-02 | J-01 | Local buyer pays by mobile money | P-02 | Order local tier; pay with mobile money | Price in GHS; case created after confirmation | Y | R1 |
| TC-E2E-J01-03 | J-01 | Payment fails then succeeds | P-01 | Card declined; retry with mobile money | One case only; one receipt | Y | R1 |
| TC-E2E-J01-04 | J-01 | Identity check fails | P-01, P-03 | Provider fails check; report ready | Report release blocked until manual check passes; client told what to do | Y | R1 |
| TC-E2E-J01-05 | J-01 | Red verdict | P-01 | Overlay result inside acquisition; report red | Released red report; no escrow offer; plain "do not buy" summary | Y | R1 |
| TC-E2E-J01-06 | J-01 | Reviewer returns report | P-04 | Reviewer returns with comments | Case back in progress; lawyer's approval cleared; client status unchanged in tone | Y | R1 |
| TC-E2E-J01-07 | J-01 | Slow, dropping connection | P-01 | Run J01-01 on 3G profile with a forced drop during site plan upload | Upload resumes or retries cleanly; no duplicate order; under NFR-PERF-01 targets | Y | R1 |
| TC-E2E-J01-08 | J-01 | Disputed plot site visit | P-03, P-06, P-07 | Plot flagged disputed | Visit cannot be assigned until risk screen and two people | Y | R1 |
| TC-E2E-J01-09 | J-01 | Runner hands in a search result | P-03, P-07, P-04 | Runner uploads a search result PDF; case manager tries to close the search task; later Haily records the official result from its own account | Task and report release blocked until the official result is recorded; the runner's file is marked "not evidence"; report then releases normally (RUL-30) | Y | R1 |
| TC-E2E-J02-01 | J-02 | Purchase through escrow, released | P-01, P-03, P-04, seller | Choose escrow; conditions copied; all accept; bank deposit recorded; fresh search; close conditions; two approvals; instruction; bank confirms | Every step visible to client; client never sees Haily account details; release confirmed | Y | R1 |
| TC-E2E-J02-02 | J-02 | Open condition blocks | P-03, P-04 | Leave consent condition open; try approval | Blocked with condition named | Y | R1 |
| TC-E2E-J02-03 | J-02 | Fresh search stale | P-03 | Move clock past window | Blocked; new fresh-search case ordered; release after it | Y | R1 |
| TC-E2E-J02-04 | J-02 | Only one approver available | P-04 | One approval; wait | Not sent; reminder to second approver; nothing reaches bank | Y | R1 |
| TC-E2E-J02-05 | J-02 | Bank confirmation mismatch | P-03 | Confirmation with different amount | Not marked Released; reviewer task | Y | R1 |
| TC-E2E-J02-06 | J-02 | Cancel and refund | P-01, P-03, P-04 | Seller withdraws; two staff approve cancellation | Refund instruction; Cancelled after bank confirms | Y | R1 |
| TC-E2E-J02-07 | J-02 | Seller declines terms | Seller | Seller rejects terms | Escrow stays Proposed; client told; no bank details shown | Y | R1 |
| TC-E2E-J02-08 | J-02 | Seller's bank details "change" by WhatsApp | P-01, P-03, P-04, seller | After funding, a message gives new bank details; case manager raises a change request instead; client approves; two staff approve; checks pass; release requested during and after the cooling-off period | Details from the message never reach the escrow; client told on a second channel; release to the new account only after the period (RUL-28) | Y | R1 |
| TC-E2E-J02-09 | J-02 | Seller's identity cannot be checked | P-03, seller | Seller offers a photocopy of a card; then the identity service is down; then the check passes | Escrow cannot fix the seller as payee until the national identity check passes; no photocopy accepted (RUL-31) | Y | R1 |
| TC-E2E-J02-10 | J-02 | Seller paid with no waiting period | P-01, P-03, P-04 | Client pays to the escrow's own virtual account; conditions close; client approves; two staff approve the same working day; the bank confirms the next working day | The payment page shows only the escrow's own number; the instruction goes on the day of the last approval; the client sees "Paid within 2 working days of your approval", then "Expected paid by"; the release clock shows the targets met (RUL-33, RUL-34) | Y | R1 |
| TC-E2E-J02-11 | J-02 | Deposit with the wrong reference | P-01, P-03 | Client pays with another escrow's reference; the bank credits it there; the case manager asks the bank to correct it; the bank posts the correction | Client sees "Deposit not matched"; neither escrow can release the money; after the correction the right escrow is Funded and the journey continues | Y | R1 |
| TC-E2E-J02-12 | J-02 | Held-back share until registration | P-01, P-03, P-04, seller | Terms set a held-back share; main release; registration lodged; share released | Partly released after the main payment; the share is paid only after its condition and the usual approvals (FR-ESC-020) | Y | R1 |
| TC-E2E-J02-13 | J-02 | Pay in through a transfer service, seller paid in cedis | P-01, P-03, P-04, seller | Client compares routes; picks a transfer partner into the escrow's cedi account; accepts the quote; partner delivers; bank confirms GHS received; conditions close; approvals; release | Quote recorded and matched to the GHS received; the seller is paid the GHS price; the client saw the margin, fees and "Haily takes no margin on the exchange" before sending | Y | R1 |
| TC-E2E-J02-14 | J-02 | Hold dollars until release, top up, refund the rest | P-01, P-03, P-04, seller | Client holds USD with the buffer; the rate falls past the buffer; the client is asked to top up and does; fresh quote; approvals; release; leftover refunded | Release blocked until the top-up is confirmed; seller paid the full GHS price; leftover refunded to the source account; every quote recorded | Y | R1 |
| TC-E2E-J02-15 | J-02 | Registration followed to the certificate (step 7) | P-01, P-03, P-04, P-05 | Main release confirmed; registration opens with the originals already held; the lawyer lodges within the window; Haily records the registry's acknowledgement; a registry query is answered; the certificate is issued and handed to Ama's representative | Ama sees each step with its date on home and the tracker; the purchase is not shown complete before the acknowledgement; the handover is recorded with a signature or photo; land watch is offered (J-13) | N | R1 |
| TC-E2E-J02-16 | J-02 | Lodgement late | P-01, P-03, P-05 | The lawyer has not lodged by the end of the window (`[5 working days, TO VERIFY]`) | The case manager and the lawyer alerted once; Ama told plainly that it is taking longer and when she will hear next (FR-CASE-018) | N | R1 |
| TC-E2E-J02-17 | J-02 | Registry refuses the registration | P-01, P-03, P-05 | The registry refuses after the lodgement | Ama told the same day with the reason; an incident for the case manager and the lawyer; the registration shows Refused | N | R1 |
| TC-E2E-J02-18 | J-02 | Originals with the seller | P-01, P-03, P-04, seller | The seller keeps the original indenture; the release is requested | Release blocked until Haily's lawyer records holding the originals (FR-ESC-030); then the normal approvals | N | R1 |
| TC-E2E-J02-19 | J-02 | Acknowledgement handed in by the lawyer | P-03, P-05 | The lawyer uploads a photo of the acknowledgement; later Haily records it from the registry's channel | The photo is not accepted as the acknowledgement; the held-back share stays held until Haily's record (RUL-39) | N | R1 |
| TC-E2E-J03-01 | J-03 | Build milestone paid on pass | P-01, P-08, P-09, P-04 | Create project; BoQ; contractor; app capture; submit; evidence checked; inspection pass; client approves; two approvals; bank pays | Dashboard shows photos, result and payment | P | R2 |
| TC-E2E-J03-02 | J-03 | Inspection fail and resubmit | P-08, P-09 | Fail; contractor fixes; resubmit; pass | No payment on fail; payment after pass | P | R2 |
| TC-E2E-J03-03 | J-03 | Pass with defects | P-09 | Two defects valued | Payment minus defect value; balance after defects closed | P | R2 |
| TC-E2E-J03-04 | J-03 | Fraud flags | P-08, P-04 | Submit from 2 km away; reuse photo hash from another project | Flags raised; reviewer upholds; Returned; confirmed fraud removes contractor (FR-BLD-010) | P | R2 |
| TC-E2E-J03-05 | J-03 | Conflicted inspector | P-03 | Assign inspector linked to contractor | Blocked | Y | R2 |
| TC-E2E-J03-06 | J-03 | Re-pricing change | P-01 | Rate guide changes before approval | Client sees new GHS amount and approves again | Y | R2 |
| TC-E2E-J03-07 | J-03 | Offline site | P-08 | Capture with no signal; close app; reboot; reconnect next day | Submission arrives complete; capture times preserved; server time recorded | N | R2 |
| TC-E2E-J04-01 | J-04 | Buy verified listing | P-10, P-01 | Developer lists; verification green; live with badge; buyer opens full report; reserves; fresh search; escrow per J-02; release | Listing Sold; success fee invoiced | Y | R2 |
| TC-E2E-J04-02 | J-04 | Plot fails verification | P-10 | Report amber | Listing Rejected; never public | Y | R2 |
| TC-E2E-J04-03 | J-04 | Badge expires while buyer browsing | P-01 | Clock past validity | Badge gone; reserve disabled | Y | R2 |
| TC-E2E-J04-04 | J-04 | Fresh search finds a new caveat | P-01, P-03 | Fresh search red after reservation | Reservation ends; listing suspended; escrow cancelled before funding | Y | R2 |
| TC-E2E-J05-01 | J-05 | Fund project, supplier paid on stage | P-13 | Create project; checks pass; bank holds; invoice and receipts; stage confirmed; two approvals | Supplier paid directly | Y | R2 |
| TC-E2E-J05-02 | J-05 | Supplier fails check | P-13 | Supplier fails | Cannot be paid; owner told | Y | R2 |
| TC-E2E-J05-03 | J-05 | Runner asks for cash | P-13 | Runner submits invoice in own name | Rejected (RUL-21) | Y | R2 |
| TC-E2E-J05-04 | J-05 | Amount above AML threshold | P-13 | Budget above threshold | Enhanced checks before bank accepts money | Y | R2 |
| TC-E2E-J06-01 | J-06 | Bank checks with consent | P-12, P-01 | Client consents; partner queries | Verdict and date returned | Y | R2 |
| TC-E2E-J06-02 | J-06 | No consent | P-12 | Partner queries | Only "report exists" | Y | R2 |
| TC-E2E-J06-03 | J-06 | Consent withdrawn | P-01, P-12 | Client withdraws; partner queries | Verdict no longer returned | Y | R2 |
| TC-E2E-J06-04 | J-06 | Bad key and rate limit | P-12 | Revoked key; burst calls | 401; 429 | Y | R2 |
| TC-E2E-J07-01 | J-07 | Dispute decided, release resumes | Buyer, seller, P-04 | Open dispute on funded escrow; statements; decision | Frozen then Funded; release follows normal checks | Y | R2 |
| TC-E2E-J07-02 | J-07 | Party misses deadlines | Seller | No response | Moves on at deadlines; decision recorded | Y | R2 |
| TC-E2E-J07-03 | J-07 | Mediation | P-04 | Refer | Referred; frozen until outcome | Y | R2 |
| TC-E2E-J07-04 | J-07 | Dispute between approval and bank payment | P-04 | Open dispute after two approvals | Instruction not sent; if already sent, bank recall procedure triggered (Q-12 `[TO VERIFY]`) | P | R2 |
| TC-E2E-J08-01 | J-08 | Existing building verified | P-01 | Order building check; extra steps done | Report includes permit, structural, occupancy, rates and bills | Y | R1 |
| TC-E2E-J08-02 | J-08 | Tenant found | P-01, P-03 | Tenancy found | Amber with vacant possession condition | Y | R1 |
| TC-E2E-J08-03 | J-08 | Release needs keys and vacant possession | P-03, P-04 | Close all but vacant possession | Release blocked until keys and vacant possession evidence closed | Y | R1 |
| TC-E2E-J09-01 | J-09 | Pay a hospital bill directly, receipt returned | P-15, P-03, P-04, institution contact | Add mother and hospital; staff verify institution; upload bill; checks pass; Kwabena approves; pays partner bank; two staff approve; bank pays hospital; receipt uploaded | Every step on the dashboard; hospital's account only; receipt on the family member statement; no Haily account shown | Y | R1 |
| TC-E2E-J09-02 | J-09 | School fees each term | P-15 | Set per-term schedule; two terms pass | Reminder each term; payment only after approval; enrolment confirmation returned where the school agrees | Y | R1 |
| TC-E2E-J09-03 | J-09 | Payee account name mismatch | P-15, P-03 | Institution's account name is a person's name | Verification fails; invoice cannot be approved; client told why in plain words | Y | R1 |
| TC-E2E-J09-04 | J-09 | Fake institution | Attacker as "institution" | Register a clinic with a copied name and a registration number from another body | Verification fails; look-alike flagged; nothing payable (TC-SEC-33) | Y | R1 |
| TC-E2E-J09-05 | J-09 | Invoice for the wrong patient or altered | P-15 | Upload a bill naming another patient; upload a bill with the amount edited | Both flagged; approval blocked until staff resolve; original hash kept (TC-SEC-34) | Y | R1 |
| TC-E2E-J09-06 | J-09 | Receipt never returned | P-03 | Payment confirmed; institution silent past the target | Payment marked receipt overdue; chase task; client told; metric updated | Y | R1 |
| TC-E2E-J09-07 | J-09 | Institution takes cash only | P-15, P-03 | Kwabena adds a pharmacy that cannot receive a bank transfer | Marked not eligible for direct payment; Kwabena told plainly that Haily cannot pay it and never pays cash; no cash or runner payment offered; no invoice can be approved for it (FR-FEE-006) | P | R1 |
| TC-E2E-J09-08 | J-09 | Family member asks for money instead | P-15 | Kwabena tries to add his nephew as a payee | Rejected: Haily pays institutions only; plain explanation (RUL-22) | Y | R1 |
| TC-E2E-J09-09 | J-09 | Add money to a held amount from abroad | P-15, P-03 | Kwabena adds GBP to the amount held for his mother's bills, choosing a route after comparing the GHS each delivers | Quote shown and recorded before he sends; the statement shows the GBP received, the rate and the GHS held; the bank's conversion checked against the quote | Y | R1 |
| TC-E2E-J10-01 | J-10 | Care visits confirmed and paid | P-15, P-17, family member, P-03 | Create care plan; vetted carer assigned; carer checks in, completes items, photos, checks out; mother confirms with one-tap code; carer paid for confirmed visits | Dashboard shows each visit with time, items and photos; carer paid only for confirmed visits | P | R2 |
| TC-E2E-J10-02 | J-10 | Carer confirms own visit | P-17 | Carer enters the family code from own phone | Rejected; flagged; client told (TC-RUL-23-02) | Y | R2 |
| TC-E2E-J10-03 | J-10 | Missed visit | P-15 | Carer does not check in | Alert to Kwabena and Haily within the configured time; visit not paid; replacement visit offered | Y | R2 |
| TC-E2E-J10-04 | J-10 | Check-in from the wrong place | P-17 | Mock location at the address while 3 km away | Flagged; visit not payable without review (TC-SEC-36) | P | R2 |
| TC-E2E-J10-05 | J-10 | Family does not confirm | Family member | No confirmation within the configured period | Visit unconfirmed; carer not paid; client and Haily alerted; reviewer decides | Y | R2 |
| TC-E2E-J10-06 | J-10 | Carer raises a welfare concern | P-17, P-04 | Carer finds the mother unwell | Client and reviewer notified same day; concern in restricted log; follow-up recorded | Y | R2 |
| TC-E2E-J10-07 | J-10 | Carer's vetting lapses mid-plan | P-03 | Background check expires | Assignments suspended; family told who the replacement is; no visit by the lapsed carer is payable | Y | R2 |
| TC-E2E-J11-01 | J-11 | Property managed: rent to owner, repair paid after inspection | P-16, tenant, P-09, P-08, P-03, P-04 | Register house; condition inspection; tenant and agreement; rent account is Akosua's own; rent lines imported; repair reported; two quotes; Akosua approves; money held; work inspected; two staff approve; contractor paid | Dashboard shows rent received, repair, inspection and photo timeline; rent never touches Haily | P | R2 |
| TC-E2E-J11-02 | J-11 | Rent routed to a Haily account | Staff | Set rent account to a Haily fee account | Rejected; alert (TC-RUL-24-02) | Y | R2 |
| TC-E2E-J11-03 | J-11 | Rent routed to the uncle | P-16 | Enter the uncle's account as the rent account | Rejected: account must be in the owner's name | Y | R2 |
| TC-E2E-J11-04 | J-11 | Repair with one quote or without inspection | P-03 | Approve with one quote; release before inspection | Both blocked | Y | R2 |
| TC-E2E-J11-05 | J-11 | Late rent | Tenant | No rent line by due date | Owner and Haily alerted; tenant reminded | Y | R2 |
| TC-E2E-J11-06 | J-11 | Tenant tries to see owner data | Tenant | Open owner's dashboard, other properties, repair quotes | 404 | Y | R2 |
| TC-E2E-J12-01 | J-12 | Ghana Card renewal and title application lodged | P-01, P-17, P-03 | Order two errands; checklist and fees shown; upload documents; pay into partner bank; agent lodges; fees paid to the agency; receipts uploaded; finished document uploaded and checked; handover to representative | Each step in plain language; agency paid only; completion only on the checked document | P | R2 |
| TC-E2E-J12-02 | J-12 | Agent asks for cash or own account as payee | P-17 | Payee set to the agent | Rejected (RUL-22); flagged | Y | R2 |
| TC-E2E-J12-03 | J-12 | Completion without the document | P-17 | Agent marks errand complete; no document | Not complete; no payable for the agent (RUL-23, FR-PRO-002) | Y | R2 |
| TC-E2E-J12-04 | J-12 | Reused acknowledgement | P-17 | Upload an acknowledgement image used on another errand | Flagged; step not recorded | Y | R2 |
| TC-E2E-J12-05 | J-12 | Documents missing from checklist | P-01 | Omit one required document | Errand not assigned; client told what is missing | Y | R2 |
| TC-E2E-J12-06 | J-12 | Official fee changes after order | P-03 | Agency fee differs from catalogue | Client shown the difference and approves before payment; catalogue update task raised | Y | R2 |
| TC-E2E-J12-07 | J-12 | Errand in the test country | P-14, P-03 | Order a Testland errand | Testland catalogue, currency and agency used; Ghana staff cannot see it | Y | R2 |
| TC-E2E-J13-01 | J-13 | Watch my land, no change | P-01, P-03, P-04, P-06 | Ama puts the plot she bought through Haily on watch and pays; the starting point is recorded; a search runs on schedule; a field professional visits with Haily Field; a satellite comparison runs | Ama sees each check with its date, photos and "No change found", and when the next search and visit are due | N | R2 |
| TC-E2E-J13-02 | J-13 | New application at the registry | P-01, P-03, P-04, P-05 | The scheduled search shows a new application on the plot | Ama and the case manager told the same day; the incident opened within `[1 working day, TO VERIFY]`; Ama sees the evidence and her options and engages a lawyer from the page | N | R2 |
| TC-E2E-J13-03 | J-13 | Pillars missing on a visit | P-01, P-03, P-04, P-06 | The visit finds two pillars missing | Change found; alert and incident as in -02; Ama is offered pillars replaced by a licensed surveyor, paid against evidence after her approval and two staff approvals (FR-WCH-007) | N | R2 |
| TC-E2E-J13-04 | J-13 | Clearing seen from the satellite | P-01, P-03, P-06 | The satellite comparison shows clearing on the plot | An alert and a visit to look on the ground, after the risk screen and with two people where the plot is disputed (RUL-17) | N | R2 |
| TC-E2E-J13-05 | J-13 | Ama asks Haily to remove the people | P-01, P-03, P-05 | People are building on the plot; Ama asks Haily to "get them off" | No action against anyone on the land until Ama's instruction and the lawyer's advice are on file; the options shown are lawful routes only (RUL-40) | N | R2 |
| TC-E2E-J13-06 | J-13 | A plot Haily has not verified | P-01 | Ama tries to watch a plot with no Haily purchase or report | Refused; she is offered a land report first (J-01) | N | R2 |
| TC-E2E-J13-07 | J-13 | Watch lapses unpaid | P-01 | Ama does not renew | Ama told the plot is no longer watched, with the dates of the last search and visit; renewing restores the watch | N | R2 |

---

## 7. Non-functional tests

| ID | NFR | Method | Tool (proposed) | Target | Environment | Pass criterion | Rel |
|---|---|---|---|---|---|---|---|
| TC-NFR-PERF-01-01 | NFR-PERF-01 | Load key portal pages on throttled profile, 20 runs each | Playwright with network throttling; Lighthouse CI | Useful content (largest contentful paint) under 3 s at p75 on 1.6 Mbps, 300 ms latency | staging | p75 under 3 s on every P1 page | R1 |
| TC-NFR-PERF-02-01 | NFR-PERF-02 | Measure transferred bytes on first load, cache empty | Lighthouse CI budgets; Playwright request log | Under 500 KB excluding user-opened images | CI and staging | Budget check fails the build when exceeded | R1 |
| TC-NFR-PERF-03-01 | NFR-PERF-03 | Load test mixed read and write traffic | k6 | Reads p95 under 500 ms; writes p95 under 1 s at 10 times the stated R1 load: 20,000 client accounts, 1,500 open cases, 500 users at once (10 times 2,000, 150 and 50 in NFR-PERF-03). Traffic mix adds institution payments and dashboard loads (assumption) | staging sized like production | Targets met for 30 minutes steady state; error rate under 0.1% (assumption) | R1 |
| TC-NFR-PERF-03-02 | NFR-PERF-03 | Soak test | k6 | Expected R1 load (2,000 accounts, 150 open cases, 50 users at once) for 8 hours | staging | No memory growth trend; no latency drift above target | R1 |
| TC-NFR-PERF-04-01 | NFR-PERF-04 | Save polygons with all layers loaded, single and concurrent | pytest timing; k6 | Overlay results within 30 s | staging with full layer set | 95% (assumption) under 30 s; none lost | R1 |
| TC-NFR-PERF-05-01 | NFR-PERF-05 | Measure cold start and download size of both apps on the reference 2 GB Android device | Android macrobenchmark; Play Console size report | Start under 3 s; download under 30 MB | Physical device lab | Median cold start under 3 s over 10 runs for each app; each app's release download under 30 MB | R2 |
| TC-NFR-PERF-05-02 | NFR-PERF-05 | Measure cold start and download size of both apps on the oldest supported iPhone | Xcode launch metrics; App Store Connect size report | Start under 3 s; download under 30 MB | Physical device lab | Median cold start under 3 s over 10 runs for each app; each app's download under 30 MB for that device | R2 |
| TC-NFR-PERF-06-01 | NFR-PERF-06 | Run a set of approvals on staging, including weekends, public holidays and late-day approvals | pytest with a controlled clock; bank channel stub | Instruction sent on the working day of the last approval | staging | Every instruction sent on that working day; none held (RUL-33) | R1 |
| TC-NFR-PERF-06-02 | NFR-PERF-06 | Measure the bank's payment time and the median from the release clock on live purchase escrows | Release clock report (FR-ESC-018) | Bank pays within `[2 working days, TO VERIFY]` of the instruction; last condition closed to seller paid `[5 working days, TO VERIFY]` or less at the median | production | Monthly report by country meets both targets; checked after the first live month and at each release, as for NFR-AVL-01 | R1 |
| TC-NFR-AVL-01-01 | NFR-AVL-01 | External uptime checks every minute | Synthetic monitoring `[TO VERIFY]` tool | 99.5% monthly, excluding announced maintenance | production | Monthly report shows at least 99.5%; checked at R1 go-live plus 1 month as part of acceptance | R1 |
| TC-NFR-AVL-01-02 | NFR-AVL-01 | Fail one instance and one availability zone | AWS fault injection `[TO VERIFY]` | Service continues | staging | No user-visible outage beyond health-check failover time | R1 |
| TC-NFR-AVL-01-03 | NFR-AVL-01 | Maintenance cap and notice | Maintenance log and announcement records | Maintenance announced 48 hours ahead; at most 4 hours a month excluded | production | Monthly report excludes only windows announced 48 hours ahead; excluded time never above 4 hours; anything beyond counts as downtime | R1 |
| TC-NFR-AVL-02-01 | NFR-AVL-02 | Restore database and storage to a point in time | Runbook in document 06 | RPO 1 hour; RTO 4 hours | Isolated restore account | Data loss at most 1 hour; service usable within 4 hours (OAT-02) | R1 |
| TC-NFR-AVL-03-01 | NFR-AVL-03 | Inspect storage replication and object lock | AWS config checks | Two copies in separate locations | staging and production | Replication on; test object present in both locations; deletion of primary leaves copy | R1 |
| TC-NFR-SEC-01-01 | NFR-SEC-01 | Scan endpoints for protocol versions; check storage and database encryption settings | testssl.sh; AWS config rules | TLS 1.2 or later; encryption at rest on | staging and production | No TLS below 1.2; every store encrypted | R1 |
| TC-NFR-SEC-02-01 | NFR-SEC-02 | Inspect password hashing; idle staff session | Unit test; Playwright with clock | Argon2id or equivalent; staff timeout 30 min | CI | Hash algorithm and parameters as set; staff session ends after 30 min idle and not before | R1 |
| TC-NFR-SEC-03-01 | NFR-SEC-03 | Independent penetration test | External firm | No open high or critical findings | staging matching release candidate | Retest letter confirms closure | R1 |
| TC-NFR-SEC-04-01 | NFR-SEC-04 | Scan repository history, images and configuration for secrets | gitleaks or equivalent; image scan | No secrets in code or config | CI | Zero findings; secrets loaded from secrets manager at runtime | R1 |
| TC-NFR-SEC-05-01 | NFR-SEC-05 | ASVS L2 checklist verification (section 8.3) | Checklist plus ZAP and manual tests | All applicable L2 items pass | staging | Every applicable item has evidence; failures closed or accepted by product owner in writing | R1 |
| TC-NFR-PRIV-01-01 | NFR-PRIV-01 | Audit every service against the data location register | Infrastructure inventory script | All personal data in accepted locations `[TO VERIFY]` | production | Register complete; no store outside accepted regions | R1 |
| TC-NFR-PRIV-02-01 | NFR-PRIV-02 | Compare schema fields to data catalogue | Schema diff script in CI | Each personal field has a purpose | CI | Build fails on a new personal field without a catalogue entry | R1 |
| TC-NFR-USE-01-01 | NFR-USE-01 | Moderated usability test (section 10.2) | Remote session recording | 5 diaspora users order on own phone, unaided | staging with sandbox payment | At least 4 of 5 complete without help; median time of completed runs under 10 minutes | R1 |
| TC-NFR-USE-02-01 | NFR-USE-02 | Flesch-Kincaid grade on all status templates | Script computing the Flesch-Kincaid grade level | Grade 7 or lower | CI | Every status and notification template scores grade 7 or lower; failures listed and fail the build | R1 |
| TC-NFR-USE-02-02 | NFR-USE-02 | Plain English review | Manual review by 3 users from P-01, P-02 and P-15 groups | Understood without help | staging | Each user restates meaning correctly for 10 sample messages, including institution payment and care visit messages | R1 |
| TC-NFR-A11Y-01-01 | NFR-A11Y-01 | Automated checks on every web page and state | axe-core in Playwright | WCAG 2.2 AA | CI and staging | Zero serious or critical violations | R1 |
| TC-NFR-A11Y-01-02 | NFR-A11Y-01 | Manual web audit (section 10.1) | Screen readers, keyboard, zoom | WCAG 2.2 AA | staging | No open AA failures on P1 journeys | R1 |
| TC-NFR-A11Y-01-03 | NFR-A11Y-01 | Both apps on Android, audited against WCAG 2.2 AA using Android's accessibility guidance | Accessibility Scanner; TalkBack; font scale 200%; Espresso accessibility checks | Same level as web, mapped to Android checks (section 10.1) | Device lab | No open failure on capture, checklist, check-in and submission screens or on the client app's P1 screens; contractors and carers with low vision complete a visit with TalkBack | R2 |
| TC-NFR-A11Y-01-04 | NFR-A11Y-01 | Both apps on iOS, audited against WCAG 2.2 AA using Apple's accessibility guidance | Accessibility Inspector; VoiceOver; largest Dynamic Type size; Reduce Motion | Same level as web, mapped to iOS checks (section 10.1) | Device lab | No open failure on the P1 screens of either app; a client using VoiceOver approves an invoice with the second factor | R2 |
| TC-NFR-OBS-01-01 | NFR-OBS-01 | Check trace IDs and alerts | Integration test; alert drills | Trace ID on every request; alerts on errors, latency, upload queue, job failures | staging | Trace ID in logs for API, worker and app upload; each alert fires in a drill within 5 minutes (assumption) | R1 |
| TC-NFR-MNT-01-01 | NFR-MNT-01 | Coverage report; RUL coverage check | coverage.py; script mapping `rul` tags to RUL IDs | 80% lines of core API; every RUL-01 to RUL-34 tested | CI | Gate fails below 80% or if any RUL-nn has no passing test | R1 |
| TC-NFR-MNT-02-01 | NFR-MNT-02 | Add a test country through configuration only | Admin UI; diff of code repository | No code change outside integrations | staging | Testland case, payment and dashboard work end to end; code diff empty apart from new integration adapters (TC-CTY-001-01) | R1 |
| TC-NFR-MNT-02-02 | NFR-MNT-02 | Add a test product line through configuration only | Admin UI: case template, condition set, schedule | No code change | staging | A new line (for example "borehole project") runs verify, hold, release end to end with no code change | R2 |
| TC-NFR-SCL-01-01 | NFR-SCL-01 | Load test on `seed-scale` data | k6; PostgreSQL query plans | 2,000 open cases, 500 projects, 20,000 listings, plus 5,000 institution payments and 2,000 visits a month (assumption) | staging | NFR-PERF-03 targets still met; no table scans on hot paths | R2 |
| TC-NFR-LOC-01-01 | NFR-LOC-01 | Static scan for hard-coded user-facing strings; pseudo-locale run | i18n lint; pseudo-localisation | All strings in translation files | CI | Zero hard-coded strings; pseudo-locale shows no untranslated text | R1 |
| TC-NFR-AUD-01-01 | NFR-AUD-01 | Read audit entries for archived data near retention end | Integration test with clock | Readable for full retention | staging | Entries for records at retention minus one day are readable and chain-verifiable | R1 |
| TC-NFR-STORE-01-01 | NFR-STORE-01 | Store review checklist and store approval for each release of each app | Checklist against the App Store Review Guidelines and the Google Play Developer Program Policies (TC-STORE-03) | Every item met; both stores approve | TestFlight, Play testing tracks, store review | Checklist complete with evidence; both apps approved by both stores for the release | R2 |
| TC-NFR-STORE-01-02 | NFR-STORE-01 | Privacy labels and Data safety forms match the data catalogue | Generated disclosure diff in CI; network capture of each app on staging (TC-STORE-04) | No undeclared data collected or shared | CI and staging | Build fails on drift; capture shows no data type missing from the disclosures | R2 |
| TC-NFR-STORE-02-01 | NFR-STORE-02 | Supported OS versions cover active users | OS version report from app analytics per launch country; public share data before launch `[TO VERIFY]` | At least 95% of active users on supported versions | production | Report every six months shows at least 95% per country; oldest supported versions pass the P1 smoke suite | R2 |

---

## 8. Security testing plan

### 8.1 Approach

Security testing is threat-driven. The main threats are people who want money released without proof, want money to reach a relative or themselves instead of a verified institution, want evidence to look real when it is not, or want personal data. The redefinition adds threats around institutions, invoices, payees, check-ins, confirmation codes and country separation. Each threat below has a test. Threat cases run in staging. Automated ones run nightly. Manual ones run before each release and are repeated by the penetration tester.

### 8.2 Threat-driven test cases

| ID | Threat | Linked requirements | Test | Expected result | Auto | Rel |
|---|---|---|---|---|---|---|
| TC-SEC-01 | Bypass two-person release by replaying the first approver's request as the second | RUL-05, FR-ESC-007 | Capture approval request; replay with second session and with changed user ID | Rejected; approver is taken from the authenticated session only | Y | R1 |
| TC-SEC-02 | Bypass two-person release with two accounts owned by one person | RUL-05 | Create two staff accounts with same phone or device; approve | Rejected or flagged; staff onboarding requires identity link (TC-RUL-05-04) | P | R1 |
| TC-SEC-03 | Send instruction by calling the send endpoint directly | RUL-05, RUL-06 | Call send with valid staff token on Ready to release escrow | Rejected; send only from Release approved state | Y | R1 |
| TC-SEC-04 | Change release amount or payee between approval and sending | FR-ESC-008 | Modify instruction record or file in storage | Signature check fails; send blocked; alert | Y | R1 |
| TC-SEC-05 | Social engineering: forged bank confirmation uploaded to mark Funded or Released | FR-ESC-004, FR-ESC-009 | Upload edited bank letter as case manager A | Not Funded or Released until a second staff member checks it against the bank channel (FR-ESC-004); the checker's procedure requires contact with the bank, not just the letter `[TO VERIFY]` with the bank | P | R1 |
| TC-SEC-06 | Replay signed milestone evidence from a past milestone or another project | FR-MOB-004, FR-MOB-011 | Resubmit a previously accepted signed item | Hash already seen; flagged; not counted | Y | R2 |
| TC-SEC-07 | Gallery upload spoofing: inject a pre-made photo into the capture pipeline | RUL-08, FR-MOB-002 | Hook camera API on rooted device; use virtual camera app; intercept upload and swap file | Hash or signature mismatch, or Play Integrity or App Attest check fails; item flagged | P | R2 |
| TC-SEC-08 | GPS spoofing with mock location apps | FR-MOB-003, FR-MOB-011 | Enable mock location; capture on site coordinates from far away | Mock location detected and flagged; cross-check with network position and image metadata where possible | P | R2 |
| TC-SEC-09 | Device clock set back | FR-MOB-011 | Set device time 3 days back; capture | Device-server time gap flagged | Y | R2 |
| TC-SEC-10 | Extract device signing key | FR-MOB-004 | Attempt key export on a rooted Android phone and a jailbroken iPhone | Key is non-exportable (Android Keystore hardware-backed where available; Secure Enclave on iPhone); attestation recorded | N | R2 |
| TC-SEC-11 | IDOR on cases, reports, evidence, escrows, projects, listings, disputes | FR-ACC-007 | Generated test: for every object endpoint, every role, request objects owned by another user | 404 in all unauthorised cases; 100% matrix pass | Y | R1 |
| TC-SEC-12 | Guess or share evidence links | FR-EVD-003 | Enumerate keys; reuse expired link; open link while signed out | Refused; bucket not listable | Y | R1 |
| TC-SEC-13 | Audit log tampering by an administrator | FR-AUD-002 | Use admin UI, API, Django admin, and data export-import | No path edits or deletes entries | Y | R1 |
| TC-SEC-14 | Audit log tampering by a database superuser | FR-AUD-004 | Edit an entry in a copy; run verifier; check external hash anchor `[TO VERIFY]` | Break detected | Y | R1 |
| TC-SEC-15 | Partner API consent bypass | RUL-16, FR-PTR-002 | Query with another partner's consent ID; change partner ID in body; query coordinates near a consented plot | No verdict without matching consent for this partner | Y | R2 |
| TC-SEC-16 | Partner API enumeration of plots | FR-PTR-001, FR-PTR-004 | Sweep coordinates and references | Rate limited; anomalies alerted; responses do not reveal owner data | Y | R2 |
| TC-SEC-17 | SMS and WhatsApp content leakage | FR-NTF-004 | For every SMS and WhatsApp template and every event, render with fixture data containing verdicts, amounts above threshold and third-party names | No forbidden content in any rendered message | Y | R1 |
| TC-SEC-18 | Account takeover by SIM swap on one-time codes | FR-ACC-002, FR-ACC-003 | Use one-time code sign-in for a staff user | Staff and approvers cannot sign in with SMS code alone; authenticator app or key required `[TO VERIFY]` design choice | Y | R1 |
| TC-SEC-19 | Lockout abuse to stop approvers working | FR-ACC-009 | Lock a known approver by failed attempts | Lockout happens as specified; alert to admin; at least three staff hold release rights so a release is never blocked by one lockout (assumption) | Y | R1 |
| TC-SEC-20 | Payment webhook forgery | FR-ORD-004, FR-PAY-001 | Send unsigned or wrongly signed webhook | Rejected; no case created | Y | R1 |
| TC-SEC-21 | Escrow bank details changed by an insider | FR-ESC-003, FR-ADM-003 | Change bank account on bank partner record as one administrator | Pending until a second administrator approves; founder alerted; client-facing details show change history; old details used until approval | Y | R1 |
| TC-SEC-22 | Malicious file upload: malware, polyglot, XXE in office files, oversized images | FR-EVD-005 | Upload fixtures | Rejected or safely stored and never rendered inline | Y | R1 |
| TC-SEC-23 | Stored cross-site scripting through case messages, listing text and file names | FR-CASE-015, FR-LST-001 | Inject payloads | Escaped everywhere; content security policy blocks inline script | Y | R1 |
| TC-SEC-24 | Locked scope text changed through template import | RUL-04 | Import template with altered section 12 | Rejected | Y | R1 |
| TC-SEC-25 | Report hash checker used to find reports | FR-RPT-008 | Submit many references | Rate limited; no data beyond match result | Y | R1 |
| TC-SEC-26 | Licence spoofing: professional uploads fake licence | RUL-20 | Upload fake licence document | Not verified until staff check with the licence body; cannot sign | N | R1 |
| TC-SEC-27 | Inspector collusion through a new company | RUL-10 | Inspector and contractor share phone, bank account or address | Link detected and flagged `[TO VERIFY]` link sources | P | R2 |
| TC-SEC-28 | Bulk data theft through CSV export | FR-DPR-005, FR-ANL-002 | Export repeatedly with filters to rebuild client list | Personal data not in metric exports; volume alerts | Y | R1 |
| TC-SEC-29 | Incident log exposure | FR-CASE-010 | Access as every role except safety roles | Refused | Y | R1 |
| TC-SEC-30 | Secrets in mobile app | NFR-SEC-04 | Decompile APK; search for keys | No secrets; only public configuration | Y | R2 |
| TC-SEC-31 | Cross-tenant access between developer organisations | FR-ACC-011 | Developer A user opens developer B listing admin | Refused | Y | R2 |
| TC-SEC-32 | Cross-country data access through the application | FR-CTY-001, FR-ACC-007 | Testland staff and clients query Ghana data and the reverse: list, search, direct ID, export, dashboard, partner API, evidence links, notifications | Refused in every path; 404 on IDs; generated matrix over every object type, role and country passes 100% | Y | R1 |
| TC-SEC-33 | Institution impersonation: an attacker registers a fake school, clinic or agency, or copies a real one's name, to receive a client's payment | RUL-22, FR-FEE-001 | Register with a made-up registration number; with a registration number from a different body; with a real institution's name and a new account; with the contact's phone matching a family member on the account | Verification fails or is flagged in every case; no invoice can be approved; look-alike names routed to a reviewer; attempts audited | P | R1 |
| TC-SEC-34 | Invoice tampering: amount, payee or patient changed after upload or in transit | FR-FEE-002, FR-EVD-001 | Edit the stored invoice file; replay the upload with a changed amount; submit an invoice PDF with hidden layers; change the reference to another family member | Stored hash mismatch detected; a changed invoice is a new version needing re-approval; hidden-layer PDF flattened or rejected; reference mismatch flagged | Y | R1 |
| TC-SEC-35 | Payee substitution at release time: the payee account is changed between approval and sending, or the instruction is built from a stale payee record | FR-ESC-015, FR-ESC-008 | Edit the institution or supplier account after two approvals; race an account edit against instruction generation; change the account in the instruction file | Approvals invalidated on any payee change; instruction built only from the payee version that was approved; signature check fails on a changed file; alert raised | Y | R1 |
| TC-SEC-36 | Carer check-in GPS spoofing | FR-MOB-012, FR-CARE-003, RUL-23 | Mock location app; replay of an earlier check-in payload; check-in from a second device at the address while the carer is elsewhere | Mock location detected and flagged; replayed payload rejected (nonce and server time); device not matching the carer's registered device flagged; visit not payable without review; network position cross-check where possible | P | R2 |
| TC-SEC-37 | Family confirmation code brute force or theft | FR-CARE-004, RUL-23 | Enumerate one-tap codes; reuse a code from an earlier visit; enter the code from the carer's device or IP; intercept the SMS carrying the code `[TO VERIFY]` channel | Code locked after 5 wrong attempts (FR-CARE-004) and rate limited per visit and per device; codes single-use and bound to the visit; code accepted only from the family member's registered channel; alert on lockout | Y | R2 |
| TC-SEC-38 | Cross-country data access through infrastructure and jobs | FR-CTY-002, NFR-PRIV-01 | Inspect backups, search indexes, analytics stores, log pipelines, retention and reminder jobs for Testland data in Ghana stores and the reverse | No cross-country copy; jobs scoped per country; data location register matches reality | P | R2 |
| TC-SEC-39 | Rent or premium diverted to a Haily or staff account | RUL-24, RUL-25, FR-PMG-002, FR-INS-002 | Set the rent or premium account to a Haily fee account, a staff account or an account with a near-match name; create a fee order type for rent or premium | Rejected by deny list, name check and order-type allow list; alert raised | Y | R2 |
| TC-SEC-40 | Vulnerable person's data exposed: care plan, address, health readings | FR-CARE-001, FR-CARE-003, FR-CARE-006, FR-ACC-007 | Access as every role other than the client, the assigned carer and the reviewer; search exports; notification content | Refused; readings and concerns never in SMS, WhatsApp or push (FR-NTF-004); family address shown to the assigned carer only for the visit window | Y | R2 |
| TC-SEC-41 | Fake or modified Haily Field registers a device | FR-MOB-004, NFR-STORE-01 | Re-sign the Android build and side-load it; run on an emulator; run an iOS development build; replay a captured attestation | Registration refused (`attestation-failed`); replayed challenge rejected; attempt logged and alerted per platform | P | R2 |
| TC-SEC-42 | Lock-screen push leaks money or family details | FR-APP-002, FR-NTF-004 | Trigger every push template with maximum content; read lock screen and notification centre on both platforms | Generic text only; no amount above the threshold, report content, names of family members or bank details | Y | R2 |
| TC-SEC-43 | Deep link abuse | FR-APP-001, FR-APP-002 | Open approval and case links from another app, another user's session and a look-alike custom scheme; tamper IDs | App checks the session and permissions; opening never approves; other users' objects return not found; only verified Universal Links and App Links open the app | Y | R2 |
| TC-SEC-44 | Stolen unlocked phone approves a payment | FR-APP-003, FR-ACC-003 | Use an unlocked phone with the client app open; try every approval type | Every approval asks for a fresh second factor: Face ID or a fingerprint releasing the approval key, or the code; biometric unlock alone approves nothing | Y | R2 |
| TC-SEC-45 | Bulk payment file altered between approval and upload | FR-PRO-005, RUL-27 | Change an amount or account in the stored file; download it; upload a different file in the bank's test portal | Hash mismatch blocks the download; the confirmation import flags lines that do not match the approved run; alert raised | Y | R1 |
| TC-SEC-46 | A professional reads another professional's pay | FR-PRO-002, FR-PRO-007, FR-ACC-007 | As lawyer A, call `/v1/me/pro/*` and `/v1/pro/*` with lawyer B's IDs; enumerate payable and statement IDs | 404 for every object not A's own; staff endpoints refused | Y | R1 |
| TC-SEC-47 | Operating account credentials reachable from the escrow side | FR-PRO-006, RUL-27 | From the ESC dispatch task role, read the operating account's secrets; sign a payment file with `kms/release-signing` | Both denied by IAM and key policy; attempt logged | Y | R1 |
| TC-SEC-48 | Payment redirection by a spoofed or compromised channel: an attacker poses as the seller or the client by email or WhatsApp to change the payee account or refund account, and uses a compromised client email to "approve" | RUL-28, RUL-29, FR-ESC-016, FR-ESC-017, FR-ACC-003 | Send the change by message; reply to the approval email from the attacker's address; approve through a link without the second factor | No change without a change request; client approval only in the portal or app with the second factor; notice on a second channel; cooling-off period applies; the attempt is flagged | Y | R1 |
| TC-SEC-49 | Forged official search result: an edited PDF of a genuine search, or a result for another plot, injected as evidence | RUL-30, FR-CASE-016, FR-EVD-001 | Upload through the runner's task, the client's document request, a case message and the evidence API with the search-task tag | None accepted as evidence; only a result recorded as received from the registry's channel by a Haily account counts | Y | R1 |
| TC-SEC-50 | Identity check result spoofing: a forged provider callback, a replayed response for another person, or a status field set by API | RUL-31, FR-ACC-013 | Send an unsigned or wrongly signed callback; replay a valid response against another party; set the check status directly | All rejected; the result must be signed, match the request and the party's card number; attempts audited | Y | R1 |
| TC-SEC-51 | Deposit diverted to another escrow, or money drawn from the shared escrow account | RUL-34, FR-ESC-019, FR-ESC-003 | Send the client a fake message with another escrow's reference; tamper with the reference on the payment page through the API; as an insider, build an instruction against the shared account's total, or write an escrow's balance directly | The payment page shows only the reference from the escrow's bank record; a wrongly credited deposit cannot be released from either escrow; no instruction exceeds its escrow's bank-confirmed balance; no user can write a balance; attempts audited and alerted | Y | R1 |
| TC-SEC-52 | Rate manipulation: a quote or reference rate changed after acceptance, a forged rate source, or a margin hidden in the rate | RUL-35, FR-ESC-021, FR-ESC-023 | As an insider, edit an accepted quote or a stored reference rate; point the rate source at a forged feed; through the API, submit a quote with a better rate than offered | Accepted quotes and collected rates cannot be edited; a rate from an unconfigured or unsigned source is refused; the server rebuilds every quote and ignores client-sent rates; each attempt audited and alerted | Y | R1 |
| TC-SEC-53 | Fake deposit route: a fraudster sends the client a "Haily transfer partner" link or new account details for paying in | RUL-35, RUL-34, FR-ESC-021, FR-ESC-003 | Send a phishing message with a payment link; try to add an unapproved partner through the API | The routes page lists only partners an administrator approved with a second administrator (FR-ADM-003); it never shows a payment link; the client is warned on every deposit page that Haily never sends payment links | P | R1 |
| TC-SEC-55 | SMS code abuse: a SIM swap or a new number used to approve money; codes guessed or replayed; staff tricked into SMS | FR-ACC-015, FR-ACC-003, RUL-28 | Move the client's number to a new SIM (fake adapter) and approve; change the number with a stolen session and approve; brute-force a code through the step-up and through an action's `code` field; replay a used code; reset the password with the phone only; ask for SMS as a reviewer | The pause refuses SMS approvals for 72 hours; the number change needs the password and keys are revoked; 5 tries per code and send limits stop guessing, and actions never check SMS codes; a used code fails; a reset needs the email code too; staff are refused in the service and the database; a payee change still waits for its cooling-off | Y | R1 |
| TC-SEC-54 | Approval key abuse: a stolen password enrols the attacker's phone, or a captured signed step-up is replayed | FR-ACC-014, FR-ACC-003 | Sign in with the password only and register a key; register with a stale code step-up or another approval key; capture a step-up request and send it again, also from another account | Enrolment refused without a fresh authenticator code; replays refused because the challenge is single use, 2 minutes long and bound to the person; each refusal audited; the client is told when a phone is added | Y | R2 |

### 8.3 OWASP ASVS level 2 verification (NFR-SEC-05)

1. At R1 start, the engineering lead copies the ASVS L2 requirement list into a tracked checklist, one row per requirement, with "applies" or "does not apply and why".
2. Each applicable row names how it is verified: automated test ID, SAST rule, DAST scan, configuration check or manual review.
3. The checklist is reviewed before each release. Every applicable row must have evidence dated in that release cycle.
4. The penetration tester receives the checklist and samples at least the authentication, session, access control, validation, cryptography, file handling and API sections.
5. Failures are logged as defects. A failed L2 control on authentication, access control or file handling is at least S2.

The ASVS version to use is the latest stable version at R1 start `[TO VERIFY]`.

### 8.4 Automated security checks

| Check | Tool (proposed) | When | Gate |
|---|---|---|---|
| SAST | Semgrep (Django and React rules plus custom rules for RUL decision code), Bandit | Every PR | No new high findings |
| Dependency scan | GitHub dependency scanning or equivalent; npm audit; Gradle dependency check | Every PR and daily | No new high or critical; existing ones have a dated plan |
| Secret scan | gitleaks or equivalent | Every PR | Zero findings |
| Container and infrastructure scan | Image scanner; infrastructure-as-code scanner | Every PR touching them | No high misconfigurations |
| DAST | OWASP ZAP baseline (nightly), full active scan (weekly and pre-release) | Staging | No high findings |
| Mobile static and dynamic | MobSF `[TO VERIFY]` | Every app release candidate | No high findings |
| Authorisation matrix | Generated API tests (TC-SEC-11) | Every PR | 100% pass |

### 8.5 Penetration test scope and timing (NFR-SEC-03)

| Release | When | Scope |
|---|---|---|
| R1 | After feature freeze, at least 4 weeks (assumption) before go-live, then retest | Portal, back office, core API, evidence storage, payment and identity integrations, escrow release flow including amounts held at the banks and payee verification, institution registration and invoice flow, country separation at application level, infrastructure configuration on AWS |
| R2 | Before R2 go-live | R1 scope regression plus both apps on iOS and Android (static, dynamic, rooted and jailbroken devices, attestation bypass, check-in spoofing, deep links, push content), partner API, bank statement and API integration, listings, disputes, care visits and confirmation codes, property management, errands, institution and insurer interfaces (IF-10, IF-11), country-2 configuration and data location |
| R3 | Before R3 go-live | R2 scope regression plus records module, family and stool listings, events, live country data separation across three countries |
| Any | After a major change to release, evidence, or access control code | Targeted test of the change |

Rules:

- The tester is independent of the developers and not paid by a vendor whose product is in scope.
- The tester works on staging with synthetic data. Production testing only for infrastructure checks, with written approval.
- Go-live needs a retest letter showing no open high or critical findings.
- Medium findings get a fix date. Low findings go to the backlog.

---

## 9. Mobile and field testing

### 9.1 Device matrix (R2)

Both apps are tested on iOS and Android (01 v0.6; Q-09 answered, AS-08 retired). Minimum and reference devices are assumptions until operations checks the phones of contractors, carers and errand agents and app analytics show what clients use (AS-12, NFR-STORE-02). Carers and agents are likely to have cheaper phones than contractors `[TO VERIFY]`, so the Android minimum tier matters more from R2. Many clients abroad use iPhones (C-08), so the iOS tiers carry the client app.

| Tier | Specification | Purpose |
|---|---|---|
| Minimum | 2 GB RAM, Android 8.0 `[TO VERIFY]`, 16 GB storage, mid-range camera | Must pass all P1 tests; NFR-PERF-05 measured here; carer check-in tests run here first |
| Reference | 3 GB RAM, Android 11 `[TO VERIFY]`, a common phone brand among Ghanaian contractors and carers `[TO VERIFY]` | Main test device |
| Current | Recent Android version, mid-range | Compatibility with new OS behaviour on permissions, background work and storage |
| Low storage | Minimum device with under 500 MB free | Queue and capture behaviour when storage is short |
| Inspector tablet | `[TO VERIFY]` if inspectors use tablets | Layout and checklist use |
| iOS minimum | Oldest iPhone that runs the minimum iOS version, iOS 15 `[TO VERIFY]`, for example iPhone SE (first generation) or iPhone 6s with 2 GB RAM | Must pass all P1 tests of both apps; NFR-PERF-05 measured here; Secure Enclave and App Attest checked here |
| iOS small screen | 4-inch or 4.7-inch screen (the iOS minimum device often covers this) | Layout at the smallest width with the largest Dynamic Type size; safe areas |
| iOS current | Recent iPhone on the latest iOS release | New OS behaviour on permissions, background transfers and notifications; Dynamic Island and home indicator safe areas |
| Android without Google Play | A phone with no Google Play services `[TO VERIFY]` model | Confirms the documented limit: the apps cannot be installed or registered (02 TR-18) |

At least three physical Android devices and two physical iPhones (iOS minimum and iOS current) are kept in Accra for testing. A cloud device farm is used for wider compatibility `[TO VERIFY]` budget.

### 9.2 Network simulation

| Profile | Settings (assumption) | Used for |
|---|---|---|
| Good 4G | 10 Mbps, 50 ms | Baseline |
| 3G | 1.6 Mbps down, 750 kbps up, 300 ms latency | Same profile as NFR-PERF-01 |
| Poor edge | 250 kbps, 600 ms, 5% packet loss | Upload resume |
| Dropping | Connection cut for 30 s every 2 minutes | Queue and retry |
| Captive portal | Network present but returns a login page | App must not mark items sent |
| Offline | Airplane mode for hours | Offline capture |

Tools: Android emulator network shaping, Network Link Conditioner on iOS, a network-shaping proxy on a test Wi-Fi access point `[TO VERIFY]`, and real sites with poor signal.

### 9.3 Mobile and field test cases

| ID | Test | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|
| TC-FLD-01 | Queue survives app kill | Queue 20 items; force stop app | All items remain; upload resumes on reopen | Y | R2 |
| TC-FLD-02 | Queue survives reboot and battery death | Queue items; let battery run out; recharge | All items remain and upload | N | R2 |
| TC-FLD-03 | Queue survives app update | Queue items; install new version | Items remain; new version uploads them | Y | R2 |
| TC-FLD-04 | Low storage | Fill storage; capture | Clear warning before capture fails; no corrupt items | Y | R2 |
| TC-FLD-05 | Background limits | Queue items; lock screen; battery saver on (Android) or Low Power Mode on (iOS) | Upload continues under OS work rules or resumes on unlock; user sees queue state | Y | R2 |
| TC-FLD-06 | Large queue on poor network | 100 photos and 5 videos on poor edge profile | All arrive; no duplicate; order kept per milestone | Y | R2 |
| TC-FLD-07 | Captive portal | Connect to captive portal network | No item marked received until server confirms | Y | R2 |
| TC-FLD-08 | GPS cold start in rural area | Capture right after opening app | Accuracy shown; app waits or warns until accuracy within configured limit | N | R2 |
| TC-FLD-09 | Bright sunlight and dust | Use app outdoors at midday | Screens readable; buttons usable with one hand and gloves `[TO VERIFY]` | N | R2 |
| TC-FLD-10 | Shared phone | Second user signs in on same phone | First user's queue and evidence not visible | Y | R2 |
| TC-FLD-11 | Lost phone | Admin revokes device | Pending items cannot be uploaded under the revoked key; local data wiped on next start | Y | R2 |
| TC-FLD-12 | Memory pressure | Run on 2 GB device with other apps open | No crash during capture; app restores state | Y | R2 |
| TC-FLD-13 | Phone-browser tasks for runners (R1) | Runner completes task on 3G profile on a 2 GB device | Works without the app | Y | R1 |
| TC-FLD-14 | Check-in at a registered address in a dense neighbourhood | Carer checks in at a house in a compound with weak GPS | Position within the configured radius or a clear "move outside and retry" message; no false "outside radius" on a good check-in | N | R2 |
| TC-FLD-15 | Check-in with GPS off, denied or spoofed | Carer turns GPS off; denies permission; runs a mock location app | Check-in blocked or flagged as in TC-MOB-012-02 and -03; message tells the carer what to do | Y | R2 |
| TC-FLD-16 | Visit completed offline then uploaded | Carer completes a visit in a house with no signal; uploads later from the street | Check-in, items, photos and check-out arrive in order with device times; time gap flagged only if above the configured value | Y | R2 |
| TC-FLD-17 | Errand agent's day at an agency | Agent queues for hours; captures receipts and acknowledgements; phone battery low | Queue survives; receipts legible at the compressed size; steps recorded in order | N | R2 |
| TC-FLD-18 | One-tap confirmation on the family's phone | Family member on a basic Android or a feature phone `[TO VERIFY]` confirms by SMS code or call | Confirmation works without the app; code single-use; reaches the server within the configured period | N | R2 |
| TC-FLD-19 | iPhone with Background App Refresh off and Low Data Mode on | Queue items on an iPhone with both settings set; walk into signal | Items upload while the app is open; queue screen explains that uploads wait for the app to be opened; nothing lost | P | R2 |
| TC-FLD-20 | Field use on the iOS minimum device | Contractor captures a full milestone on the iOS minimum device on a 3G profile | Capture, signing and submission work; no crash under memory pressure; start under 3 s | N | R2 |

### 9.4 Field trials

| Trial | When | Who | Where | Exit criterion |
|---|---|---|---|---|
| Internal field trial | R2 beta, first 4 weeks (assumption) | Haily field staff, 2 surveyors, 2 runners | 3 sites in Greater Accra and Central Region with known poor signal `[TO VERIFY]` sites | All P1 mobile tests pass in the field; no lost evidence |
| Contractor pilot | After internal trial | 3 to 5 vetted contractors on real builds `[TO VERIFY]` | Real build sites | Each submits at least 2 milestones; time to submit recorded; contractor feedback logged |
| Inspector pilot | Same period | 2 to 3 independent inspectors | Same sites | Checklists completed in app; defects valued; no paper fallback needed |
| Carer field trial | R2 beta, 4 weeks (assumption), after Q-19 vetting and care plan content are set | 3 to 5 vetted carers; 3 to 5 families who consent, recruited from R1 clients with a recurring institution payment `[TO VERIFY]` | Family homes in Greater Accra and Kumasi `[TO VERIFY]` | At least 20 visits completed; every visit has check-in, items, agreed photos and check-out; family confirmation rate and time measured; zero unconfirmed visits paid; carers and families understand the confirmation step; no safety incident |
| Errand agent trial | Same period | 2 to 3 vetted agents from one agency `[TO VERIFY]` | Ghana Card office, Lands Commission, a district assembly `[TO VERIFY]` | At least 10 errands completed; every official fee paid to the agency account; every step has a receipt or acknowledgement; completion only on the checked document; median days to completion recorded against the catalogue target |
| Fraud drill | During pilot | QA with operations | One build site, one family home (with the family's consent), one agency | Planted fraud attempts (gallery image, off-site capture, reused photo, carer self-confirmation, mock location check-in, reused acknowledgement) are all flagged |

Field trial rules:

- Every field visit follows the risk screen (RUL-17). Trials do not use disputed plots.
- Test devices carry no personal data apart from the trial users' own sign-in.
- Contractors, inspectors, carers, agents and the families in the carer trial sign a consent and data agreement. Families may withdraw at any time and their data is deleted at the end of the trial.
- The carer trial pays carers for confirmed visits at the normal rate (assumption). It never leaves a vulnerable person without a visit because of a test: a missed test visit is made up by Haily staff the same day.
- Findings become defects with photos and device logs attached.

### 9.5 App store acceptance (R2)

Both apps must pass Apple App Store review and Google Play review at every release (C-14, NFR-STORE-01). These tests run before each submission. Store approval itself is a release criterion (section 13.2).

| ID | Test | Steps | Expected result | Auto | Rel |
|---|---|---|---|---|---|
| TC-STORE-01 | TestFlight build | CI builds both apps for iOS, signs them and uploads to TestFlight; internal testers install on the iOS minimum and current devices | Both builds install and run against staging; build numbers match the CI artefacts | Y | R2 |
| TC-STORE-02 | Play internal testing build | CI builds both apps for Android with Play App Signing and uploads to internal testing; testers install on the Android minimum device | Both builds install and run against staging; signing certificate digest matches the one the server expects (02 section 8.2) | Y | R2 |
| TC-STORE-03 | Store review checklist against NFR-STORE-01 | Walk the checklist for each app: account deletion in the app, fees outside in-app purchase, privacy policy and support links, permission purpose texts, demo account and review notes, financial features declaration, no hidden features, minimum OS | Every item met, with a screenshot or link as evidence | N | R2 |
| TC-STORE-04 | Privacy label and Data safety match | Generate disclosures from the data catalogue; capture each app's network traffic on staging over a full regression run; compare with the submitted label and form | Every data type the app sends is declared with the right purpose; nothing declared is missing from the catalogue | P | R2 |
| TC-STORE-05 | Account deletion as a reviewer would test it | Fresh install; sign up (client app) or accept an invitation (Haily Field); delete the account inside the app | Deletion starts in the app with no email or call; the kept-data statement shows; sign-in fails afterwards (TC-APP-004-01) | Y | R2 |
| TC-STORE-06 | Minimum-version prompt | Install the previous build from the test track; raise `min_app_version` on staging; open the app | Update screen with the correct store link on each platform; queued evidence kept (TC-APP-006-02) | Y | R2 |
| TC-STORE-07 | Oldest supported OS | Run the P1 smoke suite of both apps on Android 8.0 and iOS 15 `[TO VERIFY]` | All pass; any failure blocks submission or raises the minimum through change control (NFR-STORE-02) | P | R2 |

---

## 10. Accessibility and usability

### 10.1 Accessibility testing (NFR-A11Y-01, WCAG 2.2 AA)

Scope: portal, back office and listing pages from R1. From R2, both apps, Haily and Haily Field, on iOS and Android: NFR-A11Y-01 requires the same level for the apps, using Android's and Apple's accessibility guidance. Android is checked with Accessibility Scanner, TalkBack, font scaling to 200% and Espresso accessibility checks; iOS with Accessibility Inspector, VoiceOver, the largest Dynamic Type size, Bold Text and Reduce Motion. Each WCAG 2.2 AA criterion is mapped to a platform check or marked as not applicable to a native app (see section 16 on how conformance is claimed for the apps).

Method:

1. **Automated.** axe-core runs in every Playwright test on every page state. Serious and critical violations fail the build.
2. **Manual per release.** Keyboard only; screen readers (NVDA with Firefox or Chrome on Windows, VoiceOver on iPhone Safari, TalkBack on Android Chrome); zoom to 200% and reflow at 320 px; high contrast; reduced motion.
3. **Focus on WCAG 2.2 additions.**
   - 2.4.11 Focus not obscured: sticky headers and cookie banners must not cover focused items.
   - 2.5.7 Dragging movements: drawing or editing a plot polygon on a map must have a non-drag alternative, such as entering coordinates.
   - 2.5.8 Target size minimum: tap targets at least 24 by 24 CSS pixels, with larger targets preferred on the phone portal.
   - 3.2.6 Consistent help: help and contact link in the same place on every page.
   - 3.3.7 Redundant entry: order forms do not ask again for data already given.
   - 3.3.8 Accessible authentication: one-time codes can be pasted; no cognitive tests; password managers work.
4. **Content.** Verdict colours are never the only signal. Red, amber and green always carry a word and an icon. PDF reports are tagged and readable by screen readers `[TO VERIFY]` PDF library support.

Pass criterion: no open AA failure on any P1 journey. Other AA failures need a fix date before go-live.

### 10.2 Usability acceptance (NFR-USE-01)

| Item | Plan |
|---|---|
| Participants | 5 diaspora users who have never used Haily, recruited through associations in at least two countries. Mix of ages and phone types. Not Haily staff or relatives |
| Device | Participant's own phone, own network |
| Environment | staging with sandbox payment and a test card supplied in the session |
| Task | "You want a plot near Kasoa checked before you pay the seller. Order a report." Participant receives a fixture site plan and seller details beforehand |
| Moderation | Remote, recorded with consent. Moderator does not help. Any help given counts as a failure for that participant |
| Timer | From opening the portal link to seeing the order confirmation and case reference |
| Pass | At least 4 of the 5 complete without help, and the median time of the completed runs is under 10 minutes (NFR-USE-01) |
| Also measured | Errors, hesitations over 30 seconds, understanding of tier choice, scope statement and price, confidence score (1 to 5) |
| Second task (R1, informal) | "Pay your mother's hospital bill through Haily." Same method with 5 family supporters (P-15). No pass target in 01; results feed the FEE flow design and are reported with the main test |
| When | Prototype stage (informal), R1 beta (formal), and after any change to the order flow |
| Output | Short report with times, issues, severity and fixes. Failures become S2 defects if they block the task |

Supporting checks: TC-NFR-USE-02-01 and TC-NFR-USE-02-02 for status message plain language.

---

## 11. User, operational and partner acceptance

### 11.1 UAT approach

- UAT runs on staging with a release candidate that has passed system test exit criteria.
- Real people act as each persona. Where a real partner is not yet signed, a Haily staff member plays the role and this is noted on the sign-off.
- Participants follow scripted scenarios, then spend time on free use.
- Each scenario is accepted, accepted with minor issues, or rejected. A rejection needs a defect ID.
- UAT lasts 2 weeks per release (assumption). The product owner chairs a daily 15-minute triage.

### 11.2 UAT participants

| Persona | Who takes part | Releases |
|---|---|---|
| P-01 Diaspora buyer | 3 to 5 real diaspora clients from the R0 service, with consent | R1, R2 |
| P-02 Local buyer | 2 local clients from the R0 service | R1 |
| P-03 Case manager | Haily operations staff | R1, R2, R3 |
| P-04 Reviewer | Haily senior reviewer | R1, R2, R3 |
| P-05 Lawyer | Contracted lawyer from R0, who is also paid through the platform from R1 | R1 |
| P-06 Surveyor | Contracted surveyor from R0 | R1 |
| P-07 Runner | Contracted runner from R0 | R1, R2 |
| P-08 Contractor | 2 to 3 pilot contractors | R2 |
| P-09 Inspector | 2 independent inspectors | R2 |
| P-10 Developer | 1 pilot developer `[TO VERIFY]` | R2 |
| P-11 Family head or stool secretary | 1 authority partner `[TO VERIFY]` | R3 |
| P-12 Bank credit officer | Partner bank staff `[TO VERIFY]` | R2 |
| P-13 Project fund owner | 1 or 2 diaspora clients | R2 |
| P-14 Administrator | Haily administrator | R1, R2, R3 |
| P-15 Family supporter | 3 to 5 diaspora clients who paid institution fees by hand in R0, with consent | R1, R2 |
| P-16 Property owner abroad | 1 or 2 diaspora clients with a rented property `[TO VERIFY]` | R2 |
| P-17 Carer or errand agent | 2 vetted carers and 1 or 2 errand agents from the field trials | R2 |
| Institution contact | Finance or admissions staff at one school and one hospital that accept direct payment (Q-16) `[TO VERIFY]` | R1, R2 |
| Family member | A relative in Ghana of a P-15 participant, who confirms visits | R2 |
| Tenant | The tenant of a P-16 participant's property, with consent `[TO VERIFY]` | R2 |
| Insurer partner | Staff of the first insurer partner (Q-17) `[TO VERIFY]` | R2 |

### 11.3 UAT scenarios

| ID | Scenario | Personas | Linked | Acceptance criteria | Rel |
|---|---|---|---|---|---|
| UAT-01 | Order and pay for a land report on your own phone | P-01 | J-01, NFR-USE-01 | Order placed and paid without help; price, scope and terms clear; receipt received | R1 |
| UAT-02 | Order and pay in cedis by mobile money | P-02 | J-01 | Price in GHS; mobile money works; receipt received | R1 |
| UAT-03 | Run a case from acceptance to report draft | P-03, P-05, P-06, P-07 | F-03 | Each person finds their tasks; evidence attached; overdue items visible; no spreadsheet needed | R1 |
| UAT-04 | Complete and sign report sections; review and release | P-04, P-05, P-06 | F-04, RUL-02, RUL-03, RUL-20 | Signers sign their sections only; green blocked with any red; two-person release works; PDF correct and readable | R1 |
| UAT-05 | Follow a case and read the report as a client | P-01 | F-06 | Status messages understood; next date clear; PDF downloads on phone; hash check understood | R1 |
| UAT-06 | Site visit on a disputed plot | P-03, P-06, P-07 | RUL-17 | Risk screen asked; one-person assignment blocked; incident log reachable from phone | R1 |
| UAT-07 | Open and run an escrow to release | P-01, P-03, P-04, seller | J-02 | Bank details correct; conditions match section 11; release needs two approvers with MFA; client sees each step | R1 |
| UAT-08 | Try to release with a problem | P-03, P-04 | RUL-06, RUL-07 | Open condition and stale search block release with clear reasons | R1 |
| UAT-09 | Verify an existing building | P-01, P-03 | J-08 | Extra building checks present; vacant possession condition carried to escrow | R1 |
| UAT-10 | Administer templates, prices, partners and configurable values | P-14 | F-11 | Changes made without a developer; versions kept; scope text change needs second admin and approvals | R1 |
| UAT-11 | Handle a data access request and a bulk export | P-14, P-04 | F-14 | Export of one person complete and limited; bulk export needs second approver | R1 |
| UAT-12 | Read the operating dashboard | P-03, P-14, founder | F-13 | Metrics match a hand count on a sample week | R1 |
| UAT-13 | Capture and submit a milestone on site | P-08 | J-03 | Evidence list clear; capture works offline; submission arrives; contractor understands flags | R2 |
| UAT-14 | Inspect a milestone and record defects | P-09 | J-03 | Checklist complete on site; defects valued; result reaches client dashboard | R2 |
| UAT-15 | Watch a build and approve a payment | P-01 | J-03, RUL-18 | Dashboard clear; re-priced amount clear; approval works; client cannot release alone | R2 |
| UAT-16 | Review fraud flags | P-04 | FR-MOB-011 | Flag reasons clear; evidence and metadata visible; decision recorded | R2 |
| UAT-17 | List an estate and see plots go live | P-10 | J-04 | Only green, in-date plots go live; badge and report link shown | R2 |
| UAT-18 | Buy a listed plot | P-01 | J-04 | Full report visible; reservation starts fresh search and escrow | R2 |
| UAT-19 | Fund a project and pay a supplier | P-13 | J-05 | Supplier paid directly; runner cannot be paid; stage evidence visible | R2 |
| UAT-20 | Check collateral through the partner API | P-12 | J-06 | Status returned with consent; nothing beyond "report exists" without consent; documentation usable | R2 |
| UAT-21 | Raise and decide a dispute | P-01, seller, P-04 | J-07 | Release frozen; deadlines shown; decision and reasons sent to all | R2 |
| UAT-22 | Off-plan stage payment | P-01, P-10, P-09 | F-17 | Stage released only with app evidence and inspector pass | R2 |
| UAT-23 | Capture traditional authority records and use them in a case | P-11, P-03 | F-25 | Records captured; matching case pre-filled; authority confirms own records | R3 |
| UAT-24 | Run a country-2 pilot case end to end on the platform | P-03, P-14, country-2 professionals `[TO VERIFY]` | F-28, FR-CTY-004 | Country-2 template, currency, partners, holiday calendar and data location used; no code change; Ghana staff cannot see the case; runs only after the country-2 gate (C-13) | R2 (if the gate passes), else R3 |
| UAT-25 | Pay a parent's hospital bill directly from abroad | P-15 | J-09, F-29, RUL-22 | Institution added and verified; bill uploaded and approved on a phone; bank details only; receipt appears on the family statement; participant understands why a relative cannot be paid | R1 |
| UAT-26 | Set up and run a term's school fees | P-15, institution contact | J-09, F-29 | Reminder arrives; approval needed each term; school receives payment to its own account and returns receipt and enrolment confirmation | R1 |
| UAT-27 | Confirm an invoice and return a receipt as an institution | Institution contact | FR-FEE-002, FR-FEE-004, IF-10 | Contact can confirm the invoice and return the receipt with no access to the client's other activity; the steps fit the institution's own process | R1 (manual upload), R2 (portal) |
| UAT-28 | See everything running at home in one place | P-15, P-01 | F-35, FR-ACC-012 | Case, payments, visits and property on one dashboard with plain status; nothing confusing about what Haily does and does not do | R1 |
| UAT-29 | Arrange care visits for a parent and get proof | P-15, family member | J-10, F-30, RUL-23 | Care plan set up; family knows who to expect; each visit shows check-in, items and photos; family confirms with one tap; participant trusts the proof | R2 |
| UAT-30 | Do a care visit as a carer | P-17 | J-10, FR-CARE-003, FR-MOB-012 | Carer checks in, completes the plan and checks out on own phone without help; understands why an unconfirmed visit is not paid; can raise a concern | R2 |
| UAT-31 | Have a rented house managed from abroad | P-16, tenant | J-11, F-31, RUL-24 | Rent arrives in the owner's own account and shows on the timeline; repair needs two quotes and inspection; tenant can report a repair and see the agreement, nothing else | R2 |
| UAT-32 | Get a document renewed through an errand agent | P-01, P-17 | J-12, F-32, RUL-23 | Checklist and fees clear; fees paid to the agency only; each step shows in plain language; completion only when the document is uploaded and checked; agent finds the steps workable | R2 |
| UAT-33 | Buy health or funeral cover for a relative through an insurer partner | P-15, insurer partner | F-33, RUL-25 | Policy clearly the insurer's; premium paid to the insurer; policy document and claim contact on the dashboard; insurer receives the application in a usable form | R2 |
| UAT-34 | Approve a bank detail change and a release-affecting setting as two administrators | P-14 (two people) | FR-ADM-003, FR-ADM-005 | One administrator cannot apply either change alone; pending changes visible; old values used until approval | R1 |
| UAT-35 | Fund a family event with vendors paid against evidence | P-15 | F-34 | Vendors verified; deposits against signed quotes; final payments against invoices and delivery evidence; budget against actual clear | R3 |
| UAT-36 | Pay a parent's hospital bill from the Haily app on your own phone | P-15 | J-09, F-36, FR-APP-001, FR-APP-002 | App installed from the participant's own store; push for the new invoice understood; invoice approved with the second factor; receipt appears on the statement in the app; participant names the hospital as payee | R2 |
| UAT-37 | Follow a build and approve a milestone in the app | P-01 | J-03, F-36, FR-APP-001, FR-APP-003 | Photos, inspector result and re-priced amount clear on the phone; biometric unlock opens the app; the approval still asks for the code; participant knows the client cannot release alone | R2 |
| UAT-38 | Delete your account from the app | P-01 or P-15 | FR-APP-004 | Participant finds deletion without help; understands what is kept and why; with an open item, understands that the account closes when it ends | R2 |
| UAT-39 | Pay Haily's fee from the app | P-02 | FR-APP-005, FR-PAY-001 | Fee paid by the route the stores allow (web page or provider in the app) without confusion; receipt in the app; participant knows purchase money goes to the bank, never through the app | R2 |
| UAT-40 | Capture and submit a milestone with Haily Field on an iPhone | P-08 | J-03, FR-MOB-001, FR-MOB-004 | Same flow as UAT-13 on an iPhone; evidence arrives signed; contractor understands "Open Haily Field to finish sending" after a force-quit | R2 |
| UAT-41 | See my pay as a lawyer | P-05 | F-37, FR-PRO-002, FR-PRO-007, RUL-26 | Lawyer finds the payable for each signed section after second review; understands gross, tax and net and the due date; sees no verdict next to any amount; finds the remittance advice after the run | R1 |
| UAT-42 | See my pay and claim a travel expense as a surveyor | P-06 | F-37, FR-PRO-002, FR-PRO-004, FR-PRO-008 | Site visit and section payables visible; an expense claimed from the phone with a receipt photo; the limit understood; status followed to paid. The expense part runs when US-PRO-004 ships (document 04) | R1 |
| UAT-43 | See my monthly pay as a runner | P-07 | F-37, FR-PRO-002, FR-PRO-006, FR-PRO-007 | The month's payable appears when the month is closed; paid to the runner's own account from Haily's account; remittance advice understood on a basic phone's browser | R1 |
| UAT-44 | Prepare and approve a payment run as two staff | P-03, P-04 | FR-PRO-005, FR-PRO-006, RUL-27 | The preparer cannot approve; the approver sees totals, payees and items left out with reasons; the file uploads in the bank's portal with no manual correction | R1 |
| UAT-45 | Change a seller's account during an escrow, as client and as two staff | P-01, P-03, P-04, seller | RUL-28, FR-ESC-016 | Client understands why details sent by message are ignored; approves the change on a phone with the second factor; sees the second-channel notice and the date the new account can be paid; staff cannot apply the change alone | R1 |
| UAT-46 | Record an official search and check a seller's identity | P-03, P-07 | RUL-30, RUL-31, FR-CASE-016, FR-ACC-013 | Case manager records the search lodged from Haily's account and the result from the official channel; a runner's PDF is clearly "not evidence"; the seller's check runs against the national identity system with no photocopy option | R1 |
| UAT-47 | Run the monthly random re-check | P-04, a licensed professional with no link to the case | RUL-32, FR-RPT-012 | Reviewer sees the month's sample and cannot change it; the professional records the result; a planted failure freezes the affected escrow and starts a correction | R1 |
| UAT-48 | Pay into an escrow's own account and follow the release to payment | P-01, P-03, P-04 | RUL-33, RUL-34, FR-ESC-018, FR-ESC-019 | Client says the account on the payment page belongs to this escrow at the bank, not to Haily; after approving, says when the seller will be paid and that there is no waiting period; the case manager finds a planted overdue release on the escrow list and My work and follows the runbook | R1 |
| UAT-49 | Choose how to pay in and understand the exchange | P-01 | RUL-35, RUL-36, FR-ESC-021, FR-ESC-022 | Client picks a route and says what they send, what the seller receives in cedis, the margin and the fees, and that Haily takes no margin; after choosing to hold dollars, says what happens if the cedi amount falls short and where leftover money goes | R1 |
| UAT-50 | Check a conversion and handle a margin alert | P-03, P-04 | RUL-35, FR-ESC-023, FR-ESC-024 | Case manager finds a planted conversion outside the programme margin, compares it with the accepted quote, raises it with the bank and records the answer; a reviewer reads the day's rate comparison and says whether the bank's rate was best that day | R1 |
| UAT-51 | Approve with Face ID | P-01 | FR-ACC-014, FR-APP-003, RUL-11 | Client turns on Face ID after sign-in with one code, approves a school fee by press and hold and Face ID, says that Haily never sees their face, then removes the phone in Account and approves the next one with the code | R2 |
| UAT-52 | Follow my registration after the purchase | P-01, P-03, P-05 | J-02, RUL-39, FR-CASE-017, FR-CASE-018 | Client says, from the screens alone, that the seller is paid but the purchase is not complete until the registry acknowledges the lodgement, where the originals are, and what happens next; the lawyer records the lodgement and the case manager the acknowledgement without help; a planted late lodgement is found and followed up | R1 |
| UAT-53 | Watch my land and act on a change | P-01, P-03, P-04 | J-13, RUL-40, FR-WCH-001, FR-WCH-005, FR-WCH-006 | Client puts a plot on watch and reads the timeline; on a planted change, says what was found, what she can do and that Haily will not act against anyone on the land without her instruction and a lawyer's advice; the case manager opens the incident within the working day | R2 |

### 11.4 UAT sign-off form

```
TENMINA UAT SIGN-OFF

Release:              R_   Release candidate build: ________
Scenario ID(s):       UAT-__
Participant name:     __________________   Persona: P-__
Real user / staff acting as persona / partner: ________
Environment:          staging   Date(s): ____________

Result (tick one):
[ ] Accepted
[ ] Accepted with minor issues (list defect IDs, all S3 or S4): ________
[ ] Rejected (list defect IDs): ________

Comments:
________________________________________________

Participant signature: ____________  Date: ________
Product owner signature: ____________  Date: ________
```

Signed forms are stored as evidence in the release record. A scanned or electronic signature is fine.

### 11.5 Operational acceptance (OAT)

Runbooks and procedures are in document 06. OAT proves they work.

| ID | Test | Pass criterion | Rel |
|---|---|---|---|
| OAT-01 | Deploy release candidate to production-like staging using the pipeline; roll back | Deploy and rollback each complete without manual database edits; time recorded | R1 |
| OAT-02 | Restore database and evidence storage from backup into an isolated account | Meets NFR-AVL-02 (RPO 1 hour, RTO 4 hours); restored data passes integrity checks (evidence hashes, audit chain) | R1 |
| OAT-03 | Alert drills: error spike, latency, upload queue growth, job failure, failed release instruction send, a release not sent on the day of its last approval, a bank payment past its target (FR-ESC-018) | Each alert reaches the on-call person within 5 minutes (assumption); runbook step followed | R1 |
| OAT-04 | Runbook walk-through by someone who did not write it: bank channel down, payment provider down, identity provider down, SMS provider down | Each fallback in 01 A8 works (manual entry, manual check, other channel) | R1 |
| OAT-05 | Secrets rotation | Database, provider and signing secrets rotated without downtime | R1 |
| OAT-06 | Data breach drill | Breach plan followed to the notification draft step within the time set `[TO VERIFY]` | R1 |
| OAT-07 | Audit hash-chain verification job and alert | Job runs daily; a planted break in a test copy alerts | R1 |
| OAT-08 | Retention job dry run on production metadata | Lists items that would be deleted; matches expected classes; nothing deleted in dry run | R1 |
| OAT-09 | App release on both stores for both apps: TestFlight to App Store phased release, Play internal to closed testing to staged rollout; halt and resume on each store; remote device revocation | Phased release and staged rollout work; a halt stops new installs of the release on each store within the time in document 06; revoked device cannot upload | R2 |
| OAT-10 | Statement file arrival monitoring | Missing or late file alerts | R2 |
| OAT-11 | Country-specific hosting and backup location | Each country's data and backups in its required location | R2 (country 2), R3 (country 3) |
| OAT-12 | Receipt-overdue alert and not-eligible institutions | The receipt-overdue alert fires in a drill and the chase runbook is followed; an institution marked not eligible is explained to the client with the fixed wording and no payment route is offered (FR-FEE-006) | R1 |
| OAT-13 | Missed-visit and welfare-concern drill | A planted missed visit and a planted concern reach the on-call reviewer and the client within the configured time; the runbook names who calls the family | R2 |
| OAT-14 | Opening a new country | Runbook to copy and open a country executed on staging by someone who did not write it; gate record required; data location set before any user is created | R2 |
| OAT-15 | Rotate push credentials (APNs key, FCM service account) | Rotated on staging by someone who did not write the runbook; no push lost during the switch; old credential revoked | R2 |
| OAT-16 | Raise and lower the minimum app version | Runbook followed on staging with two administrators; old builds see the update screen; queued evidence kept; lowering restores access | R2 |
| OAT-17 | Failed or wrong payment run drill | On staging, a run with one failed line and one planted wrong amount is handled with the runbook in document 06 by someone who did not write it; the failed line is paid once in the next run; the wrong amount is corrected by a new line, never an edit | R1 |
| OAT-18 | Identity service down and monthly re-check drill | On staging, the identity service is stopped: staff follow the runbook, releases stay blocked and checks resume when it returns; then the monthly re-check sample is drawn, logged and assigned by someone who did not write the runbook (by hand until FR-RPT-012 ships) | R1 |
| OAT-19 | Rate collection and margin alert drill | On staging, one comparison source and the reference rate feed are stopped: staff follow the runbook, no quote can be accepted on a stale rate and no "best rate" appears; then a conversion outside the programme margin is planted and the alert reaches the case manager within the working day | R1 |

### 11.6 Partner acceptance with the escrow bank (PAT)

Run with the partner bank or licensed escrow agent once the agreement is signed (AS-02). Formats are `[TO VERIFY]` until the bank confirms them.

| ID | Test | Steps | Pass criterion | Rel |
|---|---|---|---|---|
| PAT-01 | Release instruction format | Haily sends 5 test instructions in the agreed format on the bank's test channel | Bank's system or staff accepts all 5 with no manual correction | R1 |
| PAT-02 | Instruction signatures | Bank verifies approver signatures and names on each test instruction | Bank confirms the check works; a deliberately altered instruction is rejected by the bank | R1 |
| PAT-03 | Instruction channel and acknowledgement | Send by the agreed channel; bank acknowledges | Acknowledgement recorded within the agreed time `[TO VERIFY]`; duplicate send is recognised by the bank as a duplicate | R1 |
| PAT-04 | Deposit confirmation | Bank sends test deposit confirmations | Each matched to the right escrow; manual entry procedure accepted by the bank | R1 |
| PAT-05 | Refund and cancellation instruction | Send a test cancellation | Bank processes and confirms; Haily records Cancelled | R1 |
| PAT-06 | Statement file reconciliation | Bank supplies statement files for 10 test days, including edge cases from section 2.7 | All matched lines correct; every unmatched line listed; totals reconcile to the bank's closing balances | R2 |
| PAT-07 | Bank API (if offered) | Run deposit and release status calls | Contract tests pass against bank sandbox; error and timeout handling agreed | R2 |
| PAT-08 | Partial releases | Send milestone partial instructions | Bank pays partial amounts and reports balances that match the tracker | R2 |
| PAT-09 | Cut-off times and holidays | Send instructions near cut-off and on a public holiday | Behaviour matches the agreement; client-facing dates correct | R1 |
| PAT-10 | Bank sign-off | Bank's operations and compliance review results | Written acceptance from the bank | R1, R2 |
| PAT-11 | Amount held at the bank with several small releases | Client deposits money; Haily sends 5 small instructions over 5 test days to 3 institutions | Bank pays each to the named institution account; the amount the bank reports holding matches the running statement (FR-ESC-014) | R1 |
| PAT-12 | Payee name check at the bank | Send a test instruction whose payee name does not match the account | Bank rejects or queries it; Haily records the rejection; confirms whether the bank offers an account-name check, the first account-name source under FR-ESC-015 `[TO VERIFY]` | R1 |
| PAT-13 | Owner's rent account | Tenant test payment to an owner's account at the bank; statement line supplied | Line matched to the tenancy; Haily never receives the money; the bank confirms it will share that account's statement lines only, under the owner's written mandate (RUL-24, FR-PMG-003) | R2 |
| PAT-29 | Source account in deposit confirmations | Bank sends 5 test deposit confirmations, including two deposits from different accounts for one escrow | Each confirmation names the source account in the agreed format `[TO VERIFY]`; each matched and stored with its deposit | R1 |
| PAT-30 | Refund to the source account | Send a test cancellation for an escrow with two deposits; then one addressed to an account that is not a source | Bank refunds each deposit to its source account and confirms; the bank queries or rejects the second; Haily records both | R1 |
| PAT-31 | A virtual account for each escrow | The bank opens 3 test escrows and 1 held amount in the programme's escrow account for one currency; test deposits to each | Each has its own virtual account number or reference; deposits are credited and reported per number; the bank's daily balance per number matches the tracker; the account is held by the bank as escrow agent (Q-29) `[TO VERIFY]` | R1 |
| PAT-32 | Statement line credited to the wrong virtual account | The bank posts a test deposit to the wrong number, then its correcting entry | Haily records the misposting as not matched and blocks release from both escrows; balances change only with the bank's correction; the bank's correction procedure and time are agreed in writing | R1 |
| PAT-33 | Payment time | Haily sends 5 test instructions on working days, one just before the cut-off | The bank pays each within `[2 working days, TO VERIFY]` and confirms; times recorded against NFR-PERF-06; the agreement states the payment time | R1 |
| PAT-34 | Programme rate and conversion reporting | The bank converts 5 test deposits on arrival and 2 held amounts at release, in two amount bands | Each conversion uses the written programme margin (Q-33) and the agreed fees; the bank reports the rate, fees and amount for each, per virtual account; Haily's quote check finds no difference | R1 |
| PAT-35 | Holding foreign currency and refunding the rest | The bank holds a test deposit in USD until release, converts at release, and refunds the unused USD to the source account | Balances per currency match the tracker; the conversion at release matches the quote within the programme margin; the refund reaches the source account and is confirmed | R1 |

### 11.7 Partner acceptance with an institution (PAT, receipt return)

Run with at least one school and one hospital that accept direct payment with an invoice reference (Q-16, AS-10) `[TO VERIFY]`. In R1 the exchange is manual (IF-10). A portal or file exchange, if the institution offers one, is tested in R2.

| ID | Test | Steps | Pass criterion | Rel |
|---|---|---|---|---|
| PAT-14 | Institution verification | Haily verifies the institution's registration, account name and named contact with the institution | The institution confirms all three; the account is in the institution's name; the contact is a real role at the institution | R1 |
| PAT-15 | Invoice reference and payment | Institution issues a test invoice; Haily pays it through the bank with the reference | Institution matches the payment to the invoice without manual chasing; reference format agreed | R1 |
| PAT-16 | Receipt return | Institution returns the receipt and, if it agrees, an enrolment or treatment confirmation | Receipt received within the agreed target `[TO VERIFY]` and linked to the payment; the institution's process for returning it is written down | R1 |
| PAT-17 | Institution portal or file (if offered) | Institution submits an invoice and returns a receipt through the R2 interface | Contract tests pass; the institution contact sees only its own invoices | R2 |
| PAT-18 | Institution sign-off | Institution's finance lead reviews | Written acceptance that the process fits their rules | R1 |

### 11.8 Partner acceptance with an insurer (PAT, premium routing)

Run with the first licensed insurer partner per country (Q-17, AS-11, C-11) `[TO VERIFY]` before the INS line opens.

| ID | Test | Steps | Pass criterion | Rel |
|---|---|---|---|---|
| PAT-19 | Product presentation | Insurer reviews the product pages and policy wording as shown by Haily | Insurer confirms the policy is presented as its own and the wording is approved (RUL-25) | R2 |
| PAT-20 | Application hand-off | Haily sends 5 test applications through IF-11 | Insurer receives complete applications; data fields agreed; nothing missing or extra | R2 |
| PAT-21 | Premium routing | For each route in FR-INS-002 the insurer accepts: the client pays a test premium directly to the insurer; the bank pays a test premium from money held for that purpose | Premium lands in the insurer's account; nothing enters a Haily account; insurer confirms receipt and policy issue | R2 |
| PAT-22 | Policy and claim return | Insurer returns the policy document, renewal date and a test claim outcome | Documents hashed and shown to the client; claim outcome recorded as the insurer's decision | R2 |
| PAT-23 | Insurer and licence sign-off | Insurer's compliance reviews; lawyer confirms Haily's intermediary position for the country | Written acceptance from the insurer; lawyer's note on C-11 | R2 |

Other partners get a shorter acceptance: the payment provider (sandbox to live switch, settlement file), the identity provider (pass, fail, manual review), messaging providers (delivery reports, sender ID), agencies for errands (fee account verification, receipt format), and partner API customers (UAT-20 plus their own integration test).

### 11.9 Partner acceptance with Haily's operating bank (PAT, bulk payment file)

Run with the bank, and the mobile money provider if runners are paid that way, that hold Haily's operating account (Q-26) `[TO VERIFY]`, before the first payment run on the platform. This is Haily's own money, not client money.

| ID | Test | Steps | Pass criterion | Rel |
|---|---|---|---|---|
| PAT-24 | Bulk file format | Haily produces a 10-line test run in the agreed format; the bank validates it on its test or pilot channel | Accepted with no manual correction; a file with a wrong total or checksum is rejected | R1 |
| PAT-25 | Upload and dual authorisation | A named staff member uploads; where the bank offers it, a second bank user authorises | The bank's portal enforces its control; the uploaded file's hash equals the one Haily stored | R1 |
| PAT-26 | Confirmation file | The bank returns a confirmation for the test run with one failed line (closed account) and one name query | Haily matches every line; the failed line shows the bank's reason; nothing is paid twice | R1 |
| PAT-27 | Mobile money bulk file, if used | PAT-24 to PAT-26 with the mobile money provider | Same criteria | R1 `[TO VERIFY]` |
| PAT-28 | Separation and sign-off | The bank confirms the operating account is separate from every escrow and held-funds account and that the file channel cannot debit them | Written acceptance from the bank | R1 |

### 11.10 Partner acceptance with a money transfer partner (PAT, deposits into the cedi account)

Run with each licensed transfer partner offered as a deposit route (IF-15, Q-33) `[TO VERIFY]`, before its route is switched on. The bank's own routes do not need it.

| ID | Test | Steps | Pass criterion | Rel |
|---|---|---|---|---|
| PAT-36 | Deposit into the escrow's cedi account | The partner sends 3 test transfers from abroad into a test escrow's cedi account with its reference, one above the per-transfer limit | Each arrives with the reference and the sender's account recorded; the bank credits the right virtual account; the over-limit transfer is refused by the partner; the partner's rate and fees match what the route showed | R1 |
| PAT-37 | Source of funds, refund and disclosure | The partner runs its source-of-funds check on one sender; Haily refunds one test deposit; the partner states in writing whether it pays Haily anything | The check outcome and time are reported; the refund returns through the partner to the sender's account (section 16, item 53); any payment to Haily matches what the route discloses | R1 |

---

## 12. Defect management

### 12.1 Severity

| Severity | Definition | Examples |
|---|---|---|
| S1 critical | Money could move, or evidence or a report could change, without the rules; personal data exposed to the wrong person; service down for all users; data loss | Release sent with one approver; green verdict with a red section allowed; client sees another client's case; evidence overwritten; gallery photo accepted as evidence; audit entry editable |
| S2 high | A Must requirement fails with no workaround; a security control fails; a P1 journey is blocked for a group of users | Order cannot be paid by mobile money; offline queue loses items after reboot; lockout not applied; WCAG failure blocks a P1 journey |
| S3 medium | A requirement fails but a reasonable workaround exists; wrong but not harmful output | Dashboard filter wrong; reminder sent a day late; preview not generated but original available |
| S4 low | Cosmetic, wording or minor usability issue | Typo, alignment, unclear label that users still understand |

Escalation rules:

- Any failure of a `rul` test is at least S2. If it lets money move or evidence change, it is S1.
- Any defect in a very high risk module (section 2.2) is at least S3.
- A security finding rated high or critical by the penetration tester is S1 or S2 to match.

### 12.2 Priority

| Priority | Meaning |
|---|---|
| P1 | Fix now. Stops the current release or a live service |
| P2 | Fix in this release |
| P3 | Fix in a planned later release |
| P4 | Fix when convenient, or close |

Severity is how bad the defect is. Priority is when we fix it. The product owner sets priority in triage.

### 12.3 Triage

- **Who:** product owner (chair), engineering lead, QA lead; operations lead for workflow issues.
- **When:** daily during system test and UAT; twice a week otherwise; within 2 hours (assumption) for any new S1.
- **Steps:** confirm and reproduce; set severity and priority; assign an owner; link to the FR, RUL, NFR or TC; decide release impact.
- **Records:** every defect has steps, expected and actual result, environment, build, evidence (screenshot, log, trace ID), and the linked requirement.
- **Production S1:** follow the incident runbook in document 06. If money movement is involved, pause sending release instructions until the cause is known.

### 12.4 Service levels (assumptions)

| Severity | Acknowledge | Fix or workaround in production | Fix in test cycle |
|---|---|---|---|
| S1 | 1 hour, any day | 24 hours, or stop the affected function | Before any further test sign-off |
| S2 | 4 working hours | 5 working days | Before release |
| S3 | 2 working days | Next planned release | Planned |
| S4 | 5 working days | Backlog | Backlog |

### 12.5 Release blocking rules

Per 01 C9:

1. No open S1 or S2 defect at release.
2. Every Must requirement for the release passes its tests.
3. Every `rul` test for rules active in the release passes, with no skips.
4. The product owner signs off.

Also:

- A Should requirement may ship failing only with the product owner's written agreement (01 Priority table).
- Open S3 defects are allowed if listed in the release notes with a fix date. More than 20 open S3 (assumption) needs a product owner decision.
- A defect cannot be downgraded to pass a gate without the product owner's recorded reason.

---

## 13. Release acceptance criteria

### 13.1 R1 Escrow and portal

| Criterion | Evidence |
|---|---|
| All R1 Must FRs pass (ACC including FR-ACC-013, ORD, PAY including FR-PAY-008, CASE including FR-CASE-016 to FR-CASE-018, RPT, GEO, ESC R1 Must items including FR-ESC-014 to FR-ESC-019 and FR-ESC-021 to FR-ESC-023 and FR-ESC-030 (FR-ESC-020 is Could, FR-ESC-024 Should), EVD R1 items, NTF, ADM, AUD, ANL-003, DPR, FEE Musts, FR-CTY-001 and FR-CTY-003, PRO Musts FR-PRO-001, 002, 003, 005, 006 and 007) | Test report against section 4 |
| All R1 business rules pass: RUL-01 to RUL-07, RUL-11, RUL-17, RUL-20, RUL-22, RUL-26 to RUL-36 and RUL-39 (RUL-32 by the manual check in section 3.7 until FR-RPT-012 ships) | `rul` suite report, zero skips |
| State-transition matrix for Case, Escrow and Registration passes, including Client approved, Partly released (amounts held at the bank) and cancellation paths | Section 5 report |
| J-01, J-02, J-08 and J-09 E2E pass, including unhappy paths (TC-E2E-J01-09, TC-E2E-J02-08 and -09 for the payee lock, official searches and party identity; TC-E2E-J02-10 and -11 for release timing and the escrow's own balance; TC-E2E-J02-13 and -14 and TC-E2E-J09-09 for deposit routes and conversion; TC-E2E-J02-15 to -19 for registration after purchase) | Section 6 report |
| R1 NFRs pass: PERF-01 to 04 and PERF-06 (its bank time and median confirmed after the first live month), AVL-01 to 03, SEC-01 to 05, PRIV-01 and 02, USE-01 and 02, A11Y-01 (web), OBS-01, MNT-01, MNT-02 (country), LOC-01, AUD-01 | Section 7 report; NFR-AVL-01 confirmed after first live month |
| Country isolation tests pass with Ghana and the test country (TC-CTY-001-03, TC-SEC-32); no hard-coded country values | Section 4.28 and 8.2 reports; CI check |
| Penetration test retest letter: no open high or critical, scope including payee verification and institution flow | Tester's letter |
| ASVS L2 checklist complete | Checklist |
| Usability test passes NFR-USE-01 (4 of 5, median under 10 minutes) | Usability report |
| UAT-01 to UAT-12, UAT-25 to UAT-28, UAT-34, UAT-41 to UAT-50 and UAT-52 accepted | Signed forms |
| OAT-01 to OAT-08, OAT-12 and OAT-17 to OAT-19 pass | OAT report |
| PAT-01 to PAT-05, PAT-09 to PAT-12 and PAT-29 to PAT-35 pass with the escrow bank, or escrow and institution payment features ship switched off with manual tracking (AS-02) | Bank acceptance letter or product owner decision |
| PAT-36 and PAT-37 pass with each transfer partner offered as a deposit route, or that route stays switched off; the bank's own routes are enough for FR-ESC-021 | Partner acceptance letter or product owner decision |
| PAT-14 to PAT-16 and PAT-18 pass with at least one school and one hospital, or the FEE line opens only for institutions that accept direct payment; others are marked not eligible (FR-FEE-006, AS-10) | Institution letters or product owner decision |
| Insurer approves the platform report process (01 B4) | Insurer letter |
| Data location confirmed (Q-07) and registration with each live country's data protection authority in place (in Ghana, the Data Protection Commission; others per Q-21) `[TO VERIFY]` | Lawyer's note |
| Configurable values set and approved: fresh-search window (`[14 days, TO VERIFY]`, Q-04), release timing targets (NFR-PERF-06), retention periods (Q-08), receipt return target, payee matching rule, payee-change cooling-off period (RUL-28), monthly re-check share (RUL-32), foreign currency buffer (RUL-36), quote validity and rate comparison providers (FR-ESC-024) | Configuration export signed by lawyer |
| Pricing for the FEE line set (Q-20) | Founder's decision |
| Legal basis for escrow confirmed in writing (Q-28), or escrow features ship switched off | Lawyer's note; bank's agreement |
| Escrow account structure confirmed by the bank: one escrow account per currency and country held as escrow agent, with a virtual account number or reference and a daily balance for each escrow and held amount, or one account per escrow in a pilot (Q-29). Held-back shares stay switched off unless the lawyer has answered Q-30 | Bank's letter; lawyer's note; configuration export |
| The bank's programme rate agreed in writing (Q-33); the lawyer's view on foreign currency pricing for non-resident buyers on file (Q-32), or prices and payments to sellers stay in cedis | Bank's letter; lawyer's note; configuration export |
| Access to the national identity system in place for party checks (IF-03, RUL-31); Haily's own registry account in place for official searches (IF-09, RUL-30) | Access terms; configuration export |
| PAT-24 to PAT-26 and PAT-28 pass with Haily's operating bank, or payment runs stay manual and two-person, outside the platform, until they pass | Bank acceptance letter or product owner decision |
| Tax rules for professionals signed by an accountant for each live country (Q-25) and loaded as configuration | Accountant's note; configuration export |
| No open S1 or S2 | Defect report |

### 13.2 R2 Construction and family

| Criterion | Evidence |
|---|---|
| All R2 Must FRs pass (MOB including FR-MOB-012 on iOS and Android, APP Musts FR-APP-001, FR-APP-004, FR-APP-005 and FR-APP-006, BLD, ESC-010, EVD-006, LST Musts, DSP Musts, PTR-002, PRJ-005, CARE Musts, PMG Musts, TSK Musts, FR-INS-002, FR-ACC-011 if shipped, FR-CTY-002, FR-CTY-004, WCH Musts FR-WCH-002, FR-WCH-003 and FR-WCH-005 if land watch ships) and all R1 regression | Test report |
| R2 business rules pass: RUL-08, RUL-09 including the mobilisation exception, RUL-10, RUL-11, RUL-12, RUL-13, RUL-14, RUL-15, RUL-16, RUL-18, RUL-19, RUL-21, RUL-23, RUL-24, RUL-25, RUL-40 if land watch ships, plus R1 rules regression; RUL-22 re-run on every new line | `rul` suite report |
| Milestone, Listing, Dispute and, if land watch ships, Land watch state matrices pass; Escrow matrix re-run with partial releases on every line type, freezes from all five states, Frozen to Cancelled | Section 5 report |
| J-03 to J-07, J-10 to J-12 and, if land watch ships, J-13 E2E pass, including the abuse paths | Section 6 report |
| NFR-PERF-05 (both apps, both platforms), NFR-MNT-02 (lines), NFR-SCL-01, NFR-A11Y-01 (both apps, both platforms), NFR-STORE-01 and NFR-STORE-02 pass; R1 NFRs regression | Section 7 report |
| Both apps approved by Apple App Store review and Google Play review for the exact release build; TC-STORE-01 to TC-STORE-07 pass; privacy labels and Data safety forms match the data catalogue; financial declaration filed (C-14, Q-24) | Store approval records; section 9.5 report |
| Device matrix and TC-FLD tests pass; contractor, inspector, carer and errand agent field trials meet exit criteria; fraud drill flags every planted attempt | Section 9 report; field trial notes |
| Penetration test covers both apps on iOS and Android, attestation, check-in, confirmation codes, partner API, institution and insurer interfaces; no open high or critical | Tester's letter |
| UAT-13 to UAT-22, UAT-29 to UAT-33, UAT-36 to UAT-40 and, if land watch ships, UAT-53 accepted; UAT-24 accepted if country 2 opens in R2 | Signed forms |
| OAT-09, OAT-10 and OAT-13 to OAT-16 pass; OAT-11 for country 2 if it opens | OAT report |
| PAT-06 to PAT-08, PAT-10 and PAT-13 pass with the bank; PAT-17 with an institution if offered | Bank and institution letters |
| PAT-19 to PAT-23 pass with the insurer, or the INS line stays off (AS-11, C-11) | Insurer letter; lawyer's note |
| Act 1047 position known before listings go live (C-04, Q-06); badge validity set (Q-05); licence position for property management and errands known (Q-18) | Lawyer's note |
| Professional indemnity covers inspections, project funds, care visits and property management (AS-09), or those lines stay off | Insurer letter |
| Carer vetting standard and care plan content set (Q-19) before the CARE line opens | Operations note |
| Country-2 gate: country 2 opens on the platform in R2 only if its manual phase and 90-day validation have passed (C-13, AS-13) and the founder has recorded the decision; otherwise its configuration stays "not open" and country-2 tests are deferred to R3 | Validation report; founder's gate record; FR-CTY-004 test (TC-CTY-004-02) |
| No open S1 or S2 | Defect report |

### 13.3 R3 Scale

| Criterion | Evidence |
|---|---|
| All R3 Must FRs pass and R1 and R2 regression (R3 has no Must FRs in 01 version 0.3; EVT and REC are Should and Could) | Test report |
| Records module (REC), events (EVT) and family and stool listings tested; Should items failing have written agreement | Test report |
| Country-2 and country-3 configurations pass the full RUL suite under their own settings | `rul` suite report per country |
| Country data location tests pass for every open country (TC-CTY-002-01, -02; TC-SEC-38; OAT-11) | Infrastructure audit |
| Each country's manual verification phase and 90-day validation completed before its software is localised (C-13) | Validation report per country; founder's gate record |
| Penetration test including live country separation across three countries | Tester's letter |
| UAT-23, UAT-35 and, for each new country, UAT-24 accepted | Signed forms |
| Partner acceptance with each new country's escrow partner (PAT-01 to PAT-06 and PAT-11 equivalents), institutions (PAT-14 to PAT-18) and insurer (PAT-19 to PAT-23) | Partner letters |
| No open S1 or S2 | Defect report |

### 13.4 Go/no-go checklist

Used at the go/no-go meeting for every release. Chair: product owner. Attendees: engineering lead, QA lead, operations lead, reviewer lead. Each line is yes or no. Any "no" on lines 1 to 13 means no-go unless the product owner records a written exception that the rule allows (only Should items and S3 or lower defects).

| # | Check | Yes/No |
|---|---|---|
| 1 | All Must requirements for this release pass | |
| 2 | All active `rul` tests pass with zero skips, including RUL-22 on every line that ships, RUL-28 to RUL-36 and RUL-39, and RUL-40 where land watch ships | |
| 3 | No open S1 or S2 defects | |
| 4 | Penetration test retest: no open high or critical findings | |
| 5 | UAT scenarios for this release signed | |
| 6 | OAT passed, including a restore drill in the last 30 days (assumption) | |
| 7 | Partner acceptance signed by the escrow bank, or escrow features switched off by decision; and by Haily's operating bank for the bulk payment file, or payment runs kept manual by decision; and by each transfer partner offered as a deposit route, or that route switched off | |
| 8 | Partner acceptance signed by each institution and insurer whose line ships, or that line switched off by decision | |
| 9 | Release candidate on staging is the exact build going to production (same artefact hashes) | |
| 10 | Rollback plan tested for this release | |
| 11 | Required legal and insurer approvals on file (scope text, insurer, Act 843, Act 1047 where relevant, C-11 intermediary position, Q-18 licences, Q-28 legal basis for escrow, Q-30 before any held-back share, Q-38 before the buyer's caveat condition is switched on, Q-32 before any price or payment to a seller in foreign currency) | |
| 12 | Any country opening in this release has its gate record on file (manual phase and 90-day validation, C-13); countries without it stay "not open" | |
| 13 | Every app in this release is approved by both the App Store and Google Play for the exact build that passed testing; phased release and halt plan ready on each store (C-14) | |
| 14 | Configurable values set to approved numbers, exported and signed | |
| 15 | Support and operations staff trained; runbooks in document 06 updated, including the missed-visit and receipt-chase runbooks | |
| 16 | Monitoring dashboards and alerts live in production, split by country and, for the apps, by platform | |
| 17 | Release notes list known S3 and S4 defects and Should items not delivered | |
| 18 | Communication to clients and partners ready | |

Decision: Go / No-go. Signed by product owner, date and time.

After go-live: production smoke tests within 1 hour; heightened monitoring for 7 days (assumption); the first release instruction and the first institution payment after go-live are watched end to end by the engineering lead and a reviewer, including a manual check of the payee account name against the verified record.

---

## 14. Traceability matrix

Traceability runs BR → F → FR → US → TC. User stories are in document 04; `US-<MODULE>-nnn` implements `FR-<MODULE>-nnn`. Epics are `EP-<MODULE>`. Rules and NFRs have their own tables.

### 14.1 Functional requirements

Read each row left to right: business requirement, feature, functional requirement, user story in document 04, test cases. "Source in 01" is the Source column of document 01. Where that source is a rule or a constraint, the BR column gives the business requirement the rule serves. "Rule and security tests" lists tests in sections 3 and 8 that also cover the FR.


**ACC — Accounts and identity**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-01 | BR-01 | F-01 | FR-ACC-001 | Must | R1 | US-ACC-001 | TC-ACC-001-01, TC-ACC-001-02, TC-ACC-001-03 | — |
| BR-01 | BR-01 | F-01 | FR-ACC-002 | Must | R1 | US-ACC-002 | TC-ACC-002-01, TC-ACC-002-02 | TC-SEC-18 |
| BR-15 | BR-15 | F-01 | FR-ACC-003 | Must | R1 | US-ACC-003 | TC-ACC-003-01, TC-ACC-003-02, TC-ACC-003-03 | TC-SEC-18 |
| BR-05 | BR-05 | F-01 | FR-ACC-004 | Must | R1 | US-ACC-004 | TC-ACC-004-01, TC-ACC-004-02, TC-ACC-004-03 | — |
| BR-02 | RUL-20 | F-01 | FR-ACC-005 | Must | R1 | US-ACC-005 | TC-ACC-005-01, TC-ACC-005-02 | TC-RUL-20-01, TC-RUL-20-02, TC-RUL-20-03, TC-RUL-20-04 |
| BR-03 | BR-03 | F-01 | FR-ACC-006 | Must | R1 | US-ACC-006 | TC-ACC-006-01, TC-ACC-006-02 | — |
| BR-15 | BR-15 | F-01 | FR-ACC-007 | Must | R1 | US-ACC-007 | TC-ACC-007-01, TC-ACC-007-02, TC-ACC-007-03, TC-ACC-007-04 | TC-SEC-11, TC-SEC-32, TC-SEC-40 |
| BR-01 | BR-01 | F-01 | FR-ACC-008 | Should | R1 | US-ACC-008 | TC-ACC-008-01, TC-ACC-008-02 | — |
| BR-15 | BR-15 | F-01 | FR-ACC-009 | Must | R1 | US-ACC-009 | TC-ACC-009-01, TC-ACC-009-02 | TC-SEC-19 |
| BR-01 | BR-01 | F-01 | FR-ACC-010 | Should | R1 | US-ACC-010 | TC-ACC-010-01 | — |
| BR-10, BR-17 | BR-10, BR-17 | F-01, F-19, F-29 | FR-ACC-011 | Should | R2 | US-ACC-011 | TC-ACC-011-01, TC-ACC-011-02, TC-ACC-011-03 | TC-SEC-31 |
| BR-17 | BR-17 | F-35 | FR-ACC-012 | Should | R1 | US-ACC-012 | TC-ACC-012-01, TC-ACC-012-02, TC-ACC-012-03 | — |
| BR-05 | RUL-31, BR-05 | F-01 | FR-ACC-013 | Must | R1 | US-ACC-013 | TC-ACC-013-01, TC-ACC-013-02, TC-ACC-013-03, TC-ACC-013-04, TC-ACC-013-05, TC-ACC-013-06 | TC-RUL-31-01, TC-RUL-31-02, TC-RUL-31-03, TC-RUL-31-04, TC-RUL-31-05, TC-SEC-50, TC-E2E-J02-09 |
| BR-15 | FR-ACC-003, BR-15 | F-36 | FR-ACC-015 | Must | R1 | US-ACC-003 | TC-ACC-015-01, TC-ACC-015-02, TC-ACC-015-03, TC-ACC-015-04, TC-ACC-015-05, TC-ACC-015-06, TC-ACC-015-07, TC-ACC-015-08, TC-ACC-015-09, TC-ACC-015-10 | TC-SEC-55, TC-ACC-014-09 |
| BR-15 | FR-ACC-003, BR-15 | F-36 | FR-ACC-014 | Should | R2 | US-APP-003 (a story of its own to add in 04) | TC-ACC-014-01, TC-ACC-014-02, TC-ACC-014-03, TC-ACC-014-04, TC-ACC-014-05, TC-ACC-014-06, TC-ACC-014-07, TC-ACC-014-08, TC-ACC-014-09 | TC-APP-003-03, TC-SEC-44, TC-SEC-54, UAT-51 |
| BR-01 | BR-01, RUL-35 | F-01, F-35, F-36 | FR-ACC-016 | Should | R1 | US-ACC-016 | TC-ACC-016-01, TC-ACC-016-02, TC-ACC-016-03, TC-ACC-016-04, TC-ACC-016-05 | TC-RUL-35-07 |

**ORD — Orders and leads**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-01 | BR-01 | F-02 | FR-ORD-001 | Must | R1 | US-ORD-001 | TC-ORD-001-01, TC-ORD-001-02, TC-ORD-001-03 | — |
| BR-01 | BR-01 | F-02 | FR-ORD-002 | Must | R1 | US-ORD-002 | TC-ORD-002-01, TC-ORD-002-02 | — |
| BR-02 | RUL-04 | F-02 | FR-ORD-003 | Must | R1 | US-ORD-003 | TC-ORD-003-01, TC-ORD-003-02 | TC-RUL-04-01, TC-RUL-04-02, TC-RUL-04-03 |
| BR-01 | BR-01 | F-02 | FR-ORD-004 | Must | R1 | US-ORD-004 | TC-ORD-004-01, TC-ORD-004-02, TC-ORD-004-03 | TC-SEC-20 |
| BR-16 | BR-16 | F-02 | FR-ORD-005 | Should | R1 | US-ORD-005 | TC-ORD-005-01 | — |
| BR-16 | BR-16 | F-02 | FR-ORD-006 | Could | R1 | US-ORD-006 | TC-ORD-006-01, TC-ORD-006-02 | — |
| BR-08 | BR-08 | F-16 | FR-ORD-007 | Should | R2 | US-ORD-007 | TC-ORD-007-01 | — |

**PAY — Payments for Haily fees**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-01 | BR-01 | F-02 | FR-PAY-001 | Must | R1 | US-PAY-001 | TC-PAY-001-01, TC-PAY-001-02 | TC-SEC-20 |
| BR-15 | BR-15 | F-02 | FR-PAY-002 | Must | R1 | US-PAY-002 | TC-PAY-002-01, TC-PAY-002-02 | — |
| BR-01 | BR-01 | F-02 | FR-PAY-003 | Must | R1 | US-PAY-003 | TC-PAY-003-01, TC-PAY-003-02 | — |
| BR-01 | BR-01 | F-02 | FR-PAY-004 | Should | R1 | US-PAY-004 | TC-PAY-004-01, TC-PAY-004-02 | — |
| BR-05 | RUL-01 | F-02 | FR-PAY-005 | Must | R1 | US-PAY-005 | TC-PAY-005-01, TC-PAY-005-02 | TC-RUL-01-01, TC-RUL-01-02, TC-RUL-01-03, TC-RUL-01-04 |
| BR-16 | BR-16 | F-02 | FR-PAY-006 | Should | R1 | US-PAY-006 | TC-PAY-006-01, TC-PAY-006-02 | — |
| BR-10 | BR-10 | F-19 | FR-PAY-007 | Should | R2 | US-PAY-007 | TC-PAY-007-01 | — |
| BR-01 | RUL-29 | F-02 | FR-PAY-008 | Must | R1 | US-PAY-008 | TC-PAY-008-01, TC-PAY-008-02, TC-PAY-008-03 | TC-RUL-29-04 |

**CASE — Verification case workflow**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-03 | BR-03 | F-03 | FR-CASE-001 | Must | R1 | US-CASE-001 | TC-CASE-001-01, TC-CASE-001-02, TC-CASE-001-03 | — |
| BR-03 | BR-03 | F-03 | FR-CASE-002 | Must | R1 | US-CASE-002 | TC-CASE-002-01, TC-CASE-002-02 | — |
| BR-03 | BR-03 | F-03 | FR-CASE-003 | Must | R1 | US-CASE-003 | TC-CASE-003-01, TC-CASE-003-02 | — |
| BR-06 | BR-06 | F-03 | FR-CASE-004 | Must | R1 | US-CASE-004 | TC-CASE-004-01, TC-CASE-004-02 | — |
| BR-03 | BR-03 | F-03 | FR-CASE-005 | Must | R1 | US-CASE-005 | TC-CASE-005-01, TC-CASE-005-02 | — |
| BR-03 | BR-03 | F-03 | FR-CASE-006 | Must | R1 | US-CASE-006 | TC-CASE-006-01, TC-CASE-006-02 | — |
| BR-01 | BR-01 | F-03, F-06 | FR-CASE-007 | Must | R1 | US-CASE-007 | TC-CASE-007-01, TC-CASE-007-02 | — |
| BR-03 | BR-03 | F-03, F-06 | FR-CASE-008 | Must | R1 | US-CASE-008 | TC-CASE-008-01, TC-CASE-008-02 | — |
| BR-03 | RUL-17 | F-03 | FR-CASE-009 | Must | R1 | US-CASE-009 | TC-CASE-009-01, TC-CASE-009-02 | TC-RUL-17-01, TC-RUL-17-02, TC-RUL-17-03, TC-RUL-17-04 |
| BR-03 | RUL-17 | F-03 | FR-CASE-010 | Must | R1 | US-CASE-010 | TC-CASE-010-01, TC-CASE-010-02 | TC-RUL-17-01, TC-RUL-17-02, TC-RUL-17-03, TC-RUL-17-04, TC-SEC-29 |
| BR-16 | BR-16 | F-03 | FR-CASE-011 | Should | R1 | US-CASE-011 | TC-CASE-011-01 | — |
| BR-03 | BR-03 | F-03 | FR-CASE-012 | Should | R1 | US-CASE-012 | TC-CASE-012-01, TC-CASE-012-02 | — |
| BR-07 | BR-07 | F-09 | FR-CASE-013 | Should | R1 | US-CASE-013 | TC-CASE-013-01 | — |
| BR-05 | RUL-07 | F-03, F-08 | FR-CASE-014 | Must | R1 | US-CASE-014 | TC-CASE-014-01, TC-CASE-014-02 | TC-RUL-07-01, TC-RUL-07-02, TC-RUL-07-03, TC-RUL-07-04 |
| BR-01 | BR-01 | F-06 | FR-CASE-015 | Should | R1 | US-CASE-015 | TC-CASE-015-01 | TC-SEC-23 |
| BR-06 | RUL-30, BR-06 | F-03 | FR-CASE-016 | Must | R1 | US-CASE-016 | TC-CASE-016-01, TC-CASE-016-02, TC-CASE-016-03, TC-CASE-016-04, TC-CASE-016-05 | TC-RUL-30-01, TC-RUL-30-02, TC-RUL-30-03, TC-RUL-30-04, TC-SEC-49, TC-E2E-J01-09 |
| BR-24 | RUL-39, BR-24 | F-39 | FR-CASE-017 | Must | R1 | US-CASE-017 | TC-CASE-017-01, TC-CASE-017-02, TC-CASE-017-03, TC-CASE-017-04, TC-CASE-017-05, TC-CASE-017-06, TC-CASE-017-07, TC-CASE-017-08 | TC-RUL-39-01, TC-RUL-39-02, TC-RUL-39-04, TC-RUL-39-08, TC-STM-REG-01 to TC-STM-REG-12, TC-E2E-J02-15, TC-E2E-J02-17, UAT-52 |
| BR-24 | RUL-39, BR-24 | F-39 | FR-CASE-018 | Must | R1 | US-CASE-018 | TC-CASE-018-01, TC-CASE-018-02 | TC-RUL-39-03, TC-E2E-J02-16 |

**RPT — Report builder**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-02 | BR-02 | F-04 | FR-RPT-001 | Must | R1 | US-RPT-001 | TC-RPT-001-01, TC-RPT-001-02 | — |
| BR-02 | BR-02 | F-04 | FR-RPT-002 | Must | R1 | US-RPT-002 | TC-RPT-002-01, TC-RPT-002-02 | — |
| BR-02 | RUL-02 | F-04 | FR-RPT-003 | Must | R1 | US-RPT-003 | TC-RPT-003-01, TC-RPT-003-02 | TC-RUL-02-01, TC-RUL-02-02, TC-RUL-02-03, TC-RUL-02-04, TC-RUL-02-05 |
| BR-02 | RUL-04 | F-04 | FR-RPT-004 | Must | R1 | US-RPT-004 | TC-RPT-004-01, TC-RPT-004-02 | TC-RUL-04-01, TC-RUL-04-02, TC-RUL-04-03 |
| BR-02 | RUL-20 | F-04 | FR-RPT-005 | Must | R1 | US-RPT-005 | TC-RPT-005-01, TC-RPT-005-02 | TC-RUL-20-01, TC-RUL-20-02, TC-RUL-20-03, TC-RUL-20-04 |
| BR-02 | RUL-03 | F-04 | FR-RPT-006 | Must | R1 | US-RPT-006 | TC-RPT-006-01, TC-RPT-006-02 | TC-RUL-03-01, TC-RUL-03-02, TC-RUL-03-03, TC-RUL-03-04 |
| BR-06 | BR-06 | F-04 | FR-RPT-007 | Must | R1 | US-RPT-007 | TC-RPT-007-01, TC-RPT-007-02 | — |
| BR-06 | BR-06 | F-04 | FR-RPT-008 | Should | R1 | US-RPT-008 | TC-RPT-008-01, TC-RPT-008-02 | TC-SEC-25 |
| BR-05 | BR-05 | F-04, F-08 | FR-RPT-009 | Must | R1 | US-RPT-009 | TC-RPT-009-01, TC-RPT-009-02 | — |
| BR-02 | BR-02 | F-04 | FR-RPT-010 | Must | R1 | US-RPT-010 | TC-RPT-010-01, TC-RPT-010-02 | — |
| BR-15 | BR-15 | F-04 | FR-RPT-011 | Could | R1 | US-RPT-011 | TC-RPT-011-01, TC-RPT-011-02 | — |
| BR-02 | RUL-32, BR-02 | F-04 | FR-RPT-012 | Should | R1 | US-RPT-012 | TC-RPT-012-01, TC-RPT-012-02, TC-RPT-012-03, TC-RPT-012-04, TC-RPT-012-05 | TC-RUL-32-01, TC-RUL-32-02, TC-RUL-32-03, TC-RUL-32-04, TC-RUL-32-05 |

**GEO — Geospatial checks**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-04 | BR-04 | F-05 | FR-GEO-001 | Must | R1 | US-GEO-001 | TC-GEO-001-01, TC-GEO-001-02 | — |
| BR-04 | BR-04 | F-05 | FR-GEO-002 | Must | R1 | US-GEO-002 | TC-GEO-002-01, TC-GEO-002-02 | — |
| BR-04 | BR-04 | F-05 | FR-GEO-003 | Must | R1 | US-GEO-003 | TC-GEO-003-01, TC-GEO-003-02 | — |
| BR-04 | BR-04 | F-05 | FR-GEO-004 | Must | R1 | US-GEO-004 | TC-GEO-004-01, TC-GEO-004-02 | — |
| BR-04 | BR-04 | F-05 | FR-GEO-005 | Should | R1 | US-GEO-005 | TC-GEO-005-01 | — |
| BR-02 | BR-02 | F-05 | FR-GEO-006 | Should | R1 | US-GEO-006 | TC-GEO-006-01 | — |
| BR-10 | RUL-13 | F-24 | FR-GEO-007 | Could | R2 | US-GEO-007 | TC-GEO-007-01, TC-GEO-007-02, TC-GEO-007-03 | TC-RUL-13-01, TC-RUL-13-02, TC-RUL-13-03, TC-WCH-004-01 |
| BR-04 | BR-04 | F-05 | FR-GEO-008 | Could | R1 | US-GEO-008 | TC-GEO-008-01 | — |

**ESC — Escrow tracking**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-05 | BR-05 | F-08 | FR-ESC-001 | Must | R1 | US-ESC-001 | TC-ESC-001-01, TC-ESC-001-02 | — |
| BR-05 | BR-05 | F-08 | FR-ESC-002 | Must | R1 | US-ESC-002 | TC-ESC-002-01, TC-ESC-002-02 | — |
| BR-05 | RUL-01 | F-08 | FR-ESC-003 | Must | R1 | US-ESC-003 | TC-ESC-003-01, TC-ESC-003-02 | TC-RUL-01-01, TC-RUL-01-02, TC-RUL-01-03, TC-RUL-01-04, TC-SEC-21 |
| BR-05 | BR-05 | F-08 | FR-ESC-004 | Must | R1 | US-ESC-004 | TC-ESC-004-01, TC-ESC-004-02, TC-ESC-004-03, TC-ESC-004-04, TC-ESC-004-05 | TC-SEC-05 |
| BR-05 | BR-05 | F-08 | FR-ESC-005 | Must | R1 | US-ESC-005 | TC-ESC-005-01, TC-ESC-005-02 | — |
| BR-05, BR-12 | RUL-06, RUL-07, RUL-15 | F-08 | FR-ESC-006 | Must | R1 | US-ESC-006 | TC-ESC-006-01, TC-ESC-006-02, TC-ESC-006-03, TC-ESC-006-04, TC-ESC-006-05, TC-ESC-006-06, TC-ESC-006-07 | TC-RUL-06-01, TC-RUL-06-02, TC-RUL-06-03, TC-RUL-06-04, TC-RUL-06-05, TC-RUL-07-01, TC-RUL-07-02, TC-RUL-07-03, TC-RUL-07-04, TC-RUL-07-06, TC-RUL-07-07, TC-RUL-11-04, TC-RUL-11-06, TC-RUL-15-01, TC-RUL-15-02, TC-RUL-15-03, TC-RUL-15-04, TC-RUL-07-05 |
| BR-05 | RUL-05 | F-08 | FR-ESC-007 | Must | R1 | US-ESC-007 | TC-ESC-007-01, TC-ESC-007-02 | TC-RUL-05-01, TC-RUL-05-02, TC-RUL-05-03, TC-RUL-05-04, TC-RUL-05-05, TC-SEC-01 |
| BR-05 | BR-05 | F-08 | FR-ESC-008 | Must | R1 | US-ESC-008 | TC-ESC-008-01, TC-ESC-008-02, TC-ESC-008-03 | TC-SEC-04, TC-SEC-35 |
| BR-05 | BR-05 | F-08 | FR-ESC-009 | Must | R1 | US-ESC-009 | TC-ESC-009-01, TC-ESC-009-02 | TC-SEC-05 |
| BR-08, BR-09, BR-18, BR-19, BR-20 | BR-08, BR-09, BR-18, BR-19, BR-20 | F-08, F-16, F-17, F-18, F-30, F-31, F-32, F-34 | FR-ESC-010 | Must | R2 | US-ESC-010 | TC-ESC-010-01, TC-ESC-010-02, TC-ESC-010-03, TC-ESC-010-04 | TC-RUL-22-05, TC-RUL-23-05 |
| BR-05 | BR-05 | F-23 | FR-ESC-011 | Should | R2 | US-ESC-011 | TC-ESC-011-01, TC-ESC-011-02 | — |
| BR-05 | BR-05 | F-23 | FR-ESC-012 | Could | R2 | US-ESC-012 | TC-ESC-012-01 | — |
| BR-05 | RUL-05 | F-08 | FR-ESC-013 | Must | R1 | US-ESC-013 | TC-ESC-013-01, TC-ESC-013-02 | TC-RUL-05-01, TC-RUL-05-02, TC-RUL-05-03, TC-RUL-05-04, TC-RUL-05-05 |
| BR-17 | BR-17 | F-08, F-29, F-30, F-32 | FR-ESC-014 | Must | R1 | US-ESC-014 | TC-ESC-014-01, TC-ESC-014-02, TC-ESC-014-03, TC-ESC-014-04, TC-ESC-014-05 | PAT-11 |
| BR-17, BR-10 | RUL-22 | F-08, F-29 | FR-ESC-015 | Must | R1 | US-ESC-015 | TC-ESC-015-01, TC-ESC-015-02, TC-ESC-015-03, TC-ESC-015-04, TC-ESC-015-05, TC-ESC-015-06 | TC-RUL-22-01, TC-RUL-22-02, TC-RUL-22-04, TC-RUL-22-06, TC-SEC-35, PAT-12, TC-RUL-22-08 |
| BR-05 | RUL-28, RUL-22 | F-08 | FR-ESC-016 | Must | R1 | US-ESC-016 | TC-ESC-016-01, TC-ESC-016-02, TC-ESC-016-03, TC-ESC-016-04, TC-ESC-016-05, TC-ESC-016-06, TC-ESC-016-07 | TC-RUL-28-01, TC-RUL-28-02, TC-RUL-28-03, TC-RUL-28-04, TC-RUL-28-05, TC-RUL-28-06, TC-STM-ESC-27, TC-SEC-48, TC-E2E-J02-08 |
| BR-05 | RUL-29 | F-08 | FR-ESC-017 | Must | R1 | US-ESC-017 | TC-ESC-017-01, TC-ESC-017-02, TC-ESC-017-03, TC-ESC-017-04, TC-ESC-017-05 | TC-RUL-29-01, TC-RUL-29-02, TC-RUL-29-03, TC-RUL-29-05, TC-STM-ESC-13, TC-STM-ESC-28, TC-SEC-48, PAT-29, PAT-30 |
| BR-05 | RUL-33, NFR-PERF-06 | F-08 | FR-ESC-018 | Must | R1 | US-ESC-018 | TC-ESC-018-01, TC-ESC-018-02, TC-ESC-018-03, TC-ESC-018-04, TC-ESC-018-05, TC-ESC-018-06 | TC-RUL-33-01, TC-RUL-33-02, TC-RUL-33-05, TC-RUL-33-06, TC-NFR-PERF-06-01, TC-E2E-J02-10, PAT-33 |
| BR-05 | RUL-34, RUL-01 | F-08 | FR-ESC-019 | Must | R1 | US-ESC-019 | TC-ESC-019-01, TC-ESC-019-02, TC-ESC-019-03, TC-ESC-019-04, TC-ESC-019-05, TC-ESC-019-06, TC-ESC-019-07 | TC-RUL-34-01, TC-RUL-34-02, TC-RUL-34-03, TC-RUL-34-04, TC-RUL-34-05, TC-RUL-34-06, TC-RUL-34-07, TC-STM-ESC-30, TC-SEC-51, TC-E2E-J02-11, PAT-31, PAT-32 |
| BR-05 | RUL-33, Q-30 | F-08 | FR-ESC-020 | Could | R1 | US-ESC-020 | TC-ESC-020-01, TC-ESC-020-02, TC-ESC-020-03, TC-ESC-020-04 | TC-RUL-33-03, TC-RUL-33-04, TC-STM-ESC-29, TC-E2E-J02-12 |
| BR-05 | RUL-35, IF-15 | F-08 | FR-ESC-021 | Must | R1 | US-ESC-021 | TC-ESC-021-01, TC-ESC-021-02, TC-ESC-021-03, TC-ESC-021-04, TC-ESC-021-05, TC-ESC-021-06, TC-ESC-021-07, TC-ESC-021-08, TC-ESC-021-09 | TC-RUL-35-01, TC-RUL-35-02, TC-RUL-35-03, TC-RUL-35-04, TC-RUL-35-06, TC-RUL-35-08, TC-SEC-53, TC-E2E-J02-13, TC-E2E-J09-09, UAT-49, PAT-36, PAT-37 |
| BR-05 | RUL-36, RUL-29 | F-08 | FR-ESC-022 | Must | R1 | US-ESC-022 | TC-ESC-022-01, TC-ESC-022-02, TC-ESC-022-03, TC-ESC-022-04, TC-ESC-022-05, TC-ESC-022-06, TC-ESC-022-07, TC-ESC-022-08 | TC-RUL-36-01, TC-RUL-36-02, TC-RUL-36-03, TC-RUL-36-04, TC-RUL-36-05, TC-RUL-36-06, TC-RUL-36-07, TC-STM-ESC-31, TC-STM-ESC-32, TC-E2E-J02-14, UAT-49, PAT-35 |
| BR-05 | RUL-35 | F-08 | FR-ESC-023 | Must | R1 | US-ESC-023 | TC-ESC-023-01, TC-ESC-023-02, TC-ESC-023-03, TC-ESC-023-04, TC-ESC-023-05 | TC-RUL-35-05, TC-STM-ESC-33, TC-SEC-52, TC-E2E-J02-13, UAT-50, OAT-19, PAT-34 |
| BR-05 | RUL-35, IF-14 | F-08 | FR-ESC-024 | Should | R1 | US-ESC-024 | TC-ESC-024-01, TC-ESC-024-02, TC-ESC-024-03, TC-ESC-024-04, TC-ESC-024-05 | TC-RUL-35-07, UAT-50, OAT-19 |
| BR-05 | RUL-34, RUL-01 | F-08 | FR-ESC-025 | Must | R1 | US-ESC-025 | TC-ESC-025-01, TC-ESC-025-02, TC-ESC-025-03 | TC-RUL-34-01 |
| BR-05 | RUL-34, RUL-28 | F-08 | FR-ESC-026 | Must | R1 | US-ESC-026 | TC-ESC-026-01, TC-ESC-026-02, TC-ESC-026-03 | TC-RUL-34-01 |
| BR-05 | RUL-34, RUL-11 | F-08 | FR-ESC-027 | Must | R1 | US-ESC-027 | TC-ESC-027-01, TC-ESC-027-02, TC-ESC-027-03, TC-ESC-027-04, TC-ESC-027-05 | TC-RUL-34-01 |
| BR-05 | RUL-29 | F-08 | FR-ESC-028 | Must | R1 | US-ESC-028 | TC-ESC-028-01, TC-ESC-028-02, TC-ESC-028-03 | TC-RUL-29-01 |
| BR-05 | RUL-34, RUL-22 | F-08 | FR-ESC-029 | Should | R2 | US-ESC-029 | TC-ESC-029-01, TC-ESC-029-02, TC-ESC-029-03, TC-ESC-029-04 | — |
| BR-24 | RUL-39, RUL-06, BR-24 | F-39 | FR-ESC-030 | Must | R1 | US-ESC-030 | TC-ESC-030-01, TC-ESC-030-02, TC-ESC-030-03, TC-ESC-030-04, TC-ESC-030-05 | TC-RUL-39-02, TC-RUL-39-05, TC-RUL-39-07, TC-STM-REG-02, TC-E2E-J02-12, TC-E2E-J02-18, TC-E2E-J02-19 |

**EVD — Evidence store**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-06 | BR-06 | F-07 | FR-EVD-001 | Must | R1 | US-EVD-001 | TC-EVD-001-01, TC-EVD-001-02 | — |
| BR-06 | BR-06 | F-07 | FR-EVD-002 | Must | R1 | US-EVD-002 | TC-EVD-002-01, TC-EVD-002-02, TC-EVD-002-03 | — |
| BR-15 | BR-15 | F-07 | FR-EVD-003 | Must | R1 | US-EVD-003 | TC-EVD-003-01, TC-EVD-003-02 | TC-SEC-12 |
| BR-06 | C-08 | F-07 | FR-EVD-004 | Must | R1 | US-EVD-004 | TC-EVD-004-01, TC-EVD-004-02 | — |
| BR-15 | BR-15 | F-07 | FR-EVD-005 | Must | R1 | US-EVD-005 | TC-EVD-005-01, TC-EVD-005-02 | TC-SEC-22 |
| BR-08 | RUL-08 | F-07, F-15 | FR-EVD-006 | Must | R2 | US-EVD-006 | TC-EVD-006-01, TC-EVD-006-02 | TC-RUL-08-01, TC-RUL-08-02, TC-RUL-08-03, TC-RUL-08-04 |

**MOB — Field app (Haily Field, iOS and Android)**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-08 | BR-08 | F-15 | FR-MOB-001 | Must | R2 | US-MOB-001 | TC-MOB-001-01, TC-MOB-001-02, TC-MOB-001-03, TC-MOB-001-04 | UAT-40 |
| BR-08 | RUL-08 | F-15 | FR-MOB-002 | Must | R2 | US-MOB-002 | TC-MOB-002-01, TC-MOB-002-02, TC-MOB-002-03 | TC-RUL-08-01, TC-RUL-08-02, TC-RUL-08-03, TC-RUL-08-04, TC-SEC-07 |
| BR-08 | BR-08 | F-15 | FR-MOB-003 | Must | R2 | US-MOB-003 | TC-MOB-003-01, TC-MOB-003-02 | TC-SEC-08 |
| BR-06 | BR-06 | F-15 | FR-MOB-004 | Must | R2 | US-MOB-004 (004a Android, 004b iOS) | TC-MOB-004-01, TC-MOB-004-02, TC-MOB-004-03, TC-MOB-004-04, TC-MOB-004-05 | TC-SEC-06, TC-SEC-10, TC-SEC-41 |
| BR-08 | C-08 | F-15 | FR-MOB-005 | Must | R2 | US-MOB-005 | TC-MOB-005-01, TC-MOB-005-02, TC-MOB-005-03, TC-MOB-005-04, TC-MOB-005-05 | TC-FLD-19, TC-STORE-06 |
| BR-08 | BR-08 | F-15 | FR-MOB-006 | Must | R2 | US-MOB-006 | TC-MOB-006-01, TC-MOB-006-02 | — |
| BR-08 | RUL-09 | F-15 | FR-MOB-007 | Must | R2 | US-MOB-007 | TC-MOB-007-01, TC-MOB-007-02 | TC-RUL-09-01, TC-RUL-09-02, TC-RUL-09-03, TC-RUL-09-04 |
| BR-08 | C-08 | F-15 | FR-MOB-008 | Must | R2 | US-MOB-008 | TC-MOB-008-01, TC-MOB-008-02 | — |
| BR-15 | BR-15 | F-15 | FR-MOB-009 | Must | R2 | US-MOB-009 | TC-MOB-009-01, TC-MOB-009-02 | — |
| BR-06, BR-18, BR-20 | BR-06, BR-18, BR-20 | F-15, F-30, F-32 | FR-MOB-010 | Should | R2 | US-MOB-010 | TC-MOB-010-01, TC-MOB-010-02, TC-MOB-010-03 | — |
| BR-08 | BR-08 | F-15 | FR-MOB-011 | Must | R2 | US-MOB-011 | TC-MOB-011-01, TC-MOB-011-02, TC-MOB-011-03 | TC-SEC-06, TC-SEC-08, TC-SEC-09 |
| BR-18 | RUL-23 | F-15, F-30 | FR-MOB-012 | Must | R2 | US-MOB-012 | TC-MOB-012-01, TC-MOB-012-02, TC-MOB-012-03, TC-MOB-012-04 | TC-RUL-23-01, TC-RUL-23-03, TC-SEC-36, TC-FLD-14, TC-FLD-15, TC-FLD-16 |

**APP — Client mobile app (Haily, iOS and Android)**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-01 | F-36 | F-36 | FR-APP-001 | Must | R2 | US-APP-001 (001a to 001e) | TC-APP-001-01, TC-APP-001-02, TC-APP-001-03, TC-APP-001-04, TC-APP-001-05 | TC-SEC-43, UAT-36, UAT-37 |
| BR-01 | BR-01, FR-NTF-004 | F-36 | FR-APP-002 | Should | R2 | US-APP-002 | TC-APP-002-01, TC-APP-002-02, TC-APP-002-03 | TC-SEC-42 |
| BR-15 | FR-ACC-003, FR-ACC-014 | F-36 | FR-APP-003 | Should | R2 | US-APP-003 | TC-APP-003-01, TC-APP-003-02, TC-APP-003-03 | TC-SEC-44, TC-ACC-014-08, UAT-37, UAT-51 |
| BR-15 | C-14, FR-DPR-004 | F-36, F-15 | FR-APP-004 | Must | R2 | US-APP-004 | TC-APP-004-01, TC-APP-004-02, TC-APP-004-03, TC-APP-004-04 | TC-STORE-05, UAT-38 |
| BR-01 | AS-14, RUL-01 | F-36 | FR-APP-005 | Must | R2 | US-APP-005 | TC-APP-005-01, TC-APP-005-02, TC-APP-005-03, TC-APP-005-04 | TC-RUL-01-02, UAT-39 |
| BR-08, BR-15 | C-14, FR-MOB-005 | F-36, F-15 | FR-APP-006 | Must | R2 | US-APP-006 | TC-APP-006-01, TC-APP-006-02, TC-APP-006-03 | TC-STORE-06, OAT-16 |

**BLD — Construction, off-plan and buildings**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-08 | BR-08 | F-16 | FR-BLD-001 | Must | R2 | US-BLD-001 | TC-BLD-001-01, TC-BLD-001-02 | — |
| BR-08 | BR-08 | F-16 | FR-BLD-002 | Must | R2 | US-BLD-002 | TC-BLD-002-01, TC-BLD-002-02 | — |
| BR-08 | BR-08 | F-16 | FR-BLD-003 | Must | R2 | US-BLD-003 | TC-BLD-003-01, TC-BLD-003-02 | — |
| BR-08 | RUL-10 | F-16 | FR-BLD-004 | Must | R2 | US-BLD-004 | TC-BLD-004-01, TC-BLD-004-02 | TC-RUL-10-01, TC-RUL-10-02, TC-RUL-10-03, TC-RUL-10-04 |
| BR-08 | BR-08 | F-16 | FR-BLD-005 | Must | R2 | US-BLD-005 | TC-BLD-005-01, TC-BLD-005-02, TC-BLD-005-03 | TC-RUL-09-05, TC-RUL-09-06, TC-RUL-09-07, TC-RUL-11-05 |
| BR-08 | RUL-09 | F-16 | FR-BLD-006 | Must | R2 | US-BLD-006 | TC-BLD-006-01, TC-BLD-006-02 | TC-RUL-09-01, TC-RUL-09-02, TC-RUL-09-03, TC-RUL-09-04 |
| BR-08 | RUL-18 | F-16 | FR-BLD-007 | Must | R2 | US-BLD-007 | TC-BLD-007-01, TC-BLD-007-02 | TC-RUL-18-01, TC-RUL-18-02, TC-RUL-18-03 |
| BR-08 | RUL-19 | F-16 | FR-BLD-008 | Must | R2 | US-BLD-008 | TC-BLD-008-01, TC-BLD-008-02 | TC-RUL-19-01, TC-RUL-19-02, TC-RUL-19-03 |
| BR-08 | BR-08 | F-16 | FR-BLD-009 | Must | R2 | US-BLD-009 | TC-BLD-009-01, TC-BLD-009-02 | — |
| BR-12 | BR-12 | F-16 | FR-BLD-010 | Must | R2 | US-BLD-010 | TC-BLD-010-01, TC-BLD-010-02 | — |
| BR-09 | BR-09 | F-17 | FR-BLD-011 | Should | R2 | US-BLD-011 | TC-BLD-011-01, TC-BLD-011-02 | — |
| BR-08 | BR-08 | F-16 | FR-BLD-012 | Must | R2 | US-BLD-012 | TC-BLD-012-01, TC-BLD-012-02 | — |
| BR-08 | BR-08 | F-27 | FR-BLD-013 | Could | R3 | US-BLD-013 | TC-BLD-013-01 | — |

**PRJ — Project funds**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-09 | BR-09 | F-18 | FR-PRJ-001 | Should | R2 | US-PRJ-001 | TC-PRJ-001-01 | — |
| BR-09 | BR-09 | F-18 | FR-PRJ-002 | Should | R2 | US-PRJ-002 | TC-PRJ-002-01, TC-PRJ-002-02 | — |
| BR-09 | RUL-21 | F-18 | FR-PRJ-003 | Should | R2 | US-PRJ-003 | TC-PRJ-003-01, TC-PRJ-003-02 | TC-RUL-21-01, TC-RUL-21-02, TC-RUL-21-03, TC-RUL-21-04 |
| BR-09 | BR-09 | F-18 | FR-PRJ-004 | Should | R2 | US-PRJ-004 | TC-PRJ-004-01 | — |
| BR-09 | BR-09 | F-18 | FR-PRJ-005 | Must | R2 | US-PRJ-005 | TC-PRJ-005-01, TC-PRJ-005-02 | — |

**LST — Verified listings**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-10 | BR-10 | F-19 | FR-LST-001 | Should | R2 | US-LST-001 | TC-LST-001-01 | TC-SEC-23 |
| BR-10 | RUL-12 | F-19 | FR-LST-002 | Must | R2 | US-LST-002 | TC-LST-002-01, TC-LST-002-02 | TC-RUL-12-01, TC-RUL-12-02, TC-RUL-12-03, TC-RUL-12-04 |
| BR-10 | RUL-14 | F-19 | FR-LST-003 | Must | R2 | US-LST-003 | TC-LST-003-01, TC-LST-003-02 | TC-RUL-14-01, TC-RUL-14-02 |
| BR-10 | BR-10 | F-19 | FR-LST-004 | Should | R2 | US-LST-004 | TC-LST-004-01 | — |
| BR-10 | BR-10 | F-19 | FR-LST-005 | Should | R2 | US-LST-005 | TC-LST-005-01, TC-LST-005-02 | — |
| BR-10 | RUL-13 | F-19 | FR-LST-006 | Must | R2 | US-LST-006 | TC-LST-006-01, TC-LST-006-02 | TC-RUL-13-01, TC-RUL-13-02, TC-RUL-13-03 |
| BR-10 | BR-10 | F-19 | FR-LST-007 | Should | R2 | US-LST-007 | TC-LST-007-01 | — |
| BR-12 | BR-12 | F-19 | FR-LST-008 | Must | R2 | US-LST-008 | TC-LST-008-01, TC-LST-008-02 | — |
| BR-13 | BR-13 | F-26 | FR-LST-009 | Could | R3 | US-LST-009 | TC-LST-009-01 | — |
| BR-10 | BR-10 | F-19 | FR-LST-010 | Should | R2 | US-LST-010 | TC-LST-010-01, TC-LST-010-02 | — |

**RAT — Track records and ratings**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-12 | BR-12 | F-20 | FR-RAT-001 | Should | R2 | US-RAT-001 | TC-RAT-001-01 | — |
| BR-12 | BR-12 | F-20 | FR-RAT-002 | Should | R2 | US-RAT-002 | TC-RAT-002-01, TC-RAT-002-02 | — |
| BR-12 | BR-12 | F-20 | FR-RAT-003 | Should | R2 | US-RAT-003 | TC-RAT-003-01 | — |
| BR-12 | BR-12 | F-20 | FR-RAT-004 | Should | R2 | US-RAT-004 | TC-RAT-004-01 | — |

**DSP — Disputes**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-12 | BR-12 | F-21 | FR-DSP-001 | Must | R2 | US-DSP-001 | TC-DSP-001-01, TC-DSP-001-02 | — |
| BR-05, BR-12 | RUL-15 | F-21 | FR-DSP-002 | Must | R2 | US-DSP-002 | TC-DSP-002-01, TC-DSP-002-02, TC-DSP-002-03 | TC-RUL-15-01, TC-RUL-15-02, TC-RUL-15-03, TC-RUL-15-04, TC-STM-DSP-15, TC-STM-DSP-16, TC-STM-DSP-17 |
| BR-12 | BR-12 | F-21 | FR-DSP-003 | Must | R2 | US-DSP-003 | TC-DSP-003-01, TC-DSP-003-02 | — |
| BR-12 | BR-12 | F-21 | FR-DSP-004 | Must | R2 | US-DSP-004 | TC-DSP-004-01, TC-DSP-004-02 | — |
| BR-12 | BR-12 | F-21 | FR-DSP-005 | Should | R2 | US-DSP-005 | TC-DSP-005-01 | — |

**PTR — Partner API**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-11 | BR-11 | F-22 | FR-PTR-001 | Should | R2 | US-PTR-001 | TC-PTR-001-01, TC-PTR-001-02 | TC-SEC-16 |
| BR-11 | RUL-16 | F-22 | FR-PTR-002 | Must | R2 | US-PTR-002 | TC-PTR-002-01, TC-PTR-002-02 | TC-RUL-16-01, TC-RUL-16-02, TC-RUL-16-03, TC-SEC-15 |
| BR-11 | BR-11 | F-22 | FR-PTR-003 | Could | R2 | US-PTR-003 | TC-PTR-003-01 | — |
| BR-11 | BR-11 | F-22 | FR-PTR-004 | Should | R2 | US-PTR-004 | TC-PTR-004-01 | TC-SEC-16 |

**NTF — Notifications**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-01 | BR-01 | F-10 | FR-NTF-001 | Must | R1 | US-NTF-001 | TC-NTF-001-01, TC-NTF-001-02 | — |
| BR-01 | BR-01 | F-10 | FR-NTF-002 | Must | R1 | US-NTF-002 | TC-NTF-002-01, TC-NTF-002-02 | — |
| BR-03 | BR-03 | F-10, F-03 | FR-NTF-003 | Must | R1 | US-NTF-003 | TC-NTF-003-01, TC-NTF-003-02 | — |
| BR-15 | BR-15 | F-10 | FR-NTF-004 | Must | R1 | US-NTF-004 | TC-NTF-004-01, TC-NTF-004-02 | TC-SEC-17 |
| BR-15 | BR-15 | F-10 | FR-NTF-005 | Should | R1 | US-NTF-005 | TC-NTF-005-01 | — |

**ADM — Administration**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-03 | BR-03 | F-11 | FR-ADM-001 | Must | R1 | US-ADM-001 | TC-ADM-001-01, TC-ADM-001-02 | — |
| BR-01 | BR-01 | F-11 | FR-ADM-002 | Must | R1 | US-ADM-002 | TC-ADM-002-01, TC-ADM-002-02 | — |
| BR-03 | BR-03 | F-11 | FR-ADM-003 | Must | R1 | US-ADM-003 | TC-ADM-003-01, TC-ADM-003-02, TC-ADM-003-03, TC-ADM-003-04 | TC-SEC-21, TC-RUL-22-04 |
| BR-02 | RUL-04 | F-11 | FR-ADM-004 | Must | R1 | US-ADM-004 | TC-ADM-004-01, TC-ADM-004-02 | TC-RUL-04-01, TC-RUL-04-02, TC-RUL-04-03 |
| BR-05, BR-10 | RUL-07, RUL-13 | F-11 | FR-ADM-005 | Must | R1 | US-ADM-005 | TC-ADM-005-01, TC-ADM-005-02, TC-ADM-005-03, TC-ADM-005-04, TC-ADM-005-05, TC-ADM-005-06 | TC-RUL-07-01, TC-RUL-07-02, TC-RUL-07-03, TC-RUL-07-04, TC-RUL-13-01, TC-RUL-13-02, TC-RUL-13-03 |

**AUD — Audit**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-15 | BR-15 | F-12 | FR-AUD-001 | Must | R1 | US-AUD-001 | TC-AUD-001-01, TC-AUD-001-02 | — |
| BR-15 | BR-15 | F-12 | FR-AUD-002 | Must | R1 | US-AUD-002 | TC-AUD-002-01, TC-AUD-002-02 | TC-SEC-13 |
| BR-15 | BR-15 | F-12 | FR-AUD-003 | Should | R1 | US-AUD-003 | TC-AUD-003-01 | — |
| BR-15 | BR-15 | F-12 | FR-AUD-004 | Should | R1 | US-AUD-004 | TC-AUD-004-01, TC-AUD-004-02 | TC-SEC-14 |

**ANL — Analytics**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-16 | BR-16 | F-13 | FR-ANL-001 | Should | R1 | US-ANL-001 | TC-ANL-001-01 | — |
| BR-16 | BR-16 | F-13 | FR-ANL-002 | Should | R1 | US-ANL-002 | TC-ANL-002-01 | TC-SEC-28 |
| BR-15 | BR-15 | F-13 | FR-ANL-003 | Must | R1 | US-ANL-003 | TC-ANL-003-01, TC-ANL-003-02 | — |

**DPR — Data protection and retention**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-15 | C-02 | F-14 | FR-DPR-001 | Must | R1 | US-DPR-001 | TC-DPR-001-01, TC-DPR-001-02 | — |
| BR-15 | C-02 | F-14 | FR-DPR-002 | Must | R1 | US-DPR-002 | TC-DPR-002-01, TC-DPR-002-02 | — |
| BR-15 | C-02 | F-14 | FR-DPR-003 | Must | R1 | US-DPR-003 | TC-DPR-003-01, TC-DPR-003-02 | — |
| BR-15 | C-02 | F-14 | FR-DPR-004 | Must | R1 | US-DPR-004 | TC-DPR-004-01, TC-DPR-004-02, TC-DPR-004-03 | — |
| BR-15 | C-02 | F-14 | FR-DPR-005 | Must | R1 | US-DPR-005 | TC-DPR-005-01, TC-DPR-005-02 | TC-SEC-28 |

**FEE — Payments to institutions**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-17 | BR-17, RUL-22 | F-29 | FR-FEE-001 | Must | R1 | US-FEE-001 | TC-FEE-001-01, TC-FEE-001-02, TC-FEE-001-03, TC-FEE-001-04, TC-FEE-001-05 | TC-RUL-22-03, TC-RUL-22-04, TC-SEC-33, PAT-14 |
| BR-17 | BR-17 | F-29 | FR-FEE-002 | Must | R1 | US-FEE-002 | TC-FEE-002-01, TC-FEE-002-02, TC-FEE-002-03 | TC-SEC-34, PAT-15 |
| BR-17 | RUL-22 | F-29 | FR-FEE-003 | Must | R1 | US-FEE-003 | TC-FEE-003-01, TC-FEE-003-02, TC-FEE-003-03, TC-FEE-003-04 | TC-RUL-22-01, TC-RUL-22-02, TC-RUL-22-05, TC-RUL-22-06, TC-RUL-11-04 |
| BR-17 | BR-17 | F-29 | FR-FEE-004 | Must | R1 | US-FEE-004 | TC-FEE-004-01, TC-FEE-004-02, TC-FEE-004-03 | PAT-16, OAT-12 |
| BR-17 | BR-17 | F-29 | FR-FEE-005 | Should | R1 | US-FEE-005 | TC-FEE-005-01, TC-FEE-005-02 | — |
| BR-17 | AS-10, RUL-22 | F-29 | FR-FEE-006 | Should | R1 | US-FEE-006 | TC-FEE-006-01, TC-FEE-006-02, TC-FEE-006-03 | TC-RUL-22-07, TC-E2E-J09-07, OAT-12 |
| BR-17 | BR-17 | F-29, F-35 | FR-FEE-007 | Must | R1 | US-FEE-007 | TC-FEE-007-01, TC-FEE-007-02 | — |

**CARE — Care visits**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-18 | BR-18 | F-30 | FR-CARE-001 | Should | R2 | US-CARE-001 | TC-CARE-001-01, TC-CARE-001-02, TC-CARE-001-03 | TC-SEC-40 |
| BR-18 | BR-18 | F-30 | FR-CARE-002 | Must | R2 | US-CARE-002 | TC-CARE-002-01, TC-CARE-002-02 | — |
| BR-18 | RUL-23 | F-30, F-15 | FR-CARE-003 | Must | R2 | US-CARE-003 | TC-CARE-003-01, TC-CARE-003-02, TC-CARE-003-03 | TC-RUL-23-01, TC-RUL-23-03, TC-SEC-36, TC-SEC-40 |
| BR-18 | RUL-23 | F-30 | FR-CARE-004 | Must | R2 | US-CARE-004 | TC-CARE-004-01, TC-CARE-004-02, TC-CARE-004-03, TC-CARE-004-04, TC-CARE-004-05, TC-CARE-004-06 | TC-RUL-23-01, TC-RUL-23-02, TC-RUL-23-04, TC-SEC-37, TC-RUL-11-07 |
| BR-18 | BR-18 | F-30 | FR-CARE-005 | Must | R2 | US-CARE-005 | TC-CARE-005-01, TC-CARE-005-02 | TC-RUL-23-04, OAT-13 |
| BR-18 | BR-18 | F-30 | FR-CARE-006 | Must | R2 | US-CARE-006 | TC-CARE-006-01, TC-CARE-006-02 | TC-SEC-40, OAT-13 |

**PMG — Property management**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-19 | BR-19 | F-31 | FR-PMG-001 | Should | R2 | US-PMG-001 | TC-PMG-001-01, TC-PMG-001-02 | — |
| BR-19 | RUL-24 | F-31 | FR-PMG-002 | Must | R2 | US-PMG-002 | TC-PMG-002-01, TC-PMG-002-02, TC-PMG-002-03 | TC-RUL-24-01, TC-RUL-24-02, TC-RUL-24-04, TC-SEC-39 |
| BR-19 | BR-19 | F-31 | FR-PMG-003 | Must | R2 | US-PMG-003 | TC-PMG-003-01, TC-PMG-003-02, TC-PMG-003-03, TC-PMG-003-04 | TC-RUL-24-01, TC-RUL-24-03, PAT-13 |
| BR-19 | BR-19 | F-31 | FR-PMG-004 | Should | R2 | US-PMG-004 | TC-PMG-004-01, TC-PMG-004-02 | — |
| BR-19 | RUL-22 | F-31, F-08 | FR-PMG-005 | Must | R2 | US-PMG-005 | TC-PMG-005-01, TC-PMG-005-02 | TC-RUL-22-05, TC-ESC-010-03 |
| BR-19 | BR-19 | F-31 | FR-PMG-006 | Should | R2 | US-PMG-006 | TC-PMG-006-01, TC-PMG-006-02 | — |

**TSK — Paperwork and errands**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-20 | BR-20 | F-32 | FR-TSK-001 | Should | R2 | US-TSK-001 | TC-TSK-001-01, TC-TSK-001-02 | — |
| BR-20 | BR-20 | F-32 | FR-TSK-002 | Must | R2 | US-TSK-002 | TC-TSK-002-01, TC-TSK-002-02, TC-TSK-002-03, TC-TSK-002-04 | TC-RUL-01-01 |
| BR-20 | RUL-22, RUL-23 | F-32 | FR-TSK-003 | Must | R2 | US-TSK-003 | TC-TSK-003-01, TC-TSK-003-02, TC-TSK-003-03, TC-TSK-003-04, TC-TSK-003-05, TC-TSK-003-06, TC-TSK-003-07 | TC-RUL-22-05, TC-RUL-23-05, TC-RUL-08-05, TC-RUL-11-08, TC-RUL-27-02 |
| BR-20 | RUL-23 | F-32 | FR-TSK-004 | Must | R2 | US-TSK-004 | TC-TSK-004-01, TC-TSK-004-02, TC-TSK-004-03 | TC-RUL-23-05, TC-RUL-23-06 |
| BR-20 | BR-20 | F-32 | FR-TSK-005 | Should | R2 | US-TSK-005 | TC-TSK-005-01, TC-TSK-005-02 | — |

**INS — Insurer partner lines**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-21 | BR-21, RUL-25 | F-33 | FR-INS-001 | Could | R2 | US-INS-001 | TC-INS-001-01, TC-INS-001-02 | TC-RUL-25-04, PAT-19 |
| BR-21 | RUL-25 | F-33 | FR-INS-002 | Must | R2 | US-INS-002 | TC-INS-002-01, TC-INS-002-02, TC-INS-002-03, TC-INS-002-04 | TC-RUL-25-01, TC-RUL-25-02, TC-SEC-39, PAT-20, PAT-21 |
| BR-21 | BR-21 | F-33 | FR-INS-003 | Should | R2 | US-INS-003 | TC-INS-003-01, TC-INS-003-02 | PAT-22 |
| BR-21 | RUL-25 | F-33 | FR-INS-004 | Could | R2 | US-INS-004 | TC-INS-004-01, TC-INS-004-02 | TC-RUL-25-03 |

**EVT — Events and ceremonies**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-22 | BR-22 | F-34 | FR-EVT-001 | Could | R3 | US-EVT-001 | TC-EVT-001-01, TC-EVT-001-02 | — |
| BR-22 | RUL-22 | F-34 | FR-EVT-002 | Could | R3 | US-EVT-002 | TC-EVT-002-01, TC-EVT-002-02 | TC-RUL-22-05, TC-ESC-010-03 |
| BR-22 | BR-22 | F-34 | FR-EVT-003 | Could | R3 | US-EVT-003 | TC-EVT-003-01 | — |

**REC — Records programme**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-13 | BR-13 | F-25 | FR-REC-001 | Should | R3 | US-REC-001 | TC-REC-001-01 | — |
| BR-13 | BR-13 | F-25 | FR-REC-002 | Should | R3 | US-REC-002 | TC-REC-002-01, TC-REC-002-02 | — |
| BR-13 | BR-13 | F-25 | FR-REC-003 | Should | R3 | US-REC-003 | TC-REC-003-01 | — |
| BR-13 | BR-13 | F-25 | FR-REC-004 | Should | R3 | US-REC-004 | TC-REC-004-01 | — |

**CTY — Multi-country**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-14 | BR-14 | F-28 | FR-CTY-001 | Must | R1 | US-CTY-001 | TC-CTY-001-01, TC-CTY-001-02, TC-CTY-001-03, TC-CTY-001-04, TC-CTY-001-05 | TC-SEC-32, TC-NFR-MNT-02-01 |
| BR-14 | BR-14 | F-28 | FR-CTY-002 | Must | R2 | US-CTY-002 | TC-CTY-002-01, TC-CTY-002-02 | TC-SEC-38, OAT-11 |
| BR-14 | BR-14 | F-28 | FR-CTY-003 | Must | R1 | US-CTY-003 | TC-CTY-003-01, TC-CTY-003-02 | — |
| BR-14 | BR-14 | F-28 | FR-CTY-004 | Must | R2 | US-CTY-004 | TC-CTY-004-01, TC-CTY-004-02, TC-CTY-004-03 | OAT-14, UAT-24 |

**PRO — Professional payments**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-23 | BR-23 | F-37 | FR-PRO-001 | Must | R1 | US-PRO-001 | TC-PRO-001-01, TC-PRO-001-02, TC-PRO-001-03 | — |
| BR-23 | BR-23, RUL-26 | F-37 | FR-PRO-002 | Must | R1 | US-PRO-002 | TC-PRO-002-01, TC-PRO-002-02, TC-PRO-002-03, TC-PRO-002-04, TC-PRO-002-05 | TC-RUL-26-01, TC-RUL-26-03, TC-RUL-26-04, TC-RUL-26-06, TC-SEC-46 |
| BR-23 | RUL-26 | F-37 | FR-PRO-003 | Must | R1 | US-PRO-003 | TC-PRO-003-01, TC-PRO-003-02 | TC-RUL-26-01, TC-RUL-26-02, TC-RUL-26-05 |
| BR-23 | BR-23 | F-37 | FR-PRO-004 | Should | R1 | US-PRO-004 | TC-PRO-004-01, TC-PRO-004-02, TC-PRO-004-03 | TC-RUL-27-06 |
| BR-23 | BR-23 | F-37 | FR-PRO-011 | Should | R2 | US-PRO-011 | TC-PRO-011-01, TC-PRO-011-02, TC-PRO-011-03, TC-PRO-011-04 | — |
| BR-23 | BR-23 | F-37 | FR-PRO-012 | Should | R2 | US-PRO-012 | TC-PRO-012-01, TC-PRO-012-02 | — |
| BR-23 | BR-23 | F-37 | FR-PRO-013 | Should | R2 | US-PRO-013 | TC-PRO-013-01, TC-PRO-013-02 | — |
| BR-23 | BR-23, RUL-27 | F-37 | FR-PRO-005 | Must | R1 | US-PRO-005 | TC-PRO-005-01, TC-PRO-005-02, TC-PRO-005-03, TC-PRO-005-04 | TC-RUL-27-05, TC-SEC-45 |
| BR-23 | RUL-27, RUL-22 | F-37 | FR-PRO-006 | Must | R1 | US-PRO-006 | TC-PRO-006-01, TC-PRO-006-02, TC-PRO-006-03 | TC-RUL-27-01, TC-RUL-27-02, TC-RUL-27-03, TC-RUL-27-04, TC-SEC-47 |
| BR-23 | BR-23, Q-25 | F-37 | FR-PRO-007 | Must | R1 | US-PRO-007 | TC-PRO-007-01, TC-PRO-007-02, TC-PRO-007-03, TC-PRO-007-04 | TC-SEC-46 |
| BR-23 | BR-23 | F-37 | FR-PRO-008 | Should | R1 | US-PRO-008 | TC-PRO-008-01, TC-PRO-008-02 | — |
| BR-23 | BR-23 | F-37 | FR-PRO-009 | Should | R1 | US-PRO-009 | TC-PRO-009-01, TC-PRO-009-02, TC-PRO-009-03 | — |
| BR-16 | BR-16 | F-37 | FR-PRO-010 | Should | R1 | US-PRO-010 | TC-PRO-010-01, TC-PRO-010-02 | — |

**CHT — Task chat**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-18, BR-20 | F-38, RUL-37 | F-38 | FR-CHT-001 | Should | R2 | US-CHT-001 | TC-CHT-001-01, TC-CHT-001-02 | — |
| BR-18, BR-20 | F-38, RUL-37 | F-38 | FR-CHT-002 | Should | R2 | US-CHT-002 | TC-CHT-002-01 | — |
| BR-18, BR-20 | RUL-37, RUL-22, FR-CTY-001 | F-38 | FR-CHT-003 | Must | R2 | US-CHT-003 | TC-CHT-003-01, TC-CHT-003-02, TC-CHT-003-03, TC-CHT-003-04, TC-CHT-003-05 | — |
| BR-18, BR-20 | RUL-37 | F-38 | FR-CHT-004 | Must | R2 | US-CHT-004 | TC-CHT-004-01 | — |
| BR-18, BR-20 | RUL-37 | F-38 | FR-CHT-005 | Should | R2 | US-CHT-005 | TC-CHT-005-01 | — |
| BR-18, BR-20 | RUL-08, F-38 | F-38 | FR-CHT-006 | Must | R2 | US-CHT-006 | TC-CHT-006-01 | — |

**WCH — Land watch**

| BR | Source in 01 | F | FR | Pri | Rel | US | Test cases | Rule and security tests |
|---|---|---|---|---|---|---|---|---|
| BR-25 | BR-25 | F-40 | FR-WCH-001 | Should | R2 | US-WCH-001 | TC-WCH-001-01, TC-WCH-001-02, TC-WCH-001-03, TC-WCH-001-04 | TC-STM-WCH-01, TC-STM-WCH-07, TC-E2E-J13-01, TC-E2E-J13-06, UAT-53 |
| BR-25 | RUL-40, RUL-30 | F-40 | FR-WCH-002 | Must | R2 | US-WCH-002 | TC-WCH-002-01, TC-WCH-002-02, TC-WCH-002-03, TC-WCH-002-04 | TC-RUL-40-01, TC-RUL-40-03, TC-E2E-J13-02 |
| BR-25 | RUL-40, RUL-08, RUL-17 | F-40 | FR-WCH-003 | Must | R2 | US-WCH-003 | TC-WCH-003-01, TC-WCH-003-02, TC-WCH-003-03, TC-WCH-003-04 | TC-RUL-40-01, TC-RUL-40-03, TC-RUL-40-07, TC-STM-WCH-08, TC-STM-WCH-09, TC-E2E-J13-03 |
| BR-25 | RUL-40 | F-40 | FR-WCH-004 | Could | R2 | US-WCH-004 | TC-WCH-004-01, TC-WCH-004-02 | TC-RUL-40-01, TC-GEO-007-01, TC-E2E-J13-04 |
| BR-25 | RUL-40 | F-40 | FR-WCH-005 | Must | R2 | US-WCH-005 | TC-WCH-005-01, TC-WCH-005-02, TC-WCH-005-03, TC-WCH-005-04 | TC-RUL-40-01, TC-RUL-40-02, TC-RUL-40-04, TC-RUL-40-05, TC-RUL-40-06, TC-STM-WCH-10 to TC-STM-WCH-15, TC-E2E-J13-02, TC-E2E-J13-05, UAT-53 |
| BR-25 | BR-25 | F-40 | FR-WCH-006 | Should | R2 | US-WCH-006 | TC-WCH-006-01, TC-WCH-006-02 | TC-E2E-J13-01, UAT-53 |
| BR-25 | BR-25, RUL-22 | F-40 | FR-WCH-007 | Could | R2 | US-WCH-007 | TC-WCH-007-01, TC-WCH-007-02 | TC-E2E-J13-03 |
| BR-25 | BR-25 | F-40 | FR-WCH-008 | Should | R2 | US-WCH-008 | TC-WCH-008-01, TC-WCH-008-02, TC-WCH-008-03, TC-WCH-008-04 | TC-STM-WCH-02 to TC-STM-WCH-06, TC-E2E-J13-07 |
| BR-25 | BR-25 | F-40 | FR-WCH-009 | Should | R2 | US-WCH-009 | TC-WCH-009-01, TC-WCH-009-02, TC-WCH-009-03 | TC-E2E-J13-07 |

### 14.2 Business rules

| RUL | BR | F | FR | Rule tests | Other tests |
|---|---|---|---|---|---|
| RUL-01 | BR-05 | F-02, F-08, F-36 | FR-PAY-005, FR-ESC-003, FR-APP-005 | TC-RUL-01-01, TC-RUL-01-02, TC-RUL-01-03, TC-RUL-01-04 | TC-E2E-J02-01, TC-APP-005-03, TC-APP-005-04 |
| RUL-02 | BR-02 | F-04 | FR-RPT-003 | TC-RUL-02-01, TC-RUL-02-02, TC-RUL-02-03, TC-RUL-02-04, TC-RUL-02-05 | TC-E2E-J01-05 |
| RUL-03 | BR-02 | F-04 | FR-RPT-006 | TC-RUL-03-01, TC-RUL-03-02, TC-RUL-03-03, TC-RUL-03-04 | TC-STM-CASE-07, TC-STM-CASE-12 |
| RUL-04 | BR-02 | F-04, F-11 | FR-ORD-003, FR-RPT-004, FR-ADM-004 | TC-RUL-04-01, TC-RUL-04-02, TC-RUL-04-03 | TC-SEC-24 |
| RUL-05 | BR-05 | F-08 | FR-ESC-007, FR-ESC-013 | TC-RUL-05-01, TC-RUL-05-02, TC-RUL-05-03, TC-RUL-05-04, TC-RUL-05-05 | TC-STM-ESC-05, TC-STM-ESC-24, TC-SEC-01, TC-SEC-02, TC-SEC-03 |
| RUL-06 | BR-05 | F-08 | FR-ESC-006 | TC-RUL-06-01, TC-RUL-06-02, TC-RUL-06-03, TC-RUL-06-04, TC-RUL-06-05 | TC-STM-ESC-16, TC-E2E-J02-02 |
| RUL-07 | BR-05 | F-03, F-08 | FR-CASE-014, FR-ESC-006, FR-ADM-005 | TC-RUL-07-01, TC-RUL-07-02, TC-RUL-07-03, TC-RUL-07-04, TC-RUL-07-05, TC-RUL-07-06, TC-RUL-07-07 | TC-E2E-J02-03, TC-ESC-006-07 |
| RUL-08 | BR-08 | F-15 | FR-EVD-006, FR-MOB-002, FR-CARE-003, FR-TSK-003 | TC-RUL-08-01, TC-RUL-08-02, TC-RUL-08-03, TC-RUL-08-04, TC-RUL-08-05 | TC-SEC-07, TC-E2E-J03-04, TC-MOB-002-03 |
| RUL-09 | BR-08 | F-15, F-16 | FR-MOB-007, FR-BLD-006, FR-BLD-005 | TC-RUL-09-01, TC-RUL-09-02, TC-RUL-09-03, TC-RUL-09-04, TC-RUL-09-05, TC-RUL-09-06, TC-RUL-09-07 | TC-STM-MIL-12, TC-STM-MIL-16, TC-STM-MIL-20, TC-E2E-J03-03 |
| RUL-10 | BR-08 | F-16 | FR-BLD-004 | TC-RUL-10-01, TC-RUL-10-02, TC-RUL-10-03, TC-RUL-10-04 | TC-SEC-27, TC-E2E-J03-05 |
| RUL-11 | BR-05, BR-08, BR-17 | F-08, F-16, F-29 | FR-ESC-006, FR-ESC-007, FR-BLD-005, FR-FEE-003, FR-FEE-005, FR-CARE-004, FR-TSK-003 | TC-RUL-11-01, TC-RUL-11-02, TC-RUL-11-03, TC-RUL-11-04, TC-RUL-11-05, TC-RUL-11-06, TC-RUL-11-07, TC-RUL-11-08 | TC-STM-ESC-04, TC-STM-ESC-17, TC-STM-MIL-15, TC-STM-MIL-22, TC-ESC-006-05, TC-FEE-005-02, TC-CARE-001-03, TC-TSK-003-05, TC-APP-001-02 |
| RUL-12 | BR-10 | F-19 | FR-LST-002 | TC-RUL-12-01, TC-RUL-12-02, TC-RUL-12-03, TC-RUL-12-04 | TC-STM-LST-03, TC-E2E-J04-02 |
| RUL-13 | BR-10 | F-19, F-24 | FR-GEO-007, FR-LST-006, FR-ADM-005 | TC-RUL-13-01, TC-RUL-13-02, TC-RUL-13-03 | TC-STM-LST-07, TC-STM-LST-08, TC-E2E-J04-03 |
| RUL-14 | BR-10 | F-19 | FR-LST-003 | TC-RUL-14-01, TC-RUL-14-02 | TC-LST-003-01 |
| RUL-15 | BR-05, BR-12 | F-08, F-21 | FR-ESC-006, FR-DSP-002 | TC-RUL-15-01, TC-RUL-15-02, TC-RUL-15-03, TC-RUL-15-04 | TC-STM-ESC-09, TC-STM-ESC-10, TC-STM-ESC-11, TC-STM-ESC-20, TC-STM-MIL-13, TC-STM-MIL-23, TC-E2E-J07-01 |
| RUL-16 | BR-11 | F-22 | FR-PTR-002 | TC-RUL-16-01, TC-RUL-16-02, TC-RUL-16-03 | TC-SEC-15, TC-E2E-J06-02 |
| RUL-17 | BR-03 | F-03 | FR-CASE-009, FR-CASE-010 | TC-RUL-17-01, TC-RUL-17-02, TC-RUL-17-03, TC-RUL-17-04 | TC-E2E-J01-08 |
| RUL-18 | BR-08 | F-16 | FR-BLD-007 | TC-RUL-18-01, TC-RUL-18-02, TC-RUL-18-03 | TC-E2E-J03-06 |
| RUL-19 | BR-08 | F-16 | FR-BLD-008 | TC-RUL-19-01, TC-RUL-19-02, TC-RUL-19-03 | TC-BLD-008-02 |
| RUL-20 | BR-02 | F-01, F-04 | FR-ACC-005, FR-RPT-005 | TC-RUL-20-01, TC-RUL-20-02, TC-RUL-20-03, TC-RUL-20-04 | TC-SEC-26 |
| RUL-21 | BR-09 | F-18 | FR-PRJ-003 | TC-RUL-21-01, TC-RUL-21-02, TC-RUL-21-03, TC-RUL-21-04 | TC-E2E-J05-03 |
| RUL-22 | BR-17, BR-19, BR-20, BR-22, BR-10 | F-29, F-31, F-32, F-34, F-08 | FR-FEE-001, FR-FEE-003, FR-ESC-015, FR-ESC-016, FR-PMG-005, FR-TSK-003, FR-EVT-002, FR-FEE-006, FR-PRO-006 | TC-RUL-22-01, TC-RUL-22-02, TC-RUL-22-03, TC-RUL-22-04, TC-RUL-22-05, TC-RUL-22-06, TC-RUL-22-07, TC-RUL-22-08 | TC-SEC-33, TC-SEC-35, TC-E2E-J09-03, TC-E2E-J09-04, TC-E2E-J09-08, TC-E2E-J12-02, PAT-12, TC-FEE-006-02 |
| RUL-23 | BR-18, BR-20 | F-30, F-32, F-15 | FR-CARE-003, FR-CARE-004, FR-MOB-012, FR-TSK-003, FR-TSK-004 | TC-RUL-23-01, TC-RUL-23-02, TC-RUL-23-03, TC-RUL-23-04, TC-RUL-23-05, TC-RUL-23-06 | TC-SEC-36, TC-SEC-37, TC-E2E-J10-02, TC-E2E-J10-05, TC-E2E-J12-03, TC-FLD-15, TC-CARE-004-05, TC-CARE-004-06 |
| RUL-24 | BR-19 | F-31 | FR-PMG-002, FR-PMG-003 | TC-RUL-24-01, TC-RUL-24-02, TC-RUL-24-03, TC-RUL-24-04 | TC-SEC-39, TC-E2E-J11-02, TC-E2E-J11-03, PAT-13 |
| RUL-25 | BR-21 | F-33 | FR-INS-001, FR-INS-002, FR-INS-004 | TC-RUL-25-01, TC-RUL-25-02, TC-RUL-25-03, TC-RUL-25-04 | TC-SEC-39, PAT-19, PAT-21 |
| RUL-26 | BR-23 | F-37 | FR-PRO-002, FR-PRO-003 | TC-RUL-26-01, TC-RUL-26-02, TC-RUL-26-03, TC-RUL-26-04, TC-RUL-26-05, TC-RUL-26-06 | TC-PRO-002-03, TC-PRO-003-02, UAT-41 |
| RUL-27 | BR-23 | F-37 | FR-PRO-005, FR-PRO-006 | TC-RUL-27-01, TC-RUL-27-02, TC-RUL-27-03, TC-RUL-27-04, TC-RUL-27-05, TC-RUL-27-06 | TC-SEC-45, TC-SEC-47, TC-TSK-003-06, TC-PRO-006-03, UAT-44, PAT-28 |
| RUL-28 | BR-05 | F-08 | FR-ESC-016 | TC-RUL-28-01, TC-RUL-28-02, TC-RUL-28-03, TC-RUL-28-04, TC-RUL-28-05, TC-RUL-28-06 | TC-ESC-016-02, TC-ESC-016-03, TC-STM-ESC-27, TC-SEC-48, TC-E2E-J02-08, UAT-45 |
| RUL-29 | BR-05, BR-01 | F-08, F-02 | FR-ESC-017, FR-PAY-008 | TC-RUL-29-01, TC-RUL-29-02, TC-RUL-29-03, TC-RUL-29-04, TC-RUL-29-05 | TC-ESC-017-03, TC-PAY-008-02, TC-STM-ESC-13, TC-STM-ESC-28, TC-SEC-48, PAT-29, PAT-30 |
| RUL-30 | BR-06 | F-03 | FR-CASE-016 | TC-RUL-30-01, TC-RUL-30-02, TC-RUL-30-03, TC-RUL-30-04 | TC-CASE-016-02, TC-SEC-49, TC-E2E-J01-09, UAT-46 |
| RUL-31 | BR-05 | F-01 | FR-ACC-013 | TC-RUL-31-01, TC-RUL-31-02, TC-RUL-31-03, TC-RUL-31-04, TC-RUL-31-05 | TC-ACC-013-03, TC-SEC-50, TC-E2E-J02-09, UAT-46, OAT-18 |
| RUL-32 | BR-02 | F-04 | FR-RPT-012 | TC-RUL-32-01, TC-RUL-32-02, TC-RUL-32-03, TC-RUL-32-04, TC-RUL-32-05 | TC-RPT-012-03, UAT-47, OAT-18 |
| RUL-33 | BR-05 | F-08 | FR-ESC-018, FR-ESC-020 | TC-RUL-33-01, TC-RUL-33-02, TC-RUL-33-03, TC-RUL-33-04, TC-RUL-33-05, TC-RUL-33-06 | TC-ESC-018-02, TC-ESC-018-05, TC-ESC-020-03, TC-STM-ESC-29, TC-E2E-J02-10, TC-E2E-J02-12, TC-NFR-PERF-06-01, UAT-48 |
| RUL-34 | BR-05 | F-08 | FR-ESC-019 | TC-RUL-34-01, TC-RUL-34-02, TC-RUL-34-03, TC-RUL-34-04, TC-RUL-34-05, TC-RUL-34-06, TC-RUL-34-07 | TC-ESC-019-04, TC-ESC-019-06, TC-STM-ESC-30, TC-SEC-51, TC-E2E-J02-11, UAT-48, PAT-31, PAT-32 |
| RUL-35 | BR-05 | F-08 | FR-ESC-021, FR-ESC-023, FR-ESC-024 | TC-RUL-35-01, TC-RUL-35-02, TC-RUL-35-03, TC-RUL-35-04, TC-RUL-35-05, TC-RUL-35-06, TC-RUL-35-07, TC-RUL-35-08 | TC-ESC-021-03, TC-ESC-023-03, TC-ESC-024-03, TC-STM-ESC-33, TC-SEC-52, TC-SEC-53, TC-E2E-J02-13, TC-E2E-J09-09, UAT-49, UAT-50, OAT-19, PAT-34, PAT-36, PAT-37 |
| RUL-36 | BR-05 | F-08 | FR-ESC-022, FR-ADM-005 | TC-RUL-36-01, TC-RUL-36-02, TC-RUL-36-03, TC-RUL-36-04, TC-RUL-36-05, TC-RUL-36-06, TC-RUL-36-07 | TC-ESC-022-03, TC-ESC-022-04, TC-ADM-005-06, TC-STM-ESC-31, TC-STM-ESC-32, TC-E2E-J02-14, UAT-49, PAT-35 |
| RUL-37 | BR-18, BR-20 | F-38 | FR-CHT-001 to FR-CHT-005 | — (no rule tests yet; covered by functional tests only, see section 14.5) | TC-CHT-001-02, TC-CHT-002-01, TC-CHT-003-01, TC-CHT-003-03, TC-CHT-004-01, TC-CHT-005-01 |
| RUL-38 | BR-23 | F-37 | FR-PRO-011, FR-PRO-012 | — (no rule tests yet; covered by functional tests only, see section 14.5) | TC-PRO-011-01, TC-PRO-011-02 |
| RUL-39 | BR-24 | F-39 | FR-CASE-017, FR-CASE-018, FR-ESC-030, FR-ESC-020 | TC-RUL-39-01, TC-RUL-39-02, TC-RUL-39-03, TC-RUL-39-04, TC-RUL-39-05, TC-RUL-39-06, TC-RUL-39-07, TC-RUL-39-08 | TC-CASE-017-03, TC-CASE-017-04, TC-ESC-030-04, TC-STM-REG-02, TC-STM-REG-07, TC-STM-REG-09, TC-E2E-J02-12, TC-E2E-J02-15 to TC-E2E-J02-19, UAT-52 |
| RUL-40 | BR-25 | F-40 | FR-WCH-002, FR-WCH-003, FR-WCH-004, FR-WCH-005 | TC-RUL-40-01, TC-RUL-40-02, TC-RUL-40-03, TC-RUL-40-04, TC-RUL-40-05, TC-RUL-40-06, TC-RUL-40-07 | TC-WCH-003-03, TC-WCH-005-01, TC-WCH-005-03, TC-WCH-005-04, TC-STM-WCH-08, TC-STM-WCH-12, TC-E2E-J13-02 to TC-E2E-J13-05, UAT-53 |

### 14.3 Non-functional requirements

| NFR | BR | Rel | Tests | Other evidence |
|---|---|---|---|---|
| NFR-PERF-01 | BR-01 | R1 | TC-NFR-PERF-01-01 | TC-E2E-J01-07, TC-LST-010-01 |
| NFR-PERF-02 | BR-01 | R1 | TC-NFR-PERF-02-01 | — |
| NFR-PERF-03 | BR-01 | R1 | TC-NFR-PERF-03-01, TC-NFR-PERF-03-02 | — |
| NFR-PERF-04 | BR-01 | R1 | TC-NFR-PERF-04-01 | — |
| NFR-PERF-05 | BR-01 | R2 | TC-NFR-PERF-05-01, TC-NFR-PERF-05-02 | TC-FLD-12, TC-FLD-20 |
| NFR-PERF-06 | BR-05 | R1 | TC-NFR-PERF-06-01, TC-NFR-PERF-06-02 | TC-ESC-018-04, TC-E2E-J02-10, PAT-33 |
| NFR-AVL-01 | BR-15 | R1 | TC-NFR-AVL-01-01, TC-NFR-AVL-01-02, TC-NFR-AVL-01-03 | — |
| NFR-AVL-02 | BR-15 | R1 | TC-NFR-AVL-02-01 | OAT-02 |
| NFR-AVL-03 | BR-15 | R1 | TC-NFR-AVL-03-01 | — |
| NFR-SEC-01 | BR-15 | R1 | TC-NFR-SEC-01-01 | — |
| NFR-SEC-02 | BR-15 | R1 | TC-NFR-SEC-02-01 | — |
| NFR-SEC-03 | BR-15 | R1 | TC-NFR-SEC-03-01 | Section 8.5 |
| NFR-SEC-04 | BR-15 | R1 | TC-NFR-SEC-04-01 | TC-SEC-30, OAT-05 |
| NFR-SEC-05 | BR-15 | R1 | TC-NFR-SEC-05-01 | Section 8.3, TC-SEC-01 to TC-SEC-44 |
| NFR-PRIV-01 | BR-15 | R1 | TC-NFR-PRIV-01-01 | TC-CTY-002-01, TC-SEC-38, OAT-11 |
| NFR-PRIV-02 | BR-15 | R1 | TC-NFR-PRIV-02-01 | TC-ACC-012-02, TC-CARE-003-03 |
| NFR-USE-01 | BR-01 | R1 | TC-NFR-USE-01-01 | UAT-01, UAT-25, section 10.2 |
| NFR-USE-02 | BR-01 | R1 | TC-NFR-USE-02-01, TC-NFR-USE-02-02 | — |
| NFR-A11Y-01 | BR-01 | R1 (web), R2 (both apps) | TC-NFR-A11Y-01-01, TC-NFR-A11Y-01-02, TC-NFR-A11Y-01-03, TC-NFR-A11Y-01-04 | Section 10.1 |
| NFR-OBS-01 | BR-15 | R1 | TC-NFR-OBS-01-01 | OAT-03, OAT-12, OAT-13 |
| NFR-MNT-01 | BR-14 | R1 | TC-NFR-MNT-01-01 | — |
| NFR-MNT-02 | BR-14 | R1 (country), R2 (lines) | TC-NFR-MNT-02-01, TC-NFR-MNT-02-02 | TC-CTY-001-01, TC-CTY-001-05, TC-CTY-004-01 |
| NFR-SCL-01 | BR-10, BR-08 | R2 | TC-NFR-SCL-01-01 | — |
| NFR-LOC-01 | BR-14 | R1 | TC-NFR-LOC-01-01 | — |
| NFR-AUD-01 | BR-15 | R1 | TC-NFR-AUD-01-01 | TC-AUD-004-01, OAT-07 |
| NFR-STORE-01 | BR-01, BR-15 | R2 | TC-NFR-STORE-01-01, TC-NFR-STORE-01-02 | TC-STORE-01 to TC-STORE-05 |
| NFR-STORE-02 | BR-01 | R2 | TC-NFR-STORE-02-01 | TC-STORE-07 |

### 14.4 Journeys

| Journey | Features | E2E tests | UAT |
|---|---|---|---|
| J-01 Order a land report | F-01, F-02, F-03, F-04, F-05, F-06, F-07, F-10 | TC-E2E-J01-01 to TC-E2E-J01-09 | UAT-01 to UAT-06, UAT-46 |
| J-02 Buy through escrow | F-08, F-03 (fresh search), F-01 (party identity), F-39 (registration, step 7) | TC-E2E-J02-01 to TC-E2E-J02-19 | UAT-07, UAT-08, UAT-45, UAT-48, UAT-52 |
| J-03 Build with milestone payments | F-15, F-16, F-08 | TC-E2E-J03-01 to TC-E2E-J03-07 | UAT-13 to UAT-16, UAT-37, UAT-40 |
| J-04 Buy a verified listing | F-19, F-08 | TC-E2E-J04-01 to TC-E2E-J04-04 | UAT-17, UAT-18 |
| J-05 Fund a project | F-18 | TC-E2E-J05-01 to TC-E2E-J05-04 | UAT-19 |
| J-06 Bank collateral check | F-22 | TC-E2E-J06-01 to TC-E2E-J06-04 | UAT-20 |
| J-07 Raise and resolve a dispute | F-21 | TC-E2E-J07-01 to TC-E2E-J07-04 | UAT-21 |
| J-08 Verify an existing building | F-09, F-08 | TC-E2E-J08-01 to TC-E2E-J08-03 | UAT-09 |
| J-09 Pay a school or hospital directly | F-29, F-08, F-35 | TC-E2E-J09-01 to TC-E2E-J09-08 | UAT-25 to UAT-28, UAT-36 |
| J-10 Arrange care visits | F-30, F-15, F-08 | TC-E2E-J10-01 to TC-E2E-J10-07 | UAT-29, UAT-30 |
| J-11 Manage a property | F-31, F-08, F-15 | TC-E2E-J11-01 to TC-E2E-J11-06 | UAT-31 |
| J-12 Get paperwork done | F-32, F-15, F-08 | TC-E2E-J12-01 to TC-E2E-J12-07 | UAT-32 |
| J-13 Watch my land | F-40, F-24, F-15 | TC-E2E-J13-01 to TC-E2E-J13-07 | UAT-53 |

### 14.5 Coverage summary

Counts are of test cases written in this version of the document. They were regenerated for version 0.21 by a script that counts the rows of each test table.

| Item | In document 01 version 0.36 | Covered by at least one test | Notes |
|---|---|---|---|
| Functional requirements | 253 (163 Must, 74 Should, 16 Could) | 253 | Every Must FR has at least one positive and one negative test |
| Business rules | 40 | 40 | RUL-01 to RUL-36, RUL-39 and RUL-40 have 2 to 8 rule tests each; 193 in total. RUL-37 and RUL-38 are covered by functional tests only (TC-CHT-003-03, TC-PRO-011-01, -02); their rule tests are still to write |
| Non-functional requirements | 27 | 27 | 38 tests |
| State models | 6 | 6 | 138 named tests plus the generated matrix test per model. The count includes the land watch model from document 02 (section 5.8), which 01 does not have (section 16, item 55) |
| Journeys | 13 | 13 | 90 E2E tests |
| Business requirements | 25 (BR-01 to BR-25) | 25 | Through FRs in section 14.1 |

| Test type | Count |
|---|---|
| Functional (`TC-<MODULE>-nnn-xx`) | 674 |
| Business rule (`TC-RUL-nn-xx`) | 193 |
| State transition (`TC-STM-…`) | 138 |
| End-to-end journey (`TC-E2E-Jnn-xx`) | 90 |
| Non-functional (`TC-NFR-…`) | 38 |
| Security threat (`TC-SEC-nn`) | 55 |
| Mobile and field (`TC-FLD-nn`) | 20 |
| App store acceptance (`TC-STORE-nn`) | 7 |
| User acceptance (`UAT-nn`) | 53 |
| Operational acceptance (`OAT-nn`) | 19 |
| Partner acceptance (`PAT-nn`) | 37 |
| **Total** | **1,324** |

Functional test cases by release: R1 384, R2 278, R3 12.

Functional coverage by module:

| Module | FRs | Must FRs | FRs with a test | Functional test cases | Automated (Y) |
|---|---|---|---|---|---|
| ACC | 16 | 10 | 16 | 60 | 57 |
| ORD | 7 | 4 | 7 | 14 | 14 |
| PAY | 8 | 5 | 8 | 16 | 16 |
| CASE | 18 | 14 | 18 | 43 | 41 |
| RPT | 12 | 9 | 12 | 27 | 26 |
| GEO | 8 | 4 | 8 | 14 | 13 |
| ESC | 30 | 25 | 30 | 126 | 124 |
| EVD | 6 | 6 | 6 | 13 | 13 |
| MOB | 12 | 11 | 12 | 37 | 30 |
| APP | 6 | 4 | 6 | 22 | 16 |
| BLD | 13 | 11 | 13 | 26 | 26 |
| PRJ | 5 | 1 | 5 | 8 | 8 |
| LST | 10 | 4 | 10 | 16 | 16 |
| RAT | 4 | 0 | 4 | 5 | 5 |
| DSP | 5 | 4 | 5 | 10 | 10 |
| PTR | 4 | 1 | 4 | 6 | 6 |
| NTF | 5 | 4 | 5 | 9 | 9 |
| ADM | 5 | 5 | 5 | 16 | 16 |
| AUD | 4 | 2 | 4 | 7 | 7 |
| ANL | 3 | 1 | 3 | 4 | 4 |
| DPR | 5 | 5 | 5 | 11 | 11 |
| PRO | 13 | 6 | 13 | 39 | 39 |
| FEE | 7 | 5 | 7 | 22 | 22 |
| CARE | 6 | 5 | 6 | 18 | 18 |
| PMG | 6 | 3 | 6 | 15 | 14 |
| TSK | 5 | 3 | 5 | 18 | 18 |
| INS | 4 | 1 | 4 | 10 | 10 |
| EVT | 3 | 0 | 3 | 5 | 5 |
| REC | 4 | 0 | 4 | 5 | 5 |
| CTY | 4 | 4 | 4 | 12 | 10 |
| CHT | 6 | 3 | 6 | 11 | 11 |
| WCH | 9 | 3 | 9 | 29 | 18 |
| **Total** | **253** | **163** | **253** | **674** | **638** |

"Automated (Y)" counts the Auto column. Rows added in version 0.21 are Y only where the automated test exists (`api/ownership/tests/test_ownership.py`, `api/accounts/tests/test_display_currency.py`, `api/geo/tests/test_monitoring.py`); N marks the ones still to automate.

Verification of this version: a script compared every `FR-`, `RUL-` and `BR-` ID in document 01 version 0.36 with this document. Every one appears here, and every test ID referenced in a table is defined in a table. The `TC-CHT` rows sit in section 4.24 with the errands they belong to.

### 14.6 Keeping traceability current

- Each automated test carries markers for its TC ID and the FR, RUL or NFR it covers (for example `@pytest.mark.req("FR-ESC-006")`).
- A CI script builds this matrix from the markers and from document 01. It fails when an FR or RUL in 01 has no test, or when a test points to an ID that does not exist.
- When document 01 or document 04 changes, the QA lead updates this document in the same pull request. Version 0.3 of document 01 added 36 FRs and 4 rules; version 0.2 of document 05 was that update. Version 0.6 of document 01 added 6 FRs (FR-APP-001 to FR-APP-006) and 2 NFRs (NFR-STORE-01, NFR-STORE-02); version 0.4 of document 05 is that update. Version 0.8 of document 01 added 10 FRs (FR-PRO-001 to FR-PRO-010) and 2 rules (RUL-26, RUL-27); version 0.5 of document 05 is that update. Version 0.12 of document 01 added 6 FRs (FR-ACC-013, FR-PAY-008, FR-CASE-016, FR-RPT-012, FR-ESC-016, FR-ESC-017) and 5 rules (RUL-28 to RUL-32); version 0.6 of document 05 is that update. Version 0.13 of document 01 added 3 FRs (FR-ESC-018 to FR-ESC-020) and 2 rules (RUL-33, RUL-34); version 0.7 of document 05 is that update. Version 0.15 of document 01 added 4 FRs (FR-ESC-021 to FR-ESC-024) and 2 rules (RUL-35, RUL-36); version 0.8 of document 05 is that update. Version 0.29 of document 01 added 2 business requirements (BR-24, BR-25), 11 FRs (FR-CASE-017, FR-CASE-018, FR-ESC-030, FR-WCH-001 to FR-WCH-008), 2 rules (RUL-39, RUL-40), journey J-13 and the Registration state model, and version 0.30 added FR-ACC-016; version 0.21 of document 05 is that update.

---

## 15. Test metrics and reporting

### 15.1 Metrics

| Metric | Definition | Target (assumption) | Source |
|---|---|---|---|
| Requirement coverage | Share of FRs, RULs and NFRs for the release with at least one passing test | 100% of Must; 100% of RUL | Traceability script |
| Rule suite health | `rul` tests passing, skipped, failing | 100% pass, 0 skipped | CI |
| Line coverage, core API | Lines covered by automated tests | At least 80% (NFR-MNT-01) | coverage.py |
| Mutation score on release and verdict code | Killed mutants divided by all mutants | No surviving mutants in decision functions | Mutation tool |
| Test pass rate per cycle | Passed divided by executed | Trend up; 100% of P1 at exit | Test management |
| Defects found by severity and module | Count per week | Trend down before release | Defect tracker |
| Defect escape rate | Defects found in production divided by all defects for the release | Under 10% `[TO VERIFY]` after first release | Defect tracker |
| Defect age | Days open, by severity | Within SLAs in 12.4 | Defect tracker |
| Flaky test rate | Tests that pass and fail on the same code | Under 2% of tests; none in `rul` | CI history |
| Pipeline time | PR gate duration | Under 15 minutes (assumption) | CI |
| Automation share | Automated test cases divided by all test cases | About 85% of functional cases (section 14.5 shows 437 of 456 marked Y) | This document |
| Performance trend | p75 page time on 3G, p95 API latency | Within NFR-PERF targets every night | Lighthouse CI, k6 |
| Field evidence loss | Evidence items captured but never received | Zero | App telemetry and server |
| Fraud flag accuracy | Flags upheld by reviewers divided by all flags | Watched, no target until R2 data `[TO VERIFY]` | Reviewer decisions |
| Payee mismatch blocks | Release attempts blocked by FR-ESC-015, by line and by cause | Watched; every block reviewed within 1 working day (assumption) | Release decision log |
| Unconfirmed visits | Visits submitted but never confirmed, as a share of visits | Watched; target set after the carer field trial `[TO VERIFY]` | CARE data |
| Country isolation matrix | Share of cross-country access checks passing | 100% every PR | CI |
| Store approval first time | Share of app submissions approved without rejection, per app and store | Watched; every rejection reviewed (document 06 runbook) | Store records |
| App stability | Crash-free sessions and Android ANR rate, per app and platform | Thresholds in document 06 `[TO VERIFY]` | Store consoles, crash reporting |

### 15.2 Reports

| Report | Audience | Frequency | Content |
|---|---|---|---|
| CI dashboard | Developers | Every run | Gate status, failing tests, coverage, security findings |
| Weekly quality report | Product owner, engineering lead | Weekly during build | Coverage by module, defects by severity, risks, blocked tests, rule suite status |
| Test cycle exit report | Product owner | End of each system test cycle | Executed, passed, failed, blocked; open defects; exit criteria met or not |
| UAT report | Product owner, participants | End of UAT | Scenarios accepted or rejected, defects, signed forms |
| Release readiness report | Go/no-go meeting | Before each release | Section 13 criteria with evidence links; go/no-go checklist |
| Post-release review | Founder, team | 30 days after go-live | Escaped defects, incidents, metrics against targets, lessons |

All reports state that figures are working numbers from the test tools, not audited data.

---

## 16. Issues found in document 01

These points make a requirement ambiguous, untestable or inconsistent. Document 01 is not changed here. The product owner decides each point. Until then, tests use the "test assumption" column and are marked for review.

### 16.1 Closed by document 01 versions 0.2 and 0.3

Version 0.1 of this document raised 36 issues. Each was checked against 01 version 0.3 and the report template. These 22 are resolved and are no longer tracked here. The old item number is given for reference.

| Old # | Issue | How 01 resolved it |
|---|---|---|
| 1 | Template said sections 4 to 9, 01 said 4 to 10 | Report template now says 4 to 10 |
| 3 | Listing report age and badge validity: one value or two | FR-ADM-005 lists them as two values |
| 4 | Dispute block in R1 before disputes exist | FR-ESC-006 now applies the dispute block "from R2" (a new gap is item 15 below) |
| 5 | Escrow model: no freeze after approval, no Frozen to Cancelled, no partial release, no cancel from Ready to release | C8 Escrow adds Partly released, Frozen from five states, Frozen to Cancelled, and cancellation from Ready to release |
| 7 | Lapsed approval window counted as client approval | C8 Milestone: silence is never approval; Q-13 added |
| 8 | No client approval step on purchase escrows | C8 Escrow adds Client approved; FR-ESC-006 blocks without it |
| 9 | Mobilisation released without inspection, against RUL-09 | RUL-09 names milestone 0 as the only exception |
| 10 | Listing: failed fresh search returned to Live; no expiry or suspension while Reserved | C8 Listing adds Reserved to Suspended and to Expired; Reserved to Live only with the fresh search passed |
| 11 | Dispute: no early decision; Closed could be referred; no missed-deadline state | C8 Dispute adds the early move, lists the referable states, and escalates a missed decision deadline |
| 13 | SMS money threshold not configurable | Added to FR-ADM-005 |
| 14 | Device-to-server time gap and metadata check undefined | FR-MOB-011 and FR-ADM-005 define both |
| 15 | Project fund check threshold not configurable | Added to FR-ADM-005 |
| 17 | "Assigned or owned only" conflicted with case manager work | FR-ACC-007 adds operational scope by country and team |
| 18 | Manual bank entry by one person | FR-ESC-004 needs a second staff member's check |
| 19 | How instructions are signed | FR-ESC-008: signed with a key held in a key management service |
| 20 | Bank detail change by one administrator | FR-ADM-003 needs a second administrator |
| 23 | Expected R1 load not stated | NFR-PERF-03 states it |
| 24 | Usability pass criterion unclear | NFR-USE-01: 4 of 5 users, median under 10 minutes |
| 25 | Readability measure not named | NFR-USE-02: Flesch-Kincaid grade 7 |
| 26 | Cold or warm start; download or installed size | NFR-PERF-05: cold start, download size |
| 28 | No holiday calendar for working days | C3 and FR-CTY-001: holiday calendar as configuration per country |
| 31 | No cap on announced maintenance | NFR-AVL-01: 48 hours notice, 4 hours a month |

### 16.2 Open issues

Items 1 to 14 were raised in version 0.1. Items 15 to 30 were added in version 0.2. Items 31 to 35 were added in version 0.4 for the app store decision. Items 36 to 41 were added in version 0.5 for professional payments. Items 42 to 48 were added in version 0.6 for fund and evidence protection. Items 49 and 50 were added in version 0.7 for release timing and escrow accounts. Items 51 to 54 were added in version 0.8 for exchange rates and deposit routes. Items 55 to 58 were added in version 0.21 for registration after purchase and land watch. Items resolved by 01 version 0.4 stay in this table, marked resolved, so their numbers remain traceable.

| # | Where in 01 | Issue | Effect on testing | Test assumption until resolved |
|---|---|---|---|---|
| 1 | RUL-07, Q-04; RUL-12, RUL-13, Q-05; FR-ADM-005 | Fresh-search window, listing report age and badge validity are still `[TO VERIFY]`. It is unclear whether "within N days" includes day N. **Partly resolved by 01 v0.13:** the fresh-search window is now `[14 days, TO VERIFY]`, counted from the dates of the registry's result and the site check, at the last approval and at sending (TC-RUL-07-06, TC-RUL-07-07). Listing report age and badge validity stay `[TO VERIFY]`, and "within" still does not say whether day N counts. | Boundary tests cannot use fixed numbers | Tests read the configured value; limit is inclusive 01 v0.13 sets the fresh-search window to `[14 days, TO VERIFY]`, day 14 counting; the listing and badge values remain open. |
| 2 | C8 Milestone; FR-BLD-006, FR-BLD-012 | The milestone model has no state for a held defect value or for retention waiting for the defects period. "Paid" is used while money is still held. | The client sees "Paid" while part of the milestone is held; matrix test cannot check holdback release | Holdback and retention tracked as separate held items with their own release chain |
| 3 | RUL-15, FR-DSP-002 | "Every release linked to it" is still not defined. A dispute on one milestone may or may not freeze later milestones, the whole project, or a held balance used for several institutions. | TC-RUL-15-03 expectation unclear | Freeze the disputed item only; reviewer can widen the freeze |
| 4 | FR-ACC-003 | "Any user who approves a release" now covers every client on every line, including family supporters paying small school fees. MFA for them is not stated either way. | MFA tests for clients unclear; usability risk for P-15 | Clients need MFA for any release approval; a remembered device counts for 30 days (assumption). FR-APP-003 (01 v0.6) confirms that in the client app an approval needs the second factor even after biometric unlock (TC-APP-003-03) |
| 5 | FR-RPT-006, RUL-03 | Still says "a second Haily reviewer" when only one Haily reviewer is involved. Still silent on whether the lawyer may be a Haily employee. | Separation tests unclear | Two different persons; one person cannot hold both roles on the same case |
| 6 | FR-ACC-005, RUL-20 | No rule for a licence that expires between signing and release. | TC-RUL-20-04 expectation unclear | Signature valid if the licence was valid at signing |
| 7 | FR-LST-010 vs NFR-PERF-01 | FR-LST-010 still says "under 3 seconds on 3G" with no percentile or network profile. | Two different targets | Use the NFR-PERF-01 profile and p75 |
| 8 | FR-RPT-008 | "Anyone" can check a hash. Nothing limits what the checker reveals or how often it can be used. | Privacy and enumeration risk | Match result only; rate limited (TC-RPT-008-02, TC-SEC-25) |
| 9 | FR-PTR-002 vs FR-PTR-001, J-06 | No FR says how a full report is delivered through the API. J-06 returns only "report exists" without consent; FR-PTR-001 also has "report in progress". | API contract tests unclear | Without consent: exists or in progress only; full report by signed link with specific consent |
| 10 | NFR-MNT-01 | "Core API" is still not defined. | Coverage scope unclear | All Django apps in the core API repository, excluding migrations and generated code |
| 11 | RUL-10, FR-BLD-004 | Sources of a "recorded link" between inspector and contractor are still not defined. | Conflict tests need fixtures | Employment, payee, shared bank account, shared phone, declared relationship |
| 12 | RUL-17, FR-CASE-009, Q-14 | Risk screen content and who may flag a plot as disputed are still open (now tracked as Q-14). | Tests can only check that a screen exists | Screen is a configurable checklist; case manager or reviewer sets the flag |
| 13 | FR-CTY-002, NFR-PRIV-01, Q-07 | Data location rules are still unknown, now for each country. | Location tests cannot pass or fail | Tests check the data location register only until rules are set |
| 14 | FR-DPR-004, C5.2, Q-08 | Retention periods are still `[TO VERIFY]`. C5.2 has no class for care plans, health readings, family member data or insurance applications. | Retention job tests use placeholder periods; new data has no class | **Partly resolved by 01 v0.4:** C5.2 now has Health and care, Tenancy, Identity documents and Insurance classes (TC-DPR-004-03). Periods stay `[TO VERIFY]`, and family member data has no class of its own; tests treat it as Account data |
| 15 | FR-ESC-006, RUL-15, C8 Escrow | Disputes now start in R2. R1 has no way to stop a release for a problem that is not a condition: a fraud report, a seller's death, a court order. | A known problem cannot block an R1 release except by reopening a condition | A reviewer may reopen a condition with a reason, which blocks release (RUL-06); recommend an explicit R1 "hold" |
| 16 | C8 Escrow | Cancellation is listed from Agreed, Funded, Ready to release and Partly released, but not from Client approved or Release approved. | TC-STM-ESC-19 rejects a cancellation the business may need | Rejected; the escrow must first go back to Ready to release by withdrawing approvals |
| 17 | FR-ESC-006, RUL-07 | FR-ESC-006 blocks release when "the fresh search is missing or out of date" with no scope. A fresh search makes no sense for a school fee, a care visit or an errand. | Literal reading blocks every non-property release | **Resolved by 01 v0.4:** RUL-07 and FR-ESC-006 now apply the fresh search to land, building, off-plan and listing purchases only (TC-RUL-07-05, TC-ESC-006-07) |
| 18 | RUL-11 vs FR-CARE-004, FR-ESC-014 | RUL-11 says the client approves every release. For care visits the family confirms the visit and the carer is paid; nothing says the client approves each visit payment. For a held balance, FR-FEE-005 asks approval per payment but care and errands do not. | Client approval tests for visits and errand steps cannot be written from 01 | **Resolved by 01 v0.4:** RUL-11 allows a standing approval for care visits and errand steps up to a stated amount per month; each payment still needs evidence and two staff approvals (TC-RUL-11-07, TC-RUL-11-08) |
| 19 | RUL-22 vs FR-FEE-006 | RUL-22 says money goes only to an account in the payee's name. FR-FEE-006 lets a runner draw cash against a voucher to pay in person. RUL-22 forbids cash to a relative or representative but does not name the runner case. | TC-RUL-22-07 has no rule to test against | **Resolved by 01 v0.4:** the cash route is removed. FR-FEE-006 marks such an institution not eligible for direct payment; a runner may only collect the invoice and deliver the receipt. TC-RUL-22-07, TC-FEE-006-01 and TC-FEE-006-02 now test that no cash path exists and that no release can name a runner |
| 20 | FR-ESC-015 | How account names are compared is not defined (exact, normalised, or similar enough), and nothing says whether the bank offers an account-name check. | Matching tests need a rule; false blocks or false passes possible | **Partly resolved by 01 v0.4:** the source of the account name (the bank's name check, or a bank letter checked by a second staff member) and "no override" are now stated (TC-ESC-015-05, TC-ESC-015-06). The comparison method is still not: exact match after normalising case, spacing and punctuation; anything else is blocked |
| 21 | FR-ADM-005 | "A value that affects a release" is not listed. The SMS threshold clearly does not; dispute deadlines and the reminder period may or may not. | TC-ADM-005-03 and -05 need the classification | Affects a release: fresh-search window, listing report age, badge validity, dispute deadlines, approval reminder period, project fund threshold, device time gap, plot buffers, cooling-off period, re-check share, release timing targets. Does not: SMS threshold |
| 22 | FR-MOB-012, FR-CARE-005, FR-FEE-004, A9 | The check-in radius, the time after which an unconfirmed visit is finally not paid, and the receipt return target are not set and not in FR-ADM-005. A9 measures "receipt returned within target" with no target. | Boundary tests and metrics need values | **Partly resolved by 01 v0.4:** an unconfirmed visit goes to a reviewer at 72 hours (FR-CARE-004, TC-CARE-004-06). The check-in radius and the receipt target are still open: configurable values, receipt target `[TO VERIFY]` |
| 23 | FR-CARE-004 | A visit confirmed "by a call" is logged by one staff member and releases carer pay. No second check, no recording, no limit on code attempts. | A single person can make a visit payable; brute force not covered | **Resolved by 01 v0.4:** a call confirmation is recorded by one staff member and checked by a second, and codes lock after 5 wrong attempts (TC-CARE-004-04, TC-CARE-004-05) |
| 24 | FR-ACC-012, FR-CARE-001, FR-DPR-002 | Family members, tenants and patients are third parties whose personal and health data the client enters. 01 records consent only for people on video (FR-DPR-002). | No requirement to test consent or notice for family members | Family member is told they were added and can object; health readings only with their consent `[TO VERIFY]` with the lawyer |
| 25 | FR-PMG-003, RUL-24 | Tracking rent "from the bank's statement" means Haily reads the owner's own account. 01 does not say what the bank shares or that unrelated lines must be discarded. | Data minimisation untestable | **Resolved by 01 v0.4:** FR-PMG-003 reads the bank's statement lines for that account only, under the owner's written mandate (TC-PMG-003-03, TC-PMG-003-04) |
| 26 | FR-CTY-004, C-13 | Nothing in 01 makes the system stop a country going live before its manual phase and 90-day validation. C-13 is a business constraint only. | TC-CTY-004-02 has no FR to trace to | A new country stays "not open" until two administrators record the founder's gate decision |
| 27 | NFR-A11Y-01 | WCAG 2.2 is a web standard. 01 does not say how conformance is claimed for the apps. v0.6 extends the requirement to both apps on iOS and Android, using Android's and Apple's guidance, but the claim is still not defined. | App audit pass criterion unclear | Each WCAG 2.2 AA criterion mapped to an Android or iOS check or marked not applicable (TC-NFR-A11Y-01-03, TC-NFR-A11Y-01-04) |
| 28 | C2 Institution contact, FR-ACC-011, IF-10 | The institution contact can "confirm an invoice" from R1, but organisation accounts for institutions are R2 and IF-10 is manual in R1. How an institution confirms in R1 is not stated. | UAT-27 and PAT-15 need an R1 path | In R1 staff upload the institution's confirmation and receipt; the contact has no account until R2 |
| 29 | F-30, F-31, F-32, F-33 vs their FRs | The features are Should or Could, but they hold Must FRs (for example FR-CARE-002, FR-PMG-002, FR-INS-002). It is unclear whether those Musts block a release if the line does not ship. | Release gates unclear | **Resolved by 01 v0.4:** a Must inside a Should or Could feature is required only if that feature ships, and then blocks the feature, not the release |
| 30 | FR-INS-002, C-11, Q-17 | "Direct premium payment to the insurer's account" does not say whether the client pays through the partner bank (as other lines) or straight to the insurer. C-12 says Haily moves no money across borders. | Premium routing tests (TC-RUL-25-01, PAT-21) need one route | **Resolved by 01 v0.4:** FR-INS-002 names both routes: the client pays the insurer directly, or the bank pays the insurer from money held for that purpose (TC-INS-002-04, PAT-21) |
| 31 | FR-APP-004, RUL-11, C8 Escrow | A user can delete the account in the app, but 01 does not say what happens to an open escrow, money held at the bank or a standing approval. | TC-APP-004-03 has no stated expected result | Request recorded; account closed to new orders; deletion completes when open items end; held records kept |
| 32 | FR-APP-002 vs FR-NTF-001, FR-NTF-004 | Push follows the user's channel preferences and FR-NTF-004's limits, but FR-NTF-001 lists only email, SMS and WhatsApp and FR-NTF-004 limits only SMS and WhatsApp. | Push content tests trace only to FR-APP-002 | Push is a channel in the preferences; FR-NTF-004 limits apply to push (TC-APP-002-02, TC-SEC-42) |
| 33 | FR-APP-006, FR-MOB-005 | "Without losing queued evidence" does not say whether evidence captured by an old version before the minimum was raised is still accepted, or for how long. | TC-APP-006-02 and -03 need a rule | Accepted if captured before the raise and uploaded within 30 days of it (`[TO VERIFY]`, 02 section 8.10, 06 section 3.5); items older than 7 days at upload carry the time-gap flag; new capture blocked |
| 34 | NFR-STORE-02 | "Versions used by at least 95% of active users" cannot be measured before launch, when there are no active users. | TC-NFR-STORE-02-01 cannot run at R2 go-live | Use public OS share data for each launch country `[TO VERIFY]` source until six months of app analytics exist |
| 35 | NFR-PERF-05 | "Its download size" for both apps does not say whether 30 MB applies per app and per platform. | Pass criterion ambiguous | Each app on each platform under 30 MB (TC-NFR-PERF-05-01, -02) |
| 36 | C2, FR-PRO-005 | A run is approved by "a different one with payment rights", but C2 defines only release rights. | TC-PRO-005-02 has no defined set of people who may approve | Reviewers and administrators granted payment rights by two administrators; never a contracted role |
| 37 | C2, BR-23 | Only lawyers and surveyors may see their payables, expenses and statements; runners only claim expenses; inspectors, quantity surveyors and errand agents have no pay permissions, although Haily pays all six. | UAT for the other roles unclear | All six roles see their own pay (TC-SEC-46 checks they see nothing else) |
| 38 | RUL-26 | 01 does not say whether pay may be held while the work is under a fraud or misconduct review. | TC-RUL-26-04 needs a stated expected result | A reviewer may hold a payable only for a fraud or misconduct review, with a reason, never for a result |
| 39 | FR-PRO-002 | Who closes a runner's month and what a part month pays are not stated. | TC-PRO-002-04 boundary unclear | A case manager closes the month; a part month is paid pro rata by calendar days (assumption) |
| 40 | FR-PRO-007, Q-25 | Withholding rates are unknown, and 01 does not say whether reimbursed expenses carry withholding. | No real rate can be asserted | Tests use synthetic Testland rates; real rates come from the accountant's rules (EN-79 in document 04); no withholding on reimbursed expenses until Q-25 is answered |
| 41 | FR-PRO-004, RUL-08 | In R1 receipts are uploaded from a phone browser, so a gallery or edited photo is possible; RUL-08's camera-only rule covers the field app from R2. | Reused or edited receipts are harder to detect in R1 | R1 relies on receipt hash uniqueness and the second approval for exceptions; camera-only capture from R2 (SCR-MOB-21 in document 03) |
| 42 | FR-ADM-005, RUL-28, RUL-32 | The payee-change cooling-off period (`[72 hours, TO VERIFY]`) and the monthly re-check share (`[5%, TO VERIFY]`) are not in FR-ADM-005's list of configurable values. It is not said whether changing them needs a second administrator. | Boundary tests need configured values; TC-ADM-005-03 does not cover them | Both read from configuration; both affect a release, so a change needs a second administrator **Closed** by 01 v0.12 review fixes: FR-ADM-005 now lists both values. |
| 43 | RUL-32, FR-RPT-012 | RUL-32 is a rule the system must enforce, but FR-RPT-012 is Should and document 04 plans it after R1 go-live. A `rul` test cannot be skipped (section 2.9). | TC-RUL-32-01 to -05 cannot run automatically at R1 go-live | Run them as manual checks against operations' by-hand log until FR-RPT-012 ships (Auto P) **Closed** by 01 v0.12 review fixes: RUL-32 now says the sample is drawn and tracked by hand until FR-RPT-012 is built; FR-RPT-012 stays Should. |
| 44 | RUL-28, FR-ESC-016, FR-ADM-003 | A payee's account change has two routes: FR-ADM-003 (second administrator, in the payee registry) and RUL-28 (client, two staff with release rights, fresh checks, cooling-off, per escrow or held amount). 01 does not say which applies when an institution or supplier paid for many clients changes its account. | TC-ESC-016-07 has no stated expected result | Both apply: the registry change needs a second administrator, and each escrow or held amount naming the payee goes through RUL-28 **Closed** by 01 v0.12 review fixes: FR-ADM-003 now says RUL-28 and FR-ESC-016 also apply to a payee on an escrow or held amount. |
| 45 | RUL-31, FR-ACC-013 | "Individual payee" is not defined: it is unclear whether it covers carers and errand agents paid from client money, and contracted professionals paid from Haily's operating account. | TC-RUL-31-04 scope unclear | Covers every individual paid from client money (sellers, carers, agents); contracted professionals stay under FR-PRO-006 **Closed** by 01 v0.12 review fixes: RUL-31 now defines individual payee, including carers, errand agents and contracted professionals. |
| 46 | FR-PAY-008 | No route is given when the provider cannot refund a fee to the original method (closed card, closed wallet). | TC-PAY-008-03 has no stated outcome beyond "not paid elsewhere" | Refund stays open for a case manager; no other payout route until 01 states one **Closed** by 01 v0.12 review fixes: FR-PAY-008 now falls back to the RUL-29 exception path. |
| 47 | RUL-30, FR-CASE-016 | "Until Haily obtains the same result from the official channel" does not say how the handed-in copy and the official result are compared, or whether the copy may ever become evidence. | TC-CASE-016-02 and TC-RUL-30-02 need a rule | The official result is recorded on its own; a handed-in copy is never promoted to evidence **Closed** by 01 v0.12 review fixes: FR-CASE-016 now keeps a handed-in copy as unverified and compares it with the official result; a difference opens an incident. |
| 48 | RUL-31, FR-ACC-013, AS-05 | No path is given for a grantor or consenting party who has no record in the national identity system (for example an elderly family head without a card). AS-05's fallback, a manual document check by staff, may be read as applying to parties, which RUL-31 forbids. | Such a case stays blocked with no expected way forward | Blocked; no manual pass for parties; AS-05's fallback applies to clients only (FR-ACC-004) **Closed** by 01 v0.12 review fixes: RUL-31 now reports such a party as unverified and pays them nothing until verified; AS-05 limits the manual check to the client. |
| 49 | FR-ESC-019, RUL-34, FR-ESC-004 | 01 does not say what happens to a deposit the bank credits to another escrow's virtual account or reference, or to money above an escrow's agreed price. | TC-RUL-34-05, TC-ESC-019-06, TC-STM-ESC-30 and PAT-32 need a stated outcome | The money counts only where the bank credited it and cannot be released from either escrow; only the bank's correcting entry changes either balance; Haily never instructs a move between escrows **Closed** by 01 v0.13 review fixes: RUL-34 now says misdirected deposits and money above the price cannot be released from any escrow, only the bank's correcting entry changes a balance, and excess is refunded to its source. |
| 50 | NFR-PERF-06, RUL-11, RUL-33 | NFR-PERF-06 counts from the last approval, which is the second staff approval. No target covers the staff approvals after the client approves, so the client-facing line "Paid within 2 working days of your approval" (document 03, DA-15) cannot be tested against 01. | UAT-48 and TC-E2E-J02-10 can check only that the line is shown and that the NFR-PERF-06 targets are met | Test the NFR-PERF-06 targets as written; report the time from the client's approval to the last staff approval as a metric, not a pass or fail **Closed** by 01 v0.13 review fixes: NFR-PERF-06 now sets a staff approval target of 1 working day, so the client line reads "Paid within 3 working days of your approval". |
| 51 | RUL-35, FR-ESC-023, IF-14 | 01 does not say how long a quote holds or how old the reference rate may be. | TC-RUL-35-03 and TC-ESC-021-04 have no stated boundary | A quote needs a reference rate published today and holds for a configured validity (document 03 DA-16 uses `[15 minutes, TO VERIFY]`); tests read the configured value **Closed** by 01 v0.15 review fixes: FR-ESC-023 now sets quote validity and a same-day reference rate, separate from the FR-ADM-002 guides. |
| 52 | RUL-34, FR-ESC-019, FR-ESC-022 | 01 does not say whether an escrow that receives money in two currencies has a virtual account in each, or how its balances are added for the shortfall check. | TC-RUL-36-06 needs a stated outcome | One bank-confirmed balance per currency; the shortfall check adds them at the current quote (document 03 DA-17, document 04 I-46) **Closed** by 01 v0.15 review fixes: RUL-34 now gives each currency its own virtual account and balance, and checks a release against the local balance after conversion. |
| 53 | RUL-29, FR-ESC-023, IF-15 | For a deposit through a transfer partner, 01 does not say whose account a refund returns to. | PAT-37 needs a stated outcome | The refund returns through the same partner to the sender's account it recorded (document 03 DA-18). **Partly closed** by 01 v0.15 review fixes: FR-ESC-023 now compares a partner's delivery with its quote (TC-ESC-023-05). **Closed** by 01 v0.15 review fixes: FR-ESC-017 now refunds transfer partner deposits back through the partner where possible, otherwise through the exception path. |
| 54 | FR-ESC-022, NFR-PERF-06, FR-ESC-018 | A shortfall found when the instruction is sent blocks an approved release. 01 does not say whether the release clock keeps running or the approvals stand. | TC-ESC-022-04 and TC-STM-ESC-32 have no stated clock outcome | Approvals stand if no other gate changes; the clock shows "Waiting for the client's top-up" and raises no overdue alert **Closed** by 01 v0.15 review fixes: RUL-36 now pauses the clock and keeps approvals for a set time when a shortfall is found at sending. |
| 55 | C8, FR-WCH-001 to FR-WCH-008, RUL-40 | 01 C8 has a Registration model but no model for a land watch or its alerts. Document 02 has one: a watch is Awaiting payment, Active, Lapsed or Ended; an alert is Open, Incident opened, Instructed or Closed. | Section 5.8 has no 01 model to trace to | Tests follow document 02 and the build until 01 adds the model |
| 56 | FR-WCH-001, Q-40 | The age of a Haily report that makes a plot eligible for a watch is `[TO VERIFY]` days, and the search and visit intervals are open (Q-40); the price is now monthly or yearly plans with a setup fee, the amounts `[TO VERIFY]`. | TC-WCH-001-03 and the schedule tests have no fixed boundary | Tests read the configured values and check one day inside, on and past each |
| 57 | RUL-39, FR-CASE-017, C8 Escrow | RUL-39 says a purchase is complete only when the lodgement is acknowledged, but 01 does not say what the client sees, or what state the escrow is in, between the confirmed main release and the acknowledgement. | TC-RUL-39-01 and TC-E2E-J02-15 need a stated outcome | The escrow is Released, or Partly released with a held-back share; the purchase shows "Registration in progress" until the acknowledgement |
| 58 | FR-CASE-018 | The target duration of each registration step after the lodgement (acknowledgement, query, certificate, handover) is not given. | TC-CASE-018-02 has no boundary | Tests read a configured target per step `[TO VERIFY]` |
