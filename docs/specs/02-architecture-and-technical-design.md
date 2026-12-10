# 02 — Architecture and Technical Design

System, database, API, security and infrastructure design for the Haily platform.

| Item | Value |
|---|---|
| Document | 02 of 6 in `docs/specs/` |
| Version | 0.25, working draft |
| Date | 9 December 2026 |
| Owner | Product and engineering lead (to be hired; founder acts until then) `[TO VERIFY]` |
| Status | Draft. For review. Not yet baselined |
| Source of truth | `docs/specs/01-requirements-and-product-specification.md` (document 01, version 0.35) |
| Decision record | `docs/decisions/2026-11-01-diaspora-platform.md`: Haily is the diaspora's trusted agent at home. Same engine, more lines, country as configuration from R1 |
| Supersedes | `docs/product/architecture.md` (kept as the original proposal; this document deepens it and keeps its principles) |
| Related | Document 05 (tests and traceability), document 06 (delivery, CI/CD and operations) |

Every figure in this document is a working assumption, not verified data. Unknown numbers and unmade choices are marked `[TO VERIFY]`. Vendors named here are candidates only.

## 0. How this document traces to document 01

- Every design element names the IDs it serves from document 01: business requirements (BR-), features (F-), functional requirements (FR-<MODULE>-nnn), non-functional requirements (NFR-), business rules (RUL-), interfaces (IF-) and constraints (C-).
- This document adds its own IDs: ADR- (architecture decisions), G- (architecture goals), TQ- (open technical questions), TR- (technical risks) and I- (issues found in document 01, section 15). It never creates new FR IDs.
- Section 13 maps every FR module to components, tables and endpoints. Section 12 maps every NFR to design measures. Document 05 carries the test traceability.
- Where document 01 is silent or inconsistent, the gap is listed in section 15 and not fixed here.

### Change log

| Version | Date | Change | Author |
|---|---|---|---|
| 0.1 | 31 October 2026 | First draft | Product and engineering lead (acting) |
| 0.2 | 1 November 2026 | Aligned with document 01 version 0.3 and the decision record. New actors (family members, institutions, carers and errand agents, tenants, insurer partners) in the context and container views; the Android app becomes the field app. Six new modules FEE, CARE, PMG, TSK, INS and EVT with tables, events, endpoints and sequences for J-09 to J-12. CTY moves to R1: `country_id` on every tenant-scoped table, versioned `cty_country_config` with copying (FR-CTY-004), and a cell strategy for per-country data location. Verified payee registry and database checks for RUL-22 to RUL-25; held funds as a mirror of the bank for FR-ESC-014 and FR-ESC-015. ADR-16 to ADR-21. Threat model, RBAC, NFR, coverage, risks and questions extended. Issues fixed in 01 version 0.2 and 0.3 removed from section 15; new issues I-17 to I-28 added. Release rights limited to reviewers, as 01 C2 now states. | Product and engineering lead (acting) |
| 0.3 | 1 November 2026 | Aligned to 01 v0.4: runner cash route removed (voucher table, instruction type, endpoints, job, threat row and TR-09 controls replaced by `fee_institution.eligible_for_direct_payment` and a runner task that only collects invoices and delivers receipts); fresh search blocks purchase releases only; standing client approvals for care visits and errand steps (`esc_standing_approval`); account-name sources for FR-ESC-015 with no override; 72-hour reviewer decision, second-person check of call confirmations and code lockout for visits; owner's written mandate for rent statement lines; both premium routes; dispute Withdrawn state; data classes and keys aligned to 01 C5.2; I-16 to I-22, I-25 and I-26 marked resolved. | Product and engineering lead (acting) |
| 0.4 | 7 November 2026 | Aligned to 01 v0.6: both app stores, React Native, client app. ADR-22 replaces ADR-06: two apps, Haily (clients, family members, tenants) and Haily Field (field roles), on iOS and Android from one React Native and TypeScript codebase, with native modules for camera-only capture, hardware-backed signing (Android Keystore, iOS Secure Enclave) and attestation (Play Integrity, App Attest). Context and container views show both apps, both stores (IF-12), APNs and FCM. Section 8 covers both platforms and adds the client app (8.9) and store distribution (8.10). New endpoints for attestation challenges, push devices, in-app account deletion and app configuration (minimum version, fee payment mode). `mob_device` gains platform and attestation columns; `ntf_push_device` added. Security, NFR, coverage (FR-APP-001 to FR-APP-006, NFR-STORE-01, NFR-STORE-02), risks TR-16 to TR-19, questions TQ-23 to TQ-26 and issues I-29 to I-32 updated. | Product and engineering lead (acting) |
| 0.5 | 11 November 2026 | Aligned to 01 v0.8: professional payments. New module PRO (`profpay`, ADR-23) pays the professionals Haily contracts (lawyers, surveyors, runners, inspectors, quantity surveyors, errand agents) from Haily's operating account, out of fee income, and never touches client money (RUL-27). Goal G-11; tables `pro_agreement`, `pro_scope`, `pro_rate_card`, `pro_payable`, `pro_expense_claim`, `pro_payment_run`, `pro_payment_line` and `pro_document` (6.14); a `work.accepted` event with no result field and a rate fixed at assignment, so pay cannot depend on the verdict (RUL-26); payment runs prepared by one person and approved by a different person with payment rights through `core_approval_request`, which now allows one approver for PRO subjects; a bulk payment file for the operating bank or mobile money provider; tax deductions from the country configuration; sequence 5.11; endpoints for professionals and the back office; jobs; threat model rows; a PRO permission table and `payment_rights` on role grants. The payee registry gains the kind `contracted_professional`, which only PRO may pay and no release instruction may name. Errand agents are paid under PRO (FR-TSK-003); Haily's errand charge stays a PAY fee through the payment provider (FR-TSK-002). Coverage for FR-PRO-001 to FR-PRO-010, RUL-26 and RUL-27; TR-20, TR-21; TQ-18 updated, TQ-27 to TQ-30; issues I-33 to I-39. | Product and engineering lead (acting) |
| 0.6 | 12 November 2026 | Aligned to 01 v0.12: fund and evidence protection. Goal G-12; ADR-24 (payee lock with cooling-off, refund to source) and ADR-25 (evidence from the source: official registry channel, national identity checks, random re-checks). ESC: payee changes only through `esc_payee_change` (fresh national identity and account-name checks, client approval, two staff with release rights, a second-channel notice, then a cooling-off of `payee_cooling_off_hours`, 72 `[TO VERIFY]`), `esc_payee.account_version`, `cooling_off_until` and the escrow's locked payees in `esc_escrow_payee`; account columns writable only by `esc.apply_payee_change()`; the source account of every deposit on `esc_bank_event`; refund instructions name the deposit they refund and go only to its source account unless a RUL-29 exception (`refund_destination` change) has cleared cooling-off; new release blockers in `esc.release_blockers()`. PAY: fee refunds only to the original method through the provider. ACC and CASE: `acc_national_id_check` through IF-03 with no biometric data, `case_party`, and `case_search_request` with staff-only submission and result evidence. RPT: monthly random draw (`rpt_recheck_draw`, `rpt_recheck`), unlinked re-checker, `rpt_incident`, and `esc_incident_freeze`. Sequence 5.12, section 6.15, endpoints, jobs, 9.4 and 9.5, threat rows, permission table, coverage for RUL-28 to RUL-32, FR-ESC-016, FR-ESC-017, FR-PAY-008, FR-CASE-016, FR-ACC-013 and FR-RPT-012; TR-22 to TR-25; TQ-02 linked to Q-28, TQ-31 to TQ-34; issues I-40 to I-46. | Product and engineering lead (acting) |
| 0.7 | 12 November 2026 | Aligned to 01 v0.13: release timing and escrow account structure. ADR-26 (confirmed funds per escrow, one programme escrow account per currency and country held by the bank as escrow agent, release without a waiting period). ESC: `esc_programme_account`; `esc_escrow.programme_account_id`, `virtual_account_ref` and `held_back_amount`; `esc_bank_event.virtual_account_ref`; daily bank figures per escrow in `esc_bank_position`; view `esc_confirmed_funds` for every escrow kind, with `esc_held_statement` now its held-funds subset; `esc.release_blockers()` refuses any release or refund larger than the escrow's confirmed funds less other live instructions, and any release while the latest bank figure for the escrow is an unresolved mismatch (RUL-34, FR-ESC-019). Release clock columns on `esc_release_instruction` (`clock_started_at`, `last_approval_at`, `send_due_on`, `bank_pay_due_on`), dispatch at once on the last approval with no delay setting, and job `escrow.release_clock_watch` (RUL-33, FR-ESC-018, NFR-PERF-06). Held-back share as a release with its own condition (`release_part`, FR-ESC-020, Could). Fresh-search window `[14 days, TO VERIFY]` counted from `case_search_request.registry_result_date` (RUL-07). Settings for the release timing targets (FR-ADM-005). Sequence 5.3, 6.5, 6.8, 6.11, 6.15, new 6.16, endpoints, jobs (`escrow.held_funds_reconcile` becomes `escrow.reconcile_positions`), IF-01 and 9.1, a threat row, permission rows (10.4), observability alerts (11.6), section 12 row for NFR-PERF-06, coverage for RUL-07, RUL-33, RUL-34, NFR-PERF-06, FR-ESC-018 to FR-ESC-020, Q-29 and Q-30; TR-26, TR-27; TQ-15 widened and linked to Q-29, TQ-35; issues I-47 to I-49. | Product and engineering lead (acting) |
| 0.8 | 12 November 2026 | Aligned to 01 v0.15: exchange rates and deposit routes. ADR-27 (disclosed exchange with no Haily margin: every quote recorded and checked against the bank's confirmed conversion). ESC: an escrow's foreign currency virtual account in `esc_fx_account` beside its local-currency one (RUL-34), so `esc_confirmed_funds` and `esc_bank_position` are per escrow and currency; `esc_escrow.conversion_choice` (`on_deposit` by default, or `at_release`) and `fx_buffer_pct` (RUL-36); trigger `esc.price_currency()` keeps prices in the country's currency until its configuration allows another (Q-32); bank event kinds `conversion_debit` and `conversion_credit`, a currency and the deposit route on `esc_bank_event`; instruction kind `conversion` between an escrow's own two virtual accounts, with `to_currency` and `fx_quote_id`; quotes in `esc_fx_quote` (reference rate and its source, rate, margin, every fee, time, expected amount, accepted by, partner payments to Haily, a Haily margin fixed at zero); the bank's written programme rate in `esc_programme_rate` (Q-33); the bank's confirmed conversions in `esc_fx_conversion`, compared with the quote and the programme margin (FR-ESC-023); daily rate collection in `esc_fx_rate_observation`, `esc_fx_comparison_run` and `esc_fx_comparison_item` (FR-ESC-024). New release blockers: a conversion without an accepted quote, a release short of the price after conversion (FR-ESC-022), a converting refund without a quote; trigger `esc.unused_funds()` keeps an escrow open until money left in either currency is refunded to source (RUL-29). Partner kinds `rate_source` (IF-14) and `transfer_partner` (IF-15); partner deposits may name no client account, so their refunds take the RUL-29 exception path. Settings `fx_hold_buffer_pct`, `fx_comparison_providers`, `fx_comparison_amounts`, `fx_rate_stale_hours`, `fx_quote_valid_minutes` and `fx_delivery_tolerance` (FR-ADM-005). Release staging, context view, module catalogue, sequence 5.3 note, 6.5, 6.8, 6.9, 6.16, new 6.17, endpoints, jobs (`escrow.fx_collect_rates`, `escrow.fx_conversion_check`, `escrow.fx_convert_on_deposit`, `escrow.fx_buffer_watch`, `escrow.unused_funds`; `administration.refresh_fx` takes the day's reference rate), IF-14 and IF-15 in section 9 and new 9.6, 9.1, threat rows (hidden margin, stale or manipulated reference rate, misleading "best rate", short partner delivery), permission rows (10.4), observability alerts (11.6), coverage for RUL-35, RUL-36, FR-ESC-021 to FR-ESC-024, FR-ADM-005, IF-14, IF-15, Q-32 and Q-33; TR-28 to TR-30; TQ-36 to TQ-38; issues I-50 to I-54. | Product and engineering lead (acting) |
| 0.9 | 17 November 2026 | Aligned to 01 v0.19: Face ID or fingerprint for approvals in the two phone apps (FR-ACC-014, `docs/decisions/2026-11-17-biometric-approvals.md`). ADR-13 gains approval keys: an Ed25519 key per person and phone, kept on the phone behind the biometric; a signature over a one-time server challenge is an MFA step-up recorded as `device_biometric`. New tables `acc_approval_key` and `acc_mfa_challenge` (6.4), with database rules; `core_approval.mfa_method` accepts `device_biometric`; `acc_refresh_token` records the step-up method. Endpoints `POST /v1/auth/approval-keys`, `POST /v1/auth/mfa/challenge`, `POST /v1/auth/mfa/step-up` with a signature, `GET` and `DELETE /v1/me/approval-keys`. Section 8.9 biometric row, threat model rows and 10.3 updated: biometric unlock alone is still never a second factor; an approval key after the biometric is. I-31 resolved. The web keeps the authenticator code; WebAuthn passkeys are the later web equivalent. | Product and engineering lead (acting) |
| 0.10 | 17 November 2026 | Aligned to 01 v0.20: SMS codes for clients, the authenticator app for staff (FR-ACC-015, `docs/decisions/2026-11-17-sms-codes-for-clients.md`). ADR-13: a client without an authenticator gets a 6-digit SMS code at sign-in (`mfa-required` with `method: "sms"`) and for a step-up (`POST /v1/auth/mfa/sms`, then `POST /v1/auth/mfa/step-up` with `{method: "sms", code}`), recorded as `mfa_method = 'sms_code'`; codes in `acc_one_time_code` (hash only, 5 minutes, 5 tries, 3 sends in 10 minutes and 10 a day `[TO VERIFY]`), sent through the new SMS provider port (fake adapter; Hubtel or Arkesel placeholders `[TO VERIFY]`). SMS is refused for staff and rights holders in the service, in `core.approvals` and by a trigger on `core_approval`. SMS approvals pause 72 hours after a number change (`acc_person.phone_changed_at`) or a SIM swap reported by the new SIM-swap port (`acc_person.sim_swapped_at`, provider `[TO VERIFY]`). New endpoints `POST /v1/me/phone` and `/v1/me/phone/confirm`; `password-reset/confirm` takes `sms_code`. Approval keys: enrolment may use an SMS code; an account lock no longer revokes them, a new number does. 10.3 updated. | Product and engineering lead (acting) |
| 0.11 | 17 November 2026 | Aligned to 01 v0.21 (decision `docs/decisions/2026-11-17-one-client-account.md`): one Haily account per client per country. New table `esc_client_account` (client, country, bank, the client's one pay-in reference `virtual_account_ref`, status; one per client and country; no balance column). Every `esc_escrow` row gets `account_id`: the `held_funds` rows are the account's free balance (one per currency, sharing the account's pay-in reference, with foreign currencies on `esc_fx_account` under the same reference), every other kind is a commitment with its own sub-ledger reference at the bank. Instruction kinds `commitment_fund` (free balance to a commitment) and `commitment_return` (a cancelled commitment's money kept in the account) with `to_escrow_id`; they pay nobody, so `approval_request_id` is null for them only and the client's own approval with a second factor is required instead (FR-ESC-027, FR-ESC-028). Bank event kinds `commitment_debit` and `commitment_credit`: one bank confirmation gives both legs; `esc_confirmed_funds` counts them per line and gains `account_id`. Triggers: every line belongs to its own client's account in its country; a move only between the free balance and an open commitment of the same account, a return only from a cancelled commitment; a commitment's refund may name a deposit into the same account's free balance (RUL-29); the RUL-05 check is skipped only for the two move kinds. ADR-18 and ADR-26 notes. Endpoints `GET, POST /v1/account`, `GET, POST /v1/account/commitments`, `GET /v1/account/commitments/{id}`, `POST /v1/account/commitments/{id}/keep-in-account`, `GET /v1/accounts`, `GET /v1/accounts/{id}`. Migration `escrow.0004_client_account` creates an account for every existing client and country and links every escrow to it; no bank fact is changed. | Product and engineering lead (acting) |
| 0.12 | 3 December 2026 | Aligned to 01 v0.23 (decision `docs/decisions/2026-12-03-own-set-aside-pots.md`): a client can create a commitment of their own (FR-ESC-029). `esc_escrow` gains kind `own` with `name`, `purpose` and `target_date`; an own commitment needs no asset and its `agreed_amount` is an optional target. New endpoints to create one, add a payee to it and move its money back to the free balance, and for monthly statement PDFs built from bank-confirmed lines (FR-ESC-014). |
| 0.13 | 3 December 2026 | Aligned to 01 v0.24 (decision `docs/decisions/2026-12-03-task-chat.md`): task chat, module CHT. New tables `cht_thread`, `cht_message` and `cht_report`; the block lists live in country configuration (`adm_config_version` kind `chat_lists`). New endpoints for threads, messages, reports and mute; messages reach the apps by push and a websocket while the thread is open. RUL-37 is enforced on the server before a message is stored as sent. |
| 0.14 | 3 December 2026 | Aligned to 01 v0.25 (decision `docs/decisions/2026-12-03-travel-allowance.md`): travel allowances. New tables `pro_fare_band`, `pro_base` and `pro_travel_allowance` in 6.14; expense claim kinds `ride_hailing` and `hired_taxi`, with approval before a hired taxi; `fare_table` configuration kind; endpoints for allowances, bases and the fare table; threat model row extended (FR-PRO-011 to FR-PRO-013, RUL-38). | Product and engineering lead (acting) |
| 0.15 | 4 December 2026 | Endpoint `GET /v1/account/activity`: the client's running statement as lines (FR-ESC-014), built only from confirmed `esc_bank_event` rows on the account's lines, newest first. A move between the free balance and a commitment is one line (its credit leg); misdirected credits are left out (RUL-34). Used by the Money tab's Activity and the app's Statement screen until the monthly PDFs exist. No schema change. | Product and engineering lead (acting) |
| 0.16 | 8 December 2026 | Aligned to 01 v0.29: registration after purchase and land watch (BR-24, BR-25, F-39, F-40, RUL-39, RUL-40, FR-CASE-017, FR-CASE-018, FR-ESC-030, FR-WCH-001 to 008). New module OWN/WCH (`ownership`) with tables `own_registration`, `own_land_watch`, `own_watch_check` and `own_watch_alert` (6.8), its endpoints (7.4) and jobs (7.12). A purchase escrow gains the conditions `indenture_signed` and `originals_with_lawyer` on the main release, the optional `buyer_caveat` (setting `registration.caveat_allowed`), and a held-back share that waits for the registry's acknowledgement by default. Registration starts when the main release is confirmed, so the held-back share cannot wait on itself. Registration and watch cases (`registration`, `watch_search`, `watch_visit`) are driven by the module: their steps do not move the case. A watched plot with a boundary is enrolled in satellite change detection (`geo.monitor_changes`). | Product and engineering lead (acting) |
| 0.17 | 8 December 2026 | `GET /v1/account/activity`: each paid line carries `proof` (`kind` receipt, photos or visit; `label`; `evidence_id`, or null), so lists show what the money did (03 v0.23, UX proposal 9). Looked up from what the payment was for: the institution's receipt on a fee bill, a build stage's photos, a confirmed care visit and its photo, an event supplier's delivery photos or invoice, else the files linked to the subject. Null until the proof exists; opening it goes through the evidence store's own access checks (FR-EVD-003). No schema change. | Product and engineering lead (acting) |
| 0.18 | 9 December 2026 | Monthly statements built (FR-ESC-014, 03 v0.24): `GET /v1/account/statements` returns the holder, reference and bank and, for each month from the account's opening, newest first, `month`, `label`, `complete`, per currency `opening`, `money_in`, `money_out` and `closing`, the number of lines and the PDF once made. `POST /v1/account/statements/{yyyy-mm}/pdf` makes the PDF (201) with `evidence_id` and `sha256`; for a closed month it is made once, stored in the evidence store, linked to subject `account_statement` and registered as an issued document, and the same file is returned after. Months follow the country's time zone. Totals count deposits and conversions in, releases, refunds and conversions out; commitment moves net to zero; misdirected deposits and bank corrections are left out. Only the holder, or staff in the country, may open the PDF. A bad month is 422. No schema change. | Product and engineering lead (acting) |
| 0.19 | 9 December 2026 | Aligned to 01 v0.30 (decision `docs/decisions/2026-12-09-your-currency-from-configuration.md`): FR-ACC-016. `acc_person.display_currency` (3 letters, blank follows where the client lives; the home currency means no guide). Setting `display.residence_currencies` (FR-ADM-005), a JSON map of country of residence to currency, per country or for the platform; the API is the only reader, and the guide price on an order uses it too. `GET /v1/me` adds `display_currency`, `residence_currency`, `guide_currency` (null for none) and `guide_currencies` (those with a published guide against the home currency); `PATCH /v1/me` takes `display_currency` and refuses a currency with no published guide (422). Data export includes it; erasure clears it. A JSON setting may be sent as JSON text. | Product and engineering lead (acting) |
| 0.20 | 9 December 2026 | Aligned to 01 v0.31 (`docs/decisions/2026-12-09-face-id-in-the-browser.md`): in a browser the approval key is a passkey (WebAuthn). `acc_approval_key.platform` may be `web`, `key_alg` `COSE`, with `credential_id`, `rp_id` and `sign_count`. `POST /v1/auth/approval-keys` takes `platform: "web"`, the `challenge` from `POST /v1/auth/mfa/challenge` and the `credential` from `navigator.credentials.create()`; `POST /v1/auth/mfa/step-up` takes `key_id`, `challenge` and the `assertion` from `navigator.credentials.get()`. Platform authenticator, user verification required, origin in `TENMINA_WEBAUTHN_ORIGINS` (default the CORS list) or the API's own host over HTTPS; the `webauthn` library checks registration and assertions. The step-up is recorded as `device_biometric`. | Product and engineering lead (acting) |
| 0.21 | 9 December 2026 | Founder decision `docs/decisions/2026-12-09-name-haily.md` (01 v0.32): the name is Haily. App identifiers `com.haily.client` and `com.haily.field`, links `haily://` and `hailyfield://`, reference prefixes HLY- and HLR-. Names only the code sees stay `tenmina`: the `@tenmina/*` packages, the `api/tenmina` settings package, `TENMINA_*` settings, database and API field names, the `Tenmina-App`, `Tenmina-Signature` and `Tenmina-Export-Id` headers, and signing formats such as `tenmina.evidence.v1`, so evidence sealed earlier still checks. | Founder |
| 0.22 | 9 December 2026 | Aligned to 01 v0.33: satellite change detection (FR-GEO-007). `geo_satellite_image` also stores the built-up and vegetation index of a ring of land around the plot, measured in metres on the ground (`ST_Buffer` on geography) so no country projection is needed. `geo_monitoring_enrolment` gains `last_image`; the baseline stays fixed while nothing is found. `geo_monitoring_alert` gains `plot_change` and `surroundings_change`; its change score is the plot's change less the surroundings' change. New setting `geo.monitoring_surroundings_m` `[100, TO VERIFY]`. The imagery port takes the area (`plot` or `surroundings`) and its polygon. | Product and engineering lead (acting) |
| 0.23 | 10 December 2026 | Land watch follow-ups (06 AL-65): job `ownership.watch_followups`, settings `watch.check_overdue_working_days` and `watch.expiry_notice_days`, `own_watch_check.late_alerted_at`, and `own_land_watch.expiry_listed_for` and `lapse_listed_at` (cleared on each lapse). A visit opened on a watch that has had an alert sets the case's `risk_flag`, so RUL-17 asks for two people (RUL-40). | Product and engineering lead (acting) |
| 0.24 | 10 December 2026 | Aligned to 01 v0.34: FR-WCH-009, the client is reminded before a watch's paid period ends, once at each step of `watch.renewal_reminder_days` (`[30 and 7 days, TO VERIFY]`), by `ownership.watch_followups` (tracked by `own_land_watch.renewal_reminded_for` and `renewal_reminded_days`). The watch detail returns `renewal_due`; the client app and the portal then offer Renew, and a paid renewal runs on from the old end date. | Product and engineering lead (acting) |
| 0.25 | 10 December 2026 | Aligned to 01 v0.35 (`docs/decisions/2026-12-10-land-watch-plans.md`): land watch is a monthly or yearly plan. `own_land_watch.plan`; the fee order's details carry `plan` and `setup` (the setup fee on the first payment only); `orders/pricing.py` prices the plans from `order_catalogue.land_watch`; new endpoint `GET /v1/land-watches/plans`; `POST /v1/land-watches` and `/renew` take `plan`, and a renewal returns the waiting order for the same plan or cancels one for the other. A paid period runs one or twelve months by plan; setting `watch.period_months` removed. Monthly reminders use `watch.monthly_reminder_days`; the AL-65 list of watches ending soon covers yearly plans only. | Product and engineering lead (acting) |

### Release staging of the architecture

Nothing in this document is built in R0. R0 runs on spreadsheets, templates and a payment link.

| Release | Months | Architecture that ships |
|---|---|---|
| R0 | 0-3 | None. Landing page and payment link only |
| R1 | 3-9 | API, portal, back office, PostgreSQL/PostGIS, evidence store, Celery workers, modules ACC, ORD, PAY, CASE, RPT, GEO (overlays, images), ESC (manual bank entry, held funds, payee registry), EVD, NTF, ADM, AUD, ANL, DPR, FEE (payments to institutions, manual upload of invoices and receipts), CTY (country as configuration, `country_id` everywhere, one cell), PRO (professional payments from Haily's operating account: agreements and rate cards, payables for accepted work, payment runs with a bulk payment file, tax per country, remittance advices and statements; in R1 it pays lawyers, surveyors and runners), fund and evidence protection (payee lock with cooling-off, refund to source, official search records, national identity checks for parties, monthly random re-checks; 6.15), release timing and confirmed funds per escrow (release clock, virtual account per escrow, balance check before any release or refund; 6.16), exchange disclosure (deposit routes with recorded quotes, the client's conversion choice and buffer, each quote checked against the bank's confirmed conversion, a daily rate comparison; 6.17), shared kernel. Country 2 runs its manual phase from month 6 with no software |
| R2 | 9-18 | Two store apps on iOS and Android from one React Native codebase (ADR-22): Haily Field for field roles and Haily for clients, family members and tenants (APP), published on the App Store and Google Play (IF-12) with push through APNs and FCM; MOB (with check-in and check-out), BLD, PRJ, LST, RAT, DSP, PTR, CARE, PMG, TSK, INS, PRO payables for inspectors, quantity surveyors and errand agents as BLD, PMG and TSK go live, bank statement file and API adapters, institution portal or file adapters, insurer adapters, satellite monitoring, CTY configuration copying (FR-CTY-004) and, if country 2 passes its gate and its law demands it, a second cell (FR-CTY-002) |
| R3 | 18-36 | EVT, REC, family and stool listings, materials ordering, country 3 configuration and cell if required |

---

## 1. Architecture goals

| ID | Goal | Traces to |
|---|---|---|
| G-01 | Make it impossible for the platform to receive or hold client purchase, construction or project money. | C-01, RUL-01, FR-PAY-005, BO-07 |
| G-02 | Release nothing without recorded evidence and two distinct human approvers. | RUL-03, RUL-05, RUL-06, RUL-09, RUL-11 |
| G-03 | Make evidence and the audit trail tamper-evident from capture to report. | BR-06, FR-EVD-*, FR-MOB-004, FR-AUD-004 |
| G-04 | Work on slow connections and low-end Android phones, and on the iPhones many clients use abroad. | C-08, NFR-PERF-01, NFR-PERF-02, NFR-PERF-05, NFR-STORE-02 |
| G-05 | Add a product line or country by configuration, not code. Country is configuration from R1. | BR-14, NFR-MNT-02, FR-ADM-001, FR-CTY-001, FR-CTY-004, C-13 |
| G-06 | Be small enough for a team of two or three to build and run. | C-07 |
| G-07 | Keep a manual fallback for every external dependency. | AS-02 to AS-07, AS-10, AS-11, AS-14, IF-01 to IF-12 |
| G-08 | Protect personal data under Act 843 and isolate safety data. | C-02, C-09, BR-15, NFR-PRIV-01, NFR-PRIV-02, RUL-17 |
| G-09 | Make it impossible to instruct a release to anyone but a verified institution, supplier, vendor or professional whose bank account is in that name. Never to a relative, never to Haily. | BO-10, RUL-22, RUL-23, RUL-24, RUL-25, FR-ESC-015 |
| G-10 | Run every product line, from land to school fees to care visits, on the one engine: a case template, a condition set, a schedule and the same approvals, evidence store and bank mirror. | BR-17 to BR-22, F-29 to F-35, NFR-MNT-02, decision record |
| G-11 | Pay the professionals Haily contracts only from Haily's own operating account, for accepted work, at a rate fixed before the work starts, so that no code path joins client money and Haily's own payments and no pay depends on a verdict. | BR-23, RUL-26, RUL-27, FR-PRO-001 to FR-PRO-010 |
| G-12 | Make it impossible to divert client money by changing a payee's account or a refund's destination, accept as evidence only what Haily obtained itself from the official source, and re-check a random sample of finished work. | RUL-28 to RUL-32, FR-ESC-016, FR-ESC-017, FR-PAY-008, FR-CASE-016, FR-ACC-013, FR-RPT-012 |

## 2. Architecture decision records

Each record is short. A decision changes only through a new ADR that supersedes it.

### ADR-01 Modular monolith in Django

| Part | Content |
|---|---|
| Context | Small team (C-07). 28 SRS modules in document 01 version 0.3, with heavy cross-module rules (a release depends on reports, disputes, fresh searches and inspections). Strong consistency is needed for money-related state. |
| Decision | One Python 3.12 / Django 5 + Django REST Framework codebase. One Django app per SRS module. One PostgreSQL database. Modules call each other only through a public `services.py` interface and domain events. Import rules are checked in CI with an import-linter contract. |
| Consequences | One deploy unit, one transaction boundary, simple local development. Risk of a "big ball of mud" is managed by the import contracts and table ownership (section 4). A module can be split out later if load demands it. |
| Alternatives rejected | Microservices (too much operations load, distributed transactions around releases). Serverless functions (hard to keep two-person approval and audit consistent). |
| Traces | C-07, NFR-MNT-01, NFR-MNT-02 |

### ADR-02 PostgreSQL 16 with PostGIS 3 as the single system of record

| Part | Content |
|---|---|
| Context | Overlay checks, overlap checks and spatial partner queries need real geometry (FR-GEO-*). Business rules must hold even if application code has a bug. |
| Decision | Amazon RDS for PostgreSQL 16, Multi-AZ, with PostGIS 3. Tables are prefixed by module code (`esc_`, `rpt_`, …). Key rules are enforced again in the database with check constraints, triggers and restricted roles (defence in depth). |
| Consequences | One store to back up and restore. Spatial queries in SQL. Triggers must be tested like code (document 05). |
| Alternatives rejected | Separate spatial service (extra moving part). Document database (weak constraints for money-related state). |
| Traces | BR-04, NFR-PERF-04, NFR-SCL-01, NFR-AVL-02 |

### ADR-03 No money-holding model in the platform

| Part | Content |
|---|---|
| Context | Haily never holds client money (C-01, RUL-01). A design that has a "balance" or "wallet" invites misuse and regulatory risk. |
| Decision | There is no balance, wallet, ledger or pooled-account table. The ESC module is a mirror of what the bank reports. Amounts in ESC are recorded facts from the bank, never computed balances Haily controls. PAY handles only Haily's own fees, and its `purpose` column is limited by a check constraint to fee types. Payment instructions shown to clients come only from the escrow partner's record. The payment provider merchant account is configured for fee products only. |
| Consequences | No code path can take purchase money. Reconciliation of escrow is a matching exercise against bank data, not an accounting system. |
| Alternatives rejected | Haily-held client account (prohibited by C-01). Payment-provider split payouts for purchase money (still moves client money through Haily's merchant account). |
| Traces | C-01, RUL-01, FR-PAY-005, FR-ESC-003, BO-07 |

### ADR-04 Evidence in S3 with Object Lock in compliance mode

| Part | Content |
|---|---|
| Context | Evidence must never be overwritten or silently deleted (FR-EVD-002) and must have two copies in separate locations (NFR-AVL-03). |
| Decision | A dedicated S3 bucket with versioning and Object Lock in compliance mode. Each object gets a retain-until date from its data class (section 6.10). SHA-256 checksums are sent with each upload and checked by S3. Cross-region replication to a second region `[TO VERIFY]` with its own Object Lock. The database stores the hash and metadata; S3 stores the bytes. |
| Consequences | Nobody, including the AWS root user, can delete a locked object before its date. Retention can be extended but never shortened, so periods must be set to the agreed minimum (Q-08). |
| Alternatives rejected | Database blobs (cost and backup size). Governance mode (privileged users can bypass it). |
| Traces | BR-06, FR-EVD-001, FR-EVD-002, NFR-AVL-03 |

### ADR-05 Append-only, hash-chained audit log in PostgreSQL

| Part | Content |
|---|---|
| Context | No application user may edit or delete audit entries (FR-AUD-002). Tampering must be detectable (FR-AUD-004). |
| Decision | `aud_event` is written only through a `SECURITY DEFINER` function in the same transaction as the change. Each row stores the SHA-256 of the previous row's hash plus its own canonical content. The application database role has no UPDATE or DELETE right, and a trigger rejects both. The chain head is anchored hourly to an Object Lock bucket. Audit rows hold IDs and field names, not personal data values, so anonymisation never breaks the chain. |
| Consequences | Serialised writes to the chain (an advisory lock). Throughput is ample for the expected load `[TO VERIFY]` under load test. |
| Alternatives rejected | Separate ledger database (extra service and cost). Logs only in CloudWatch (not queryable by case, no chain). |
| Traces | BR-15, FR-AUD-001 to FR-AUD-004, NFR-AUD-01 |

### ADR-06 Native Android app, offline-first, with device-key signing (replaced by ADR-22)

| Part | Content |
|---|---|
| Status | Replaced by ADR-22 on 7 November 2026, when document 01 v0.6 put both apps on iOS and Android. Kept for history. The offline-first queue, device-key signing and server checks carry over into ADR-22. |
| Context | Contractors use low-end Android phones with patchy signal (C-08, AS-08). Evidence must be camera-only and signed on the device (RUL-08, FR-MOB-004). |
| Decision | Kotlin and Jetpack Compose. CameraX for capture. Room for the local queue. WorkManager for background upload. An ECDSA P-256 key generated in Android Keystore (hardware-backed where available) signs each item. No iPhone app before R2 data (Q-09). |
| Consequences | Full control of camera, keystore and background work. A second platform later means a second app. |
| Alternatives rejected | Progressive web app (no reliable background upload, no keystore, gallery cannot be fully blocked). Cross-platform frameworks (extra layer over camera and keystore, larger install size against NFR-PERF-05). |
| Traces | RUL-08, FR-MOB-001 to FR-MOB-011, NFR-PERF-05 |

### ADR-07 Two Next.js apps over one API

| Part | Content |
|---|---|
| Context | Listings must be indexable and fast on 3G (FR-LST-010). Staff need a dense, secure back office. |
| Decision | One TypeScript monorepo with two Next.js apps: `portal` (clients, sellers, developers, public listings, server-side rendered) and `backoffice` (staff, professionals, administrators). Both call the same `/v1` API. Shared UI library and generated API client from the OpenAPI document. From R2 the same monorepo holds the two React Native apps (ADR-22), which share the API client, types and validation packages with the web apps. |
| Consequences | Separate hostnames allow separate WAF rules, cookie scopes and content security policies. Two builds to maintain. |
| Alternatives rejected | Django templates (weaker phone-first interactivity). One app for all users (larger attack surface on the public site). |
| Traces | NFR-PERF-01, NFR-PERF-02, NFR-A11Y-01, FR-LST-010 |

### ADR-08 Celery and Redis for background work, with a transactional outbox

| Part | Content |
|---|---|
| Context | Overlay checks, PDF rendering, notifications, scans and bank dispatch must not block requests. Events must not be lost if a worker crashes. |
| Decision | Celery workers and Celery beat with Redis 7 (ElastiCache) as broker and cache. Domain events are written to `core_outbox_event` in the same transaction as the change. A relay task publishes them. Consumers record processed event IDs and are idempotent. |
| Consequences | At-least-once delivery. Every task must be safe to run twice. |
| Alternatives rejected | Managed queue services (fine, but a second broker to learn). Synchronous calls (latency and failure coupling). |
| Traces | NFR-PERF-03, NFR-PERF-04, NFR-OBS-01 |

### ADR-09 AWS af-south-1 as working primary region

| Part | Content |
|---|---|
| Context | Data location under Act 843 is unresolved (C-09, Q-07, NFR-PRIV-01). AWS has no Ghana region. |
| Decision | Working assumption: primary region af-south-1 (Cape Town) `[TO VERIFY]` pending Q-07. Backups copied to a second region `[TO VERIFY]`. All infrastructure is in Terraform with region as a variable, so a move is a redeploy and data migration, not a redesign. Every data location is recorded in `dpr_data_location`. |
| Consequences | If the ruling requires hosting in Ghana, an in-country provider or colocation is needed (TR-01). |
| Alternatives rejected | Hosting in Europe (lower cost, but further from users and not yet accepted by the regulator `[TO VERIFY]`). Self-hosting in Accra now (operations load against C-07). |
| Traces | C-09, NFR-PRIV-01, FR-CTY-002 |

### ADR-10 Ports and adapters for integrations, manual path always present

| Part | Content |
|---|---|
| Context | Bank, payment, identity, map and messaging partners are not chosen (Q-01 to Q-03). Some may never offer APIs (AS-03, AS-07). |
| Decision | Each integration is a port (Python protocol) with one or more adapters: `manual`, `file` and `api`. The manual adapter always exists and needs an attached proof document. The active adapter is chosen per partner and country in ADM. |
| Consequences | Features ship before a partner API exists. Switching vendors touches one adapter. |
| Alternatives rejected | Direct vendor SDK calls inside modules (lock-in, untestable). |
| Traces | IF-01 to IF-09, AS-02 to AS-07, NFR-MNT-02 |

### ADR-11 Configuration as versioned, immutable data

| Part | Content |
|---|---|
| Context | Templates, condition sets, milestone schedules, prices, legal texts and country packs change over time, but a case must always show the version it used. |
| Decision | `adm_config_version` stores each configuration item as JSON with a schema, a content hash and a state (draft, published, retired). Published versions never change. Cases, reports, escrows and projects store the exact version ID used. The scope statement is a locked text version that needs two administrators and recorded lawyer and insurer approval (FR-ADM-004). |
| Consequences | No code change for a new line or country (NFR-MNT-02). JSON schemas must be versioned too. |
| Alternatives rejected | Hard-coded templates (P-14 frustration). Mutable configuration rows (old cases would change). |
| Traces | FR-ADM-001 to FR-ADM-005, FR-CASE-001, FR-RPT-001, FR-RPT-004, FR-CTY-001, RUL-04 |

### ADR-12 One approval component for every two-person rule

| Part | Content |
|---|---|
| Context | Two-person approval appears in report release (RUL-03), escrow release and cancellation (RUL-05, FR-ESC-013), refunds (FR-PAY-004), scope-text change (FR-ADM-004) and bulk export (FR-DPR-005). |
| Decision | A shared `core_approval_request` and `core_approval` pair. The database rejects a second approval from the same person and an approval from the person who prepared the request. Approvals need a fresh MFA step-up (within 5 minutes, assumption). Each subject type declares the roles each approval slot needs. |
| Consequences | One tested implementation. Approver names are recorded for the bank instruction (FR-ESC-008). |
| Alternatives rejected | Per-module approval code (inconsistent, harder to test against RUL-05). |
| Traces | RUL-03, RUL-05, RUL-11, FR-ESC-007, FR-RPT-006, FR-DPR-005, FR-ADM-004 |

### ADR-13 Authentication by channel

| Part | Content |
|---|---|
| Context | Four front ends with different risk (C1 in document 01). |
| Decision | Web apps: server-side sessions in HttpOnly, Secure, SameSite=Lax cookies scoped per app hostname, with CSRF tokens. Clients sign in with email or phone and a password or one-time code. Staff, professionals and approvers must use TOTP or WebAuthn. Mobile: short-lived JWT access tokens (10 minutes, assumption) and rotating refresh tokens with reuse detection. Partner API: OAuth 2.0 client credentials with per-partner scopes and rate limits. Passwords hashed with Argon2id. **Approval keys (version 0.9, FR-ACC-014):** in the two phone apps a person with TOTP may register one Ed25519 key per phone (`acc_approval_key`), with a TOTP code entered then or in the last 5 minutes. The private key stays on the phone in the keychain or keystore, readable only after Face ID or a fingerprint where the platform allows (`requireAuthentication` in store builds; in Expo Go the app asks for the biometric first). For a step-up the app takes a random challenge (`acc_mfa_challenge`, 2 minutes, single use, spent even when the signature fails), signs `tenmina-step-up:v1:` plus the challenge, and posts it to the step-up endpoint. A valid signature sets `mfa_at` on the token, exactly as a code does, with `mfa_method = 'device_biometric'`; every approval records the method in `core_approval.mfa_method` and, for the client's own approval, in the subject's `client_approval_method`. Keys are revoked by the person, and all at once on a password reset, a suspension, an account closure, a new mobile number or MFA switched off; not on an account lock, which anyone who knows an email address could cause (version 0.10). The server never holds biometric data (ADR-25). **Passkeys in a browser (version 0.20, 01 v0.31):** when the client app runs in a browser, the approval key is a WebAuthn passkey on that device (platform authenticator, user verification required, `attestation: none`). `acc_approval_key` keeps its COSE public key (`key_alg = 'COSE'`), `credential_id`, `rp_id` (the host it was made on) and `sign_count`. Registration and each step-up sign a challenge from `acc_mfa_challenge`, checked with the `webauthn` library against an allowed origin (`TENMINA_WEBAUTHN_ORIGINS`, default the CORS list, or the API's own host over HTTPS when it serves the app). A passkey may be synced by the device's keychain to the person's other devices; each still verifies the person. **SMS codes for clients (version 0.10, FR-ACC-015):** a client (CL, FM, TN; a representative holds CL) with a confirmed mobile number and no authenticator gets a 6-digit code by SMS as the second factor. At sign-in `/v1/auth/login` and `/v1/auth/token` answer `mfa-required` with `method: "sms"`, `sent_to` (masked) and `expires_in`, and send the code; posting again with `code` signs in, posting again without one sends a new code. For an approval, `POST /v1/auth/mfa/sms` sends a code and `POST /v1/auth/mfa/step-up` with `{method: "sms", code}` sets `mfa_at` with `mfa_method = 'sms_code'`. Codes live in `acc_one_time_code` (purposes `mfa_login`, `mfa_step_up`, `phone_change`; SHA-256 hash only, 5 minutes, single use, 5 tries, then a new code; 3 sends in 10 minutes and 10 a day per person `[TO VERIFY]`) and go out through the notifications SMS provider port (`sms`: a fake adapter writing to the API log; `HubtelSms` and `ArkeselSms` placeholders `[TO VERIFY]`), with the content policy and "Do not share this code. Haily will never call you for it."; the delivery log keeps the text with the code hidden. An SMS code is accepted only at the step-up endpoint, never in an action's `code` field, so every wrong try counts. SMS approvals (sending, step-up and approval-key enrolment by SMS) pause for 72 hours after `acc_person.phone_changed_at` or after a SIM swap the SIM-swap port reports (`acc_person.sim_swapped_at`; fake adapter now, provider `[TO VERIFY]`); `GET /v1/me` shows `second_factor`, `phone_masked` and `sms_pause`. A client signing in with a phone one-time code instead of a password is refused (`password-required`), and a password reset needs the email code and an SMS code, so a stolen SIM alone never takes an account. Staff, professionals and anyone holding RR or PY are refused SMS (`sms-not-allowed`), in the service, in `core.approvals.decide` and by the trigger `acc_no_sms_for_staff` on `core_approval`. |
| Consequences | Three token types to test. Tokens never stored in browser local storage. Three step-up methods behind one freshness rule: approvals do not care how the step-up was made, only that it is fresh and recorded. An approval key proves this phone plus a biometric on it; enrolling one needs a code (authenticator or SMS), so a stolen password alone never yields an approval. SMS codes are weaker (SIM swap): they are for clients only, pause after a number change or a reported swap, and two staff on authenticators still approve every release; a payee change keeps its cooling-off (RUL-28). |
| Alternatives rejected | JWT in browser storage (theft by script injection). External identity platform (cost and data location questions) `[TO VERIFY]` if needed later. Biometric unlock alone as the second factor (proves nothing to the server). Platform passkeys in the apps for now (need a native module and associated domains that Expo Go cannot run; revisit with WebAuthn on the web). |
| Traces | FR-ACC-001 to FR-ACC-003, FR-ACC-009, FR-ACC-014, FR-ACC-015, FR-APP-003, NFR-SEC-02, FR-PTR-004 |

### ADR-14 Multi-country by configuration, with regional cells when law demands

Status: superseded by ADR-16 in version 0.2. Kept for history; the `country_code` column it names became `country_id`.

| Part | Content |
|---|---|
| Context | Nigeria pilot in R3 (BR-14). Each country may require its data at home (FR-CTY-002). |
| Decision | Every country-scoped row carries `country_code`. Country packs (templates, scope text, layers, currency, licence bodies, partners) are configuration. If a country's law requires local hosting, the same code is deployed as a separate regional cell with its own database; a thin directory service routes users by country. |
| Consequences | One codebase. Cross-country analytics use aggregated, anonymised extracts only. |
| Alternatives rejected | Separate code fork per country (breaks "one engine"). |
| Traces | BR-14, FR-CTY-001 to FR-CTY-003, NFR-MNT-02 |

### ADR-15 Deterministic PDFs with WeasyPrint and stored SHA-256

| Part | Content |
|---|---|
| Context | Clients and third parties must be able to check a report PDF against Haily's record (FR-RPT-008). |
| Decision | Reports render from HTML templates with WeasyPrint in a worker, with fonts and images embedded and the render timestamp fixed to the release time. The SHA-256 of the exact bytes is stored in `rpt_report.pdf_sha256` and printed on a public check page, not inside the PDF itself. Released PDFs are stored in the Object Lock bucket. |
| Consequences | A re-render is never used for verification; only the stored bytes count. |
| Alternatives rejected | Headless browser rendering (heavier container). Hash printed inside the PDF (circular). |
| Traces | FR-RPT-007, FR-RPT-008, FR-RPT-010, BR-06 |

### ADR-16 Country as configuration from R1, with cells only where law demands

| Part | Content |
|---|---|
| Context | Document 01 version 0.3 moves country configuration to R1 (FR-CTY-001, BR-14, NFR-MNT-02) and opens a second country's manual phase at month 6, with its software from month 12 if its gate passes (AS-13, C-13). A new country must open by copying and editing configuration (FR-CTY-004). Some countries may require data to stay in the country or region (FR-CTY-002, C-09). ADR-14 assumed a Nigeria pilot in R3. |
| Decision | Supersedes ADR-14. Every tenant-scoped table carries `country_id` from the first migration, with row-level security for country-scoped staff. A country is a row in `cty_country` plus a versioned, immutable `cty_country_config` (templates, scope statement, overlay layers, currency, partners, licence bodies, legal texts, holiday calendar, errand catalogue, data location). A new country starts as a copy of another country's published configuration, then edits and publishes with two administrators. Deployment is in cells: one cell is one full stack (database, buckets, workers) in one region and one AWS account. Ghana is the first cell. A new country joins an existing cell unless its data location rule needs a new one; then the same Terraform root is applied in the compliant region or account and a small directory routes sign-ins and references to the right cell (section 6.9). |
| Consequences | No code changes for a country other than new integrations. A country in a shared cell costs configuration only; a country in its own cell roughly doubles infrastructure cost (assumption, 11.7) and operations load (TR-11). Cross-cell views use anonymised aggregates only. A client with activity in two cells has one account per cell, linked by sign-in `[TO VERIFY]` (TQ-13). |
| Alternatives rejected | Separate code fork per country (breaks G-10). One global database with per-country schemas (does not satisfy an in-country hosting rule). Full cell per country from day one (cost and operations load against C-07). |
| Traces | BR-14, FR-CTY-001 to FR-CTY-004, NFR-MNT-02, C-09, C-13, AS-13, Q-15 |

### ADR-17 Verified payee registry; every release names a verified payee

| Part | Content |
|---|---|
| Context | RUL-22 applies to every line: money is released only to a verified payee with a bank account in that payee's name (an institution, supplier, vendor, professional, or the seller or developer named in a purchase escrow), never as cash to a relative or to the client's representative. FR-ESC-015 blocks any release where the account name does not match. Payee records today are scattered: `esc_party`, `prj_supplier`, `bld_panel_member`, the new institutions, carers, agencies, insurers and vendors. |
| Decision | One table `esc_payee` holds every party that can receive money, with its kind, the verified legal name from a registration or identity document, the bank account name and number from the bank's own record, a computed `name_match`, a `verification_status`, and the two staff who verified it (FR-ADM-003 second-person check). Every `esc_release_instruction` has a `payee_id`. A database trigger rejects approval or dispatch unless the payee is `verified`, `name_match` is `matched`, the payee's kind is allowed for the instruction's subject, and the payee is not the client, a family member of the client or the client's representative. Any change to the payee's bank details resets verification and withdraws open approvals. Name matching is a normalised exact match (upper case, punctuation removed, common suffixes such as LTD and LIMITED removed); no user can override a mismatch (FR-ESC-015), only replace the evidence. |
| Consequences | One tested implementation of RUL-22 for every line, with RUL-21 and RUL-25 as special cases. The bank account name comes from the bank's name check where offered `[TO VERIFY]` (TQ-14), otherwise from a bank letter checked by a second staff member (FR-ESC-015, 9.2). Land sellers and developers are payees under RUL-22 and are verified through the report's identity and authority checks. |
| Alternatives rejected | Payee details on each line's own table (five implementations of one rule). A reviewer override for near matches (defeats the rule; a legitimate name difference is fixed by new evidence). |
| Traces | RUL-21, RUL-22, RUL-25, FR-ESC-015, FR-FEE-001, FR-FEE-003, FR-TSK-003, FR-PMG-005, FR-INS-002, FR-EVT-001, FR-ADM-003, BO-10 |

### ADR-18 Held funds as a mirror of the bank, never a ledger

| Part | Content |
|---|---|
| Context | FR-ESC-014 asks for a held amount from which several small releases are made over time, with a running statement to the client, for institution payments, care visits and errands. FR-FEE-007 asks for a statement per family member. ADR-03 forbids any balance, wallet or ledger that Haily controls. |
| Decision | Extends ADR-03. A held-funds escrow (`esc_escrow.kind = 'held_funds'`) is still a mirror. It stores no amount that Haily computes and keeps. The figure shown as "held at the bank" is a view, `esc_held_statement`, derived at read time from bank-confirmed deposits minus bank-confirmed releases, with approved instructions not yet confirmed shown separately as "instructed, awaiting the bank". A trigger refuses an instruction whose amount exceeds that derived figure, so Haily never instructs more than the bank has reported holding. The running statement is the ordered list of bank events and instructions for the escrow, filterable by family member, institution or errand. Reconciliation against the bank's statement is daily (FR-ESC-011) and any difference is a reviewer item. Whether the bank holds each client's funds in a named sub-account or in one trust account with client references was the bank's design `[TO VERIFY]` (TQ-15); from 01 v0.13 RUL-34 sets one programme escrow account per currency and country with a virtual account number or reference per held amount, and ADR-26 applies the same derived figure to every escrow kind. |
| Consequences | The CI schema test that fails on any column named like `%balance%` or `%wallet%` stays. Document 01 version 0.4 says "amount held at the bank" in FR-ESC-014 and FR-FEE-007, which matches this design (I-17, resolved). |
| Alternatives rejected | A stored running balance updated by application code (a Haily ledger of client money, against C-01). Per-payment escrows for every school term (too many bank accounts and deposits for small sums). |
| Traces | C-01, RUL-01, FR-ESC-014, FR-ESC-010, FR-FEE-007, FR-CARE-004, FR-TSK-002 |
| Note (01 v0.20) | Since the decision of 17 November 2026 the held-funds escrow is the free balance of the client's one Haily account (`esc_client_account`, FR-ESC-025). Every deposit lands there, and the client sets money aside from it for commitments (FR-ESC-027). It is still a mirror: the account's balance is the sum of its lines' derived figures, and no column stores it. |

### ADR-19 One field app for every field role, with check-in and check-out

| Part | Content |
|---|---|
| Context | Document 01 version 0.3 renames the milestone app the field app and adds carers and errand agents to its users (C1, P-17, FR-MOB-010, FR-MOB-012). Care visits need a geotagged check-in and check-out at a registered address (RUL-23, FR-CARE-003). Inspections of managed properties need the same (FR-PMG-006). |
| Decision | Extends ADR-06, now replaced by ADR-22. The same field app, Haily Field, on iOS and Android, serves contractors, inspectors, runners, surveyors, carers and errand agents. The user's assignments decide which screens appear. A check-in or check-out is a signed manifest item of kind `checkin` or `checkout` with position and time, stored in `mob_checkin` and verified like evidence (distance from the registered address against `adm_setting` `checkin_radius_m`, default 100 m, assumption). Plan items, readings and concerns are form items in the same signed, offline queue. The app never shows a family member's confirmation code (ADR-20). Between check-in and check-out the app does not track location; it records position only at capture events (NFR-PRIV-02). |
| Consequences | One field app to build and release on both stores. Screens grow with roles; the install size target in NFR-PERF-05 still applies. Carers on low-end phones get the same `software_key` flag as contractors (TR-04). |
| Alternatives rejected | A separate care app (second codebase, against C-07). Browser check-in (no camera-only guarantee, weaker position evidence, no offline queue). |
| Traces | FR-MOB-001, FR-MOB-010, FR-MOB-012, FR-CARE-003, FR-CARE-006, FR-TSK-003, RUL-23, NFR-PERF-05 |

### ADR-20 Family confirmation out of band

| Part | Content |
|---|---|
| Context | A carer is paid only for visits confirmed by the family (RUL-23, FR-CARE-004). If the confirmation passed through the carer's phone, the carer could confirm their own visit. Many family members at home have a basic phone and no app. |
| Decision | At check-out the server sends a one-time code and a one-tap link to the registered channel (SMS, WhatsApp or app) of a family member the client named as a confirmer. The code never appears in the carer's app. The family member taps the link, replies with the code or confirms by phone to Haily staff, who record the call. Codes are 6 digits, live 24 hours, allow 5 tries and are stored hashed (assumptions). A visit left unconfirmed for 24 hours alerts the client and Haily (FR-CARE-005). A family member with no phone of their own is handled by a staff call plus a monthly sample check `[TO VERIFY]` (TQ-16). The same mechanism confirms deliveries for events (FR-EVT-002). |
| Consequences | One more SMS or WhatsApp message per visit (cost in 11.7). Confirmation by call relies on a staff member, so those visits are sampled for a second check. |
| Alternatives rejected | A code shown in the carer's app for the family to read back (the carer sees it). A signature on the carer's phone (not independent). Silent approval after a timeout (RUL-11: silence is never approval). |
| Traces | RUL-23, RUL-11, FR-CARE-004, FR-CARE-005, FR-EVT-002, FR-NTF-004 |

### ADR-21 Thin line modules over the shared engine

| Part | Content |
|---|---|
| Context | Six new lines (FEE, CARE, PMG, TSK, INS, EVT) each need verification of people or an asset, money held at the bank, release against evidence, two-person approval, notifications and audit. The decision record says a new line is a new case template, condition set and schedule, not new software. |
| Decision | Each line module owns only its own entities (invoices, visits, tenancies, errands, policies, vendors) and the rules specific to them. Verification of an institution, a property or a vendor runs as a `case_case` from a case template for that line. Money runs through ESC (`held_funds`, `repair` or `event` escrows and the shared `esc_release_instruction` with its payee check). Evidence runs through EVD and MOB. Approvals run through `core_approval_request`. A line module never writes to ESC tables; it calls `escrow.services` and reacts to `release.confirmed`. |
| Consequences | A seventh line (relocation, vehicles, investing partners in R3) is a module of three or four tables. Rules in ESC are tested once. Line modules stay small enough for the team in C-07. |
| Alternatives rejected | A separate payment path per line (five copies of RUL-05, RUL-11 and RUL-22). A generic "job" table for all lines (loses the specific constraints such as RUL-23 and RUL-24). |
| Traces | G-10, NFR-MNT-02, BR-17 to BR-22, FR-ESC-010, FR-ESC-014, principle 5 in 01 B2 |

### ADR-22 Two store apps from one React Native codebase

| Part | Content |
|---|---|
| Status | Accepted 7 November 2026 (01 v0.6 and the follow-up decision in `docs/decisions/2026-11-01-diaspora-platform.md`). Replaces ADR-06. |
| Context | The founder decided that Haily's mobile apps are published on the Apple App Store and Google Play (C-14, IF-12). Two apps ship in R2: **Haily**, the client app for clients, family members and tenants (F-36, FR-APP-001 to FR-APP-006), and **Haily Field**, the field app for contractors, inspectors, surveyors, runners, carers and errand agents (F-15, FR-MOB-001 to FR-MOB-012). Many contractors use low-end Android phones; many clients abroad use iPhones (C-08). AS-08 is retired. The team is small (C-07) and adds one mobile developer in R2. Evidence must stay camera-only and be signed with a hardware-backed key that the server can attest (RUL-08, FR-MOB-002, FR-MOB-004). |
| Decision | One React Native codebase in TypeScript, in the same monorepo as the Next.js apps (ADR-07), with two app targets: `apps/client` (Haily) and `apps/field` (Haily Field). Each target has its own bundle ID, store listing, permission set and signing identity. Packages shared with the web apps: the API client generated from the OpenAPI document, domain types and validation schemas (package names `[TO VERIFY]`). Packages shared by the two apps: offline queue, design tokens, translation files and platform-adapted components. Native modules, one implementation per platform, cover what must not depend on a JavaScript layer: camera-only capture, hardware-backed signing (ECDSA P-256 in Android Keystore with StrongBox or TEE, and in the iOS Secure Enclave), attestation (Android key attestation and Play Integrity; App Attest on iOS) and background upload (WorkManager on Android; background `URLSession` tasks on iOS). The Hermes engine and the New Architecture are used (versions `[TO VERIFY]`). Minimum OS is Android 8.0 and iOS 15 (01 C3, `[TO VERIFY]`), reviewed under NFR-STORE-02. Section 8 has the detail. |
| Consequences | One team and one codebase serve both platforms and both apps. Screens and app logic are written once. Native module work is needed on each platform for camera, keystore and Secure Enclave signing, attestation and background upload; the mobile developer must be comfortable in both platforms' native code, and spikes run before R2 feature work (document 04). Performance on 2 GB Android phones must be proven early: cold start under 3 seconds and download under 30 MB (NFR-PERF-05, TR-16). iOS limits background work, so the queue design must accept that iOS decides when uploads run (TR-17). Store review becomes part of every release (C-14, document 06). Two apps mean two store listings, two privacy labels and two Data safety forms to keep in step with the data catalogue (NFR-STORE-01). |
| Alternatives rejected | Two native codebases, one per platform: doubles mobile work or halves speed, against C-07, and shares no code with the web apps. Flutter: one codebase too, with the same native module work, but it shares no types, API client or validation with the TypeScript web apps and adds a second language for the team. Progressive web app only: no reliable background upload on iOS, no hardware-backed signing key with attestation on iOS, the photo gallery cannot be fully blocked, and it is not in the stores, against C-14. Keeping ADR-06 and adding an iPhone app later: two codebases and two release trains. |
| Traces | C-07, C-08, C-14, IF-12, F-15, F-36, RUL-08, FR-MOB-001 to FR-MOB-012, FR-APP-001 to FR-APP-006, NFR-PERF-05, NFR-A11Y-01, NFR-STORE-01, NFR-STORE-02 |

### ADR-23 Professional payments as a separate module on Haily's own account

| Part | Content |
|---|---|
| Status | Accepted 11 November 2026 (01 v0.8). |
| Context | BR-23 makes Haily pay the lawyers, surveyors, runners, inspectors, quantity surveyors and errand agents it contracts, accurately, on time and with tax handled as each country requires. RUL-27 says Haily pays them from its own operating account, out of fee income, and that client money held at the bank pays only the client's own payees, with no path between the two. RUL-26 says pay never depends on the verdict or outcome of the work. ESC already moves client money only by bank instruction from escrow and held funds (ADR-03, ADR-17, ADR-18). Until v0.8 professionals were paid by hand outside the platform. |
| Decision | A separate module PRO (`profpay`) holds agreements, versioned rate cards, payables, expense claims, payment runs and their lines, remittance advices and yearly statements (6.14). (1) Money source: a payment run debits only an `adm_partner` of kind `operating_bank` or `operating_mobile_money`, Haily's own account. PRO has no foreign key to, and no import of, any escrow, held-funds, release-instruction, bank-event, standing-approval or statement table or service. The one shared record is the verified payee registry `esc_payee`, read through a payee-only selector, with a new kind `contracted_professional` that only PRO may pay and that `esc.payee_kind_for_subject()` maps to no release subject. (2) Pay independent of results: a payable is created only from a `work.accepted` event whose schema carries the work item, the professional, the unit and the dates, never a verdict, outcome or risk field. The rate comes from the rate card in force when the work was assigned, before any result existed. A rate card has one flat amount per unit and a scope key from a fixed list of things known at assignment; no column can hold a result or a rule. (3) Two people: a run is prepared by one staff member and approved by a different one with payment rights, through `core_approval_request` (subject `pro_payment_run`) with MFA step-up. Rate card versions and expense exceptions use the same table. (4) Bank channel: R1 produces a bulk payment file in the format of Haily's operating bank or mobile money provider (Q-26, TQ-27). A named staff member uploads it in the bank's own portal, under the bank's own dual authorisation where offered `[TO VERIFY]`. The confirmation file is imported for reconciliation. No bank API is needed in R1. |
| Consequences | Professionals see their jobs, payables, expenses and statements (7.4). Each case's cost record fills from accepted payables and expenses (FR-PRO-010). Withholding tax and other deductions come from the country configuration, so a new country is configuration (G-05); the rules themselves wait for Q-25. A runner can now be a payee, but only of kind `contracted_professional`, which no release instruction can name, so the rule that a runner is never paid client money (FR-FEE-006) still holds. The operating account's credentials are separate from release instruction keys (10.5, document 06). |
| Alternatives rejected | Paying professionals from escrow or held funds as a cost of the case (breaks RUL-27 and C-01). A Haily ledger of what each professional is owed, settled later (a second money system with no bank mirror; payables tied to accepted work and bank-confirmed runs replace it). A rate table keyed by verdict or outcome, or a free-form rate rule (breaks RUL-26). One-person runs with the bank's dual control as the only check (the platform could not show who approved). |
| Traces | BR-23, F-37, RUL-26, RUL-27, RUL-22, RUL-38, FR-PRO-001 to FR-PRO-013, FR-TSK-002, FR-TSK-003, FR-CASE-011, Q-25, Q-26 |

### ADR-24 Payee lock with cooling-off, and refund to source

| Part | Content |
|---|---|
| Status | Accepted 12 November 2026 (01 v0.12). Extends ADR-17. |
| Context | The commonest way to steal escrowed money is not to break an approval but to change where it goes: a message, email or call with "new bank details" for the seller or an institution, or an insider who edits an account (RUL-28). ADR-17 lets a payee's bank details change, resets verification and withdraws open approvals, but then a second verification lets money flow at once. Refunds on cancellation had no payee at all (`payee_id` null for `cancel_refund`), so a request to "refund to this other account" was only a matter of approvals (RUL-29). Whether Haily may act as condition monitor without a payments licence, and whether the bank must be the escrow agent under a three-party agreement, is open (Q-28). |
| Decision | (1) Lock: the payees an escrow may pay, and the account version of each, are written to `esc_escrow_payee` when the escrow is agreed (for held funds, when the client first approves a payment to that payee). A release to a payee whose current `account_version` is not locked on that escrow is refused by `esc.release_blockers()`. (2) Change: a new account or a new payee goes only through `esc_payee_change`: started by the payee signed in, or by staff who met the payee, never from a message, email or call; the account name from the bank's name check or a bank letter checked by a second person; a fresh national identity check of the payee (ADR-25); the client's approval first; then two staff with release rights. `esc.apply_payee_change()`, the only code that can write account columns, raises `account_version`, sets `cooling_off_until` to now plus `payee_cooling_off_hours` (72, `[TO VERIFY]`), withdraws open approvals and sends the client a notice on a second channel with a stop link. No release to the new account until the cooling-off ends; no setting or role can shorten one in progress. (3) Refund to source: every `deposit` bank event records the source account from the bank's confirmation (FR-ESC-017). A `cancel_refund` instruction names the deposit it refunds and goes to that account. A different account needs a `refund_destination` change: an account in the client's own name, a fresh identity check of the client, the client's approval, two staff and the same cooling-off. (4) Fees: PAY refunds only through the payment provider to the original payment method; `pay_refund` has no destination column (FR-PAY-008). |
| Consequences | A legitimate change of bank details delays payment by the cooling-off period (TR-24). One payee serving many clients (an institution, an agency) needs each client's approval for their own escrow before a release to the new account (I-42). Deposits whose source account the bank does not report can be refunded only through the exception path (I-41, TQ-31). Whether the bank also enforces the lock and refund to source on its side depends on the legal structure in Q-28 (TQ-34). |
| Alternatives rejected | Re-verification alone, as in ADR-17 (a fraudster who passes the account-name check is paid the same day). A reviewer override of the cooling-off for urgent completions (the override becomes the attack). Refunds to any account in the client's name without a fresh identity check (account takeover of the client becomes refund theft). |
| Traces | RUL-28, RUL-29, RUL-22, RUL-05, RUL-11, FR-ESC-016, FR-ESC-017, FR-ESC-013, FR-ESC-015, FR-PAY-008, FR-ACC-013, Q-28 |

### ADR-25 Evidence from the source: official channels, national identity checks and random re-checks

| Part | Content |
|---|---|
| Status | Accepted 12 November 2026 (01 v0.12). |
| Context | Three kinds of evidence could be faked by the people around a deal: a search result carried back from the registry by a runner, seller or agent (RUL-30); an identity shown by a photocopy of a card (RUL-31); and a report or condition passed on weak evidence by people who agree to look away (RUL-32). Until v0.12 the IF-09 manual adapter was a runner task with the result uploaded as evidence, and the IF-03 fallback was a staff document check. |
| Decision | (1) Official searches: CASE records each search in `case_search_request`: the registry partner, Haily's own registry account, the channel, the staff member who submitted it, the registry's reference and the result as received. Only Haily staff (case managers and reviewers) may submit, receive or confirm a search, and only they may link evidence of kind `official_search_result`; a database trigger refuses the link from anyone else, and a search task cannot be closed without a usable request. Where the registry has no remote channel, a staff member confirms the result with the registry before use. (2) Identity: ACC checks every seller, grantor, consenting party, signatory and individual payee against the national identity system through IF-03 (`acc_national_id_check`). It stores the result, the reference and the time, never a photo, fingerprint or other biometric data. No endpoint accepts a card image for this check. While the service is down the dependent step pauses; there is no fallback to a document check. (3) Re-checks: each month RPT draws a random sample of `recheck_sample_pct` (5, `[TO VERIFY]`) of last month's released reports and closed release conditions, with the seed and the population hash recorded, and assigns each to a licensed professional with no link to the case, checked in the database. The original team is not told. A failed re-check opens an `rpt_incident`; ESC freezes releases on affected open escrows until it closes. |
| Consequences | Searches need staff time at the portal and, for some offices, at the registry (TR-23, TQ-33). Reports and payee verifications wait on the national identity service (TR-22, TQ-32). Re-checkers are paid under PRO at a flat rate per re-check, whatever the result (RUL-26). Re-checks need a pool of professionals with no link to each case (TR-25). |
| Alternatives rejected | Accept a runner's copy and spot-check it later (the forged result is already in a released report). Staff look at the card and a selfie (a good forgery passes, and the images are biometric data). Re-checks chosen by staff (a colluding reviewer chooses around their own cases). |
| Traces | RUL-30, RUL-31, RUL-32, RUL-26, FR-CASE-016, FR-CASE-014, FR-ACC-013, FR-RPT-012, FR-RPT-010, IF-03, IF-09, BR-02, BR-05, BR-06 |

### ADR-26 Confirmed funds per escrow, and release without a waiting period

| Part | Content |
|---|---|
| Status | Accepted 12 November 2026 (01 v0.13). Extends ADR-03 and ADR-18. |
| Context | RUL-34 puts all escrow money for the programme in the partner bank's escrow account, one per currency and country, held by the bank as escrow agent, with a virtual account number or unique reference and its own balance for each escrow and held amount. A release or refund may draw only on that escrow's own confirmed balance (FR-ESC-019). Until v0.13 only held-funds escrows had a derived figure and a check against it (ADR-18); a purchase or construction escrow relied on the bank to refuse an overdraw. RUL-33 says the instruction goes to the bank the working day the last approval is recorded, with no waiting period, and FR-ESC-018 asks for a release clock and alerts against NFR-PERF-06. FR-ESC-020 (Could) allows a held-back share released on its own later condition. What the bank can offer is open (Q-29, TQ-15, TQ-35); the legal basis is Q-28. |
| Decision | (1) Accounts: `esc_programme_account` records each programme escrow account (bank, country, currency, held by the bank as escrow agent, never a Haily account), and each escrow records its programme account and its `virtual_account_ref` when it is agreed. A pilot account for one escrow is the same row with kind `single_escrow` (RUL-34). (2) Confirmed funds: the view `esc_confirmed_funds` derives `held_at_bank` for every escrow from `esc_bank_event` rows only, each matched to the escrow by its virtual account number or reference. Nothing Haily computes is stored. `esc.release_blockers()` refuses any release or refund whose amount exceeds `held_at_bank` less the escrow's other live instructions. (3) Daily check: the bank's own figure for each escrow, from its daily report, goes into `esc_bank_position`; a difference from the derived figure marks the row `mismatch` and blocks releases on that escrow until a reviewer and a second staff member resolve it with the bank's written explanation (document 06 RB-47). (4) Timing: `escrow.dispatch_instruction` runs on `release.approved` at once. No setting, role or code path adds a delay after the last approval; a CI test fails on any `adm_setting` key or scheduled dispatch that would. Each instruction carries its release clock (`clock_started_at` from the last of its conditions closed, `last_approval_at`, `send_due_on`, `bank_pay_due_on`) and `escrow.release_clock_watch` alerts against NFR-PERF-06. (5) Held-back share (Could): where the escrow terms set one, the share is a second release (`release_part = 'held_back'`) with its own conditions and the same approvals; the main release checks only its own conditions (I-47). |
| Consequences | Every escrow kind now has the check that held funds had; one more blocker can stop a release, so a late or wrong bank report delays payment until resolved (TR-26). Each escrow needs its virtual account number or reference before it can take a deposit. In R1 manual mode a staff member enters the bank's daily figures if no file is offered, checked by a second person. The release clock makes the bank's own delay visible; Haily cannot make the bank pay faster (TR-27, TQ-35). The CI test on columns named like `%balance%` stands: the derived column is `held_at_bank` and the bank's figure is `reported_held_amount`. |
| Alternatives rejected | A stored balance per escrow updated by Haily's code (a ledger of client money, against C-01 and ADR-03). Trusting the bank alone to refuse an overdraw on a shared account (one client's money could pay another's release if a reference is wrong). A short waiting period after approval for second thoughts (RUL-33: every check on a purchase happens before release; a delay only gives fraud time and the seller none). |
| Traces | RUL-33, RUL-34, RUL-01, RUL-05, RUL-06, RUL-07, C-01, FR-ESC-011, FR-ESC-014, FR-ESC-018, FR-ESC-019, FR-ESC-020, FR-ADM-005, NFR-PERF-06, Q-28, Q-29, Q-30 |
| Note (01 v0.20) | Confirmed funds stay per escrow, now read as per line of a client's account: the free balance and each commitment. The client sees one account and one set of pay-in details; a commitment's `virtual_account_ref` is the bank's sub-ledger for that deal and is never shown as somewhere to pay. Money reaches a commitment only by a `commitment_fund` instruction the client approves with a second factor and the bank confirms as two legs (`commitment_debit` on the free balance, `commitment_credit` on the commitment). The overdraw check, the payee lock and the bank-position check apply to each line, so one commitment's money can never pay another commitment's payee. The account's bank position is the sum of the latest figures for its lines. |

### ADR-27 Disclosed exchange with no Haily margin, each quote checked against the bank

| Part | Content |
|---|---|
| Status | Accepted 12 November 2026 (01 v0.15). Extends ADR-26. |
| Context | Most clients earn in dollars, pounds or euros and pay in the local currency. The exchange margin is where diaspora money is most often lost without anyone seeing it. RUL-35 says Haily takes no margin, shows the reference rate and its source, the rate offered, the margin, every fee and the local amount the payee gets before a deposit and before any release or refund that converts, discloses any payment it receives from an exchange or transfer partner, and says "best rate" only when the day's comparison shows it. Prices and payments to payees follow each country's currency law; in Ghana that is cedis until Q-32 is answered. RUL-36 lets the client convert on deposit (the default) or at release, with a buffer when holding foreign currency. FR-ESC-021 to FR-ESC-024 ask for deposit routes with these figures, the conversion choice and buffer, a record of each accepted quote compared with the bank's confirmed conversion, and a daily comparison of the bank's programme rate with at least `[3, TO VERIFY]` other providers (IF-14, IF-15). RUL-34 already allows one programme escrow account per currency and country. |
| Decision | (1) Accounts: an escrow keeps its price-currency virtual account on `esc_escrow` and may have one foreign currency virtual account per currency in `esc_fx_account`, in the bank's programme account for that currency. Confirmed funds, the daily bank figure and every blocker are per escrow and currency. A conversion moves money only between an escrow's own two virtual accounts, done by the bank, never between escrows. (2) Quotes: every figure shown to a client before a deposit, a conversion or a converting refund is an `esc_fx_quote` row, insert-only, with the reference rate tied to a stored observation and its source, the offered rate, a generated margin, every fee, the expected amount, any partner payment to Haily, a `tenmina_margin` column constrained to zero, a hash of what was shown and who accepted it and when. For a bank route the offered rate must be the bank's written programme rate in force (`esc_programme_rate`, Q-33). (3) Check: when the bank confirms a conversion, or a transfer partner's money arrives, `esc_fx_conversion` records the rate and fees applied and compares them with the quote and the programme margin. Outside the agreed margin, or a partner delivering less than quoted, is an alert and a claim (document 06 AL-61, RB-48); it does not stop the release that the money pays for. (4) Choice and buffer: `conversion_choice` defaults to `on_deposit`. `at_release` copies `fx_hold_buffer_pct` to the escrow; a release waits while the local-currency funds after conversion are short of the amount, and the client is asked to top up. Money left in either currency after the last release is refunded to its source (RUL-29). (5) Comparison: `escrow.fx_collect_rates` stores every rate it collects with source time, collection time and a raw hash. A "best rate" statement renders only from a complete comparison run for that day, pair and amount band in which the programme route delivers the most after fees. (6) Country: prices stay in the country's currency unless the published country configuration allows another for an escrow kind (Q-32). Reference sources, providers, corridors and bands are configuration per country. |
| Consequences | A client sees the same figures in the portal, the app and the bank instruction, and can check them later. A bank route cannot be offered until the bank gives its programme rate in writing (TR-28, TQ-36). A stale reference rate stops new quotes until a fresh one is collected or entered by hand with proof and a second person (TR-29). Holding foreign currency can leave a release short on completion day (TR-30). Deposits through transfer partners may name only the partner's account, so their refunds take the RUL-29 exception path (TQ-38). |
| Alternatives rejected | A small Haily spread on exchange to fund operations (breaks RUL-35 and the trust the brand rests on). Showing only an "all-in" amount without the reference rate and margin (hides the margin RUL-35 exists to show). Trusting the bank's statement alone without recording the quote (no way to prove the client was charged more than agreed). Converting everything on deposit with no choice (RUL-36 gives the client the choice). Moving money between escrows to cover a shortfall (RUL-34 forbids it). |
| Traces | RUL-35, RUL-36, RUL-34, RUL-29, C-12, FR-ESC-021, FR-ESC-022, FR-ESC-023, FR-ESC-024, FR-ADM-005, IF-14, IF-15, Q-32, Q-33 |

---

## 3. System context and containers

### 3.1 System context (C4 level 1)

```mermaid
flowchart LR
    client["Client abroad or at home<br/>buyer, owner, family supporter, project funder<br/>P-01, P-02, P-13, P-15, P-16"]
    seller["Seller, developer, family or stool<br/>P-10, P-11"]
    family["Family member at home<br/>confirms visits and deliveries"]
    tenant["Tenant of a managed property<br/>pays rent to the owner's account"]
    staff["Haily staff<br/>case managers, reviewers, admins"]
    pros["Professionals and field users<br/>lawyers, surveyors, runners, contractors,<br/>inspectors, carers, errand agents, P-17"]
    partnerSys["Partner systems<br/>banks and developers, P-12"]

    tenmina["Haily platform<br/>verify, hold at the bank, release against evidence, show the client"]

    bank["Escrow bank or licensed agent<br/>IF-01, holds all client money"]
    inst["Institutions and agencies<br/>schools, hospitals, clinics, pharmacies,<br/>government agencies, utilities, IF-10"]
    insurer["Insurer partners<br/>health and funeral cover, IF-11"]
    payp["Payment provider<br/>IF-02, Haily fees only"]
    idp["Identity check provider and national identity system<br/>IF-03, RUL-31"]
    maps["Map layer sources<br/>IF-04"]
    sat["Satellite imagery<br/>IF-05"]
    gpgps["Ghana Post GPS<br/>IF-06"]
    msg["Email, SMS, WhatsApp<br/>IF-07"]
    lands["Lands Commission<br/>IF-09, online portal or client service unit"]
    stores["Apple App Store and Google Play<br/>IF-12, distribution and review,<br/>APNs and FCM push, App Attest and Play Integrity"]
    rates["Reference rate and rate comparison sources<br/>IF-14"]
    xfer["Licensed money transfer partners<br/>IF-15, deliver local currency to the escrow"]

    client --> tenmina
    seller --> tenmina
    family -->|"confirms visits, one-time code"| tenmina
    tenant -->|"reports repairs"| tenmina
    staff --> tenmina
    pros --> tenmina
    partnerSys -->|"IF-08 partner API"| tenmina
    tenmina -->|"release instructions"| bank
    bank -->|"deposit and release confirmations"| tenmina
    client -->|"pays purchase, build, fee and project money directly"| bank
    client -.->|"sends through a partner, FR-ESC-021"| xfer
    xfer -.->|"local currency to the escrow's virtual account"| bank
    rates -->|"daily rates, FR-ESC-024"| tenmina
    tenant -->|"pays rent into the owner's own account"| bank
    bank -->|"pays institutions, suppliers, carers,<br/>agencies, vendors and insurers"| inst
    inst -->|"invoices and receipts, IF-10"| tenmina
    tenmina -->|"applications, premium instructions to the bank"| insurer
    insurer -->|"policies and claim outcomes, IF-11"| tenmina
    tenmina --> payp
    tenmina --> idp
    maps --> tenmina
    sat --> tenmina
    tenmina --> gpgps
    tenmina --> msg
    tenmina -.->|"staff submit searches from Haily's account, RUL-30"| lands
    lands -.->|"results received by Haily staff"| tenmina
    tenmina -->|"app builds for review, push, attestation checks"| stores
    stores -.->|"installs Haily"| client
    stores -.->|"installs Haily Field"| pros
```

The client pays purchase, construction, project, fee and errand money straight to the bank. A tenant pays rent straight into the owner's own account at the bank (RUL-24). The bank pays every payee: seller, contractor, institution, carer, agency, vendor or insurer. Haily only verifies, sends instructions and records confirmations. The Lands Commission link has no API: Haily staff submit searches and receive results through its online portal or client service unit from Haily's own account, never through a runner's hands (RUL-30, IF-09, 9.5). Institutions are mostly people with invoices and receipts in R1; a portal or file link follows in R2 (IF-10). From R2 clients, family members and tenants can use the Haily app and field users use Haily Field, both installed only from the Apple App Store or Google Play (IF-12, ADR-22). Apple and Google also carry push notifications (APNs and FCM) and answer device attestation checks (App Attest and Play Integrity). A client abroad pays foreign currency to the escrow's own foreign currency virtual account at the bank, pays local currency to its local-currency virtual account, or sends through a licensed money transfer partner that delivers local currency to that account (IF-15). Haily never receives or converts the money; it shows the rate, margin and fees of each route, records the quote the client accepts and checks it against what the bank or partner delivered (RUL-35, ADR-27). Rates come from published sources and providers each working day (IF-14).

### 3.2 Containers (C4 level 2)

```mermaid
flowchart TB
    subgraph users["Users"]
        browser["Phone or laptop browser"]
        clientapp["Haily client app, iOS and Android<br/>clients, family members, tenants<br/>React Native, TypeScript"]
        fieldapp["Haily Field app, iOS and Android<br/>contractors, inspectors, runners, surveyors,<br/>carers, errand agents<br/>React Native, native capture, signing, upload"]
        psys["Partner system"]
    end

    subgraph platform["Apple and Google, IF-12"]
        stores["App Store and Google Play<br/>distribution and review"]
        apns["Apple Push Notification service"]
        fcm["Firebase Cloud Messaging"]
        attest["App Attest and Play Integrity"]
    end

    subgraph edge["AWS edge"]
        cf["CloudFront with AWS WAF"]
    end

    subgraph app["Application, ECS Fargate"]
        portal["portal<br/>Next.js SSR"]
        bo["backoffice<br/>Next.js"]
        api["api<br/>Django 5 and DRF, /v1 and /partner/v1"]
        wdef["worker-default<br/>Celery"]
        wgeo["worker-geo<br/>Celery"]
        wmedia["worker-media<br/>Celery, previews, PDFs"]
        wint["worker-integrations<br/>Celery, bank, payments, messaging"]
        beat["beat<br/>Celery scheduler"]
        av["clamav<br/>malware scan service"]
    end

    subgraph data["Data"]
        pg[("RDS PostgreSQL 16 and PostGIS 3<br/>Multi-AZ")]
        redis[("ElastiCache Redis 7")]
        s3e[("S3 evidence<br/>versioned, Object Lock")]
        s3p[("S3 previews and public assets")]
    end

    subgraph sec["Security services"]
        kms["KMS"]
        sm["Secrets Manager"]
    end

    browser --> cf
    clientapp --> cf
    fieldapp --> cf
    psys --> cf
    cf --> portal
    cf --> bo
    cf --> api
    cf --> s3p
    portal --> api
    bo --> api
    api --> pg
    api --> redis
    api --> s3e
    wdef --> pg
    wgeo --> pg
    wmedia --> s3e
    wmedia --> s3p
    wmedia --> av
    wint --> pg
    beat --> redis
    redis --> wdef
    redis --> wgeo
    redis --> wmedia
    redis --> wint
    api --> kms
    api --> sm
    fieldapp -.->|"direct upload by presigned URL"| s3e
    clientapp -.->|"document upload by presigned URL"| s3e
    stores -.->|"install and update"| clientapp
    stores -.->|"install and update"| fieldapp
    wint --> apns
    wint --> fcm
    apns -.-> clientapp
    fcm -.-> clientapp
    api --> attest
```

| Container | Technology | Purpose | Release |
|---|---|---|---|
| portal | Next.js, TypeScript, SSR | Client, seller, developer, family member, institution contact, tenant and insurer partner journeys; the home dashboard (FR-ACC-012); public listings | R1 (listings R2) |
| backoffice | Next.js, TypeScript | Staff, professionals and administrators; phone-first task pages | R1 |
| api | Django 5, DRF, Gunicorn with Uvicorn workers `[TO VERIFY]` | All business logic, `/v1` and `/partner/v1` | R1 (partner R2) |
| worker-default | Celery | Outbox relay, case creation, rules, track records | R1 |
| worker-geo | Celery with GDAL and PostGIS client | Overlay and overlap checks, imagery | R1 |
| worker-media | Celery with WeasyPrint, libvips, ffmpeg | Previews, video compression, PDF render | R1 |
| worker-integrations | Celery | Bank, payment, identity, messaging, institution and insurer adapters; push through APNs and FCM from R2 | R1 |
| beat | Celery beat | Schedules in section 7.12 | R1 |
| clamav | ClamAV daemon | Scan every upload (FR-EVD-005) | R1 |
| Haily Field app | React Native and TypeScript, iOS and Android, native modules for capture, signing, attestation and background upload (ADR-22) | Offline signed capture, check-in and check-out, plan items, concerns (FR-MOB-001 to FR-MOB-012); in-app account deletion and minimum version (FR-APP-004, FR-APP-006) | R2 |
| Haily client app | React Native and TypeScript, iOS and Android, same codebase (ADR-22) | Client features of the portal on the same API, push notifications, biometric unlock, account deletion, minimum version, fee payment by mode (FR-APP-001 to FR-APP-006) | R2 |
| Apple and Google services | App Store, Google Play, APNs, FCM, App Attest, Play Integrity (IF-12) | Distribution and review, push delivery, device attestation. External; Haily holds the accounts | R2 |
| PostgreSQL | RDS, Multi-AZ | System of record | R1 |
| Redis | ElastiCache | Broker, cache, rate-limit counters | R1 |
| S3 evidence | Versioning, Object Lock compliance, SSE-KMS | Evidence, released PDFs, audit anchors | R1 |
| S3 previews | SSE-KMS, served through CloudFront signed URLs | Resized images, listing media | R1 |

Uploads go straight from the client, browser or app, to S3 through presigned URLs. Files land in a quarantine prefix and move to the evidence prefix only after scan and hash checks.

---

## 4. Component view of the modular monolith

### 4.1 Rules for modules

1. One Django app per SRS module. Tables carry the module prefix.
2. A module writes only its own tables. It may read another module's tables only through that module's `selectors.py`.
3. A module calls another only through its `services.py`, or reacts to its events.
4. Cross-module foreign keys are allowed for integrity, with `ON DELETE RESTRICT`.
5. Every state change goes through the module's state machine, which writes the audit entry and the outbox event in the same transaction.
6. The shared kernel `core` holds identifiers, money and country types, the outbox, idempotency keys, approvals and allowed transitions. It depends on no module.

### 4.2 Module catalogue

| Module | Django app | Responsibilities | Owned tables (main) | Publishes | Consumes | FR IDs | Rel. |
|---|---|---|---|---|---|---|---|
| ACC | `accounts` | Sign-up, sign-in, MFA, lockout, roles and scoped grants, organisations (sellers, developers, institutions, insurers from R2), licences, identity checks, national identity checks of parties and payees through IF-03 with no biometric data (ADR-25), representatives, family members, client-owned bank accounts, vetting records for carers and agents, the home dashboard | `acc_person`, `acc_credential`, `acc_mfa_device`, `acc_refresh_token`, `acc_approval_key`, `acc_mfa_challenge`, `acc_role_grant`, `acc_organisation`, `acc_membership`, `acc_professional_licence`, `acc_identity_check`, `acc_national_id_check`, `acc_representative_grant`, `acc_family_member`, `acc_bank_account`, `acc_vetting` | `person.registered`, `identity_check.completed`, `national_id_check.completed`, `licence.expired`, `account.locked`, `family_member.added`, `vetting.completed`, `approval_key.enrolled`, `approval_key.revoked` | `config.published` | FR-ACC-001 to 014 | R1 (FR-ACC-014 R2) |
| ORD | `orders` | Orders, tier quote, terms acceptance, lead source, referrals, extra inspection orders | `ord_order`, `ord_terms_acceptance`, `ord_referral_code`, `ord_referral_reward` | `order.created`, `order.paid` | `payment.confirmed`, `payment.offline_recorded` | FR-ORD-001 to 007 | R1 |
| PAY | `payments` | Haily fee payments only, receipts, refunds only to the original payment method through the provider (FR-PAY-008), settlement reconciliation, seller invoices | `pay_fee_payment`, `pay_receipt`, `pay_refund`, `pay_settlement_line`, `pay_recon_issue`, `pay_invoice` | `payment.confirmed`, `payment.failed`, `refund.approved` | `order.created`, `listing.submitted`, `listing.sold` | FR-PAY-001 to 008 | R1 |
| CASE | `cases` | Case lifecycle from templates for every line that verifies something (land, building, fresh search, institution verification, property onboarding, vendor verification), tasks, assignments, due dates, status messages, document requests, risk screens, safety incidents, costs, messages, the parties to be identity-checked, official search requests submitted and received by staff from Haily's registry account (ADR-25) | `case_case`, `case_task`, `case_status_message`, `case_document_request`, `case_risk_screen`, `case_cost_item`, `case_message`, `case_party`, `case_search_request`, `safety.incident` | `case.created`, `case.status_changed`, `task.assigned`, `task.completed`, `task.overdue`, `fresh_search.completed`, `search.submitted`, `search.result_received` | `order.paid`, `listing.verification_requested`, `reservation.created`, `report.released`, `national_id_check.completed` | FR-CASE-001 to 016 | R1 |
| RPT | `reports` | Report versions, sections, verdict rule, locked scope text, signatures, review approvals, PDF and hash, conditions, corrections, anonymised copies, the monthly random re-check of released reports and closed conditions with unlinked professionals, and incidents from failed re-checks (ADR-25) | `rpt_report`, `rpt_section`, `rpt_condition`, `rpt_signature`, `rpt_hash_check`, `rpt_recheck_draw`, `rpt_recheck`, `rpt_incident` | `report.submitted`, `report.released`, `report.corrected`, `work.accepted` (a signed section passed second review; a re-check recorded), `recheck.failed`, `incident.opened`, `incident.closed` | `overlay.completed`, `case.status_changed`, `condition.closed` | FR-RPT-001 to 012 | R1 |
| GEO | `geo` | Assets and boundaries, overlay layers and results, overlaps, satellite images, monitoring, Ghana Post GPS | `geo_asset`, `geo_boundary_version`, `geo_overlay_layer`, `geo_overlay_layer_version`, `geo_overlay_feature`, `geo_overlay_result`, `geo_overlap_flag`, `geo_satellite_image`, `geo_monitoring_alert` | `asset.boundary_saved`, `overlay.completed`, `overlap.flagged`, `monitoring.alert_raised`, `monitoring.alert_resolved` | `listing.live`, `project.started` | FR-GEO-001 to 008 | R1 |
| ESC | `escrow` | Escrow mirror for purchase, construction, off-plan, project fund, held funds, repair and event escrows; parties, acceptances, bank payment instructions, conditions, bank events, release and cancel instructions with their payee, dispatch, statement import, the verified payee registry (ADR-17), the derived held statement (ADR-18), the payee lock, payee changes with cooling-off, deposit source accounts and refund to source (ADR-24), freezes from re-check incidents, programme escrow accounts with a virtual account per escrow, confirmed funds per escrow, daily bank figures and the release clock (ADR-26), foreign currency virtual accounts, deposit routes, quotes, the conversion choice and buffer, conversions checked against the quote and the bank's programme rate, and the daily rate comparison (ADR-27) | `esc_escrow`, `esc_party`, `esc_acceptance`, `esc_condition`, `esc_bank_event`, `esc_release_instruction`, `esc_statement_file`, `esc_statement_line`, `esc_payee`, `esc_payee_change`, `esc_escrow_payee`, `esc_incident_freeze`, `esc_programme_account`, `esc_bank_position`, `esc_fx_account`, `esc_programme_rate`, `esc_fx_quote`, `esc_fx_conversion`, `esc_fx_rate_observation`, `esc_fx_comparison_run`, `esc_fx_comparison_item`, views `esc_confirmed_funds` and `esc_held_statement` | `escrow.agreed`, `escrow.funded`, `escrow.ready`, `release.approved`, `release.sent`, `release.confirmed`, `escrow.cancelled`, `condition.closed`, `payee.verified`, `payee.suspended`, `payee_change.requested`, `payee_change.applied`, `payee_change.stopped`, `held_funds.deposit_confirmed`, `release.clock_started`, `release.send_overdue`, `release.bank_overdue`, `bank_position.mismatch`, `bank_position.resolved`, `fx_quote.accepted`, `fx_conversion.confirmed`, `fx_conversion.outside_margin`, `fx_comparison.published`, `fx.comparison_incomplete`, `escrow.fx_shortfall` | `report.released`, `dispute.opened`, `dispute.resolved`, `fresh_search.completed`, `milestone.client_approved`, `reservation.created`, `invoice.client_approved`, `visit.confirmed`, `errand_step.receipted`, `repair.inspected`, `vendor_payment.evidenced`, `national_id_check.completed`, `incident.opened`, `incident.closed` | FR-ESC-001 to 024 | R1 |
| EVD | `evidence` | Upload slots, hashing, scan, previews, signed links, links to subjects, provenance, integrity sampling | `evd_evidence`, `evd_link`, `evd_preview`, `evd_scan_result` | `evidence.stored`, `evidence.rejected` | none | FR-EVD-001 to 006 | R1 |
| MOB | `mobile` | Device registry and keys with attestation on Android and iOS (8.2), sync, signed manifest checks, submissions, check-in and check-out at registered addresses, fraud flags, for every field role | `mob_device`, `mob_signed_manifest`, `mob_submission`, `mob_submission_item`, `mob_checkin`, `mob_fraud_flag` | `submission.received`, `evidence.flagged`, `flags.cleared`, `checkin.recorded`, `checkout.recorded` | `milestone.status_changed`, `task.assigned`, `visit.scheduled`, `errand.assigned`, `inspection.scheduled` | FR-MOB-001 to 012 | R2 |
| APP | none | The client app is a front end over the same `/v1` API as the portal and owns no server tables (ADR-22, 8.9). Its server needs sit in existing modules: push devices in NTF, in-app account deletion in DPR, minimum versions and the fee payment mode in ADM settings, fee payments in PAY | none | none | none | FR-APP-001 to 006 | R2 |
| BLD | `construction` | Projects of all three types, bill of quantities, milestones, panel, conflict links, inspector assignment, inspections, defects, retention, re-pricing, variations, dashboard, off-plan checks, materials (R3) | `bld_project`, `bld_boq`, `bld_milestone`, `bld_panel_member`, `bld_conflict_link`, `bld_inspection`, `bld_inspection_item`, `bld_defect`, `bld_variation`, `bld_reprice`, `bld_materials_order` | `project.started`, `milestone.status_changed`, `milestone.client_approved`, `inspection.recorded`, `contractor.removed`, `work.accepted` (inspection submitted, bill of quantities accepted) | `submission.received`, `flags.cleared`, `release.confirmed`, `dispute.opened` | FR-BLD-001 to 013 | R2 |
| PRJ | `projectfunds` | Project funds on the shared project and milestone engine, suppliers, background checks, invoices, AML threshold, disclaimer | `prj_supplier`, `prj_background_check`, `prj_invoice`, `prj_aml_review` | `supplier.checked`, `invoice.accepted` | `milestone.status_changed`, `release.confirmed` | FR-PRJ-001 to 005 | R2 |
| LST | `listings` | Listings, publish rule, badge, search, enquiries, reservations, removal, family and stool listings (R3) | `lst_listing`, `lst_listing_media`, `lst_enquiry`, `lst_reservation`, `lst_removal` | `listing.submitted`, `listing.verification_requested`, `listing.live`, `listing.suspended`, `reservation.created`, `listing.sold` | `payment.confirmed`, `report.released`, `monitoring.alert_raised`, `release.confirmed`, `dispute.opened` | FR-LST-001 to 010 | R2 |
| RAT | `ratings` | Ratings, hidden comments, track records | `rat_rating`, `rat_track_record` | `track_record.updated` | `case.status_changed`, `milestone.status_changed`, `dispute.closed`, `release.confirmed` | FR-RAT-001 to 004 | R2 |
| DSP | `disputes` | Disputes, parties, statements, deadlines, decisions, mediation, freeze links | `dsp_dispute`, `dsp_party`, `dsp_statement`, `dsp_subject_link` | `dispute.opened`, `dispute.resolved`, `dispute.closed`, `dispute.withdrawn` | none | FR-DSP-001 to 005 | R2 |
| PTR | `partners` | Partner API clients, scopes, status queries, partner orders, metering, webhooks | `ptr_api_client`, `ptr_usage_event`, `ptr_webhook_subscription`, `ptr_webhook_delivery` | `partner.order_created` | `report.released`, `consent.changed` | FR-PTR-001 to 004 | R2 |
| NTF | `notifications` | Templates per language and channel, preferences, sends, content policy, delivery log, push tokens per app install and push through APNs and FCM (from R2) | `ntf_template`, `ntf_preference`, `ntf_message`, `ntf_delivery_event`, `ntf_push_device` | none | most events, `account.deletion_requested` | FR-NTF-001 to 005, FR-APP-002 | R1 (push R2) |
| ADM | `administration` | Versioned configuration, prices, FX guides, partner registry, locked texts, settings | `adm_config_version`, `adm_price`, `adm_fx_rate`, `adm_partner`, `adm_locked_text_version`, `adm_setting` | `config.published` | none | FR-ADM-001 to 005 | R1 |
| AUD | `audit` | Append-only hash-chained audit log, anchors, search, chain checks | `aud_event`, `aud_anchor` | none | written in-transaction, not by events | FR-AUD-001 to 004 | R1 |
| ANL | `analytics` | Metric views, dashboard API, CSV exports with logging | `anl_*` materialised views, `anl_export_log` | none | reads selectors only | FR-ANL-001 to 003 | R1 |
| DPR | `dataprotection` | Privacy notice acceptance, consents including video and partner sharing, subject requests, in-app account deletion requests with what is kept and why (from R2), retention, legal holds, bulk exports, data catalogue, data locations | `dpr_privacy_acceptance`, `dpr_consent`, `dpr_request`, `dpr_retention_rule`, `dpr_legal_hold`, `dpr_bulk_export`, `dpr_data_catalogue`, `dpr_data_location` | `consent.changed`, `account.deletion_requested` | `person.registered` | FR-DPR-001 to 005, FR-APP-004 | R1 |
| FEE | `fees` | Institutions and their verification case, named contacts, invoices and fee notes, checks against institution and family member, client approval, payment through held funds to the institution's payee record, receipts and confirmations returned, recurring schedules, institutions marked not eligible for direct payment (no cash route), runner tasks to collect invoices and deliver receipts, statement per family member | `fee_institution`, `fee_institution_contact`, `fee_invoice`, `fee_payment`, `fee_schedule`, `fee_runner_task` | `institution.verified`, `invoice.submitted`, `invoice.client_approved`, `fee_payment.receipted`, `fee_schedule.due` | `case.status_changed`, `release.confirmed`, `held_funds.deposit_confirmed`, `payee.verified`, `payee.suspended` | FR-FEE-001 to 007 | R1 |
| CARE | `care` | Care plans and plan items, carer panel over `acc_vetting`, visit schedule, check-in and check-out results, plan item results and readings, family confirmation codes, missed and unconfirmed alerts, concerns, pay-per-confirmed-visit instructions | `care_plan`, `care_plan_item`, `care_carer`, `care_visit`, `care_visit_item`, `care_confirmation`, `care_concern` | `visit.scheduled`, `visit.checked_out`, `visit.confirmed`, `visit.unconfirmed`, `visit.missed`, `concern.raised` | `checkin.recorded`, `checkout.recorded`, `evidence.stored`, `release.confirmed`, `vetting.completed` | FR-CARE-001 to 006 | R2 |
| PMG | `propertymgmt` | Managed properties and their onboarding case, tenancies, rent periods matched to the owner's account statement lines under the owner's written mandate, late rent alerts, repairs with quotes from the panel, repair escrows, inspections, owner timeline | `pmg_managed_property`, `pmg_tenancy`, `pmg_rent_period`, `pmg_statement_mandate`, `pmg_repair`, `pmg_repair_quote`, `pmg_inspection` | `property.onboarded`, `rent.received`, `rent.late`, `repair.reported`, `repair.quote_approved`, `repair.inspected`, `work.accepted` (property inspection submitted) | `case.status_changed`, `statement.line_imported`, `checkin.recorded`, `inspection.recorded`, `release.confirmed`, `payee.verified` | FR-PMG-001 to 006 | R2 |
| TSK | `errands` | Errand catalogue per country (as configuration), errands, checklist documents, steps with receipts, agent panel over `acc_vetting` (agents are paid by Haily under PRO for checked errands, never from client money), agencies as payees, official fee instructions, completion check, handover | `tsk_errand`, `tsk_errand_document`, `tsk_errand_step`, `tsk_agent`, `tsk_handover` | `errand.ordered`, `errand.assigned`, `errand_step.receipted`, `errand.completed`, `errand.handed_over`, `work.accepted` (errand document checked) | `config.published`, `held_funds.deposit_confirmed`, `evidence.stored`, `release.confirmed`, `vetting.completed` | FR-TSK-001 to 005 | R2 |
| CHT | `chat` | Task chat for errand steps and care visits: opens on check-in and closes on check-out or done; checks each message against the country's lists before sending; reports, mute, staff oversight; messages sealed with the case | `cht_thread`, `cht_message`, `cht_report` | `chat.opened`, `chat.closed`, `chat.message_blocked`, `chat.reported` | `checkin.recorded`, `checkout.recorded`, `errand_step.done`, `config.published` | FR-CHT-001 to 006 | R2 |
| INS | `insurance` | Insurer partners' products, applications passed to the insurer, policies and documents, premium schedule with instructions to the insurer's payee record, renewal reminders, claims tracked without a Haily decision | `ins_product`, `ins_application`, `ins_policy`, `ins_premium`, `ins_claim` | `application.submitted`, `policy.issued`, `premium.due`, `claim.updated` | `release.confirmed`, `payee.verified`, `config.published` | FR-INS-001 to 004 | R2 |
| EVT | `events` | Events with budget and date, vendors and their verification case, deposits against signed quotes, vendor payments against invoices and delivery evidence with family confirmation, budget against actual | `evt_event`, `evt_vendor`, `evt_vendor_payment` | `event.created`, `vendor.verified`, `vendor_payment.evidenced` | `case.status_changed`, `release.confirmed`, `payee.verified`, `visit.confirmed` | FR-EVT-001 to 003 | R3 |
| REC | `records` | Traditional authority records, allottees, matching, revenue share, authority confirmation | `rec_authority`, `rec_allocation`, `rec_allottee`, `rec_match`, `rec_revenue_share` | `record.matched` | `asset.boundary_saved`, `case.status_changed` | FR-REC-001 to 004 | R3 |
| CTY | `countries` | Country registry, cells and data location, versioned country configuration with copying, activation with two administrators, routing directory, metrics by country | `cty_country`, `cty_cell`, `cty_country_config`, `cty_directory` | `country.activated`, `country_config.published` | `config.published` | FR-CTY-001 to 004 | R1 (copying and second cell R2) |
| PRO | `profpay` | Professional payments from Haily's operating account (ADR-23): signed agreements and versioned rate cards per country and role, payables created only for accepted work, expense claims with receipts and limits, payment runs with a preparer and a different approver, bulk payment files, reconciliation against the bank's or provider's confirmation, tax deductions from the country configuration, remittance advices and yearly statements, case cost entries. Never reads or writes an escrow or held-funds table | `pro_agreement`, `pro_scope`, `pro_rate_card`, `pro_payable`, `pro_expense_claim`, `pro_payment_run`, `pro_payment_line`, `pro_document` | `payable.created`, `payable.overdue`, `payment_run.approved`, `payment_run.file_issued`, `payment_line.confirmed`, `payment_line.failed`, `runner_month.closed` | `work.accepted`, `runner_month.closed`, `payee.verified`, `payee.suspended`, `country_config.published` | FR-PRO-001 to 010 | R1 (inspector, quantity surveyor and errand agent payables from R2) |
| OWN/WCH | `ownership` | Registration after purchase (RUL-39): one record per purchase escrow from the confirmed main release to the handover of the certificate, with the lodgement, the registry's acknowledgement (received by Haily staff, RUL-30), queries, the certificate, refusal and the late alert. Land watch (RUL-40): a paid watch per client and plot with its baseline, scheduled official searches and visits as cases, satellite alerts, findings decided by a reviewer, alerts with an incident call due within one working day, the client's choice, and the lawyer's advice before any action against people on the land | `own_registration`, `own_land_watch`, `own_watch_check`, `own_watch_alert` | `registration.started`, `registration.lodged`, `registration.acknowledged`, `registration.query`, `registration.registered`, `registration.handed_over`, `registration.refused`, `watch.started`, `watch.lapsed`, `watch.ended`, `watch.check_decided`, `watch.alert_raised`, `watch.incident_opened`, `watch.instructed`, `watch.alert_closed` | `release.confirmed`, `escrow.released`, `order.paid`, `task.completed`, `monitoring.alert_raised` | FR-CASE-017, FR-CASE-018, FR-WCH-001 to 009 | R1 (registration), R2 behind `lines.watch` (land watch) |
| core | `core` | Outbox, idempotency, approvals, allowed transitions, base types | `core_outbox_event`, `core_consumed_event`, `core_idempotency_key`, `core_approval_request`, `core_approval`, `core_allowed_transition` | all events via outbox | none | supports all | R1 |

### 4.3 Module dependencies

```mermaid
flowchart LR
    core["core"]
    acc["ACC"]
    adm["ADM"]
    aud["AUD"]
    evd["EVD"]
    geo["GEO"]
    ord["ORD"]
    pay["PAY"]
    cas["CASE"]
    rpt["RPT"]
    esc["ESC"]
    dsp["DSP"]
    bld["BLD"]
    prj["PRJ"]
    mob["MOB"]
    lst["LST"]
    ptr["PTR"]
    ntf["NTF"]
    dpr["DPR"]
    cty["CTY"]
    fee["FEE"]
    care["CARE"]
    pmg["PMG"]
    tsk["TSK"]
    ins["INS"]
    evt["EVT"]
    pro["PRO"]

    ord --> pay
    ord --> cas
    cas --> geo
    cas --> evd
    rpt --> cas
    rpt --> geo
    esc --> rpt
    esc --> dsp
    esc --> cas
    bld --> esc
    bld --> mob
    prj --> bld
    mob --> evd
    lst --> rpt
    lst --> esc
    ptr --> rpt
    ptr --> dpr
    acc --> adm
    cas --> adm
    cas --> acc
    esc --> acc
    rpt --> adm
    fee --> esc
    fee --> cas
    fee --> acc
    care --> esc
    care --> mob
    care --> acc
    pmg --> esc
    pmg --> bld
    pmg --> mob
    pmg --> cas
    tsk --> esc
    tsk --> mob
    tsk --> acc
    ins --> esc
    evt --> esc
    evt --> cas
    adm --> cty
    pro --> acc
    pro --> cas
    pro --> cty
    pro --> evd
    pro -->|"payee registry only"| esc
    ntf -.->|"events"| core
    aud --> core
    adm --> core
    evd --> core
```

Arrows show "calls the services of". Events flow the other way through the outbox. Cycles are rejected by the import-linter contract in CI. The six line modules (ADR-21) call ESC for money, CASE for verification cases, MOB for field evidence and ACC for family members and vetting. None of them writes an ESC table.

CASE and ESC call `accounts.services` to run national identity checks for parties and payees (ADR-25). RPT learns of closed conditions from `condition.closed` and never imports `escrow`; ESC learns of re-check incidents from `incident.opened` and `incident.closed` and decides itself which open escrows to freeze (6.15).

PRO (ADR-23) reads ESC only through `escrow.selectors.payees`, to fetch a verified payee of kind `contracted_professional`. An import-linter contract forbids any other import from `escrow` into `profpay`, and any import of `profpay` from `escrow`. PRO writes case cost entries through `cases.services` (FR-PRO-010) and learns of accepted work only from `work.accepted` events (RUL-26, RUL-27).

---

## 5. Key sequences

All write calls carry an `Idempotency-Key`. Every state change writes an audit entry and an outbox event in the same transaction. These are left out of the diagrams unless they matter.

### 5.1 Order and pay (J-01)

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant P as portal
    participant A as api
    participant S3 as S3 quarantine
    participant W as workers
    participant PP as Payment provider
    C->>P: Enter plot details, choose tier
    P->>A: POST /v1/uploads (site plan metadata)
    A-->>P: Presigned URL and upload ID
    P->>S3: PUT file with SHA-256 checksum
    S3-->>W: Object created event
    W->>W: Scan with ClamAV, hash, preview
    P->>A: POST /v1/orders with terms version and upload IDs
    A->>A: Price quote from adm_price, record terms acceptance
    A-->>P: 201 order status draft
    C->>P: Pay
    P->>A: POST /v1/orders/id/payments
    A->>PP: Initialise fee transaction, purpose report_fee
    A-->>P: Hosted checkout URL
    C->>PP: Pays by card or mobile money
    PP->>A: Signed webhook charge success
    A->>PP: Verify transaction by reference
    A->>A: pay_fee_payment confirmed, ord_order paid
    A->>W: Outbox event order.paid
    W->>W: CASE creates case from template version, status paid
    W->>W: PAY issues receipt
    W->>C: Email receipt and case reference
```

FR-ORD-001 to 005, FR-PAY-001, FR-PAY-003, FR-CASE-001, FR-EVD-005. No case exists until payment is confirmed (FR-ORD-004). An offline payment follows the same path from step 15, started by a case manager with proof attached.

### 5.2 Report review and release with hash (J-01 steps 5 to 7)

```mermaid
sequenceDiagram
    autonumber
    actor L as Lawyer
    actor SV as Surveyor
    actor CM as Case manager
    actor R as Reviewer
    participant A as api
    participant W as worker-media
    participant S3 as S3 evidence
    SV->>A: POST sign surveyor section, MFA step-up
    A->>A: Check licence verified and in date, RUL-20
    L->>A: POST sign legal section, MFA step-up
    A->>A: Check licence verified and in date, RUL-20
    CM->>A: POST /v1/reports/id/submit-review
    A->>A: Compute allowed verdict, block green if any section 4 to 10 red, RUL-02
    A->>A: Insert locked scope text version, RUL-04
    A->>A: Case to in review, approval request with two slots
    L->>A: POST approval slot signing lawyer
    R->>A: POST approval slot reviewer
    A->>A: DB rejects same person twice and the preparer, RUL-03
    A->>A: Check client identity check passed, FR-ACC-004
    A->>A: Check every party has a national identity check, none pending, FR-ACC-013
    A->>A: Check each search task has a usable official search request, FR-CASE-016
    A->>W: Outbox event report.approved
    W->>W: Render PDF with WeasyPrint
    W->>W: Compute SHA-256 of bytes
    W->>S3: Store PDF with Object Lock and checksum
    W->>A: Set pdf_sha256, released_at, report released, case released
    A-->>CM: Released
    W->>W: NTF notify client, no report contents in SMS or WhatsApp
```

A reviewer can return the report instead, which moves the case back to in progress. A correction after release creates a new report version that supersedes the old one (FR-RPT-010).

### 5.3 Escrow release with two-person approval and bank instruction (J-02)

```mermaid
sequenceDiagram
    autonumber
    actor CM as Case manager
    actor Cl as Client
    actor A1 as Approver 1
    actor A2 as Approver 2
    participant A as api
    participant W as worker-integrations
    participant K as KMS
    participant B as Escrow bank
    CM->>A: Close each condition with evidence
    A->>A: Last condition of this release closed, release clock starts, FR-ESC-018
    CM->>A: Link completed fresh-search case
    A->>A: Escrow to ready to release if funded, all closed, fresh search in date
    CM->>A: POST release instruction draft
    A->>A: Check blockers: open condition, open dispute, stale fresh search, RUL-06, RUL-07, RUL-15
    A->>A: Check payee and account version locked on this escrow, cooling-off ended, RUL-28
    A->>A: Check amount within this escrow's confirmed funds, no open bank mismatch, RUL-34
    A-->>Cl: Request client approval
    Cl->>A: POST client approval, MFA, RUL-11
    A1->>A: POST approval with MFA step-up
    A2->>A: POST approval with MFA step-up
    A->>A: DB trigger checks two distinct approvers, neither is the preparer, RUL-05
    A->>A: Instruction approved, last_approval_at, send_due_on and bank_pay_due_on set
    A->>W: Outbox event release.approved, no waiting period, RUL-33
    W->>W: Build instruction PDF and structured file with approver names
    W->>K: Sign instruction hash with asymmetric key
    W->>B: Send by agreed channel: API, SFTP or secure email
    B-->>W: Acknowledgement
    W->>A: Instruction sent the same working day
    B->>A: Release confirmation by API, statement line or manual entry with proof
    A->>A: Escrow released, confirmed funds fall by the amount, notify all parties, FR-ESC-009
```

Every blocker is checked again inside the database trigger before the instruction can leave the approved state (section 6.5). If a dispute opens after approval but before dispatch, the dispatcher re-checks and stops (TQ-05). The same holds if a payee change is applied or a re-check incident opens in that window. A cancellation refund follows the same steps, addressed to the source account of the deposit it refunds (RUL-29, FR-ESC-017).

There is no waiting period after the last approval (RUL-33). The release clock starts when the last condition of the release closes (for a release with no conditions, such as a held-funds payment, when the instruction is prepared), and `escrow.release_clock_watch` alerts when the instruction is not sent on the working day of the last approval or the bank has not confirmed payment within `release_bank_pay_working_days` (2, `[TO VERIFY]`) working days of sending (FR-ESC-018, NFR-PERF-06). Working days come from the country's `holiday_calendar`. The bank pays from this escrow's own money in the programme escrow account, identified by its virtual account number or reference; the instruction names it (9.1, RUL-34). Where the escrow terms set a held-back share, the main release leaves it in escrow and a second release pays it when its own condition closes, with the same client and two-staff approvals (FR-ESC-020, Could; I-47). A cooling-off on a changed payee (RUL-28) runs before the release is approved and is not a waiting period after it.

Where the client chose to convert at release (RUL-36), the case manager prepares a `conversion` instruction with the release. The client sees a quote with the reference rate and its source, the programme rate, the margin, every fee and the local amount, and accepts it with MFA (RUL-35); two staff with release rights approve it like any instruction. The bank converts between the escrow's own two virtual accounts and confirms both legs; `escrow.fx_conversion_check` compares the result with the quote and the programme margin (FR-ESC-023). The release itself is then checked against the local-currency confirmed funds: while they are short of the amount, the release is blocked and the client is asked to top up (FR-ESC-022). A conversion outside the programme margin raises an alert and a claim on the bank but does not hold the release. Money left in either currency after the last release goes back to its source (RUL-29, 6.17).

### 5.4 Milestone capture to release (J-03)

```mermaid
sequenceDiagram
    autonumber
    actor Ct as Contractor
    participant App as Haily Field app
    participant A as api
    participant S3 as S3 quarantine
    participant W as workers
    actor R as Reviewer
    actor I as Inspector
    actor Cl as Client
    Ct->>App: Capture photo or video with in-app camera
    App->>App: Hash file, sign manifest with hardware key, Keystore or Secure Enclave
    App->>App: Encrypt and queue in local SQLite, offline
    Note over App: Background upload waits for network, WorkManager or background URLSession
    App->>A: POST /v1/mobile/evidence with signed manifest
    A-->>App: Presigned upload URL
    App->>S3: Upload file, resumable for video
    App->>A: POST complete
    A->>W: Verify evidence task
    W->>W: Verify signature with device public key
    W->>W: Recompute SHA-256, compare with manifest
    W->>W: Fraud checks: position, time gap, order, duplicate hash, metadata
    W-->>App: Ack, device deletes local copy
    Ct->>App: Submit milestone
    App->>A: POST /v1/mobile/submissions
    A->>A: Milestone submitted
    alt Flags raised
        A-->>R: Fraud flags queue
        R->>A: Clear flags or reject
    end
    A->>A: Milestone evidence checked or returned
    A->>A: Schedule inspection with non-conflicted inspector, RUL-10
    I->>App: Complete checklist, pass, pass with defects, or fail
    App->>A: POST /v1/mobile/inspections, signed
    A->>A: Milestone inspected, fail goes to returned
    A->>A: Re-price in cedis against dollar guide, RUL-18
    A-->>Cl: Show result, evidence and any price change
    Cl->>A: Approve milestone
    A->>A: Release instruction for milestone value less defect holdback, RUL-09
    Note over A: Two-person approval and bank dispatch as in 5.3
```

### 5.5 Listing publish and reservation with fresh search (J-04)

```mermaid
sequenceDiagram
    autonumber
    actor D as Developer
    actor Bu as Buyer
    participant P as portal
    participant A as api
    participant W as workers
    D->>P: Submit plot or unit for listing
    P->>A: POST /v1/listings
    A->>A: Listing draft, invoice listing fee
    D->>A: Pay listing fee
    A->>A: Listing in verification, create verification case
    Note over A: Case and report follow 5.2
    A->>A: report.released received
    alt Report green and within validity, RUL-12
        A->>A: Listing live, badge expiry set, monitoring enrolled
    else Not green
        A->>A: Listing rejected
    end
    Bu->>P: Browse listings, open full report, RUL-14
    Bu->>A: POST /v1/listings/id/reservations
    A->>A: Listing reserved, create fresh-search case, propose escrow
    W->>W: Fresh search and site check run
    Note over A: Purchase follows 5.3
    A->>A: release.confirmed received
    A->>A: Listing sold, success fee invoice, FR-LST-007
    W->>W: Badge expiry and reservation lapse jobs run daily
```

### 5.6 Partner plot status with consent check (J-06)

```mermaid
sequenceDiagram
    autonumber
    participant PS as Bank system
    participant WAF as CloudFront and WAF
    participant A as api partner
    participant DB as PostgreSQL
    PS->>WAF: POST /oauth/token client credentials
    WAF->>A: Forward
    A-->>PS: Access token, 15 minutes, scopes
    PS->>WAF: POST /partner/v1/plot-status-queries
    WAF->>WAF: Per-partner rate limit
    WAF->>A: Forward
    A->>A: Validate token and scope plot_status.read
    A->>DB: Find asset by plot reference or spatial match
    A->>DB: Find latest report and active consent for this partner
    alt Consent covers status
        A-->>PS: Verdict and report date
    else No consent
        A-->>PS: Report exists, or in progress, or none
    end
    A->>DB: Write ptr_usage_event and audit entry
```

The full report is returned only with a specific consent for that partner and that report (FR-PTR-002, RUL-16).

### 5.7 Pay a school or hospital directly (J-09)

```mermaid
sequenceDiagram
    autonumber
    actor Cl as Client, P-15
    participant P as portal
    participant A as api
    actor CM as Case manager
    actor R2 as Second staff member
    participant W as worker-integrations
    participant B as Partner bank
    participant I as Institution
    Cl->>P: Add family member and institution
    P->>A: POST /v1/institutions
    A->>A: Create institution verification case from template, FR-FEE-001
    CM->>A: Attach registration, bank confirmation letter, named contact
    A->>A: esc_payee created, name_match computed, RUL-22
    R2->>A: Second-person check of bank details, FR-ADM-003
    A->>A: Payee verified, institution active
    I-->>Cl: Sends invoice or fee note
    Cl->>P: Upload invoice with reference
    P->>A: POST /v1/invoices
    A->>A: Check reference, institution, family member, eligible for direct payment, FR-FEE-002, FR-FEE-006
    A-->>Cl: Amount, payee name from bank record, held funds available
    Cl->>A: POST /v1/invoices/id/client-approval, FR-FEE-003, RUL-11
    Note over Cl,B: Client pays into the held funds account at the bank if short
    B->>A: Deposit confirmed by API, statement line or manual entry with proof
    CM->>A: POST release instruction, payee = institution
    A->>A: Trigger: payee verified and matched, amount within held statement, RUL-22, ADR-18
    Note over A: Two-person approval with MFA as in 5.3, RUL-05
    A->>W: Outbox event release.approved
    W->>B: Signed instruction: pay institution account, invoice reference
    B-->>A: Release confirmed
    I-->>CM: Receipt and, where agreed, confirmation of enrolment or treatment
    CM->>A: Upload receipt and confirmation, FR-FEE-004
    A-->>Cl: Dashboard: paid, receipt, statement per family member, FR-FEE-007
```

For school fees, `fee_schedule` creates the next invoice each term and asks for the client's approval before payment (FR-FEE-005). An institution that cannot receive a bank transfer is marked not eligible for direct payment (FR-FEE-006, `fee_institution.eligible_for_direct_payment` in 6.12). There is no cash route. The client is told plainly that Haily cannot pay that institution, and no invoice for it can be checked, approved or instructed. Where an institution hands out invoices or receipts only on paper, a runner task collects the invoice and delivers the receipt in person. The runner carries paper, never money, and is never a payee.

### 5.8 Care visit with check-in, check-out and family confirmation (J-10)

```mermaid
sequenceDiagram
    autonumber
    actor Cl as Client
    participant A as api
    actor Ca as Carer, P-17
    participant App as Field app
    participant W as workers
    actor F as Family member
    participant N as SMS or WhatsApp
    Cl->>A: POST /v1/care-plans: address, frequency, plan items, confirmers, FR-CARE-001
    Cl->>A: Optional standing approval up to a monthly amount, RUL-11
    A->>A: Assign vetted carer from care_carer, FR-CARE-002
    A-->>F: Who to expect and when
    W->>W: care.visit_reminders creates visits and reminds the carer
    Ca->>App: Check in at the house
    App->>App: Signed manifest, kind checkin, position, time
    App->>A: POST /v1/mobile/check-ins, FR-MOB-012
    A->>A: Distance to registered address within checkin_radius_m, else flag
    Ca->>App: Complete plan items, readings, agreed photos
    App->>A: Items and evidence through the signed queue, FR-CARE-003
    Ca->>App: Check out
    App->>A: POST /v1/mobile/check-outs
    A->>A: Visit checked_out, confirmation created, code hashed
    A->>N: One-time code and one-tap link to the family member only, ADR-20
    alt Family confirms
        F->>A: Tap link or reply with code
        A->>A: Visit confirmed, RUL-23
    else Family confirms by call
        F-->>A: Haily staff record the call with method call
        A->>A: A second staff member checks the call record, FR-CARE-004
    else No confirmation in 24 hours
        A->>A: Visit unconfirmed, alert client and Haily, FR-CARE-005
    else Still unconfirmed after 72 hours
        A->>A: Reviewer decides from check-in evidence and a call to the family, FR-CARE-004
    end
    A->>A: Release instruction for confirmed visits only, payee = carer or agency
    Note over A: Trigger rejects an instruction for an unconfirmed visit. Client approval or standing approval, RUL-11. Two-person approval as in 5.3
    A-->>Cl: Dashboard: visit, items done, readings, photos, confirmed by
```

A family confirmation code locks after 5 wrong attempts (FR-CARE-004); the visit can then be confirmed in the app, by a call checked by a second staff member, or by the reviewer's decision at 72 hours. A reviewer who decides "not confirmed" means the carer is not paid for that visit.

A concern raised by the carer (FR-CARE-006) is a separate, encrypted record sent the same day to the client and a reviewer. A missed visit (no check-in by the end of the scheduled window) alerts the client and Haily.

### 5.9 Property management: rent to the owner's account, repairs against quotes (J-11)

```mermaid
sequenceDiagram
    autonumber
    actor O as Owner, P-16
    participant A as api
    actor CM as Case manager
    actor T as Tenant
    participant B as Partner bank
    participant W as worker-integrations
    actor Ct as Contractor
    actor I as Inspector
    O->>A: POST /v1/managed-properties, FR-PMG-001
    A->>A: Property onboarding case: inspection with photos
    O->>A: Register own account at the partner bank as rent destination
    A->>A: Trigger: account holder is the owner, never a Haily or payee account, RUL-24
    O->>A: Upload written mandate letting the bank share that account's statement lines
    CM->>A: Record tenant, agreement, rent, due day, FR-PMG-002
    T->>B: Pays rent into the owner's account
    B->>W: Statement lines for that account only, under the mandate, FR-PMG-003
    W->>A: pmg.match_rent matches lines to rent periods by amount, date and reference
    alt Rent received
        A-->>O: Rent received on date
    else Not received by due day plus grace
        A-->>O: Rent late alert, also to Haily, FR-PMG-003
    end
    T->>A: Report a repair, FR-PMG-004
    CM->>A: Collect two quotes from panel contractors with verified payees
    A-->>O: Quotes with contractor track records
    O->>A: POST /v1/repairs/id/quote-approvals, approve one, RUL-11
    A->>A: Repair escrow proposed, amount = approved quote
    O->>B: Pays the repair amount to the bank
    B->>A: Deposit confirmed
    Ct->>A: Work done, photos through the field app
    I->>A: Inspection with photos, pass or fail, FR-PMG-005
    A->>A: Release instruction, payee = contractor, trigger needs inspection pass
    Note over A: Two-person approval and dispatch as in 5.3
    B-->>A: Release confirmed
    A-->>O: Timeline: rent, repairs, inspections, photos, FR-PMG-006
```

Haily never receives rent and never appears as a rent destination (RUL-24). Rent matching reads the bank's statement lines for the owner's rent account only, and only under the owner's written mandate allowing the bank to share them (FR-PMG-003, TQ-17).

### 5.10 Paperwork and errands (J-12)

```mermaid
sequenceDiagram
    autonumber
    actor Cl as Client
    participant A as api
    actor CM as Case manager
    participant B as Partner bank
    actor Ag as Errand agent, P-17
    participant App as Field app
    participant Gov as Agency or office
    Cl->>A: GET /v1/errand-catalogue?country=GH, FR-TSK-001
    A-->>Cl: Checklist, official fees, Haily charge, target time, from cty_country_config
    Cl->>A: POST /v1/errands with checklist documents, FR-TSK-002
    A->>A: Haily charge by card or mobile money through PAY and the payment provider, official fees to held funds at the bank, FR-TSK-002
    Cl->>A: Optional standing approval for official fees up to a monthly amount, RUL-11
    Cl->>B: Pays official fees into held funds
    B->>A: Deposit confirmed
    CM->>A: Assign vetted agent, agency is a verified payee, FR-TSK-003
    Ag->>App: Step 1 lodge application, photo of acknowledgement
    App->>A: Signed evidence for the step
    A->>A: Release instruction for the official fee, payee = agency, RUL-22
    Note over A: Two-person approval and dispatch as in 5.3
    B->>Gov: Pays official fee to the agency account
    Ag->>App: Upload receipt for the step
    A->>A: Step receipted, client sees plain-language status
    Gov-->>Ag: Document ready
    Ag->>App: Upload the resulting document
    CM->>A: Check the document, FR-TSK-004
    A->>A: Errand completed only when checked
    A->>A: work.accepted creates the agent's payable in PRO, paid by Haily, FR-TSK-003, RUL-27
    Ag->>App: Handover to representative or courier with signature or photo, FR-TSK-005
    A-->>Cl: Completed, document, receipts, handover record
```

Haily's own charge is a fee payment through the payment provider (PAY, IF-02), never paid into the partner bank (FR-TSK-002). The agent is paid by Haily from its operating account under PRO (5.11) for each errand whose document Haily has checked, at the rate card's per-errand rate; client money never pays the agent (FR-TSK-003, RUL-27). Official fees are client money, held at the bank and paid to the agency only. The agent is never the payee of an official fee. Each step's fee needs the client's approval or a standing approval within its monthly amount (RUL-11), its receipt evidence and two staff approvals.

### 5.11 Pay a contracted professional (FR-PRO-001 to FR-PRO-010, RUL-26, RUL-27)

```mermaid
sequenceDiagram
    autonumber
    actor Pr as Lawyer, surveyor or runner
    participant A as api
    participant W as worker
    actor P1 as Preparer, case manager
    actor P2 as Approver with payment rights
    participant OB as Haily operating bank or mobile money provider
    Pr->>A: Sign the section, FR-RPT-005
    A->>A: Second review passes, RPT publishes work.accepted with no verdict field
    W->>W: Payable at the rate card in force at assignment, FR-PRO-002, FR-PRO-003, RUL-26
    W->>W: Withholding from the country configuration, FR-PRO-007
    W->>A: Case cost entry through cases.services, FR-PRO-010
    Pr->>A: Expense claim with receipt photo, FR-PRO-004
    P1->>A: POST /v1/pro/payment-runs with a cut-off, FR-PRO-005
    A->>A: Lines only to verified contracted_professional payees, FR-PRO-006
    P2->>A: Approve with MFA step-up, approver is not the preparer
    W->>A: Bulk payment file built, hashed and stored under Object Lock
    P2->>OB: Upload the file in the bank portal, bank dual authorisation where offered
    OB-->>P1: Confirmation file
    P1->>A: Import the confirmation, FR-PRO-009
    A->>A: Lines confirmed or failed, remittance advice per paid line, FR-PRO-007
    A-->>Pr: Status and remittance advice in My pay
    W->>A: Daily check, payables past due_by alert operations, FR-PRO-008
```

No step reads a verdict, an inspection outcome or a risk flag. Money leaves only Haily's operating account; no step touches an escrow or held funds. A failed line sends its payables back to `approved` for the next run once the payee is fixed; a line is never paid outside a run. In R1 the sources are report sections and runner months; inspections, bills of quantities and errands send `work.accepted` from R2.

### 5.12 Change a payee's account (RUL-28, FR-ESC-016, FR-ACC-013)

```mermaid
sequenceDiagram
    autonumber
    actor Py as Payee signed in, or met in person by staff
    actor CM as Case manager
    actor Cl as Client
    actor A1 as Approver 1, release rights
    actor A2 as Approver 2, release rights
    participant A as api
    participant ID as National identity system, IF-03
    participant N as NTF
    Py->>A: POST /v1/payees/id/changes with the new account and the bank's name check or a bank letter
    Note over A: No change is ever taken from a message, email or call
    CM->>A: Second person checks the account name evidence, FR-ESC-015
    A->>ID: Fresh national identity check of the payee, FR-ACC-013
    ID-->>A: Result, reference and time; no photo or biometric data kept
    A-->>Cl: Approval request showing old and new account name and last four digits
    Cl->>A: POST client approval with MFA, first
    A1->>A: Approve with MFA step-up
    A2->>A: Approve with MFA step-up
    A->>A: esc.apply_payee_change(): account_version up by one, cooling_off_until set
    A->>A: Open approvals for instructions to this payee withdrawn
    A->>N: Notice to the client on a second channel with a stop link
    alt Client or reviewer stops it during cooling-off
        Cl->>A: POST stop
        A->>A: Payee suspended, reviewer case opened, nothing paid to either account
    else Cooling-off ends
        Note over A: Releases to the new account follow 5.3
    end
```

The cooling-off period is `payee_cooling_off_hours` (72, `[TO VERIFY]` in RUL-28). The second channel is one the client did not use to approve: if they approved in the app, the notice goes by SMS and email. Where one payee serves many clients (an institution, an agency, an insurer), two staff approve the change to the payee record after the same checks, and each client approves the new account for their own escrow or held amount before any release to it; a standing approval never covers a changed account (I-42). A refund to an account other than the deposit's source (RUL-29) is a change of kind `refund_destination`: the account must be in the client's own name, the fresh identity check is of the client, and the same approvals and cooling-off apply (6.15).

---

## 6. Database design

### 6.1 Conventions

| Topic | Rule |
|---|---|
| Engine | PostgreSQL 16 with PostGIS 3 and `pgcrypto`, on RDS Multi-AZ |
| Keys | `uuid` primary keys generated in the application (time-ordered UUID version 7). Human references such as `HLR-GH-2027-00042` in a separate unique column |
| Time | `timestamptz` in UTC. Display converts to the user's zone and Ghana time (C3) |
| Money | `numeric(18,2)` plus `char(3)` ISO 4217 currency. Never floating point |
| Country | `country_id uuid NOT NULL REFERENCES cty_country(id)` on every tenant-scoped row from the first migration (FR-CTY-001). The ISO 3166-1 code lives once, in `cty_country.code`, and appears in human references such as `HLR-GH-2027-00042` and in API filters. Row-level security on `country_id` for country-scoped staff. A CI schema test fails if a table that holds client, case, money, evidence or configuration data lacks `country_id` and is not on the allow list of global tables (`core_*`, `aud_*`, `cty_cell`, `cty_directory`) |
| State | `text` column `status` with a CHECK list matching document 01 C8, plus the generic transition trigger (6.3) |
| Concurrency | `row_version int` for optimistic locking; API uses ETag and If-Match |
| Personal data | Sensitive fields encrypted at field level (section 10.6). Lookups by keyed hash (`*_bidx`) |
| Retention | Every row with personal data carries `data_class` or inherits it from its parent (6.8) |
| Roles | `tenmina_app` (DML on own tables, no DDL), `tenmina_migrate` (DDL, used only by the deploy job), `tenmina_audit_owner` (owns `aud_event`), `tenmina_safety` (only role with access to schema `safety`), `tenmina_readonly` (analytics replica) |

### 6.2 Logical entity relationships

```mermaid
erDiagram
    PERSON ||--o{ ROLE_GRANT : holds
    PERSON ||--o{ PROFESSIONAL_LICENCE : has
    ORGANISATION ||--o{ MEMBERSHIP : has
    PERSON ||--o{ MEMBERSHIP : joins
    PERSON ||--o{ ORDER : places
    ASSET ||--o{ ORDER : "is subject of"
    ORDER ||--o| CASE : creates
    CASE ||--o{ TASK : contains
    CASE ||--o{ REPORT : produces
    REPORT ||--|{ SECTION : has
    REPORT ||--o{ REPORT_CONDITION : lists
    ASSET ||--o{ BOUNDARY_VERSION : has
    BOUNDARY_VERSION ||--o{ OVERLAY_RESULT : checked
    OVERLAY_LAYER_VERSION ||--o{ OVERLAY_RESULT : "used in"
    REPORT ||--o{ ESCROW : "basis of"
    ESCROW ||--|{ ESCROW_PARTY : involves
    ESCROW ||--o{ ESCROW_CONDITION : "must close"
    ESCROW ||--o{ BANK_EVENT : records
    ESCROW ||--o{ RELEASE_INSTRUCTION : "released by"
    RELEASE_INSTRUCTION ||--|| APPROVAL_REQUEST : needs
    APPROVAL_REQUEST ||--o{ APPROVAL : collects
    ASSET ||--o{ PROJECT : "built on"
    PROJECT ||--|{ MILESTONE : has
    PROJECT ||--o| ESCROW : "funded through"
    MILESTONE ||--o{ SUBMISSION : receives
    MILESTONE ||--o{ INSPECTION : gets
    INSPECTION ||--o{ DEFECT : lists
    SUBMISSION ||--o{ SUBMISSION_ITEM : contains
    SUBMISSION_ITEM }o--|| EVIDENCE : references
    DEVICE ||--o{ SUBMISSION_ITEM : signs
    EVIDENCE ||--o{ EVIDENCE_LINK : "attached to"
    ASSET ||--o{ LISTING : "listed as"
    LISTING ||--o| REPORT : "backed by"
    LISTING ||--o{ RESERVATION : gets
    DISPUTE ||--|{ DISPUTE_SUBJECT_LINK : freezes
    PERSON ||--o{ CONSENT : gives
    PERSON ||--o{ AUDIT_EVENT : acts
    COUNTRY ||--o{ ASSET : contains
    CONFIG_VERSION ||--o{ CASE : "templates"
    COUNTRY ||--|{ COUNTRY_CONFIG : "configured by"
    CELL ||--o{ COUNTRY : hosts
    PERSON ||--o{ FAMILY_MEMBER : supports
    PERSON ||--o{ BANK_ACCOUNT : owns
    PAYEE ||--o{ RELEASE_INSTRUCTION : "paid by"
    ESCROW ||--o{ RELEASE_INSTRUCTION : "instructs from"
    INSTITUTION ||--|| PAYEE : "is paid as"
    INSTITUTION ||--o{ INVOICE : issues
    FAMILY_MEMBER ||--o{ INVOICE : "is for"
    INVOICE ||--o| FEE_PAYMENT : "paid by"
    FEE_PAYMENT }o--|| RELEASE_INSTRUCTION : through
    FAMILY_MEMBER ||--o{ CARE_PLAN : "cared for by"
    CARE_PLAN ||--|{ CARE_PLAN_ITEM : lists
    CARE_PLAN ||--o{ CARE_VISIT : schedules
    CARER ||--o{ CARE_VISIT : performs
    CARE_VISIT ||--o{ CARE_VISIT_ITEM : records
    CARE_VISIT ||--o| CARE_CONFIRMATION : "confirmed by"
    CARE_VISIT ||--o{ CARE_CONCERN : raises
    PERSON ||--o{ MANAGED_PROPERTY : owns
    ASSET ||--o| MANAGED_PROPERTY : "managed as"
    MANAGED_PROPERTY ||--|| BANK_ACCOUNT : "rent paid into"
    MANAGED_PROPERTY ||--o{ TENANCY : lets
    TENANCY ||--o{ RENT_PERIOD : expects
    RENT_PERIOD }o--o| STATEMENT_LINE : "matched to"
    MANAGED_PROPERTY ||--o{ REPAIR : needs
    REPAIR ||--|{ REPAIR_QUOTE : collects
    REPAIR ||--o| ESCROW : "funded by"
    MANAGED_PROPERTY ||--o{ PROPERTY_INSPECTION : gets
    PERSON ||--o{ ERRAND : orders
    ERRAND ||--|{ ERRAND_DOCUMENT : requires
    ERRAND ||--|{ ERRAND_STEP : "done in"
    AGENT ||--o{ ERRAND : performs
    ERRAND ||--o| HANDOVER : "ends with"
    PERSON ||--o{ POLICY : holds
    FAMILY_MEMBER ||--o{ POLICY : insures
    POLICY ||--|{ PREMIUM : schedules
    POLICY ||--o{ CLAIM : "claimed on"
    PERSON ||--o{ EVENT : funds
    EVENT ||--|{ EVENT_VENDOR : uses
    EVENT_VENDOR ||--o{ VENDOR_PAYMENT : receives
    PERSON ||--o{ PRO_AGREEMENT : "contracted under"
    PRO_AGREEMENT }o--|| PAYEE : "paid to"
    PRO_AGREEMENT ||--o{ PRO_RATE_CARD : "priced by"
    PRO_AGREEMENT ||--o{ PRO_PAYABLE : earns
    PRO_AGREEMENT ||--o{ PRO_EXPENSE_CLAIM : claims
    PRO_PAYMENT_RUN ||--|{ PRO_PAYMENT_LINE : contains
    PRO_PAYMENT_LINE ||--o{ PRO_PAYABLE : settles
    PRO_PAYMENT_LINE ||--o{ PRO_EXPENSE_CLAIM : settles
    CASE ||--o{ PRO_PAYABLE : "costed by"
    PAYEE ||--o{ PAYEE_CHANGE : "changed only by"
    ESCROW ||--o{ ESCROW_PAYEE : "may pay"
    PAYEE ||--o{ ESCROW_PAYEE : "locked on"
    BANK_EVENT ||--o| RELEASE_INSTRUCTION : "refunded to source by"
    CASE ||--o{ CASE_PARTY : names
    CASE_PARTY }o--o| NATIONAL_ID_CHECK : "verified by"
    PAYEE }o--o| NATIONAL_ID_CHECK : "verified by"
    CASE ||--o{ SEARCH_REQUEST : "searched through"
    RECHECK_DRAW ||--|{ RECHECK : selects
    RECHECK ||--o| INCIDENT : opens
    INCIDENT ||--o{ INCIDENT_FREEZE : freezes
    ESCROW ||--o{ INCIDENT_FREEZE : "frozen by"
```

Every entity except the shared kernel, the audit log and the cell directory carries `country_id` (not drawn). No PRO entity has a relationship to ESCROW, RELEASE_INSTRUCTION or BANK_EVENT (RUL-27, 6.14). PAYEE_CHANGE, ESCROW_PAYEE, NATIONAL_ID_CHECK, SEARCH_REQUEST, RECHECK and INCIDENT are in 6.15.

### 6.3 Shared kernel tables

```sql
CREATE TABLE core_allowed_transition (
  entity      text NOT NULL,            -- 'case', 'escrow', 'milestone', 'listing', 'dispute', ...
  from_status text NOT NULL,
  to_status   text NOT NULL,
  PRIMARY KEY (entity, from_status, to_status)
);
-- Seeded from document 01 C8 by migration. Generic trigger core.enforce_transition()
-- rejects any UPDATE of status that has no row here.

CREATE TABLE core_approval_request (
  id            uuid PRIMARY KEY,
  subject_type  text NOT NULL CHECK (subject_type IN
                  ('report_release','escrow_release','escrow_cancel','refund',
                   'locked_text_change','bulk_export',
                   'payee_verification',        -- bank details of any payee, FR-ADM-003
                   'bank_account_verification', -- a client's own account as rent destination, RUL-24
                   'release_setting_change',    -- FR-ADM-005 values that affect a release
                   'release_rights_grant',      -- C2: release rights granted by two administrators
                   'country_config_publish',    -- FR-CTY-004, 6.9
                   'payment_rights_grant',      -- 6.4: payment rights granted by two administrators
                   'pro_rate_card_change',      -- FR-PRO-001: a second administrator
                   'pro_payment_run',           -- FR-PRO-005: a different approver with payment rights
                   'pro_expense_exception',     -- FR-PRO-004: over the limit or no receipt
                   'payee_change')),            -- FR-ESC-016, RUL-29: two staff with release rights (6.15)
  subject_id    uuid NOT NULL,
  prepared_by   uuid NOT NULL REFERENCES acc_person(id),
  required      smallint NOT NULL DEFAULT 2,
  CHECK (required >= 2 OR (required = 1 AND subject_type IN
         ('pro_rate_card_change','pro_payment_run','pro_expense_exception'))),
                                        -- PRO: the preparer is the first person, so one approver who is
                                        -- not the preparer makes two (core.approval_not_preparer)
  status        text NOT NULL CHECK (status IN ('open','approved','rejected','withdrawn')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subject_type, subject_id, created_at)
);

CREATE TABLE core_approval (
  id            uuid PRIMARY KEY,
  request_id    uuid NOT NULL REFERENCES core_approval_request(id),
  slot          text NOT NULL,           -- e.g. 'signing_lawyer', 'reviewer', 'release_1', 'release_2'
  approver_id   uuid NOT NULL REFERENCES acc_person(id),
  decision      text NOT NULL CHECK (decision IN ('approve','reject')),
  mfa_method    text NOT NULL CHECK (mfa_method IN ('totp','webauthn','device_biometric','sms_code')),  -- FR-ACC-014, FR-ACC-015
                -- Trigger acc_no_sms_for_staff(): 'sms_code' never for an approver holding CM, RV, AD, AN, DPO, SUP, RR or PY.
  mfa_at        timestamptz NOT NULL,
  approved_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (approved_at - mfa_at <= interval '5 minutes'),     -- step-up freshness (assumption)
  UNIQUE (request_id, approver_id),                          -- one person, one approval
  UNIQUE (request_id, slot)
);
-- Trigger core.approval_not_preparer(): rejects approver_id = request.prepared_by.
-- Trigger core.approval_close(): sets request to 'approved' when count(distinct approver_id)
-- with decision 'approve' reaches 'required'.

CREATE TABLE core_outbox_event (
  id            uuid PRIMARY KEY,
  topic         text NOT NULL,
  aggregate_id  uuid NOT NULL,
  payload       jsonb NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  published_at  timestamptz
);
CREATE INDEX ON core_outbox_event (created_at) WHERE published_at IS NULL;

CREATE TABLE core_idempotency_key (
  principal_id  uuid NOT NULL,
  key           text NOT NULL,
  request_hash  bytea NOT NULL,
  response_code smallint,
  response_body jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (principal_id, key)
);
```

### 6.4 Accounts, orders, fee payments and assets

```sql
CREATE TABLE acc_person (
  id               uuid PRIMARY KEY,
  country_id     uuid NOT NULL REFERENCES cty_country(id),
  full_name_enc    bytea NOT NULL,                 -- field-level encrypted
  email_enc        bytea, email_bidx bytea UNIQUE,  -- blind index for sign-in lookup
  phone_enc        bytea, phone_bidx bytea UNIQUE,
  id_doc_number_enc bytea,                          -- Ghana Card or passport number
  id_check_status  text NOT NULL DEFAULT 'none'
                   CHECK (id_check_status IN ('none','pending','passed','failed','manual_passed')),
  password_hash    text,                            -- Argon2id
  failed_logins    smallint NOT NULL DEFAULT 0,
  locked_until     timestamptz,                     -- FR-ACC-009
  phone_changed_at timestamptz,                     -- FR-ACC-015: SMS approvals pause 72 h after
  sim_swapped_at   timestamptz,                     -- FR-ACC-015: last SIM swap the network reported
  status           text NOT NULL CHECK (status IN ('active','suspended','anonymised')),
  data_class       text NOT NULL DEFAULT 'account',
  created_at       timestamptz NOT NULL DEFAULT now(),
  row_version      int NOT NULL DEFAULT 1,
  CHECK (email_bidx IS NOT NULL OR phone_bidx IS NOT NULL)
);

CREATE TABLE acc_role_grant (
  id          uuid PRIMARY KEY,
  person_id   uuid NOT NULL REFERENCES acc_person(id),
  role        text NOT NULL CHECK (role IN ('client','seller','developer','case_manager',
                'reviewer','lawyer','surveyor','runner','contractor','inspector',
                'administrator','quantity_surveyor','representative','authority_rep',
                'project_runner','supplier',                         -- 01 C2 version 0.2
                'family_member','institution_contact','carer','errand_agent',
                'tenant','insurer_partner')),                        -- 01 C2 version 0.3
  scope_type  text CHECK (scope_type IN ('country','case','project','listing','organisation','authority',
                'family_member','institution','care_plan','managed_property','tenancy','errand','policy','event')),
  scope_id    uuid,
  release_rights boolean NOT NULL DEFAULT false,    -- FR-ESC-007; a permission, not a role (01 C2)
  payment_rights boolean NOT NULL DEFAULT false,    -- FR-PRO-005: approve professional payment runs (I-33)
  granted_by  uuid NOT NULL REFERENCES acc_person(id),
  approval_request_id uuid REFERENCES core_approval_request(id),  -- required when release_rights or payment_rights
  valid_from  timestamptz NOT NULL DEFAULT now(),
  valid_to    timestamptz,
  CHECK (NOT release_rights OR role = 'reviewer'),  -- 01 C2: case managers cannot approve; senior staff named by the founder get a reviewer grant
  CHECK (NOT release_rights OR approval_request_id IS NOT NULL),
  CHECK (NOT payment_rights OR (role IN ('reviewer','administrator') AND approval_request_id IS NOT NULL)),
  CHECK (role NOT IN ('family_member','institution_contact','carer','errand_agent','tenant','insurer_partner')
         OR scope_id IS NOT NULL)                   -- these roles are always scoped
);
-- Trigger acc.no_money_roles(): rejects release_rights on any grant whose person also holds
-- 'client', 'family_member', 'representative', 'carer', 'errand_agent', 'contractor' or 'supplier'
-- in the same country (separation of duties, RUL-11, RUL-22). It also rejects payment_rights for a person who
-- holds 'lawyer', 'surveyor', 'runner', 'inspector', 'quantity_surveyor' or 'errand_agent' in any country, so
-- no professional approves a run that pays them (FR-PRO-005). Payment rights and release rights are separate.

CREATE TABLE acc_professional_licence (
  id           uuid PRIMARY KEY,
  person_id    uuid NOT NULL REFERENCES acc_person(id),
  body         text NOT NULL,                   -- e.g. General Legal Council, licensing body for surveyors [TO VERIFY]
  number       text NOT NULL,
  expires_on   date NOT NULL,
  verified_by  uuid REFERENCES acc_person(id),
  verified_on  date,
  evidence_id  uuid REFERENCES evd_evidence(id),
  UNIQUE (body, number)
);

CREATE TABLE acc_family_member (                     -- FR-ACC-012, FR-FEE-002, FR-CARE-001
  id              uuid PRIMARY KEY,
  country_id      uuid NOT NULL REFERENCES cty_country(id),   -- the country where the person lives
  client_id       uuid NOT NULL REFERENCES acc_person(id),
  person_id       uuid REFERENCES acc_person(id),              -- set when they have their own sign-in
  full_name_enc   bytea NOT NULL,
  relationship    text NOT NULL,                                -- 'mother', 'nephew', ... free text
  phone_enc       bytea, phone_bidx bytea,                     -- confirmation channel, ADR-20
  address_enc     bytea,
  address_point   geography(Point, 4326),                      -- registered address for check-in, RUL-23
  may_confirm_visits boolean NOT NULL DEFAULT false,
  consent_id      uuid REFERENCES dpr_consent(id),             -- the family member's own notice
  status          text NOT NULL CHECK (status IN ('active','removed','anonymised')),
  data_class      text NOT NULL DEFAULT 'family',
  created_at      timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT may_confirm_visits OR phone_bidx IS NOT NULL OR person_id IS NOT NULL)
);
CREATE INDEX ON acc_family_member (client_id) WHERE status = 'active';
-- A family member is never a payee. Trigger esc.payee_not_relative() in 6.11 checks this table.

CREATE TABLE acc_bank_account (                      -- a client's OWN account, e.g. rent destination, RUL-24
  id                uuid PRIMARY KEY,
  country_id        uuid NOT NULL REFERENCES cty_country(id),
  holder_person_id  uuid NOT NULL REFERENCES acc_person(id),
  bank_partner_id   uuid NOT NULL REFERENCES adm_partner(id),  -- must be type escrow_bank, RUL-24
  account_number_enc bytea NOT NULL,
  account_name_enc  bytea NOT NULL,
  account_name_bidx bytea NOT NULL,                             -- normalised name, blind index
  name_match        text NOT NULL DEFAULT 'pending' CHECK (name_match IN ('pending','matched','mismatch')),
  verification_status text NOT NULL DEFAULT 'unverified'
                    CHECK (verification_status IN ('unverified','pending','verified','suspended')),
  evidence_id       uuid REFERENCES evd_evidence(id),          -- bank confirmation letter or name enquiry result
  approval_request_id uuid REFERENCES core_approval_request(id), -- bank_account_verification, two staff
  created_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (verification_status <> 'verified' OR (name_match = 'matched' AND approval_request_id IS NOT NULL))
);
-- Trigger acc.bank_account_holder_name(): name_match = 'matched' only when account_name_bidx equals
-- the holder's normalised full name blind index. There is no holder kind 'tenmina' and no column anywhere
-- for a Haily account number (RUL-01, RUL-24). Trigger acc.bank_account_change_resets(): any change to
-- account_number_enc or account_name_enc sets verification_status back to 'pending'.

CREATE TABLE acc_approval_key (                      -- FR-ACC-014, ADR-13: Face ID or fingerprint for approvals
  id               uuid PRIMARY KEY,
  person_id        uuid NOT NULL REFERENCES acc_person(id),
  public_key       text NOT NULL,                     -- Ed25519 SubjectPublicKeyInfo, base64; never biometric data
  key_alg          text NOT NULL DEFAULT 'EdDSA' CHECK (key_alg = 'EdDSA'),
  key_sha256       text NOT NULL UNIQUE,              -- one key belongs to one person
  device_name      text NOT NULL,
  platform         text NOT NULL CHECK (platform IN ('ios','android')),
  app              text,                              -- Tenmina-App header at enrolment
  status           text NOT NULL DEFAULT 'active' CHECK (status IN ('active','revoked')),
  last_used_at     timestamptz,
  revoked_at       timestamptz,
  revoked_by       uuid REFERENCES acc_person(id),
  revoke_reason    text,                              -- revoked_by_person, password_reset, account_locked, suspended, mfa_disabled
  created_at       timestamptz NOT NULL DEFAULT now()
);
-- Trigger acc.approval_key_rules(): the key, its hash and its person never change; a revoked key stays revoked.

CREATE TABLE acc_mfa_challenge (                     -- FR-ACC-014: one approval-key step-up
  id               uuid PRIMARY KEY,
  person_id        uuid NOT NULL REFERENCES acc_person(id),
  challenge        text NOT NULL UNIQUE,              -- 32 random bytes, base64url
  expires_at       timestamptz NOT NULL,              -- 2 minutes after issue
  used_at          timestamptz                        -- set on the first try, whatever its result
);
-- Trigger acc.mfa_challenge_rules(): used_at is set once; challenge, person and expiry never change.
-- acc_refresh_token gains mfa_method ('totp', 'device_biometric' or 'sms_code') beside mfa_at.
-- acc_one_time_code purposes: signup, login, password_reset, and (FR-ACC-015) mfa_login, mfa_step_up,
-- phone_change; only a hash of the code; SMS second-factor codes live 5 minutes.

CREATE TABLE acc_vetting (                           -- FR-CARE-002, FR-TSK-003, shared by carers and agents
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  person_id        uuid NOT NULL REFERENCES acc_person(id),
  kind             text NOT NULL CHECK (kind IN ('carer','errand_agent','runner','inspector','contractor')),
  identity_check_id uuid NOT NULL REFERENCES acc_identity_check(id),
  references_evidence_id uuid REFERENCES evd_evidence(id),
  background_check_evidence_id uuid REFERENCES evd_evidence(id),  -- police report or equivalent [TO VERIFY]
  training_evidence_id uuid REFERENCES evd_evidence(id),
  checklist_version_id uuid NOT NULL REFERENCES adm_config_version(id), -- what vetting means per country, Q-19
  status           text NOT NULL CHECK (status IN ('pending','vetted','expired','revoked')),
  vetted_by        uuid REFERENCES acc_person(id),
  vetted_at        timestamptz,
  valid_until      date,
  revoke_reason    text,
  CHECK (status <> 'vetted' OR (vetted_by IS NOT NULL AND valid_until IS NOT NULL
         AND references_evidence_id IS NOT NULL AND background_check_evidence_id IS NOT NULL))
);
CREATE UNIQUE INDEX one_live_vetting ON acc_vetting (person_id, kind) WHERE status IN ('pending','vetted');

CREATE TABLE ord_order (
  id              uuid PRIMARY KEY,
  reference       text NOT NULL UNIQUE,
  country_id    uuid NOT NULL REFERENCES cty_country(id),
  client_id       uuid NOT NULL REFERENCES acc_person(id),
  asset_id        uuid NOT NULL REFERENCES geo_asset(id),
  kind            text NOT NULL CHECK (kind IN ('verification','fresh_search','extra_inspection','listing_verification')),
  tier_config_id  uuid NOT NULL REFERENCES adm_config_version(id),
  price           numeric(18,2) NOT NULL CHECK (price >= 0),
  currency        char(3) NOT NULL,
  lead_source     text CHECK (lead_source IN ('association','webinar','referral','remittance_partner','other')),
  referral_code   text,
  terms_version_id uuid NOT NULL REFERENCES adm_locked_text_version(id),
  status          text NOT NULL CHECK (status IN ('draft','awaiting_payment','paid','cancelled','refunded')),
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON ord_order (client_id, created_at DESC);

CREATE TABLE pay_fee_payment (
  id              uuid PRIMARY KEY,
  purpose         text NOT NULL CHECK (purpose IN ('report_fee','escrow_fee','inspection_fee',
                    'listing_fee','success_fee','construction_mgmt_fee','api_fee','conveyancing_fee',
                    'institution_service_fee','care_service_fee','property_mgmt_fee','errand_fee',
                    'event_service_fee')),               -- new line fees provisional until pricing, Q-20, TQ-22
  payer_id        uuid NOT NULL REFERENCES acc_person(id),
  order_id        uuid REFERENCES ord_order(id),
  invoice_id      uuid REFERENCES pay_invoice(id),
  amount          numeric(18,2) NOT NULL CHECK (amount > 0),
  currency        char(3) NOT NULL,
  method          text NOT NULL CHECK (method IN ('card','mobile_money','bank_transfer_offline')),
  provider        text NOT NULL,
  provider_ref    text UNIQUE,
  card_last4      char(4),                          -- never the full number, FR-PAY-002
  status          text NOT NULL CHECK (status IN ('initiated','confirmed','failed','refunded','partially_refunded')),
  confirmed_at    timestamptz,
  CHECK (order_id IS NOT NULL OR invoice_id IS NOT NULL)
);
-- RUL-01: there is no purpose for purchase, construction or project money, and no table
-- anywhere that stores a client balance. A CI schema test fails if a column named
-- like '%balance%' or '%wallet%' appears.

CREATE TABLE geo_asset (
  id              uuid PRIMARY KEY,
  country_id    uuid NOT NULL REFERENCES cty_country(id),
  type            text NOT NULL CHECK (type IN ('plot','building','offplan_unit')),
  locality        text NOT NULL,
  plot_number     text,
  site_plan_ref   text,
  ghana_post_gps  text,
  current_boundary_id uuid,                        -- FK to geo_boundary_version
  disputed_flag   boolean NOT NULL DEFAULT false,  -- drives RUL-17
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON geo_asset (country_id, locality, plot_number);

CREATE TABLE geo_boundary_version (
  id           uuid PRIMARY KEY,
  asset_id     uuid NOT NULL REFERENCES geo_asset(id),
  geom         geometry(MultiPolygon, 4326) NOT NULL CHECK (ST_IsValid(geom)),
  source       text NOT NULL CHECK (source IN ('surveyor_coordinates','digitised_site_plan','records_programme')),
  captured_by  uuid NOT NULL REFERENCES acc_person(id),
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON geo_boundary_version USING gist (geom);

CREATE TABLE geo_overlay_result (
  id                 uuid PRIMARY KEY,
  boundary_id        uuid NOT NULL REFERENCES geo_boundary_version(id),
  layer_version_id   uuid NOT NULL REFERENCES geo_overlay_layer_version(id),
  outcome            text NOT NULL CHECK (outcome IN ('inside','near','clear')),
  distance_m         numeric(10,2),
  buffer_m           numeric(10,2) NOT NULL,       -- from adm_setting at run time
  computed_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (boundary_id, layer_version_id)
);
```

### 6.5 Cases, reports and escrow

```sql
CREATE TABLE case_case (
  id               uuid PRIMARY KEY,
  reference        text NOT NULL UNIQUE,
  country_id     uuid NOT NULL REFERENCES cty_country(id),
  order_id         uuid UNIQUE REFERENCES ord_order(id),            -- FR-ORD-004; null only for line cases below
  asset_id         uuid REFERENCES geo_asset(id),                  -- null for institution and vendor cases
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  account_id       uuid NOT NULL REFERENCES esc_client_account(id),   -- FR-ESC-025; same client and country (trigger)
  product_line     text NOT NULL CHECK (product_line IN ('land','building','fresh_search',
                     'institution_verification',   -- FEE, FR-FEE-001
                     'property_onboarding',        -- PMG, FR-PMG-001
                     'vendor_verification')),      -- EVT, FR-EVT-001; ADR-21
  template_version_id uuid NOT NULL REFERENCES adm_config_version(id),
  status           text NOT NULL CHECK (status IN ('paid','in_progress','on_hold',
                     'in_review','released','cancelled')),   -- 01 C8: a case starts at Paid
  hold_reason      text,
  risk_flag        boolean NOT NULL DEFAULT false,
  case_manager_id  uuid REFERENCES acc_person(id),
  data_class       text NOT NULL DEFAULT 'case_report',
  created_at       timestamptz NOT NULL DEFAULT now(),
  row_version      int NOT NULL DEFAULT 1,
  CHECK (status <> 'on_hold' OR hold_reason IS NOT NULL),
  CHECK (product_line IN ('institution_verification','vendor_verification') OR asset_id IS NOT NULL),
  CHECK (product_line IN ('institution_verification','property_onboarding','vendor_verification')
         OR order_id IS NOT NULL)
);
CREATE INDEX ON case_case (status, country_id);

CREATE TABLE case_task (
  id              uuid PRIMARY KEY,
  case_id         uuid NOT NULL REFERENCES case_case(id),
  step_key        text NOT NULL,                     -- from template, e.g. 'site_visit'
  owner_role      text NOT NULL,
  assignee_id     uuid REFERENCES acc_person(id),
  second_assignee_id uuid REFERENCES acc_person(id), -- RUL-17 two people on disputed plots
  due_at          timestamptz NOT NULL,
  due_change_reason text,
  required_evidence jsonb NOT NULL,                  -- list of evidence kinds from template
  status          text NOT NULL CHECK (status IN ('open','in_progress','done','cancelled')),
  completed_at    timestamptz,
  CHECK (second_assignee_id IS NULL OR second_assignee_id <> assignee_id)
);
CREATE INDEX ON case_task (assignee_id, status, due_at);
-- Trigger case.task_done_requires_evidence(): rejects status 'done' unless every kind in
-- required_evidence has a matching evd_link row (FR-CASE-004).
-- Trigger case.site_visit_risk(): for step_key 'site_visit' on an asset with disputed_flag,
-- rejects assignment without a passed case_risk_screen and a second assignee (RUL-17).
-- Trigger case.search_task_source(): for step_key 'official_search' or 'fresh_search', rejects status 'done'
-- unless the task has a usable case_search_request (6.15). A copy handed over by a runner, seller, agent or
-- client may be stored as evidence kind 'search_copy_unverified', which never meets the requirement (RUL-30).

CREATE TABLE rpt_report (
  id               uuid PRIMARY KEY,
  case_id          uuid NOT NULL REFERENCES case_case(id),
  version          int NOT NULL,
  template_version_id uuid NOT NULL REFERENCES adm_config_version(id),
  scope_text_version_id uuid NOT NULL REFERENCES adm_locked_text_version(id), -- RUL-04
  overall_verdict  text CHECK (overall_verdict IN ('red','amber','green')),
  status           text NOT NULL CHECK (status IN ('draft','in_review','approved','released','superseded')),
  approval_request_id uuid REFERENCES core_approval_request(id),
  pdf_object_key   text,
  pdf_sha256       bytea CHECK (pdf_sha256 IS NULL OR length(pdf_sha256) = 32),
  released_at      timestamptz,
  supersedes_id    uuid REFERENCES rpt_report(id),
  correction_reason text,
  UNIQUE (case_id, version),
  CHECK (status <> 'released' OR (pdf_sha256 IS NOT NULL AND released_at IS NOT NULL)),
  CHECK (supersedes_id IS NULL OR correction_reason IS NOT NULL)
);
-- Trigger rpt.freeze_released(): rejects any UPDATE to a released row except status -> 'superseded'
-- (FR-RPT-010). Trigger rpt.verdict_rule(): rejects overall_verdict = 'green' if any rpt_section
-- with number between 4 and 10 has verdict 'red' (RUL-02; the report template also says 4 to 10).

CREATE TABLE rpt_section (
  id           uuid PRIMARY KEY,
  report_id    uuid NOT NULL REFERENCES rpt_report(id),
  number       smallint NOT NULL CHECK (number BETWEEN 1 AND 14),
  owner_role   text NOT NULL,
  findings     jsonb NOT NULL DEFAULT '{}',
  verdict      text CHECK (verdict IN ('red','amber','green')),
  proposed_verdict text CHECK (proposed_verdict IN ('red','amber','green')),  -- from GEO for section 7
  UNIQUE (report_id, number)
);

CREATE TABLE rpt_signature (
  id           uuid PRIMARY KEY,
  section_id   uuid NOT NULL REFERENCES rpt_section(id),
  signer_id    uuid NOT NULL REFERENCES acc_person(id),
  licence_id   uuid NOT NULL REFERENCES acc_professional_licence(id),
  signed_at    timestamptz NOT NULL DEFAULT now(),
  content_sha256 bytea NOT NULL                     -- hash of section content at signing
);
-- Trigger rpt.licence_valid(): rejects if licence unverified or expires_on < signed_at (RUL-20).

CREATE TABLE esc_client_account (                 -- FR-ESC-025, decision 2026-11-17: one per client per country
  id               uuid PRIMARY KEY,
  reference        text NOT NULL UNIQUE,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  bank_partner_id  uuid NOT NULL REFERENCES adm_partner(id),
  virtual_account_ref text,                         -- the client's one pay-in reference, issued by the bank (RUL-34)
  status           text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  opened_at        timestamptz NOT NULL DEFAULT now(),
  closed_at        timestamptz,
  UNIQUE (client_id, country_id),
  UNIQUE (country_id, virtual_account_ref)
);                                                  -- no balance column: the balance is the sum of its lines (ADR-18, ADR-26)

CREATE TABLE esc_escrow (                         -- a line of a client account: the free balance (held_funds) or a commitment
  id               uuid PRIMARY KEY,
  reference        text NOT NULL UNIQUE,
  country_id     uuid NOT NULL REFERENCES cty_country(id),
  kind             text NOT NULL CHECK (kind IN ('purchase','construction','offplan','project_fund',
                     'held_funds',        -- FR-ESC-014: institution payments, care visits, errands; ADR-18
                     'repair',            -- FR-PMG-005
                     'event',             -- FR-EVT-002
                     'own')),             -- FR-ESC-029: created and named by the client
  name             text,                                          -- FR-ESC-029: the client's name for an own commitment
  purpose          text,                                          -- FR-ESC-029: from the country's list
  target_date      date,                                          -- FR-ESC-029: optional
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  asset_id         uuid REFERENCES geo_asset(id),                -- null for held_funds and event
  report_id        uuid REFERENCES rpt_report(id),
  project_id       uuid REFERENCES bld_project(id),
  bank_partner_id  uuid NOT NULL REFERENCES adm_partner(id),     -- must be type escrow_bank
  bank_reference   text,
  programme_account_id uuid REFERENCES esc_programme_account(id), -- RUL-34: the bank's escrow account for this
                                                                  -- currency and country, or a pilot single_escrow account (6.16)
  virtual_account_ref text,                                       -- RUL-34: this escrow's virtual account number or
                                                                  -- unique reference, issued by the bank
  agreed_amount    numeric(18,2) CHECK (agreed_amount > 0),       -- recorded fact, not a balance; for an own
                                                                  -- commitment the client's optional target
  held_back_amount numeric(18,2) NOT NULL DEFAULT 0 CHECK (held_back_amount >= 0),  -- FR-ESC-020: set only by the
                                                                  -- escrow terms; recorded fact, not a balance
  currency         char(3) NOT NULL,                              -- the price currency: the country's own unless its
                                                                  -- configuration allows another (RUL-35, Q-32)
  conversion_choice text NOT NULL DEFAULT 'on_deposit'
                     CHECK (conversion_choice IN ('on_deposit','at_release')),  -- RUL-36, FR-ESC-022 (6.17)
  fx_buffer_pct    numeric(5,2) CHECK (fx_buffer_pct >= 0),       -- RUL-36: fx_hold_buffer_pct copied at the choice
  conversion_chosen_by uuid REFERENCES acc_person(id),            -- the client
  conversion_chosen_at timestamptz,
  terms_version_id uuid NOT NULL REFERENCES adm_locked_text_version(id),
  status           text NOT NULL CHECK (status IN ('proposed','agreed','funded','ready_to_release',
                     'client_approved','release_approved','partly_released','released','frozen','cancelled')),
                     -- matches 01 C8 version 0.2. A held_funds escrow lives in funded or partly_released
  fresh_search_case_id uuid REFERENCES case_case(id),
  created_at       timestamptz NOT NULL DEFAULT now(),
  CHECK (kind <> 'purchase' OR report_id IS NOT NULL),
  CHECK (kind NOT IN ('construction','offplan','project_fund') OR project_id IS NOT NULL),
  CHECK (kind IN ('held_funds','event','own') OR asset_id IS NOT NULL),
  CHECK (kind = 'own' OR agreed_amount IS NOT NULL),
  CHECK (kind <> 'own' OR (name IS NOT NULL AND purpose IS NOT NULL)),
  CHECK (kind <> 'held_funds' OR agreed_amount >= 0),             -- a held_funds escrow has no fixed price
  CHECK (status = 'proposed' OR (programme_account_id IS NOT NULL AND virtual_account_ref IS NOT NULL)),  -- RUL-34
  CHECK (held_back_amount = 0 OR (kind <> 'held_funds' AND held_back_amount < agreed_amount)),          -- FR-ESC-020
  CHECK (conversion_choice = 'on_deposit' OR fx_buffer_pct IS NOT NULL)                                 -- RUL-36
);
CREATE INDEX ON esc_escrow (client_id, kind, status);
CREATE UNIQUE INDEX one_escrow_per_virtual_account
  ON esc_escrow (programme_account_id, virtual_account_ref) WHERE virtual_account_ref IS NOT NULL;
-- Bank payment instructions shown to clients are read from adm_partner (bank), esc_programme_account and
-- esc_escrow.virtual_account_ref only. No column holds a Haily account number (FR-ESC-003). Trigger
-- esc.programme_account_match(): the programme account's country and currency equal the escrow's, and a
-- single_escrow account serves one escrow only. held_back_amount is non-zero only where the terms version has a
-- held-back clause, which each country's lawyer must approve first (Q-30). Trigger esc.price_currency(): currency
-- is the country's currency (cty_country.currency) unless the published country configuration lists another price
-- currency for the escrow kind; Ghana's lists none until the lawyer answers Q-32 (RUL-35). The escrow's foreign
-- currency virtual accounts, if any, are in esc_fx_account (6.17). conversion_choice may change only before the first
-- deposit in a foreign currency; later the client converts early by accepting a quote for a conversion instruction.
-- Trigger esc.unused_funds(): an escrow cannot move to 'released' or 'cancelled' while esc_confirmed_funds shows
-- held_at_bank above zero in any of its currencies; money left over goes back by refund instructions to the source of
-- each deposit (RUL-36, RUL-29, FR-ESC-022).

CREATE TABLE esc_condition (
  id            uuid PRIMARY KEY,
  escrow_id     uuid NOT NULL REFERENCES esc_escrow(id),
  source_condition_id uuid REFERENCES rpt_condition(id),  -- copied from section 11, FR-RPT-009
  text          text NOT NULL,
  status        text NOT NULL CHECK (status IN ('open','closed','waived_by_approval')),
  release_part  text NOT NULL DEFAULT 'main' CHECK (release_part IN ('main','held_back')),  -- FR-ESC-020
  closed_by     uuid REFERENCES acc_person(id),
  closed_at     timestamptz,
  CHECK (status = 'open' OR (closed_by IS NOT NULL AND closed_at IS NOT NULL))
);
-- Trigger: closing requires at least one evd_link to this condition (FR-ESC-005).
-- A 'held_back' condition (for example, the buyer's registration lodged at the Lands Commission, Q-30) exists
-- only on an escrow with held_back_amount > 0, and is copied from the escrow terms, not added later.

CREATE TABLE esc_release_instruction (
  id               uuid PRIMARY KEY,
  escrow_id        uuid NOT NULL REFERENCES esc_escrow(id),
  kind             text NOT NULL CHECK (kind IN ('release','partial_release','cancel_refund',
                     'conversion',       -- RUL-36: between the escrow's own two virtual accounts, never to a payee (6.17)
                     'commitment_fund','commitment_return')),  -- FR-ESC-027, 028: inside one client's account, pays nobody
  to_escrow_id     uuid REFERENCES esc_escrow(id),                -- the other line of the same account; move kinds only
  milestone_id     uuid REFERENCES bld_milestone(id),
  subject_type     text CHECK (subject_type IN ('milestone','fee_invoice','care_visit','errand_step',
                     'repair','event_vendor_payment','premium')),   -- FR-ESC-010
  subject_id       uuid,
  payee_party_id   uuid REFERENCES esc_party(id),
  payee_id         uuid REFERENCES esc_payee(id),                 -- ADR-17; null only for cancel_refund
  standing_approval_id uuid REFERENCES esc_standing_approval(id), -- RUL-11; care_visit and errand_step only
  amount           numeric(18,2) NOT NULL CHECK (amount > 0),
  holdback_amount  numeric(18,2) NOT NULL DEFAULT 0 CHECK (holdback_amount >= 0),  -- RUL-09
  currency         char(3) NOT NULL,                              -- the currency drawn from; for a conversion, the from currency
  to_currency      char(3),                                       -- conversion only: the escrow's other virtual account
  fx_quote_id      uuid REFERENCES esc_fx_quote(id),              -- RUL-35: the accepted quote for a conversion or converting refund
  prepared_by      uuid NOT NULL REFERENCES acc_person(id),
  approval_request_id uuid REFERENCES core_approval_request(id),  -- two staff (RUL-05); null only for the two move kinds
  client_approved_at timestamptz,                                -- RUL-11; a move needs it with a second factor
  status           text NOT NULL CHECK (status IN ('draft','pending_approval','approved',
                     'sent','confirmed','rejected_by_bank','withdrawn')),
  document_sha256  bytea,
  kms_signature    bytea,
  sent_at          timestamptz,
  bank_confirmation_event_id uuid REFERENCES esc_bank_event(id),
  refund_source_event_id uuid REFERENCES esc_bank_event(id),         -- RUL-29: the deposit this refund returns
  refund_change_id uuid REFERENCES esc_payee_change(id),             -- RUL-29 exception, kind refund_destination (6.15)
  payee_account_version int,                                         -- RUL-28: esc_payee.account_version at preparation
  release_part     text NOT NULL DEFAULT 'main' CHECK (release_part IN ('main','held_back')),  -- FR-ESC-020
  clock_started_at timestamptz,                                       -- FR-ESC-018: last of this release's conditions closed,
                                                                      -- or preparation time when it has none
  last_approval_at timestamptz,                                       -- the second staff approval (RUL-05)
  send_due_on      date,                                              -- working day of last_approval_at (RUL-33)
  bank_pay_due_on  date,                                              -- sent date + release_bank_pay_working_days (NFR-PERF-06)
  CHECK (kind <> 'partial_release' OR milestone_id IS NOT NULL OR subject_id IS NOT NULL),
  CHECK ((subject_type IS NULL) = (subject_id IS NULL)),
  CHECK (kind IN ('cancel_refund','conversion') OR payee_id IS NOT NULL),   -- RUL-22: every release names a payee
  CHECK ((kind = 'conversion') = (to_currency IS NOT NULL)),
  CHECK (kind <> 'conversion' OR (payee_id IS NULL AND fx_quote_id IS NOT NULL AND to_currency <> currency
         AND subject_id IS NULL AND milestone_id IS NULL)),
  CHECK ((kind = 'cancel_refund') = (refund_source_event_id IS NOT NULL)),   -- FR-ESC-017: one deposit per refund
  CHECK (refund_change_id IS NULL OR kind = 'cancel_refund'),
  CHECK ((payee_id IS NULL) = (payee_account_version IS NULL)),
  CHECK (standing_approval_id IS NULL OR subject_type IN ('care_visit','errand_step')),   -- RUL-11
  CHECK (status NOT IN ('sent','confirmed') OR (document_sha256 IS NOT NULL AND kms_signature IS NOT NULL)),
  CHECK (status NOT IN ('approved','sent','confirmed') OR (last_approval_at IS NOT NULL AND send_due_on IS NOT NULL)),
  CHECK (release_part = 'main' OR kind = 'release')
);
CREATE UNIQUE INDEX one_live_instruction_per_milestone
  ON esc_release_instruction (milestone_id)
  WHERE status IN ('pending_approval','approved','sent','confirmed') AND milestone_id IS NOT NULL;
CREATE UNIQUE INDEX one_live_instruction_per_subject
  ON esc_release_instruction (subject_type, subject_id)
  WHERE status IN ('pending_approval','approved','sent','confirmed') AND subject_id IS NOT NULL;
CREATE UNIQUE INDEX one_live_refund_per_deposit
  ON esc_release_instruction (refund_source_event_id)
  WHERE status IN ('pending_approval','approved','sent','confirmed') AND refund_source_event_id IS NOT NULL;
-- Trigger esc.release_blockers() BEFORE UPDATE to 'approved' or 'sent' raises if:
--   any esc_condition for the escrow with the instruction's release_part
--     is 'open'; a 'held_back' release also needs the main release
--     confirmed (I-47)                                                  (RUL-06, FR-ESC-020)
--   any open dsp_dispute is linked to the escrow, project or milestone   (RUL-15)
--   escrow kind 'purchase' or 'offplan' (a land, building, off-plan or listing
--     purchase), kind <> 'cancel_refund', and the fresh-search case is missing,
--     not released, or the registry_result_date of its search request
--     (6.15) or the completed_at of its site visit task is more than
--     'fresh_search_window_days' (14, [TO VERIFY]) before today (I-48)  (RUL-07, FR-ESC-006)
--     Never applied to held_funds, construction, project_fund, repair or
--     event escrows: fee, care, errand and other releases need no fresh search
--   approval request is not 'approved'                                   (RUL-05)
--   milestone set and no inspection with outcome pass or pass_with_defects (RUL-09)
--   client_approved_at is null for kinds that need client approval, unless
--     subject_type is 'care_visit' or 'errand_step' and an active standing
--     approval covers it within its monthly amount (6.11)               (RUL-11)
--   payee is not 'verified' with name_match 'matched', or its kind is not
--     allowed for subject_type, or it is the client, a family member of
--     the client or the client's representative (6.11)                   (RUL-22, FR-ESC-015)
--   subject_type 'care_visit' and the visit is not 'confirmed'            (RUL-23)
--   subject_type 'errand_step' and the step has no receipt or the agency
--     is not the payee                                                    (RUL-23, FR-TSK-003)
--   subject_type 'repair' and the repair has no inspection with pass      (FR-PMG-005)
--   subject_type 'premium' and the payee kind is not 'insurer'            (RUL-25)
--   subject_type 'fee_invoice' and the invoice has no client approval, the
--     payee is not the invoice's institution, or the institution is not
--     eligible_for_direct_payment                                         (FR-FEE-003, FR-FEE-006, RUL-11)
--   amount exceeds held_at_bank in esc_confirmed_funds for the escrow
--     less its other live instructions, for every escrow kind and for
--     refunds; held_at_bank comes only from esc_bank_event rows matched
--     by virtual account number or reference (6.16, ADR-18, ADR-26)     (RUL-34, FR-ESC-019, FR-ESC-014)
--   the escrow has no programme account or virtual account reference,
--     or its latest esc_bank_position is 'mismatch' (6.16)               (RUL-34, FR-ESC-019)
--   payee_account_version differs from esc_payee.account_version, the
--     escrow has no live esc_escrow_payee row for that payee and version,
--     or the payee's cooling_off_until is in the future (6.15)            (RUL-28, FR-ESC-016)
--   kind 'cancel_refund' and refund_source_event_id is not a 'deposit' of
--     this escrow, the amount exceeds that deposit less refunds confirmed
--     for it, or the deposit's source account is unknown or cannot receive
--     and refund_change_id is not an applied refund_destination change for
--     that deposit whose cooling_off_until has passed (6.15)              (RUL-29, FR-ESC-017)
--   an esc_incident_freeze for the escrow is not lifted (6.15)            (RUL-32, FR-RPT-012)
--   kind 'conversion' and fx_quote_id is not a quote for this escrow with
--     the same currencies and amount, accepted by the client, of purpose
--     'release_conversion' (or 'deposit' for conversion on deposit), and
--     within expires_at at the client's acceptance; or to_currency is
--     not one of the escrow's own virtual accounts (6.17)                 (RUL-35, RUL-36, FR-ESC-023)
--   kind 'release' or 'partial_release' and the escrow's confirmed funds
--     in the instruction's currency, after confirmed conversions and less
--     other live instructions, are short of the amount: the shortfall is
--     shown to the client with a top-up request (escrow.fx_shortfall)     (RUL-36, FR-ESC-022)
--   kind 'cancel_refund' whose currency differs from the currency of the
--     deposit it refunds, and fx_quote_id is not an accepted quote of
--     purpose 'refund_conversion' for it (6.17)                            (RUL-35, RUL-29)
-- The bank instruction for a refund names the deposit's source account exactly as the bank's
-- confirmation gave it, or the account of the applied refund_destination change (9.1).
-- A conversion instruction draws on the escrow's virtual account in `currency` and credits its own virtual account in
-- to_currency; it needs the client's acceptance of the quote (recorded as client_approved_at) and two staff approvals
-- like any instruction (RUL-05). The confirmed-funds blocker above applies to it in the from currency.
```

### 6.6 Evidence, mobile, construction, listings and disputes

```sql
CREATE TABLE evd_evidence (
  id              uuid PRIMARY KEY,
  object_key      text NOT NULL UNIQUE,
  object_version  text NOT NULL,                       -- S3 version ID
  sha256          bytea NOT NULL CHECK (length(sha256) = 32),
  media_type      text NOT NULL,
  size_bytes      bigint NOT NULL CHECK (size_bytes > 0),
  provenance      text NOT NULL CHECK (provenance IN ('app_captured','uploaded','system_generated')),
  device_id       uuid REFERENCES mob_device(id),
  signature_valid boolean,                             -- FR-EVD-006
  uploader_id     uuid NOT NULL REFERENCES acc_person(id),
  captured_at     timestamptz,                         -- device time
  received_at     timestamptz NOT NULL DEFAULT now(),  -- server time
  position        geography(Point, 4326),
  position_accuracy_m numeric(8,2),
  scan_status     text NOT NULL CHECK (scan_status IN ('pending','clean','rejected')),
  data_class      text NOT NULL,
  retain_until    date NOT NULL,                       -- mirrors S3 Object Lock date
  deleted_at      timestamptz,                         -- set only by retention job, logged
  CHECK (provenance <> 'app_captured' OR (device_id IS NOT NULL AND signature_valid IS NOT NULL))
);
CREATE INDEX ON evd_evidence (sha256);                 -- duplicate-hash fraud check
CREATE INDEX ON evd_evidence USING gist (position);

CREATE TABLE evd_link (
  evidence_id   uuid NOT NULL REFERENCES evd_evidence(id),
  subject_type  text NOT NULL CHECK (subject_type IN ('case','task','report_section','escrow_condition',
                  'milestone','inspection','defect','listing','dispute','consent','licence','invoice',
                  'payee','bank_account','vetting','institution','fee_invoice','fee_payment','fee_runner_task',
                  'care_visit','care_visit_item','care_concern','checkin',
                  'managed_property','tenancy','rent_period','repair','repair_quote','property_inspection',
                  'errand','errand_document','errand_step','handover',
                  'policy','premium','claim','event_vendor','event_vendor_payment',
                  'search_request','payee_change','recheck','report_incident')),   -- 01 v0.12, 6.15
  subject_id    uuid NOT NULL,
  evidence_kind text NOT NULL,                          -- matches template requirement keys
  linked_by     uuid NOT NULL REFERENCES acc_person(id),
  linked_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (evidence_id, subject_type, subject_id)
);
-- tenmina_app has INSERT and SELECT only on evd_evidence and evd_link, plus UPDATE on
-- scan_status, signature_valid and deleted_at columns. No DELETE (FR-EVD-002).
-- Trigger evd.official_search_link(): a link with evidence_kind 'official_search_result' is accepted only on
-- subject_type 'search_request', and only when linked_by and the evidence's uploader_id both hold a
-- 'case_manager' or 'reviewer' grant in the country and neither holds 'runner', 'seller', 'developer',
-- 'client', 'errand_agent' or 'representative' there (RUL-30, FR-CASE-016).

CREATE TABLE mob_device (                            -- Haily Field installs; ADR-22, 8.2
  id               uuid PRIMARY KEY,
  person_id        uuid NOT NULL REFERENCES acc_person(id),
  platform         text NOT NULL CHECK (platform IN ('android','ios')),
  app_id           text NOT NULL,                       -- package name or bundle ID of Haily Field
  public_key_spki  bytea NOT NULL,                      -- ECDSA P-256
  key_security     text NOT NULL CHECK (key_security IN ('strongbox','tee','secure_enclave','software')),
  attestation_kind text NOT NULL CHECK (attestation_kind IN ('android_key_attestation','app_attest')),
  attestation_chain bytea[],                            -- Android certificate chain, or the App Attest object
  app_attest_key_id bytea,                              -- iOS only
  app_attest_counter bigint,                            -- iOS only; must increase on every assertion
  integrity_verdict jsonb,                              -- latest Play Integrity or App Attest result
  app_signing_digest bytea,                             -- Android signing certificate digest, or iOS team and bundle ID hash
  model            text, os_version text, app_version text,
  status           text NOT NULL CHECK (status IN ('active','revoked')),
  registered_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (key_security <> 'secure_enclave' OR platform = 'ios'),
  CHECK (key_security NOT IN ('strongbox','tee') OR platform = 'android'),
  CHECK ((attestation_kind = 'app_attest') = (platform = 'ios'))
);

CREATE TABLE mob_checkin (                           -- FR-MOB-012, RUL-23; ADR-19
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  device_id        uuid NOT NULL REFERENCES mob_device(id),
  person_id        uuid NOT NULL REFERENCES acc_person(id),
  subject_type     text NOT NULL CHECK (subject_type IN ('care_visit','property_inspection','milestone_inspection','errand_step')),
  subject_id       uuid NOT NULL,
  kind             text NOT NULL CHECK (kind IN ('checkin','checkout')),
  manifest_id      uuid NOT NULL REFERENCES mob_signed_manifest(id),   -- signed like evidence, 8.4
  position         geography(Point, 4326) NOT NULL,
  accuracy_m       numeric(8,2) NOT NULL,
  registered_point geography(Point, 4326) NOT NULL,                     -- copied at verification time
  distance_m       numeric(10,2) NOT NULL,
  within_radius    boolean NOT NULL,                                    -- distance_m <= adm_setting checkin_radius_m
  device_time      timestamptz NOT NULL,
  received_at      timestamptz NOT NULL DEFAULT now(),
  signature_valid  boolean NOT NULL,
  UNIQUE (subject_type, subject_id, kind)
);
-- A checkout row needs an earlier checkin row for the same subject (trigger mob.checkout_after_checkin()).
-- Outside the radius is allowed but flagged `outside_address_radius` in mob_fraud_flag for a reviewer.

CREATE TABLE mob_fraud_flag (
  id           uuid PRIMARY KEY,
  evidence_id  uuid NOT NULL REFERENCES evd_evidence(id),
  kind         text NOT NULL CHECK (kind IN ('outside_buffer','time_gap','before_previous_pass',
                 'duplicate_hash','metadata_mismatch','bad_signature','software_key',
                 'outside_address_radius','checkout_too_soon')),      -- care visits and inspections
  detail       jsonb NOT NULL,
  status       text NOT NULL CHECK (status IN ('open','cleared','upheld')),
  reviewed_by  uuid REFERENCES acc_person(id),
  reviewed_at  timestamptz
);

CREATE TABLE bld_project (
  id              uuid PRIMARY KEY,
  country_id    uuid NOT NULL REFERENCES cty_country(id),
  type            text NOT NULL CHECK (type IN ('construction','offplan','funds')),
  asset_id        uuid REFERENCES geo_asset(id),
  client_id       uuid NOT NULL REFERENCES acc_person(id),
  contractor_id   uuid REFERENCES bld_panel_member(id),
  runner_person_id uuid REFERENCES acc_person(id),        -- person running a funded project
  schedule_version_id uuid NOT NULL REFERENCES adm_config_version(id),
  budget          numeric(18,2) NOT NULL, currency char(3) NOT NULL,
  status          text NOT NULL CHECK (status IN ('setup','active','paused','completed','cancelled')),
  CHECK (type = 'funds' OR asset_id IS NOT NULL)
);

CREATE TABLE bld_milestone (
  id              uuid PRIMARY KEY,
  project_id      uuid NOT NULL REFERENCES bld_project(id),
  seq             smallint NOT NULL,
  key             text NOT NULL,                       -- 'foundation', 'blocks', ... or a fund stage
  share_pct       numeric(5,2) NOT NULL CHECK (share_pct > 0 AND share_pct <= 100),
  amount          numeric(18,2) NOT NULL, currency char(3) NOT NULL,
  status          text NOT NULL CHECK (status IN ('not_started','submitted','evidence_checked',
                    'returned','inspection_scheduled','inspected','client_approved','release_approved',
                    'paid','frozen')),                   -- matches 01 C8 Milestone, version 0.2
  inspector_id    uuid REFERENCES bld_panel_member(id),
  UNIQUE (project_id, seq)
);
-- Constraint trigger: sum(share_pct) per project = 100 at commit (deferred).

CREATE TABLE bld_conflict_link (
  inspector_id   uuid NOT NULL REFERENCES bld_panel_member(id),
  contractor_id  uuid NOT NULL REFERENCES bld_panel_member(id),
  reason         text NOT NULL,
  PRIMARY KEY (inspector_id, contractor_id)
);
-- Trigger bld.no_conflicted_inspector(): rejects bld_milestone.inspector_id when a
-- bld_conflict_link exists with the project's contractor, or both share an organisation (RUL-10).

CREATE TABLE bld_inspection (
  id            uuid PRIMARY KEY,
  milestone_id  uuid NOT NULL REFERENCES bld_milestone(id),
  inspector_id  uuid NOT NULL REFERENCES bld_panel_member(id),
  scheduled_for date NOT NULL,
  outcome       text CHECK (outcome IN ('pass','pass_with_defects','fail')),
  defect_value  numeric(18,2) NOT NULL DEFAULT 0 CHECK (defect_value >= 0),
  recorded_at   timestamptz,
  CHECK (outcome <> 'pass_with_defects' OR defect_value > 0)
);

CREATE TABLE lst_listing (
  id             uuid PRIMARY KEY,
  country_id   uuid NOT NULL REFERENCES cty_country(id),
  asset_id       uuid NOT NULL REFERENCES geo_asset(id),
  seller_org_id  uuid REFERENCES acc_organisation(id),
  seller_id      uuid NOT NULL REFERENCES acc_person(id),
  report_id      uuid REFERENCES rpt_report(id),
  price          numeric(18,2) NOT NULL, currency char(3) NOT NULL,
  status         text NOT NULL CHECK (status IN ('draft','in_verification','rejected','live',
                   'suspended','expired','reserved','sold')),
  badge_expires_at timestamptz,
  search_doc     tsvector,
  CHECK (status NOT IN ('live','reserved') OR (report_id IS NOT NULL AND badge_expires_at IS NOT NULL))
);
CREATE INDEX ON lst_listing USING gin (search_doc);
CREATE INDEX ON lst_listing (country_id, status, price);
-- Trigger lst.publish_rule(): to 'live' only if the report is released, overall verdict green,
-- and released_at within adm_setting 'listing_report_max_age_days' (RUL-12).

CREATE TABLE dsp_dispute (
  id            uuid PRIMARY KEY,
  opened_by     uuid NOT NULL REFERENCES acc_person(id),
  reason        text NOT NULL,
  status        text NOT NULL CHECK (status IN ('open','awaiting_response','evidence','decision',
                  'closed','referred','withdrawn')),     -- Withdrawn per 01 C8 v0.4
  response_due  date, evidence_due date, decision_due date,   -- FR-DSP-003 working days
  decided_by    uuid REFERENCES acc_person(id),
  decision      text,
  withdrawn_at  timestamptz,
  CHECK (status <> 'closed' OR decision IS NOT NULL),
  CHECK (status <> 'withdrawn' OR withdrawn_at IS NOT NULL)
);
-- Trigger dsp.withdraw_rule(): 'withdrawn' only from 'open', 'awaiting_response' or 'evidence', and only by
-- opened_by, the party who raised it. Each frozen subject then returns to its prior_status in
-- dsp_subject_link, so frozen releases return to the state they came from (01 C8 Dispute).

CREATE TABLE dsp_subject_link (
  dispute_id    uuid NOT NULL REFERENCES dsp_dispute(id),
  subject_type  text NOT NULL CHECK (subject_type IN ('escrow','milestone','listing','release_instruction')),
  subject_id    uuid NOT NULL,
  prior_status  text NOT NULL,                     -- subject's state when frozen; restored on withdrawal
  PRIMARY KEY (dispute_id, subject_type, subject_id)
);
CREATE INDEX ON dsp_subject_link (subject_type, subject_id);
```

### 6.7 Audit, consent and safety

```sql
CREATE TABLE aud_event (
  seq          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id           uuid NOT NULL UNIQUE,
  occurred_at  timestamptz NOT NULL DEFAULT clock_timestamp(),
  actor_id     uuid,                         -- null for system jobs
  actor_kind   text NOT NULL CHECK (actor_kind IN ('person','partner','system')),
  action       text NOT NULL,                -- 'create','update','approve','release','export','sign_in',...
  object_type  text NOT NULL,
  object_id    uuid,
  country_id   uuid,
  changes      jsonb NOT NULL,               -- field names; personal values replaced by keyed hashes
  origin_ip    inet, user_agent text, trace_id text,
  prev_hash    bytea NOT NULL,
  hash         bytea NOT NULL                -- sha256(prev_hash || canonical row content)
) PARTITION BY RANGE (occurred_at);
-- Owned by tenmina_audit_owner. tenmina_app has EXECUTE on aud.append(...) only.
-- aud.append() takes pg_advisory_xact_lock on the chain, reads the last hash, computes the new one.
-- Trigger aud.no_change() raises on UPDATE or DELETE. Partitions are monthly.
-- aud_anchor (seq, hash, anchored_at, s3_object_key) records hourly anchors to Object Lock.

CREATE TABLE dpr_consent (
  id             uuid PRIMARY KEY,
  person_id      uuid REFERENCES acc_person(id),
  subject_name_enc bytea,                    -- for people without accounts, e.g. family heads
  purpose        text NOT NULL CHECK (purpose IN ('privacy_notice','video_recording','partner_status',
                   'partner_full_report','case_study','marketing')),
  text_version_id uuid NOT NULL REFERENCES adm_locked_text_version(id),
  partner_client_id uuid REFERENCES ptr_api_client(id),
  report_id      uuid REFERENCES rpt_report(id),
  recording_evidence_id uuid REFERENCES evd_evidence(id),
  given_at       timestamptz NOT NULL,
  withdrawn_at   timestamptz,
  CHECK (purpose <> 'video_recording' OR recording_evidence_id IS NOT NULL),
  CHECK (purpose NOT IN ('partner_status','partner_full_report') OR partner_client_id IS NOT NULL),
  CHECK (purpose <> 'partner_full_report' OR report_id IS NOT NULL),
  CHECK (person_id IS NOT NULL OR subject_name_enc IS NOT NULL)
);
CREATE INDEX ON dpr_consent (partner_client_id, person_id) WHERE withdrawn_at IS NULL;

CREATE SCHEMA safety AUTHORIZATION tenmina_safety;
CREATE TABLE safety.incident (
  id           uuid PRIMARY KEY,
  case_id      uuid NOT NULL,                -- no FK across schemas by design; checked in app
  reported_by  uuid NOT NULL,
  occurred_at  timestamptz NOT NULL,
  severity     text NOT NULL CHECK (severity IN ('low','medium','high','critical')),
  narrative_enc bytea NOT NULL,              -- encrypted with a dedicated KMS key
  persons_named_enc bytea,
  created_at   timestamptz NOT NULL DEFAULT now()
);
-- tenmina_app cannot read schema safety. The safety service connects as tenmina_safety through a
-- separate connection used only by views that check the 'safety.read' permission (section 10.9).
```

### 6.8 Other tables (summary)

| Table | Key columns and rules | FR |
|---|---|---|
| `acc_identity_check` | person, provider, provider ref, result, method (`provider`, `manual`), reviewed by. The client's own check only; sellers, grantors, consenting parties, signatories and individual payees are checked in `acc_national_id_check` (6.15), never by a document check | FR-ACC-004 |
| `acc_representative_grant` | client, representative person, case or project, read-only, expiry | FR-ACC-008 |
| `acc_mfa_device` | person, type (`totp`, `webauthn`), secret or credential (encrypted), last used | FR-ACC-003 |
| `ord_terms_acceptance` | order, text version, accepted at, IP | FR-ORD-003 |
| `pay_refund` | payment, amount, reason, approval request, provider refund reference. No destination column: the refund goes through `FeeGateway.refund(provider_ref)` to the original payment method only; amount not above the payment less earlier refunds (CHECK by trigger). An offline payment is refunded to the account it came from (I-40) | FR-PAY-004, FR-PAY-008 |
| `pay_settlement_line`, `pay_recon_issue` | provider settlement lines and mismatches | FR-PAY-006 |
| `case_status_message` | case, template key, rendered text, date, next expected date | FR-CASE-007 |
| `own_registration` | reference, client, asset (nullable for off-plan), escrow (unique), escrow kind, release instruction and released at, case (`registration`), status (`documents_held`, `lodged`, `acknowledged`, `query`, `registered`, `handed_over`, `refused`) through `core.state`, lodge-by date (`registration_lodge_working_days`), registry reference (CHECK: required once lodged), lodged, acknowledged, query text and date, registered, certificate number, handed over and to whom, refused reason (CHECK: required when refused), late alerted at. Evidence is linked as subject `registration` | FR-CASE-017, FR-CASE-018, RUL-39 |
| `own_land_watch` | reference, client, asset, eligibility (`registration` or `report`) and its reference, order, status (`awaiting_payment`, `active`, `lapsed`, `ended`), started at, paid until (CHECK: an active watch is paid), baseline (JSON: the report or registration it starts from, boundary and last search), search and visit intervals, next search and visit dates, ended at, end notice sent, the paid date and step of the last renewal reminder, plan (`monthly` or `yearly`, CHECK). One live watch per client and plot (partial unique index) | FR-WCH-001 to 004, FR-WCH-008, FR-WCH-009 |
| `own_watch_check` | watch, kind (`search`, `visit`, `satellite`), case (`watch_search` or `watch_visit`), monitoring alert, due on, status (`open`, `no_change`, `change_found`, `cancelled`), finding (CHECK: required when a change is found), decided by a reviewer and when. One open check per watch and kind | FR-WCH-002 to 005 |
| `own_watch_alert` | watch, check, source (`search`, `visit`, `satellite`, `client`, `staff`), summary, status (`open`, `incident_opened`, `instructed`, `closed`), incident due at (one working day, `watch.incident_working_days`), incident note, the client's choice and instruction, lawyer's advice evidence (CHECK `own_alert_action_needs_lawyer`: a letter, caveat, police report or court action cannot reach `instructed` without it), closed note | FR-WCH-005, FR-WCH-006, RUL-40 |
| `case_risk_screen` | case, screened by, outcome, people assigned, valid until | FR-CASE-009 |
| `case_cost_item` | case, item type, amount, currency, source (`manual`, `pro_payable`, `pro_expense`) and source ID, unique per source; PRO writes the professional's gross pay and approved expenses when they are accepted, so cost per report is measured | FR-CASE-011, FR-PRO-010 |
| `rpt_condition` | report, text, who must act, evidence that closes it | FR-RPT-009 |
| `geo_overlay_layer_version` | layer, version, source, valid from, loaded by, feature count | FR-GEO-004 |
| `geo_overlay_feature` | layer version, `geometry(MultiPolygon, 4326)` with GiST index | FR-GEO-002 |
| `geo_monitoring_alert` | asset, image dates, change score (the plot's change less the change of the land around it), plot change, surroundings change, status | FR-GEO-007 |
| `geo_monitoring_enrolment` | asset, reason, source, baseline image (fixed until a person resolves an alert), last image compared, status | FR-GEO-007, FR-WCH-004 |
| `esc_party` | escrow, role (buyer, seller, contractor, supplier, developer), person or organisation | FR-ESC-001 |
| `esc_acceptance` | escrow, party, terms version, accepted at | FR-ESC-002 |
| `esc_bank_event` | escrow, kind (`deposit`, `release_confirmed`, `refund_confirmed`), amount, source (`api`, `statement`, `manual`), proof evidence, entered by, `checked_by` (a second staff member, required when source is `manual`, CHECK `checked_by <> entered_by`), payee or depositor reference, family member or subject reference for statements. For `deposit`: the source account as the bank's confirmation or statement line gives it (`source_bank_name`, `source_account_number_enc`, `source_account_name_enc`, `source_account_bidx`), required unless `source_account_known` is false because the bank gave none, which forces the RUL-29 exception path for any refund (I-41, TQ-31); never typed from the client's word. Source account columns cannot be updated. `virtual_account_ref` as the bank's confirmation or statement line gives it; trigger `esc.bank_event_account()` rejects an event whose programme account or virtual account reference differs from the escrow's, so a line with a wrong or missing reference stays in the unmatched queue and never counts towards an escrow's confirmed funds (RUL-34). From 01 v0.15: `currency`, set from the virtual account matched (the escrow's own or one of its `esc_fx_account` rows; `esc.bank_event_account()` accepts either); kinds `conversion_debit` and `conversion_credit` for the two legs of a conversion between the escrow's own virtual accounts, each with `fx_conversion_id` and the bank's rate and fees as its advice states them; for `deposit`, `deposit_route` (`bank_transfer`, `transfer_partner`, `bank_correction` for a difference the bank pays back under RB-48) and, for a partner, `transfer_partner_id` and the partner's reference. A partner deposit whose credit names only the partner sets `source_account_known` false, so its refund takes the RUL-29 exception path (IF-15) | FR-ESC-004, FR-ESC-009, FR-ESC-014, FR-ESC-017, FR-ESC-019, FR-ESC-021, FR-ESC-023 |
| `esc_statement_file`, `esc_statement_line` | imported file hash, account kind (`escrow`, `held_funds`, `owner_rent` under a `pmg_statement_mandate`), programme account, lines with the virtual account reference, match status, matched subject (escrow, rent period); escrow lines match by virtual account number or reference first (RUL-34) | FR-ESC-011, FR-ESC-019, FR-PMG-003 |
| `mob_submission`, `mob_submission_item` | milestone or task, client UUID (unique), items, manifest | FR-MOB-006 |
| `bld_defect` | inspection, description, value, status, closing evidence | FR-BLD-006 |
| `bld_variation` | project, description, cost change, client and contractor agreement times | FR-BLD-008 |
| `bld_reprice` | milestone, USD guide, GHS amount, FX rate version, shown to client at | FR-BLD-007 |
| `prj_supplier`, `prj_invoice` | supplier with check status and its `payee_id` in `esc_payee`; invoice with stage, amount; the instruction's payee must be the invoice's supplier | FR-PRJ-001 to 003, RUL-21 |
| `lst_reservation` | listing, buyer, fresh-search case, escrow, expires at | FR-LST-005 |
| `rat_rating` | subject, rater, score 1 to 5 (CHECK), comment, hidden reason | FR-RAT-002, FR-RAT-004 |
| `ptr_api_client` | partner, OAuth client ID, hashed secret, scopes, rate limit | FR-PTR-004 |
| `ptr_usage_event` | client, endpoint, result class, billed flag | FR-PTR-004 |
| `ntf_message` | recipient, channel (`email`, `sms`, `whatsapp`, `push`), template version, status, provider ref | FR-NTF-005 |
| `ntf_push_device` | person, app (`client`, `field`), platform (`ios`, `android`), push token (encrypted), provider (`apns`, `fcm`), app version, OS version, last seen, revoked at. One row per app install. Revoked at sign-out, account deletion or when the provider reports the token invalid | FR-APP-002, FR-NTF-001 |
| `adm_config_version` | kind, `country_id`, product line, version, JSON content, content hash, state, schema version. Kinds now include `fare_table`, `errand_catalogue`, `care_plan_template`, `vetting_checklist`, `institution_types`, `holiday_calendar` | FR-ADM-001, FR-TSK-001, FR-CTY-001 |
| `adm_locked_text_version` | kind (`scope_statement`, `terms`, `privacy_notice`, `escrow_terms`), country, text, approvals, lawyer and insurer approval evidence | FR-ADM-004 |
| `adm_setting` | key, `country_id`, value, changed by, `approval_request_id` (required for keys flagged `affects_release`, FR-ADM-005 version 0.2); keys include `fresh_search_window_days` (14, `[TO VERIFY]`, counted from the date on the registry's result, RUL-07), `listing_report_max_age_days`, `badge_validity_days`, `plot_buffer_m`, `device_time_gap_s`, `dispute_deadlines`, `client_approval_reminder_days`, `ntf_amount_threshold`, `prj_enhanced_check_amount`, `checkin_radius_m`, `visit_confirm_hours`, `rent_grace_days`, `receipt_target_days`, `min_app_version` (per app and platform, FR-APP-006; a raise needs a second administrator, as it locks out older installs), `app_fee_payment_mode` (per country and platform: `in_app_provider` or `web`, FR-APP-005; `web` until Q-23 is answered), `payee_cooling_off_hours` (72, `[TO VERIFY]`, RUL-28; flagged `affects_release`; a change applies only to changes applied after it), `recheck_sample_pct` (5, `[TO VERIFY]`, RUL-32; flagged `affects_release`), `search_result_overdue_days` (`[TO VERIFY]`), `release_bank_pay_working_days` (2, `[TO VERIFY]`, NFR-PERF-06; flagged `affects_release`), `release_median_target_working_days` (5, `[TO VERIFY]`, NFR-PERF-06; flagged `affects_release`; a reporting target, not a deadline), `fx_hold_buffer_pct` (`[TO VERIFY]`, RUL-36; flagged `affects_release`; copied to an escrow when its client chooses conversion at release, so a change applies to later choices only), `fx_comparison_providers` (per country and corridor: the IF-14 and IF-15 partners compared with the bank's programme rate, at least `[3, TO VERIFY]`, FR-ESC-024; changed by two administrators, because it changes what clients are told), `fx_comparison_amounts` (send amounts per corridor for the comparison bands, `[TO VERIFY]`), `fx_rate_stale_hours` (`[TO VERIFY]`; a reference rate older than this cannot back a quote), `fx_quote_valid_minutes` (`[TO VERIFY]`), `fx_delivery_tolerance` (rounding allowed between a transfer partner's quoted and delivered amount, `[TO VERIFY]`). The programme margin is not a setting: it comes from the bank's written agreement in `esc_programme_rate` (6.17). There is no setting for a wait after the last approval (RUL-33). The 72-hour visit review and the 5-attempt code lockout are fixed by FR-CARE-004, not settings | FR-ADM-005 |
| `dpr_request` | requester, type (access, correction, deletion), source (`portal`, `app`, `staff`), due date, status, export evidence; for deletion, the kept-data statement shown to the user (classes kept, reason, until when) and the open money matters that delay completion | FR-DPR-003, FR-APP-004 |
| `dpr_retention_rule`, `dpr_legal_hold` | data class, country, period, action; holds by subject | FR-DPR-004 |
| `dpr_bulk_export` | requester, scope, approval request, file hash | FR-DPR-005 |
| `rec_allocation` | authority, plot geometry, allottee, date, documents, confirmation status | FR-REC-001, FR-REC-004 |
| `adm_partner` | kind (`escrow_bank`, `payment_provider`, `identity`, `messaging`, `insurer`, `institution_portal`, `developer`, `bank_api`, `operating_bank`, `operating_mobile_money`, `registry`, `rate_source`, `transfer_partner`), `country_id`, adapter per port, bank details with `approval_request_id` for any change (FR-ADM-003 second administrator). The two operating kinds are Haily's own accounts that pay professionals (FR-PRO-006). A `registry` partner (the Lands Commission in Ghana) records Haily's own account reference there and its channels; the account's credentials are in Secrets Manager (10.5), never a runner's account (RUL-30, IF-09). An `identity` partner records whether it is the national identity system itself or a licensed provider (RUL-31, IF-03); trigger `adm.operating_not_escrow()` rejects an operating account whose account number (keyed hash) matches any `esc_programme_account` or other escrow or held-funds account on record, and the reverse. A `rate_source` partner (IF-14) records the rate it publishes (reference or provider), the corridors, its terms of use for automated collection and display `[TO VERIFY]` (TQ-37). A `transfer_partner` (IF-15) records its licence and licensing body with evidence, corridors, limits per transfer and per day, its source-of-funds checks, whether it delivers with the escrow's virtual account reference, whether the bank's credit names the sender, and any payment it makes to Haily, which every quote for it shows (RUL-35, Q-33, TQ-38) | FR-ADM-003, FR-PRO-006, IF-01 to IF-11, IF-13 to IF-15 |
| `acc_identity_check`, `acc_vetting` | see 6.4; vetting checklist version per country | FR-ACC-004, FR-CARE-002 |
| `fee_institution_contact` | institution, person with role `institution_contact`, may confirm invoices, may send receipts | FR-FEE-001, FR-ACC-011 |
| `fee_schedule` | institution, family member, client, period (`term`, `month`, `quarter`), expected amount, next due, reminder lead days, status; creates `fee_invoice` rows in `draft` for the client's approval | FR-FEE-005 |
| `care_plan_item` | plan, key, kind (`medicine`, `meal`, `reading`, `companionship`, `transport`, `other`), instructions, photo or reading required | FR-CARE-001 |
| `care_visit_item` | visit, plan item, done, reading (JSON), evidence | FR-CARE-003 |
| `pmg_statement_mandate` | owner, bank account, mandate evidence (the owner's written mandate allowing the bank to share that account's statement lines), bank acknowledgement, valid from and to, status | FR-PMG-003 |
| `pmg_inspection` | property, inspector (panel member), kind (`onboarding`, `periodic`, `repair`), scheduled for, check-in, outcome, notes, photos through `evd_link` | FR-PMG-001, FR-PMG-005, FR-PMG-006 |
| `tsk_errand_document` | errand, checklist key from the catalogue, evidence, status (`missing`, `uploaded`, `accepted`, `rejected` with reason) | FR-TSK-002 |
| `tsk_agent` | person, agency organisation, `acc_vetting`, status, `pro_agreement` with role `errand_agent` (required before assignment); the agency's `payee_id` is on the organisation. The agent's own pay comes from PRO, never from the errand's escrow | FR-TSK-003, FR-PRO-001 |
| `tsk_handover` | errand, handed to (representative person, or courier name and tracking reference), method, signature or photo evidence, at | FR-TSK-005 |
| `ins_product` | insurer partner, kind (`health`, `funeral`), name, terms evidence, country, status, text showing the insurer's name and that the policy is the insurer's | FR-INS-001 |
| `ins_claim` | policy, started by client, submitted to insurer at, insurer reference, insurer status (`received`, `assessing`, `paid`, `declined`), outcome evidence; no Haily decision column | FR-INS-004, RUL-25 |
| `evt_vendor` | event, organisation or person, registration evidence, `payee_id`, verification case, status | FR-EVT-001 |
| `cty_country` | id, code, name, currency, `cell_id`, status, current published config version, activated by (two administrators) | FR-CTY-001, FR-CTY-002 |
| `cty_cell` | id, name, AWS region, AWS account, API and portal hosts, data location notes, status | FR-CTY-002, ADR-16 |
| `cty_directory` | sign-in blind index or reference prefix, cell; kept in every cell, replicated | ADR-16 |

### 6.9 Multi-country and versioned configuration (FR-CTY-001 to FR-CTY-004, ADR-16)

Country is configuration from R1. Nothing about Ghana is hard-coded (01 B2 principle 9).

**Country column.** Every tenant-scoped table has `country_id`, set from the owning person, asset or configuration at insert and never changed. Row-level security policies on `country_id` apply to staff whose grants are country-scoped (FR-ACC-007). Global tables are listed in 6.1.

**Versioned country configuration.**

```sql
CREATE TABLE cty_country (
  id              uuid PRIMARY KEY,
  code            char(2) NOT NULL UNIQUE,            -- ISO 3166-1, used in references and API filters
  name            text NOT NULL,
  currency        char(3) NOT NULL,                   -- ISO 4217
  cell_id         uuid NOT NULL REFERENCES cty_cell(id),
  status          text NOT NULL CHECK (status IN ('draft','manual_phase','validating','active','suspended')),
  current_config_id uuid REFERENCES cty_country_config(id),
  activation_request_id uuid REFERENCES core_approval_request(id),  -- two administrators
  CHECK (status <> 'active' OR (current_config_id IS NOT NULL AND activation_request_id IS NOT NULL))
);

CREATE TABLE cty_country_config (                    -- FR-CTY-001, FR-CTY-004; immutable once published
  id              uuid PRIMARY KEY,
  country_id      uuid NOT NULL REFERENCES cty_country(id),
  version         int NOT NULL,
  schema_version  text NOT NULL,
  content         jsonb NOT NULL,       -- the pack: template version IDs, scope statement version, overlay layer
                                        -- versions, currency and FX guide source, partner IDs per port, licence
                                        -- bodies, legal text versions, holiday calendar, errand catalogue version,
                                        -- institution types, vetting checklist, data location statement,
                                        -- professional pay rules (6.14): withholding and other deductions by
                                        -- role and tax status, tax year, expense limits by role and kind,
                                        -- payment period in working days, operating account file format,
                                        -- exchange (6.17): price currencies allowed per escrow kind (the
                                        -- country's own only until its lawyer answers Q-32), client corridors,
                                        -- reference rate sources, deposit routes offered
  content_sha256  bytea NOT NULL CHECK (length(content_sha256) = 32),
  state           text NOT NULL CHECK (state IN ('draft','published','retired')),
  copied_from_id  uuid REFERENCES cty_country_config(id),   -- FR-CTY-004: which country's version it started from
  created_by      uuid NOT NULL REFERENCES acc_person(id),
  approval_request_id uuid REFERENCES core_approval_request(id),  -- country_config_publish, two administrators
  published_at    timestamptz,
  UNIQUE (country_id, version),
  CHECK (state <> 'published' OR (approval_request_id IS NOT NULL AND published_at IS NOT NULL))
);
-- Trigger cty.config_immutable(): rejects UPDATE of content when state = 'published'.
-- Trigger cty.config_refs_exist(): every ID in content must point to a published adm_config_version,
-- adm_locked_text_version, geo_overlay_layer_version or adm_partner row in the same country, or to a
-- global row explicitly marked shareable. Cases, escrows, errands and policies store the exact
-- cty_country_config.id they started under, as they already do for adm_config_version (ADR-11).
```

**Opening a country by copying (FR-CTY-004).** `POST /v1/admin/countries/{id}/config-versions` with `copy_from` creates a `draft` from another country's published version. The copy job rewrites every referenced configuration item into a draft `adm_config_version` or `adm_locked_text_version` for the new country, so the new country never points at Ghana's rows. The administrator edits the drafts (currency, scope statement, partners, licence bodies, holiday calendar, errand catalogue, legal texts, overlay layers), then publishes with a second administrator. Integrations are the only code: a new bank, identity provider or messaging provider is a new adapter behind an existing port (ADR-10). The copy is logged as a configuration change.

**Data location strategy (FR-CTY-002, C-09).** A cell is one complete deployment: VPC, RDS, Redis, S3 buckets, workers, API and web apps, in one AWS region and one AWS account, applied from the same Terraform root with the cell's variables (11.1). Rules:

| Question | Answer | Design |
|---|---|---|
| Does the country's law accept hosting in the Ghana cell's region (af-south-1, `[TO VERIFY]`)? | Yes | The country joins the Ghana cell. Isolation is `country_id`, row-level security, separate KMS keys per country for field-level encryption, and separate S3 prefixes. Cost is configuration only. |
| | No, data must stay in the country or a named region | A new cell in the compliant region or, if no AWS region qualifies, with another provider `[TO VERIFY]` (TR-01, TR-11). Same code, same Terraform modules, own database, own buckets, own Object Lock, own backups. |
| How does a user reach the right cell? | | `cty_directory` maps a sign-in blind index (email or phone) and every reference prefix (`HLR-NG-`) to a cell. It holds no other personal data and is replicated to every cell. The edge (CloudFront) routes `api.<domain>` by path prefix or hostname per cell `[TO VERIFY]`. |
| What if a client has activity in two cells? | | One account per cell, linked by the same sign-in through the directory; the home dashboard (FR-ACC-012) shows one cell at a time with a switch. Nothing personal crosses cells `[TO VERIFY]` (TQ-13). |
| Metrics by country (FR-CTY-003) | | Each cell publishes aggregated, anonymised metric tables (counts, sums, medians) to a central analytics bucket in the Ghana cell. No row-level data crosses a cell boundary. |
| Staff in several countries | | A staff member has a grant per country. Cross-cell work means signing in to each cell; the back office shows the cell name in the header. |
| Shared configuration | | Published configuration can be copied between cells by export and import of the content JSON with its hash; nothing else is shared. |
| Which second country, when | | Decided: Nigeria at month 6 manual, month 12 software, then Kenya (Q-15 answered 1 November 2026). Nigeria's data location rule `[TO VERIFY]` decides whether it needs its own cell (TQ-13). |

The one-cell design in R1 keeps C-07. The decision to open a second cell is taken at country 2's day-90 gate with the lawyer's data location opinion in hand.

**Versioned templates.** `adm_config_version` holds templates keyed by `(kind, country_id, product_line, version)`. Kinds: `case_template`, `report_template`, `condition_set`, `milestone_schedule`, `tier_catalogue`, `checklist`, `status_message_set`, `notification_set`, `errand_catalogue`, `care_plan_template`, `vetting_checklist`, `institution_types`, `holiday_calendar`. A published version is immutable (trigger rejects UPDATE of `content` when state is `published`). New work uses the latest published version; existing work keeps its version.

### 6.10 Retention and anonymisation

| Step | Design |
|---|---|
| Classify | Each table and field is listed in `dpr_data_catalogue` with purpose and data class (NFR-PRIV-02). Classes follow 01 C5.2: `health_care` (hospital invoices, care plans, visit records, readings, carer concerns; special category `[TO VERIFY]`, own KMS key, no analytics, no search index), `tenancy` (tenant identity, agreements, rent records; tenancy plus `[TO VERIFY]`), `identity_documents` (passports, ID cards and certificates handled in errands; deleted from Haily storage `[TO VERIFY]` days after handover), `insurance` (applications and policy documents; policy life plus `[TO VERIFY]`), `professional_payables` (agreements, rate cards, payables, expense claims and receipts, payment runs and files, tax deductions, remittance advices and statements; as tax law requires in each country `[TO VERIFY]`, Q-25; the professional's bank details sit in `payee`). Two design sub-classes sit under 01's classes: `family` (family members' names and addresses, under Account) and `payee` (bank details of payees, under Escrow and payment). Retention periods `[TO VERIFY]` (Q-08). |
| Anchor | Retention runs from an anchor date per class: case release, escrow close, account closure, last lead contact, end of the tax year of the payment (professional payables). Periods are `[TO VERIFY]` (Q-08) except leads at 24 months (assumption from 01 C5.2). |
| Lock | Evidence objects get an S3 Object Lock date equal to the minimum agreed period. It can be extended for legal holds, never shortened. |
| Sweep | A nightly job lists expired records, skips any under `dpr_legal_hold`, then deletes or anonymises. |
| Anonymise | Personal fields are overwritten with nulls or tokens, and the field-level data key for that person is destroyed (crypto-shredding). Aggregates and audit rows stay valid because they hold IDs and keyed hashes only. |
| Delete evidence | After the lock date, the job deletes the S3 object version and sets `evd_evidence.deleted_at`. The audit log records the deletion (FR-EVD-002). |
| Backups | Backups expire on their own schedule (35 days for RDS, assumption). Restores re-run the sweep before go-live. |

### 6.11 Payees and held funds (RUL-22, RUL-25, FR-ESC-014, FR-ESC-015; ADR-17, ADR-18)

```sql
CREATE TABLE esc_payee (
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  kind               text NOT NULL CHECK (kind IN ('institution','supplier','vendor','professional','contractor',
                       'agency','insurer','carer','seller','developer',
                       'contracted_professional')),   -- RUL-22; seller and developer per 01 v0.4; contracted_professional
                                                      -- is paid only by PRO, never by a release (RUL-27)
  subject_type       text NOT NULL CHECK (subject_type IN ('institution','supplier','panel_member','organisation','person','partner')),
  subject_id         uuid NOT NULL,                                  -- the verified institution, supplier, ...
  legal_name_enc     bytea NOT NULL,                                 -- from registration or identity document
  legal_name_bidx    bytea NOT NULL,                                 -- normalised: upper case, punctuation and
                                                                     -- suffixes LTD, LIMITED, PLC, CO removed
  legal_name_evidence_id uuid NOT NULL REFERENCES evd_evidence(id), -- registration certificate or ID document
  bank_partner_id    uuid REFERENCES adm_partner(id),                -- the payee's bank, any bank
  bank_name          text NOT NULL,
  account_number_enc bytea NOT NULL,
  account_name_enc   bytea NOT NULL,                                 -- as the BANK states it
  account_name_bidx  bytea NOT NULL,
  account_name_source text NOT NULL CHECK (account_name_source IN ('bank_name_check','bank_letter')),  -- FR-ESC-015
  account_name_evidence_id uuid NOT NULL REFERENCES evd_evidence(id),
  name_match         text NOT NULL GENERATED ALWAYS AS
                       (CASE WHEN legal_name_bidx = account_name_bidx THEN 'matched' ELSE 'mismatch' END) STORED,
  verification_status text NOT NULL DEFAULT 'pending'
                       CHECK (verification_status IN ('pending','verified','suspended','revoked')),
  verified_by        uuid REFERENCES acc_person(id),
  second_check_by    uuid REFERENCES acc_person(id),                 -- FR-ADM-003: a second administrator or reviewer
  approval_request_id uuid REFERENCES core_approval_request(id),    -- payee_verification
  verified_at        timestamptz,
  valid_until        date,                                           -- re-verify yearly (assumption)
  suspend_reason     text,
  national_id_check_id uuid REFERENCES acc_national_id_check(id),    -- RUL-31: an individual payee, or the person
                                                                     -- who signs for an organisation (I-44)
  account_version    int NOT NULL DEFAULT 1,                         -- RUL-28: raised only by esc.apply_payee_change()
  cooling_off_until  timestamptz,                                    -- RUL-28: no release before this time
  row_version        int NOT NULL DEFAULT 1,
  UNIQUE (subject_type, subject_id, kind),            -- a contracted professional's record is separate from any other
  CHECK (verification_status <> 'verified' OR (name_match = 'matched' AND verified_by IS NOT NULL
         AND second_check_by IS NOT NULL AND second_check_by <> verified_by AND approval_request_id IS NOT NULL)),
  CHECK (verification_status <> 'verified' OR subject_type <> 'person' OR national_id_check_id IS NOT NULL)
);
CREATE INDEX ON esc_payee (country_id, kind, verification_status);
-- Trigger esc.payee_identity(): verification is refused while national_id_check_id is missing, or its result
-- is not 'match' (FR-ACC-013). A photocopy of an identity card is never legal_name_evidence for a person.
-- Trigger esc.payee_change_resets(): account_number_enc, account_name_enc and bank_name can be changed only
-- by esc.apply_payee_change() from an approved esc_payee_change (6.15, RUL-28); any other UPDATE of them
-- raises, except on a payee never verified (verified_at IS NULL) and not yet locked on any escrow. A change of legal_name_enc sets verification_status = 'pending', clears verified_by,
-- second_check_by and approval_request_id, and withdraws every open core_approval_request for
-- instructions with this payee. Bank details are never typed from a message, email or call.
-- Trigger esc.payee_not_relative(): rejects a payee whose subject person is a client with an open escrow
-- paid to that payee, appears in acc_family_member for that client, or holds a 'representative' grant
-- for that client (RUL-22 "never to a relative or to the client's representative").
-- Trigger esc.payee_kind_for_subject() on esc_release_instruction:
--   fee_invoice -> institution; errand_step -> agency; care_visit -> carer or agency; repair -> contractor;
--   event_vendor_payment -> vendor; premium -> insurer (RUL-25); milestone -> contractor, developer or
--   supplier; purchase release -> seller or developer. No subject maps to a runner (FR-FEE-006). No subject maps
--   to contracted_professional: client money never pays a professional Haily contracts (RUL-27).
-- Trigger esc.payee_not_staff(): rejects a payee whose subject person holds a Haily staff role (case manager,
-- reviewer, administrator) and, for every kind except contracted_professional, a runner role. A runner can be a
-- payee only of kind contracted_professional, which no release instruction can name, so a runner is never paid
-- from client money (FR-FEE-006, RUL-22). A contracted_professional payee must be the contracting party of an
-- active pro_agreement (6.14, FR-PRO-006).
-- Account name source (FR-ESC-015): the bank's name check where offered (bank_name_check), otherwise a
-- bank letter entered by one staff member and checked by a second (bank_letter, second_check_by). A
-- statement line is never a name source. No user, including an administrator, can override name_match.
-- A legitimate difference is fixed by new evidence from one of the two sources.
-- tenmina_app has no DELETE on esc_payee (history of payees stays for the audit trail).
```

**Standing client approvals (RUL-11).** For care visits and errand steps the client may approve once, up to a stated amount per month, instead of approving each payment. Each payment still needs its evidence and two staff approvals. Silence is never approval.

```sql
CREATE TABLE esc_standing_approval (
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  escrow_id        uuid NOT NULL REFERENCES esc_escrow(id),          -- kind held_funds
  subject_kind     text NOT NULL CHECK (subject_kind IN ('care_plan','errand')),
  subject_id       uuid NOT NULL,                                     -- care_plan.id or tsk_errand.id
  monthly_max      numeric(18,2) NOT NULL CHECK (monthly_max > 0),
  currency         char(3) NOT NULL,
  approved_at      timestamptz NOT NULL,                              -- by the client, with MFA (FR-ACC-003)
  withdrawn_at     timestamptz,
  status           text NOT NULL CHECK (status IN ('active','withdrawn')),
  CHECK (status <> 'withdrawn' OR withdrawn_at IS NOT NULL)
);
CREATE UNIQUE INDEX one_active_standing_approval
  ON esc_standing_approval (subject_kind, subject_id) WHERE status = 'active';
-- esc.release_blockers() accepts a standing approval in place of client_approved_at only when the
-- instruction's subject_type is 'care_visit' (its plan is the subject) or 'errand_step' (its errand is the
-- subject), the approval is 'active', and instructions under it this calendar month plus this amount do
-- not exceed monthly_max. Above that amount the client approves the payment on its own. Raising
-- monthly_max needs a new approval; withdrawal takes effect at once for instructions not yet approved.
-- The visit must belong to that plan and the step to that errand, on the same client's account: staff
-- cannot attach a standing approval to any other payment. Preparing such an instruction is refused, and
-- esc_instruction_rules checks the same match again at approval and sending.
```

**Held funds and the running statement (FR-ESC-014).** No table stores a running figure. The view below is the only source of "held at the bank" and is computed from bank-confirmed events.

```sql
CREATE VIEW esc_held_statement AS                    -- 01 v0.13: the held-funds subset of esc_confirmed_funds (6.16)
SELECT * FROM esc_confirmed_funds WHERE kind = 'held_funds';
-- held_at_bank is bank-confirmed deposits less bank-confirmed releases and refunds; instructed_awaiting_bank is
-- live instructions not yet confirmed. "Available to instruct" = held_at_bank - instructed_awaiting_bank, computed
-- in the trigger esc.release_blockers(), which from 01 v0.13 applies it to every escrow kind (ADR-18, ADR-26). The statement shown to the client is the
-- union of esc_bank_event and esc_release_instruction rows for the escrow, ordered by time, each
-- carrying its subject (invoice, visit, errand step) and family member so FR-FEE-007 filters by
-- family member. The column is named held_at_bank on purpose; the CI test on '%balance%' stands.
```

The deposit reference the client uses when paying into held funds is the held amount's virtual account number or unique reference in the programme escrow account (RUL-34, 6.16), issued by the bank; where the bank offers only references, the format is `HLR-<country>-<client reference>` agreed with it `[TO VERIFY]` (TQ-15, Q-29). Deposits with an unmatched reference land in the unmatched queue (FR-ESC-011).

### 6.12 Family lines: institutions, care visits, insurer partner lines (FEE, CARE, INS)

```sql
CREATE TABLE fee_institution (                        -- FR-FEE-001
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  type             text NOT NULL,                       -- from institution_types config: school, hospital, clinic,
                                                        -- pharmacy, government_agency, utility, ...
  legal_name_enc   bytea NOT NULL, legal_name_bidx bytea NOT NULL,
  registration_number text,
  registration_evidence_id uuid REFERENCES evd_evidence(id),
  verification_case_id uuid REFERENCES case_case(id),  -- product_line institution_verification
  payee_id         uuid UNIQUE REFERENCES esc_payee(id),
  invoice_channel  text NOT NULL DEFAULT 'manual_upload'
                   CHECK (invoice_channel IN ('manual_upload','institution_portal','file')),   -- IF-10
  returns_confirmation boolean NOT NULL DEFAULT false, -- enrolment or treatment confirmation agreed, FR-FEE-004
  status           text NOT NULL CHECK (status IN ('pending','verified','not_eligible','suspended')),
  eligible_for_direct_payment boolean GENERATED ALWAYS AS (status = 'verified' AND payee_id IS NOT NULL) STORED,
                                                        -- FR-FEE-006: true only when the institution takes a
                                                        -- bank transfer into an account in its own name
  not_eligible_reason text,                             -- shown to the client in plain words
  added_by_client_id uuid REFERENCES acc_person(id),
  CHECK (status <> 'verified' OR payee_id IS NOT NULL),
  CHECK (status <> 'not_eligible' OR not_eligible_reason IS NOT NULL)
);
CREATE UNIQUE INDEX ON fee_institution (country_id, legal_name_bidx);
-- Trigger fee.institution_verified_means_payee_verified(): status 'verified' requires the payee to be 'verified'.
-- Trigger fee.institution_follows_payee(): payee.suspended or revoked sets the institution to 'suspended'.
-- An institution that cannot receive a bank transfer is set 'not_eligible' by a case manager and checked by
-- a reviewer (FR-FEE-006). There is no cash route: no invoice for it can reach 'checked', and the client is
-- told plainly that Haily cannot pay it. If the institution later opens an account in its own name, a new
-- verification moves it back to 'pending'.

CREATE TABLE fee_invoice (                            -- FR-FEE-002, FR-FEE-003
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  family_member_id uuid NOT NULL REFERENCES acc_family_member(id),
  institution_id   uuid NOT NULL REFERENCES fee_institution(id),
  schedule_id      uuid REFERENCES fee_schedule(id),   -- set when created by a recurring schedule, FR-FEE-005
  institution_reference text NOT NULL,                 -- invoice, student or patient reference
  amount           numeric(18,2) NOT NULL CHECK (amount > 0), currency char(3) NOT NULL,
  due_on           date,
  submitted_by     text NOT NULL CHECK (submitted_by IN ('client','institution_contact','schedule','case_manager','runner')),
  evidence_id      uuid REFERENCES evd_evidence(id),  -- the invoice or fee note
  check_status     text NOT NULL DEFAULT 'pending' CHECK (check_status IN ('pending','checked','rejected')),
  checked_by       uuid REFERENCES acc_person(id),
  check_note       text,
  client_approved_at timestamptz,                      -- RUL-11; required before any instruction
  status           text NOT NULL CHECK (status IN ('draft','submitted','checked','client_approved',
                     'instructed','paid','receipted','rejected','cancelled')),
  created_at       timestamptz NOT NULL DEFAULT now(),
  CHECK (status NOT IN ('client_approved','instructed','paid','receipted') OR client_approved_at IS NOT NULL),
  CHECK (status NOT IN ('checked','client_approved','instructed','paid','receipted') OR check_status = 'checked'),
  CHECK (submitted_by = 'schedule' OR evidence_id IS NOT NULL)
);
CREATE INDEX ON fee_invoice (client_id, family_member_id, created_at DESC);   -- FR-FEE-007 statement
CREATE UNIQUE INDEX ON fee_invoice (institution_id, institution_reference)
  WHERE status NOT IN ('rejected','cancelled');                                -- no double payment of one invoice
-- Trigger fee.family_member_belongs_to_client(): family_member_id.client_id = client_id.
-- Trigger fee.invoice_institution_eligible(): check_status 'checked' requires the institution's
-- eligible_for_direct_payment to be true (FR-FEE-006).

CREATE TABLE fee_payment (                            -- FR-FEE-003, FR-FEE-004
  id               uuid PRIMARY KEY,
  invoice_id       uuid NOT NULL UNIQUE REFERENCES fee_invoice(id),
  escrow_id        uuid NOT NULL REFERENCES esc_escrow(id),             -- kind held_funds, same client
  release_instruction_id uuid NOT NULL REFERENCES esc_release_instruction(id),
  receipt_evidence_id uuid REFERENCES evd_evidence(id),
  confirmation_evidence_id uuid REFERENCES evd_evidence(id),            -- enrolment, treatment, service
  receipt_received_at timestamptz,
  receipt_due_at   timestamptz NOT NULL,                                -- paid_at + receipt_target_days
  status           text NOT NULL CHECK (status IN ('instructed','paid','receipted','receipt_overdue'))
);
-- Trigger fee.payment_payee_is_institution(): the instruction's payee_id = institution.payee_id and
-- subject_type = 'fee_invoice' and subject_id = invoice_id (RUL-22, FR-FEE-003).

CREATE TABLE fee_runner_task (                        -- FR-FEE-006: the runner carries paper, never money
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  institution_id   uuid NOT NULL REFERENCES fee_institution(id),
  invoice_id       uuid REFERENCES fee_invoice(id),                    -- set once the invoice is uploaded
  kind             text NOT NULL CHECK (kind IN ('collect_invoice','deliver_receipt')),
  runner_id        uuid NOT NULL REFERENCES acc_person(id),            -- role runner
  deliver_to_family_member_id uuid REFERENCES acc_family_member(id),  -- deliver_receipt only
  due_at           timestamptz NOT NULL,
  evidence_id      uuid REFERENCES evd_evidence(id),                   -- invoice photo, or handover record
  status           text NOT NULL CHECK (status IN ('open','done','cancelled')),
  CHECK (kind <> 'deliver_receipt' OR invoice_id IS NOT NULL),
  CHECK (status <> 'done' OR evidence_id IS NOT NULL)
);
-- No amount column and no link to esc_release_instruction: a runner task cannot carry or move money.
-- esc.payee_not_staff() (6.11) means a runner can never be a payee. An invoice the runner collects is
-- created with submitted_by 'runner' and goes through the same checks and approvals as any other.

CREATE TABLE care_plan (                              -- FR-CARE-001
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  family_member_id uuid NOT NULL REFERENCES acc_family_member(id),
  template_version_id uuid REFERENCES adm_config_version(id),  -- care_plan_template, Q-19
  address_point    geography(Point, 4326) NOT NULL,            -- copied from the family member, may differ
  schedule         jsonb NOT NULL,                              -- e.g. {"weekly": ["tue","fri"], "window": "09:00-12:00"}
  visit_fee        numeric(18,2) NOT NULL CHECK (visit_fee > 0), currency char(3) NOT NULL,
  confirmers       uuid[] NOT NULL,                             -- acc_family_member ids with may_confirm_visits
  carer_id         uuid REFERENCES care_carer(id),
  escrow_id        uuid REFERENCES esc_escrow(id),             -- held_funds
  standing_approval_id uuid REFERENCES esc_standing_approval(id), -- optional: visit fees up to a monthly amount, RUL-11
  status           text NOT NULL CHECK (status IN ('draft','active','paused','ended')),
  CHECK (cardinality(confirmers) >= 1),
  CHECK (status <> 'active' OR (carer_id IS NOT NULL AND escrow_id IS NOT NULL))   -- without a standing approval
                                                   -- the client approves each visit payment (RUL-11)
);
-- Trigger care.confirmers_may_confirm(): every id in confirmers is an active acc_family_member of this
-- client with may_confirm_visits = true.

CREATE TABLE care_carer (                             -- FR-CARE-002
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  person_id        uuid NOT NULL UNIQUE REFERENCES acc_person(id),
  vetting_id       uuid NOT NULL REFERENCES acc_vetting(id),   -- kind carer, status vetted
  agency_org_id    uuid REFERENCES acc_organisation(id),        -- when employed by an agency
  payee_id         uuid NOT NULL REFERENCES esc_payee(id),      -- the carer (kind carer) or the agency (kind agency), TQ-18
  track_record_id  uuid REFERENCES rat_track_record(id),
  status           text NOT NULL CHECK (status IN ('active','suspended','removed'))
);
-- Trigger care.carer_vetted(): status 'active' requires vetting status 'vetted' and valid_until >= today.
-- Trigger care.plan_assigns_active_carer(): care_plan.carer_id must be 'active'.

CREATE TABLE care_visit (                             -- FR-CARE-003 to FR-CARE-005, RUL-23
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  plan_id          uuid NOT NULL REFERENCES care_plan(id),
  carer_id         uuid NOT NULL REFERENCES care_carer(id),
  window_start     timestamptz NOT NULL, window_end timestamptz NOT NULL,
  checkin_id       uuid REFERENCES mob_checkin(id),
  checkout_id      uuid REFERENCES mob_checkin(id),
  fee              numeric(18,2) NOT NULL, currency char(3) NOT NULL,   -- copied from the plan at creation
  status           text NOT NULL CHECK (status IN ('scheduled','checked_in','checked_out','confirmed',
                     'unconfirmed','missed','disputed','instructed','paid','cancelled')),
  confirmed_at     timestamptz,
  alert_sent_at    timestamptz,                                          -- FR-CARE-005
  CHECK (window_end > window_start),
  CHECK (status NOT IN ('checked_out','confirmed','unconfirmed','instructed','paid')
         OR (checkin_id IS NOT NULL AND checkout_id IS NOT NULL)),
  CHECK (status NOT IN ('confirmed','instructed','paid') OR confirmed_at IS NOT NULL)
);
CREATE INDEX ON care_visit (plan_id, window_start);
CREATE INDEX ON care_visit (status, window_end) WHERE status IN ('scheduled','checked_in','checked_out');
-- Trigger care.visit_confirmed_needs_confirmation(): status 'confirmed' requires a care_confirmation row
-- with confirmed_at set, and checkin and checkout rows with within_radius true or a cleared flag (RUL-23).
-- Trigger esc.release_blockers() refuses an instruction for a visit that is not 'confirmed' (6.5).

CREATE TABLE care_confirmation (                      -- FR-CARE-004; ADR-20
  id               uuid PRIMARY KEY,
  visit_id         uuid NOT NULL UNIQUE REFERENCES care_visit(id),
  code_hash        bytea NOT NULL,                             -- sha256 of code and per-visit salt; never the code
  code_expires_at  timestamptz NOT NULL,                       -- checkout + visit_confirm_hours (24, assumption)
  attempts         smallint NOT NULL DEFAULT 0 CHECK (attempts <= 5),
  locked_at        timestamptz,                                -- FR-CARE-004: set at the 5th wrong attempt
  sent_to_family_member_id uuid NOT NULL REFERENCES acc_family_member(id),
  sent_channel     text NOT NULL CHECK (sent_channel IN ('sms','whatsapp','app')),
  sent_message_id  uuid REFERENCES ntf_message(id),
  confirmed_by_family_member_id uuid REFERENCES acc_family_member(id),
  method           text CHECK (method IN ('code','link','app','call','reviewer')),
  recorded_by_staff_id uuid REFERENCES acc_person(id),        -- required for method 'call'
  call_note        text,
  call_checked_by  uuid REFERENCES acc_person(id),             -- FR-CARE-004: a second staff member
  reviewer_id      uuid REFERENCES acc_person(id),             -- decision after 72 hours unconfirmed
  reviewer_decision text CHECK (reviewer_decision IN ('confirmed','not_confirmed')),
  reviewer_note    text,                                       -- check-in evidence seen; call to the family
  confirmed_at     timestamptz,
  CHECK (method <> 'call' OR (recorded_by_staff_id IS NOT NULL AND call_checked_by IS NOT NULL
         AND call_checked_by <> recorded_by_staff_id)),
  CHECK (method <> 'reviewer' OR (reviewer_id IS NOT NULL AND reviewer_decision = 'confirmed'
         AND reviewer_note IS NOT NULL)),
  CHECK (reviewer_decision IS NULL OR (reviewer_id IS NOT NULL AND reviewer_note IS NOT NULL)),
  CHECK (confirmed_at IS NULL OR (method IS NOT NULL
         AND (method = 'reviewer' OR confirmed_by_family_member_id IS NOT NULL)))
);
-- Trigger care.confirmer_allowed(): confirmed_by_family_member_id is in the plan's confirmers and is not
-- the carer's own person. Trigger care.staff_not_carer(): recorded_by_staff_id holds a staff role and is
-- not the carer. The code is generated server-side, sent only through NTF to the family member's channel,
-- and is never returned by any API the carer can call (ADR-20). A code with locked_at set is refused.
-- A visit still unconfirmed 72 hours after check-out goes to a reviewer, who decides from the check-in and
-- check-out evidence and a call to the family (FR-CARE-004). 'not_confirmed' means no payment for that
-- visit. The reviewer and the call checker cannot be the carer or the staff member who recorded the call.

CREATE TABLE care_concern (                           -- FR-CARE-006; data class health_care
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  visit_id         uuid REFERENCES care_visit(id),
  plan_id          uuid NOT NULL REFERENCES care_plan(id),
  raised_by        uuid NOT NULL REFERENCES acc_person(id),
  kind             text NOT NULL CHECK (kind IN ('health','safety','welfare')),
  severity         text NOT NULL CHECK (severity IN ('low','medium','high','urgent')),
  narrative_enc    bytea NOT NULL,                              -- health and care KMS key
  raised_at        timestamptz NOT NULL DEFAULT now(),
  routed_to_reviewer_id uuid REFERENCES acc_person(id),
  client_notified_at timestamptz,
  reviewer_notified_at timestamptz,
  status           text NOT NULL CHECK (status IN ('open','acknowledged','actioned','closed')),
  data_class       text NOT NULL DEFAULT 'health_care'
);
-- The job care.route_concerns delivers to the client and a reviewer the same day (FR-CARE-006); an
-- 'urgent' concern pages the on-call reviewer. Not included in analytics or search.

CREATE TABLE ins_application (                        -- FR-INS-002
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  insured_family_member_id uuid NOT NULL REFERENCES acc_family_member(id),
  product_id       uuid NOT NULL REFERENCES ins_product(id),
  insurer_partner_id uuid NOT NULL REFERENCES adm_partner(id),  -- kind insurer
  application_enc  bytea NOT NULL,                              -- class insurance; health and care KMS key; passed through
  submitted_to_insurer_at timestamptz,
  insurer_reference text,
  status           text NOT NULL CHECK (status IN ('draft','submitted','accepted','declined','withdrawn'))
);

CREATE TABLE ins_policy (                             -- FR-INS-003
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  application_id   uuid NOT NULL UNIQUE REFERENCES ins_application(id),
  policy_number    text NOT NULL,
  document_evidence_id uuid NOT NULL REFERENCES evd_evidence(id),
  insurer_payee_id uuid NOT NULL REFERENCES esc_payee(id),     -- kind insurer, verified, RUL-25
  starts_on        date NOT NULL, renews_on date NOT NULL,
  claim_contact    text NOT NULL,                               -- the insurer's, shown to the client
  status           text NOT NULL CHECK (status IN ('active','lapsed','cancelled','renewed'))
);
-- Trigger ins.insurer_payee_kind(): insurer_payee_id.kind = 'insurer' (RUL-25).

CREATE TABLE ins_premium (                            -- FR-INS-002
  id               uuid PRIMARY KEY,
  policy_id        uuid NOT NULL REFERENCES ins_policy(id),
  due_on           date NOT NULL,
  amount           numeric(18,2) NOT NULL CHECK (amount > 0), currency char(3) NOT NULL,
  route            text NOT NULL CHECK (route IN ('client_direct_to_insurer','held_funds_to_insurer')),  -- FR-INS-002
  release_instruction_id uuid REFERENCES esc_release_instruction(id),   -- route held_funds_to_insurer only
  insurer_receipt_evidence_id uuid REFERENCES evd_evidence(id),
  status           text NOT NULL CHECK (status IN ('due','instructed','paid','overdue','waived')),
  UNIQUE (policy_id, due_on),
  CHECK (route <> 'held_funds_to_insurer' OR status = 'due' OR release_instruction_id IS NOT NULL),
  CHECK (route <> 'client_direct_to_insurer' OR release_instruction_id IS NULL)   -- the client pays the insurer
);
-- pay_fee_payment.purpose has no 'premium' value: a premium can never be a Haily fee (RUL-25, ADR-03).
```

### 6.13 Property management, errands and events (PMG, TSK, EVT)

```sql
CREATE TABLE pmg_managed_property (                   -- FR-PMG-001, FR-PMG-002, RUL-24
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  owner_id         uuid NOT NULL REFERENCES acc_person(id),
  asset_id         uuid NOT NULL UNIQUE REFERENCES geo_asset(id),       -- type building
  onboarding_case_id uuid REFERENCES case_case(id),                     -- product_line property_onboarding
  rent_account_id  uuid REFERENCES acc_bank_account(id),               -- the OWNER'S own account
  statement_mandate_id uuid REFERENCES pmg_statement_mandate(id),
  inspection_interval_months smallint NOT NULL DEFAULT 6,              -- assumption
  status           text NOT NULL CHECK (status IN ('onboarding','managed','paused','ended')),
  CHECK (status <> 'managed' OR (rent_account_id IS NOT NULL AND onboarding_case_id IS NOT NULL))
);
-- Trigger pmg.rent_account_is_owners(): rent_account_id.holder_person_id = owner_id and the account is
-- 'verified' (RUL-24). acc_bank_account cannot hold a payee's or a Haily account, so no other
-- destination is possible. A CI schema test also asserts that no column in the schema references
-- adm_partner bank details as a rent destination.

CREATE TABLE pmg_tenancy (                            -- FR-PMG-002
  id               uuid PRIMARY KEY,
  property_id      uuid NOT NULL REFERENCES pmg_managed_property(id),
  tenant_person_id uuid NOT NULL REFERENCES acc_person(id),            -- role tenant, scoped to this tenancy
  agreement_evidence_id uuid NOT NULL REFERENCES evd_evidence(id),
  rent_amount      numeric(18,2) NOT NULL CHECK (rent_amount > 0), currency char(3) NOT NULL,
  period           text NOT NULL CHECK (period IN ('monthly','quarterly','half_yearly','yearly')),
  due_day          smallint NOT NULL CHECK (due_day BETWEEN 1 AND 28),
  starts_on        date NOT NULL, ends_on date,
  tenant_reference text NOT NULL,                                       -- what the tenant writes on the transfer
  status           text NOT NULL CHECK (status IN ('active','ended','terminated'))
);
CREATE UNIQUE INDEX one_active_tenancy ON pmg_tenancy (property_id) WHERE status = 'active';

CREATE TABLE pmg_rent_period (                        -- FR-PMG-003
  id               uuid PRIMARY KEY,
  tenancy_id       uuid NOT NULL REFERENCES pmg_tenancy(id),
  period_start     date NOT NULL, due_on date NOT NULL,
  expected_amount  numeric(18,2) NOT NULL, currency char(3) NOT NULL,
  statement_line_id uuid REFERENCES esc_statement_line(id),            -- from the owner's account statement
  received_amount  numeric(18,2),
  received_on      date,
  status           text NOT NULL CHECK (status IN ('due','received','partial','late','written_off')),
  late_alert_sent_at timestamptz,
  UNIQUE (tenancy_id, period_start),
  CHECK (status NOT IN ('received','partial') OR statement_line_id IS NOT NULL)
);
-- The job pmg.match_rent matches statement lines of the owner's account (under the mandate) to periods
-- by tenant_reference, then by amount and date within rent_grace_days. Unmatched lines go to the owner
-- and a case manager. The received figure is a bank fact, never a Haily computation (ADR-03).

CREATE TABLE pmg_repair (                             -- FR-PMG-004, FR-PMG-005
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  property_id      uuid NOT NULL REFERENCES pmg_managed_property(id),
  reported_by      uuid NOT NULL REFERENCES acc_person(id),             -- tenant or inspector
  description      text NOT NULL,
  report_evidence_id uuid REFERENCES evd_evidence(id),
  approved_quote_id uuid REFERENCES pmg_repair_quote(id),
  owner_approved_at timestamptz,                                        -- RUL-11
  escrow_id        uuid REFERENCES esc_escrow(id),                      -- kind repair
  inspection_id    uuid REFERENCES pmg_inspection(id),                 -- kind repair, outcome pass
  status           text NOT NULL CHECK (status IN ('reported','quoting','quotes_ready','approved','funded',
                     'in_progress','inspected','instructed','paid','rejected','cancelled')),
  CHECK (status NOT IN ('approved','funded','in_progress','inspected','instructed','paid')
         OR (approved_quote_id IS NOT NULL AND owner_approved_at IS NOT NULL)),
  CHECK (status NOT IN ('instructed','paid') OR inspection_id IS NOT NULL)
);
-- Trigger pmg.two_quotes_before_approval(): status 'quotes_ready' or later needs at least 2 quotes from
-- different contractors unless adm_setting repair_single_quote_max_amount [TO VERIFY] allows one.
-- Trigger pmg.repair_escrow_amount(): esc_escrow.agreed_amount = approved quote amount.
-- esc.release_blockers() refuses an instruction for a repair without an inspection pass (FR-PMG-005).

CREATE TABLE pmg_repair_quote (
  id               uuid PRIMARY KEY,
  repair_id        uuid NOT NULL REFERENCES pmg_repair(id),
  contractor_id    uuid NOT NULL REFERENCES bld_panel_member(id),       -- vetted panel, FR-BLD-003
  payee_id         uuid NOT NULL REFERENCES esc_payee(id),              -- kind contractor
  amount           numeric(18,2) NOT NULL CHECK (amount > 0), currency char(3) NOT NULL,
  quote_evidence_id uuid NOT NULL REFERENCES evd_evidence(id),
  valid_until      date,
  status           text NOT NULL CHECK (status IN ('received','approved','declined','withdrawn')),
  UNIQUE (repair_id, contractor_id)
);

CREATE TABLE tsk_errand (                             -- FR-TSK-001 to FR-TSK-004
  id               uuid PRIMARY KEY,
  reference        text NOT NULL UNIQUE,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  for_family_member_id uuid REFERENCES acc_family_member(id),           -- when the document is for a relative
  catalogue_version_id uuid NOT NULL REFERENCES adm_config_version(id),  -- kind errand_catalogue
  catalogue_key    text NOT NULL,                                       -- e.g. 'ghana_card_renewal'
  official_fees    numeric(18,2) NOT NULL CHECK (official_fees >= 0), currency char(3) NOT NULL,
  tenmina_fee_payment_id uuid REFERENCES pay_fee_payment(id),           -- Haily's charge, PAY, purpose errand_fee
  escrow_id        uuid REFERENCES esc_escrow(id),                      -- held_funds for official fees
  standing_approval_id uuid REFERENCES esc_standing_approval(id),     -- optional: step fees up to a monthly amount, RUL-11
  agent_id         uuid REFERENCES tsk_agent(id),
  agency_payee_id  uuid REFERENCES esc_payee(id),                       -- kind agency, RUL-22
  target_days      smallint NOT NULL,
  result_evidence_id uuid REFERENCES evd_evidence(id),                  -- the resulting document or confirmation
  result_checked_by uuid REFERENCES acc_person(id),
  status           text NOT NULL CHECK (status IN ('ordered','documents_pending','funded','assigned',
                     'in_progress','result_uploaded','completed','handed_over','cancelled')),
  CHECK (status NOT IN ('completed','handed_over') OR (result_evidence_id IS NOT NULL AND result_checked_by IS NOT NULL)),
  CHECK (status NOT IN ('assigned','in_progress','result_uploaded','completed','handed_over')
         OR (agent_id IS NOT NULL AND agency_payee_id IS NOT NULL))
);
-- Trigger tsk.checker_not_agent(): result_checked_by is staff and not the agent (FR-TSK-004, RUL-23).

CREATE TABLE tsk_errand_step (                        -- FR-TSK-003
  id               uuid PRIMARY KEY,
  errand_id        uuid NOT NULL REFERENCES tsk_errand(id),
  seq              smallint NOT NULL,
  key              text NOT NULL,                                       -- from the catalogue item
  description      text NOT NULL,                                       -- plain language for the client
  official_fee     numeric(18,2) NOT NULL DEFAULT 0 CHECK (official_fee >= 0),
  release_instruction_id uuid REFERENCES esc_release_instruction(id),   -- payee = agency
  acknowledgement_evidence_id uuid REFERENCES evd_evidence(id),
  receipt_evidence_id uuid REFERENCES evd_evidence(id),
  checkin_id       uuid REFERENCES mob_checkin(id),                     -- optional, when the step is at an office
  status           text NOT NULL CHECK (status IN ('pending','in_progress','fee_instructed','fee_paid','receipted','done','blocked')),
  done_at          timestamptz,
  UNIQUE (errand_id, seq),
  CHECK (official_fee = 0 OR status NOT IN ('receipted','done') OR receipt_evidence_id IS NOT NULL)
);
-- esc.release_blockers(): an instruction for an errand_step needs payee = errand.agency_payee_id (RUL-22).
-- A step with a fee cannot be 'done' without its receipt (RUL-23, FR-TSK-003).

CREATE TABLE evt_event (                              -- FR-EVT-001, FR-EVT-003
  id               uuid PRIMARY KEY,
  country_id       uuid NOT NULL REFERENCES cty_country(id),
  client_id        uuid NOT NULL REFERENCES acc_person(id),
  name             text NOT NULL, event_date date NOT NULL,
  budget           numeric(18,2) NOT NULL CHECK (budget > 0), currency char(3) NOT NULL,
  escrow_id        uuid REFERENCES esc_escrow(id),                      -- kind event
  confirmer_family_member_id uuid REFERENCES acc_family_member(id),     -- confirms deliveries, ADR-20
  status           text NOT NULL CHECK (status IN ('planning','funded','in_progress','closed','cancelled'))
);

CREATE TABLE evt_vendor_payment (                     -- FR-EVT-002
  id               uuid PRIMARY KEY,
  vendor_id        uuid NOT NULL REFERENCES evt_vendor(id),
  kind             text NOT NULL CHECK (kind IN ('deposit','balance','full')),
  amount           numeric(18,2) NOT NULL CHECK (amount > 0), currency char(3) NOT NULL,
  quote_evidence_id uuid REFERENCES evd_evidence(id),                  -- signed quote, required for deposit
  invoice_evidence_id uuid REFERENCES evd_evidence(id),
  delivery_evidence_ids uuid[] NOT NULL DEFAULT '{}',                   -- photos, delivery notes
  family_confirmation_id uuid REFERENCES care_confirmation(id),         -- reused mechanism, ADR-20
  client_approved_at timestamptz,
  release_instruction_id uuid REFERENCES esc_release_instruction(id),  -- payee = vendor
  status           text NOT NULL CHECK (status IN ('proposed','evidenced','client_approved','instructed','paid','rejected')),
  CHECK (kind <> 'deposit' OR quote_evidence_id IS NOT NULL),
  CHECK (kind = 'deposit' OR status NOT IN ('evidenced','client_approved','instructed','paid')
         OR (invoice_evidence_id IS NOT NULL AND cardinality(delivery_evidence_ids) >= 1))
);
-- Task chat (CHT; FR-CHT-001 to FR-CHT-006, RUL-37)
CREATE TABLE cht_thread (
  id               uuid PRIMARY KEY,
  case_id          uuid NOT NULL REFERENCES case_case(id),
  errand_step_id   uuid REFERENCES tsk_errand_step(id),
  care_visit_id    uuid REFERENCES care_visit(id),
  worker_id        uuid NOT NULL REFERENCES acc_person(id),            -- errand agent or carer only
  opened_at        timestamptz NOT NULL,                                -- at check-in
  closed_at        timestamptz,                                         -- at check-out or done; then read-only
  muted_by_client  boolean NOT NULL DEFAULT false,
  CHECK ((errand_step_id IS NULL) <> (care_visit_id IS NULL))
);
CREATE TABLE cht_message (
  id               uuid PRIMARY KEY,
  thread_id        uuid NOT NULL REFERENCES cht_thread(id),
  sender_id        uuid NOT NULL REFERENCES acc_person(id),
  body             text NOT NULL,
  status           text NOT NULL CHECK (status IN ('sent','blocked')),
  blocked_reason   text CHECK (blocked_reason IN ('phone_number','account_details','payment_request','offensive')),
  list_version_id  uuid NOT NULL REFERENCES adm_config_version(id),      -- the chat_lists version used for the check
  sent_at          timestamptz NOT NULL DEFAULT now(),
  seal             text NOT NULL,                                       -- hash chained to the previous message, FR-CHT-006
  CHECK ((status = 'blocked') = (blocked_reason IS NOT NULL))
);
CREATE TABLE cht_report (
  id               uuid PRIMARY KEY,
  message_id       uuid NOT NULL REFERENCES cht_message(id),
  reported_by      uuid NOT NULL REFERENCES acc_person(id),
  reason           text NOT NULL,
  handled_by       uuid REFERENCES acc_person(id), handled_at timestamptz
);
-- Trigger cht.window(): a worker's message is refused unless the thread is open (closed_at IS NULL).
-- A blocked message is stored but never delivered; the client sees why (RUL-37).

-- Trigger evt.budget_not_exceeded(): sum of proposed and paid vendor payments <= event budget unless the
-- client raises the budget (recorded). esc.release_blockers(): payee = vendor.payee_id, verified (RUL-22).
```

State models for these entities are proposed here because 01 C8 has none for them (I-23).

### 6.14 Professional payments (PRO; FR-PRO-001 to FR-PRO-013, RUL-26, RUL-27, RUL-38, ADR-23)

PRO pays the professionals Haily contracts from Haily's operating account, out of fee income. Its tables never reference an escrow, held-funds, release-instruction, bank-event, standing-approval or statement table. The only money-related record it shares with ESC is the verified payee registry (`esc_payee`, kind `contracted_professional`).

```sql
CREATE TABLE pro_agreement (                          -- FR-PRO-001
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  professional_id    uuid NOT NULL REFERENCES acc_person(id),
  role               text NOT NULL CHECK (role IN ('lawyer','surveyor','runner','inspector',
                       'quantity_surveyor','errand_agent')),                -- BR-23
  contracting_party  text NOT NULL CHECK (contracting_party IN ('person','organisation')),
  organisation_id    uuid REFERENCES acc_organisation(id),               -- law or survey firm that signs (I-35)
  agreement_evidence_id uuid NOT NULL REFERENCES evd_evidence(id),        -- the signed agreement
  tax_status         text NOT NULL CHECK (tax_status IN ('registered','not_registered','exempt')),  -- Q-25
  tax_id_enc         bytea,                                              -- taxpayer number, field-level encrypted
  payee_id           uuid REFERENCES esc_payee(id),                      -- kind contracted_professional only
  valid_from         date NOT NULL,
  valid_to           date,
  status             text NOT NULL CHECK (status IN ('draft','active','suspended','ended')),
  CHECK ((contracting_party = 'organisation') = (organisation_id IS NOT NULL)),
  CHECK (status <> 'active' OR payee_id IS NOT NULL),
  CHECK (valid_to IS NULL OR valid_to >= valid_from)
);
CREATE UNIQUE INDEX one_active_agreement
  ON pro_agreement (country_id, professional_id, role) WHERE status = 'active';
-- Trigger pro.agreement_payee(): payee_id is an esc_payee of kind 'contracted_professional' whose subject is the
-- professional (contracting_party 'person') or the organisation, 'verified' and name 'matched' (FR-PRO-006).

CREATE TABLE pro_scope (                              -- FR-PRO-003, RUL-26: the only thing a rate may vary by
  key                text PRIMARY KEY CHECK (key ~ '^[a-z0-9_]+$'),
  description        text NOT NULL,
  known_at           text NOT NULL CHECK (known_at = 'assignment')     -- every key is fixed before work starts
);
-- Seeded by migration only: 'standard', report tiers, plot size bands and travel distance bands [TO VERIFY].
-- tenmina_app has SELECT only. A CI test fails if a key or description names a result (verdict, outcome, pass,
-- fail, green, amber, red, risk, finding, defect).

CREATE TABLE pro_rate_card (                          -- FR-PRO-001, FR-PRO-003; immutable once approved
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  role               text NOT NULL CHECK (role IN ('lawyer','surveyor','runner','inspector',
                       'quantity_surveyor','errand_agent')),
  agreement_id       uuid REFERENCES pro_agreement(id),                  -- NULL: the country's standard card for the role
  unit               text NOT NULL CHECK (unit IN ('report_section','site_visit','inspection',
                       'bill_of_quantities','errand','month',
                       'recheck')),                                      -- RUL-32 re-check, flat whatever the result
  scope_key          text NOT NULL DEFAULT 'standard' REFERENCES pro_scope(key),
  rate               numeric(18,2) NOT NULL CHECK (rate > 0),            -- one flat amount per unit, nothing else
  currency           char(3) NOT NULL,
  version            int NOT NULL CHECK (version >= 1),
  valid_from         date NOT NULL,
  valid_to           date,
  state              text NOT NULL CHECK (state IN ('draft','approved','retired')),
  created_by         uuid NOT NULL REFERENCES acc_person(id),
  approval_request_id uuid REFERENCES core_approval_request(id),        -- pro_rate_card_change, second administrator
  approved_at        timestamptz,
  UNIQUE NULLS NOT DISTINCT (country_id, role, agreement_id, unit, scope_key, version),
  CHECK (state = 'draft' OR (approval_request_id IS NOT NULL AND approved_at IS NOT NULL)),
  CHECK (valid_to IS NULL OR valid_to >= valid_from)
);
-- Trigger pro.rate_card_immutable(): rejects UPDATE of rate, unit, scope_key, role or valid_from once 'approved';
-- a change is a new version. Trigger pro.rate_card_no_overlap(): approved versions of one key do not overlap.
-- How RUL-26 is enforced by design: the rate is one flat amount per unit; the only other dimension is a scope
-- key known at assignment; the payable takes the card in force at assignment, before any result exists; and a
-- CI schema test fails if pro_rate_card or pro_payable gains a column not listed here, or any jsonb or text
-- column that could hold a rule.

CREATE TABLE pro_payment_run (                        -- FR-PRO-005, FR-PRO-006, FR-PRO-009
  id                 uuid PRIMARY KEY,
  reference          text NOT NULL UNIQUE,                               -- e.g. PAYRUN-GH-2027-014
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  operating_account_id uuid NOT NULL REFERENCES adm_partner(id),         -- kind operating_bank or operating_mobile_money
  file_format        text NOT NULL,                                      -- the bank's or provider's bulk format (TQ-27)
  cut_off_at         timestamptz NOT NULL,                               -- approved items up to this time
  currency           char(3) NOT NULL,
  total_net          numeric(18,2) NOT NULL CHECK (total_net >= 0),
  line_count         int NOT NULL CHECK (line_count >= 0),
  prepared_by        uuid NOT NULL REFERENCES acc_person(id),
  approval_request_id uuid REFERENCES core_approval_request(id),        -- pro_payment_run, required = 1
  approved_by        uuid REFERENCES acc_person(id),
  approved_at        timestamptz,
  file_evidence_id   uuid REFERENCES evd_evidence(id),                   -- the bulk file, under Object Lock
  file_sha256        bytea CHECK (file_sha256 IS NULL OR length(file_sha256) = 32),
  uploaded_by        uuid REFERENCES acc_person(id),                     -- who uploaded it in the bank's portal
  confirmation_evidence_id uuid REFERENCES evd_evidence(id),             -- the bank's or provider's confirmation
  status             text NOT NULL CHECK (status IN ('draft','pending_approval','approved','file_issued',
                       'partly_confirmed','confirmed','closed','withdrawn')),
  CHECK (approved_by IS NULL OR approved_by <> prepared_by),            -- the preparer never approves
  CHECK (status IN ('draft','pending_approval','withdrawn')
         OR (approval_request_id IS NOT NULL AND approved_by IS NOT NULL AND approved_at IS NOT NULL)),
  CHECK (status NOT IN ('file_issued','partly_confirmed','confirmed','closed')
         OR (file_evidence_id IS NOT NULL AND file_sha256 IS NOT NULL))
);
-- Trigger pro.run_account_is_operating(): operating_account_id is an adm_partner of kind 'operating_bank' or
-- 'operating_mobile_money' in the same country (RUL-27). Trigger pro.run_approver(): approved_by holds
-- payment_rights in the run's country and gave the approval in core_approval for approval_request_id, with MFA
-- within 5 minutes (6.3). Any change to a line after approval withdraws the approval and returns the run to draft.

CREATE TABLE pro_payment_line (                       -- one credit to one payee in one run
  id                 uuid PRIMARY KEY,
  run_id             uuid NOT NULL REFERENCES pro_payment_run(id),
  agreement_id       uuid NOT NULL REFERENCES pro_agreement(id),
  payee_id           uuid NOT NULL REFERENCES esc_payee(id),             -- verified, kind contracted_professional
  gross              numeric(18,2) NOT NULL CHECK (gross >= 0),
  withholding        numeric(18,2) NOT NULL CHECK (withholding >= 0),
  other_deductions   numeric(18,2) NOT NULL DEFAULT 0 CHECK (other_deductions >= 0),
  reimbursed_expenses numeric(18,2) NOT NULL DEFAULT 0 CHECK (reimbursed_expenses >= 0),
  net                numeric(18,2) GENERATED ALWAYS AS
                       (gross - withholding - other_deductions + reimbursed_expenses) STORED,
  currency           char(3) NOT NULL,
  bank_reference     text,                                               -- from the confirmation file
  outcome            text NOT NULL DEFAULT 'pending'
                       CHECK (outcome IN ('pending','confirmed','failed','unconfirmed')),
  failure_reason     text,
  resolved_by        uuid REFERENCES acc_person(id),
  resolution         text CHECK (resolution IN ('next_run','cancelled','confirmed_by_bank_letter')),
  UNIQUE (run_id, payee_id),
  CHECK (gross - withholding - other_deductions + reimbursed_expenses >= 0),
  CHECK (outcome <> 'failed' OR failure_reason IS NOT NULL)
);
-- Trigger pro.line_payee(): payee_id is the agreement's payee, of kind 'contracted_professional', 'verified' and
-- name 'matched', checked when the run is approved and again when the file is built (FR-PRO-006). No override.

CREATE TABLE pro_payable (                            -- FR-PRO-002, FR-PRO-003, FR-PRO-007, FR-PRO-008
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  agreement_id       uuid NOT NULL REFERENCES pro_agreement(id),
  work_kind          text NOT NULL CHECK (work_kind IN ('report_section','site_visit','inspection',
                       'bill_of_quantities','errand','runner_month','recheck')),
  work_ref           uuid NOT NULL,                                      -- rpt_section, case_task, bld_inspection,
                                                                         -- pmg_inspection, bld_boq, tsk_errand, agreement,
                                                                         -- rpt_recheck
  work_period        date,                                               -- first day of the month, runner_month only
  source_event_id    uuid NOT NULL,                                      -- work.accepted or runner_month.closed
  case_id            uuid REFERENCES case_case(id),                      -- for the case cost record (FR-PRO-010)
  project_id         uuid REFERENCES bld_project(id),
  assigned_at        timestamptz NOT NULL,                               -- when the work was given: picks the rate
  accepted_at        timestamptz NOT NULL,
  rate_card_id       uuid NOT NULL REFERENCES pro_rate_card(id),         -- the card in force at assigned_at
  unit_rate          numeric(18,2) NOT NULL CHECK (unit_rate > 0),       -- copied from the card
  quantity           numeric(9,4) NOT NULL DEFAULT 1 CHECK (quantity > 0),  -- 1, or the share of a part month
  gross              numeric(18,2) GENERATED ALWAYS AS (round(unit_rate * quantity, 2)) STORED,
  currency           char(3) NOT NULL,
  country_config_id  uuid NOT NULL REFERENCES cty_country_config(id),    -- the tax rules used (FR-PRO-007)
  withholding_rate   numeric(5,4) NOT NULL CHECK (withholding_rate >= 0 AND withholding_rate < 1),
  withholding        numeric(18,2) GENERATED ALWAYS AS
                       (round(round(unit_rate * quantity, 2) * withholding_rate, 2)) STORED,
  due_by             date NOT NULL,                                      -- accepted_at plus the payment period
  payment_line_id    uuid REFERENCES pro_payment_line(id),
  status             text NOT NULL CHECK (status IN ('approved','held','in_run','paid','cancelled')),
  hold_reason        text CHECK (hold_reason IN ('fraud_review','misconduct_review','payee_not_verified',
                       'agreement_suspended')),                          -- never a result of the work
  held_by            uuid REFERENCES acc_person(id),
  UNIQUE NULLS NOT DISTINCT (work_kind, work_ref, work_period),         -- one payable per piece of work
  CHECK ((work_kind = 'runner_month') = (work_period IS NOT NULL)),
  CHECK ((status = 'held') = (hold_reason IS NOT NULL)),
  CHECK (hold_reason NOT IN ('fraud_review','misconduct_review') OR held_by IS NOT NULL),
  CHECK (status NOT IN ('in_run','paid') OR payment_line_id IS NOT NULL),
  CHECK (accepted_at >= assigned_at)
);
-- No column records a verdict, inspection outcome, risk flag or report state (RUL-26). The consumer of
-- work.accepted receives only work_kind, work_ref, professional, case or project, assigned_at, accepted_at and
-- quantity; a contract test on the event schema fails if a result field is added (ADR-23).
-- Trigger pro.payable_rate(): rate_card_id is the approved card for the agreement (or, if it has none, the
-- country's standard card) for the role, unit and scope key valid at assigned_at, and unit_rate equals its rate.
-- A hold needs a reviewer for fraud or misconduct, is audited and is released by a reviewer (I-38). Cancelling
-- needs a reviewer and a reason that is not a result of the work.

CREATE TABLE pro_expense_claim (                      -- FR-PRO-004
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  agreement_id       uuid NOT NULL REFERENCES pro_agreement(id),
  case_id            uuid REFERENCES case_case(id),
  project_id         uuid REFERENCES bld_project(id),
  errand_id          uuid REFERENCES tsk_errand(id),                     -- added with TSK in R2
  kind               text NOT NULL CHECK (kind IN ('official_search_fee','travel','ride_hailing','hired_taxi','approved_cost')),
                                                                         -- 'travel' in R1 only; from R2 public transport is pro_travel_allowance
  pre_approved_by    uuid REFERENCES acc_person(id),                     -- FR-PRO-012: a hired taxi is approved before the trip
  travel_allowance_id uuid,                                              -- the allowance a claim at cost replaces (FK below)
  description        text NOT NULL,
  amount             numeric(18,2) NOT NULL CHECK (amount > 0),
  currency           char(3) NOT NULL,
  incurred_on        date NOT NULL,
  receipt_evidence_id uuid REFERENCES evd_evidence(id),                  -- photo of the receipt
  receipt_sha256     bytea UNIQUE,                                       -- one receipt, one claim
  limit_amount       numeric(18,2) NOT NULL,                             -- country configuration, by role and kind
  country_config_id  uuid NOT NULL REFERENCES cty_country_config(id),
  needs_second_approval boolean GENERATED ALWAYS AS
                       (receipt_evidence_id IS NULL OR amount > limit_amount) STORED,
  approved_by        uuid REFERENCES acc_person(id),
  approval_request_id uuid REFERENCES core_approval_request(id),        -- pro_expense_exception
  payment_line_id    uuid REFERENCES pro_payment_line(id),
  status             text NOT NULL CHECK (status IN ('submitted','approved','rejected','in_run','paid','cancelled')),
  CHECK (num_nonnulls(case_id, project_id, errand_id) <= 1),
  CHECK (status NOT IN ('approved','in_run','paid') OR approved_by IS NOT NULL),
  CHECK (status NOT IN ('approved','in_run','paid') OR NOT needs_second_approval
         OR approval_request_id IS NOT NULL),
  CHECK (status NOT IN ('in_run','paid') OR payment_line_id IS NOT NULL),
  CHECK (kind <> 'hired_taxi' OR pre_approved_by IS NOT NULL)
);
-- needs_second_approval is also true for kind 'hired_taxi' (trigger pro.expense_exception(), FR-PRO-012).
-- Trigger pro.expense_approver(): approved_by is staff and not the claimant; the exception approval in
-- core_approval is by a different staff member again. A claim must name a case, project or errand the claimant
-- was assigned to, unless its kind is 'approved_cost' agreed in advance. Reimbursed expenses carry no withholding
-- until the country's rules say otherwise (Q-25, I-39).

CREATE TABLE pro_fare_band (                          -- FR-PRO-011, RUL-38; part of the 'fare_table' configuration
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  country_config_id  uuid NOT NULL REFERENCES cty_country_config(id),  -- versioned, start date, second administrator
  name               text NOT NULL,                                      -- e.g. 'Within the city', 'Accra to Kasoa'
  min_km             numeric(6,1) NOT NULL CHECK (min_km >= 0),
  max_km             numeric(6,1),                                       -- NULL: no upper end
  amount             numeric(18,2) NOT NULL CHECK (amount > 0),          -- [TO VERIFY] per band, Q-36
  currency           char(3) NOT NULL,
  CHECK (max_km IS NULL OR max_km > min_km),
  EXCLUDE USING gist (country_config_id WITH =, numrange(min_km, max_km) WITH &&)   -- bands never overlap
);

CREATE TABLE pro_base (                               -- FR-PRO-011: the registered base for the first job of the day
  id                 uuid PRIMARY KEY,
  agreement_id       uuid NOT NULL REFERENCES pro_agreement(id),
  area_name          text NOT NULL,
  position           geography(Point, 4326) NOT NULL,
  valid_from         date NOT NULL,
  checked_by         uuid REFERENCES acc_person(id),                     -- staff, not the professional
  status             text NOT NULL CHECK (status IN ('proposed','active','rejected','replaced')),
  CHECK (status <> 'active' OR checked_by IS NOT NULL)
);

CREATE TABLE pro_travel_allowance (                   -- FR-PRO-011 to FR-PRO-013, RUL-38
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  agreement_id       uuid NOT NULL REFERENCES pro_agreement(id),
  checkin_id         uuid NOT NULL UNIQUE REFERENCES mob_checkin(id),    -- the site check-in; one allowance per job visit
  origin_kind        text NOT NULL CHECK (origin_kind IN ('last_checkin','registered_base')),
  origin_checkin_id  uuid REFERENCES mob_checkin(id),                    -- the last check-in earlier the same day
  origin_base_id     uuid REFERENCES pro_base(id),
  distance_km        numeric(8,2) NOT NULL,                              -- straight line; bands are set in straight-line km
  fare_band_id       uuid NOT NULL REFERENCES pro_fare_band(id),
  amount             numeric(18,2) NOT NULL,                             -- copied from the band, never typed
  currency           char(3) NOT NULL,
  confirmed_at       timestamptz,                                        -- the professional confirms in Haily Field
  flags              text[] NOT NULL DEFAULT '{}',                       -- FR-PRO-013
  reviewed_by        uuid REFERENCES acc_person(id),
  payment_line_id    uuid REFERENCES pro_payment_line(id),
  status             text NOT NULL CHECK (status IN ('pending_confirmation','confirmed','flagged','approved','rejected','replaced','in_run','paid')),
  CHECK ((origin_kind = 'last_checkin') = (origin_checkin_id IS NOT NULL)),
  CHECK ((origin_kind = 'registered_base') = (origin_base_id IS NOT NULL)),
  CHECK (status NOT IN ('approved','in_run','paid') OR confirmed_at IS NOT NULL),
  CHECK (status NOT IN ('approved','in_run','paid') OR cardinality(flags) = 0 OR reviewed_by IS NOT NULL),
  CHECK (status NOT IN ('in_run','paid') OR payment_line_id IS NOT NULL)
);
-- Created on `checkin.recorded` (job `profpay.create_travel_allowance`): the check-in is kind 'checkin', its
-- person is the agreement's professional, and the subject is an assigned job. The origin is that person's latest
-- 'checkin' row earlier the same local day, else their active pro_base. amount = the band's amount in the fare
-- table version in force on the check-in's date. A check-in outside the radius adds flag 'outside_radius'.
-- 'replaced' when a claim at cost (FR-PRO-012) names this allowance.
ALTER TABLE pro_expense_claim ADD FOREIGN KEY (travel_allowance_id) REFERENCES pro_travel_allowance(id);

CREATE TABLE pro_document (                           -- FR-PRO-007: remittance advices and yearly statements
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  agreement_id       uuid NOT NULL REFERENCES pro_agreement(id),
  kind               text NOT NULL CHECK (kind IN ('remittance_advice','yearly_statement')),
  payment_line_id    uuid REFERENCES pro_payment_line(id),
  tax_year           smallint,
  evidence_id        uuid NOT NULL REFERENCES evd_evidence(id),          -- PDF, hashed as reports are (ADR-15)
  issued_at          timestamptz NOT NULL DEFAULT now(),
  CHECK ((kind = 'remittance_advice') = (payment_line_id IS NOT NULL)),
  CHECK ((kind = 'yearly_statement') = (tax_year IS NOT NULL))
);
CREATE UNIQUE INDEX one_statement_per_year
  ON pro_document (agreement_id, tax_year) WHERE kind = 'yearly_statement';
```

**Separation from client money (RUL-27).** Enforced in five places:

| Layer | Control |
|---|---|
| Schema | No `pro_*` column references `esc_escrow`, `esc_release_instruction`, `esc_bank_event`, `esc_standing_approval`, `esc_statement_file`, `esc_statement_line` or the view `esc_held_statement`, and no `esc_*` column references a `pro_*` table. A CI schema test lists every foreign key from and to `pro_*` and fails on any target other than `esc_payee`, `acc_*`, `cty_*`, `evd_evidence`, `case_case`, `bld_project`, `tsk_errand`, `adm_partner` and `core_approval_request`. |
| Code | Import-linter: `profpay` may import from `escrow` only `escrow.selectors.payees`; `escrow` may not import `profpay`. No ESC service accepts a PRO identifier. |
| Accounts | Every run debits an `adm_partner` of kind `operating_bank` or `operating_mobile_money`. `adm.operating_not_escrow()` keeps those accounts distinct from every escrow and held-funds account. Release instructions are built only by ESC and signed with `kms/release-signing`; the bulk file is built only by PRO and that key cannot sign it (10.5). |
| Payees | `esc.payee_kind_for_subject()` maps no release subject to `contracted_professional`, and `pro.line_payee()` accepts no other kind. A release cannot pay a professional, and a payment run cannot pay a seller, institution, contractor, carer, supplier, vendor or agency. |
| Live data | An hourly invariant check (document 06, 8.6) finds any release instruction naming a `contracted_professional` payee, or any payment line naming another kind. |

**States (proposed, I-36).** Payable: approved, held (a reviewer, for fraud or misconduct review, or automatically while the payee is not verified), in run, paid, cancelled; a failed line returns its payables from in run to approved. Expense claim: submitted, approved (a second approval when over the limit, without a receipt, or for a hired taxi), rejected, in run, paid, cancelled. Travel allowance: pending confirmation, confirmed, flagged, approved, rejected, replaced (by a claim at cost), in run, paid. Payment run: draft, pending approval, approved, file issued, partly confirmed, confirmed, closed; draft or pending approval to withdrawn; any line change after approval back to draft.

**Sources by release.** In R1, `work.accepted` comes from RPT when a lawyer's or surveyor's section is signed and passes second review. Where an agreement pays per site visit, PRO creates one `site_visit` payable for each completed visit task of that case at the same time. A case manager closes each runner's month (`runner_month.closed`). RPT sends `work.accepted` with work kind `recheck` when a re-check result is recorded, at the same flat rate whether it confirms or fails the original work (RUL-26, RUL-32). From R2, BLD sends submitted inspections and accepted bills of quantities, PMG sends property inspections, and TSK sends errands whose document Haily has checked (FR-TSK-003, FR-TSK-004).

### 6.15 Fund and evidence protection (RUL-28 to RUL-32; FR-ESC-016, FR-ESC-017, FR-PAY-008, FR-CASE-016, FR-ACC-013, FR-RPT-012; ADR-24, ADR-25)

Five rules from 01 v0.12. Columns added to existing tables are shown in place: `esc_payee` (6.11), `esc_release_instruction` (6.5), `esc_bank_event` and `pay_refund` (6.8), `evd_link` (6.6), `pro_rate_card` and `pro_payable` (6.14). The new tables follow.

**Payee lock and payee changes (RUL-28, FR-ESC-016; ESC).**

```sql
CREATE TABLE esc_escrow_payee (                       -- RUL-28: whom an escrow may pay, and to which account version
  escrow_id          uuid NOT NULL REFERENCES esc_escrow(id),
  payee_id           uuid NOT NULL REFERENCES esc_payee(id),
  account_version    int NOT NULL,                                       -- esc_payee.account_version the client agreed to
  source             text NOT NULL CHECK (source IN ('terms_agreed','client_approved_payment','payee_change')),
  change_id          uuid REFERENCES esc_payee_change(id),
  client_approved_at timestamptz NOT NULL,             -- terms acceptance, approval of a payment, or approval of a change
  locked_at          timestamptz NOT NULL DEFAULT now(),
  ended_at           timestamptz,                      -- set when a later version or a new payee replaces it
  PRIMARY KEY (escrow_id, payee_id, account_version),
  CHECK ((source = 'payee_change') = (change_id IS NOT NULL))
);
-- Rows are written when the escrow moves to 'agreed', for each payee named in the accepted terms (the terms show
-- the account name as the bank states it and the last four digits). For a held_funds escrow a row is written the
-- first time the client approves a payment to that payee (an invoice, a carer assignment, an errand, a premium);
-- a standing approval never writes one. tenmina_app has INSERT only, and UPDATE of ended_at only.

CREATE TABLE esc_payee_change (                       -- FR-ESC-016, FR-ESC-017; RUL-28, RUL-29; ADR-24
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  kind               text NOT NULL CHECK (kind IN ('new_account',        -- same payee, new bank account
                       'new_payee',                                     -- another payee on an agreed escrow
                       'refund_destination')),                          -- RUL-29 exception: an account in the client's name
  payee_id           uuid REFERENCES esc_payee(id),                     -- new_account: the payee; new_payee: the new one
  replaces_payee_id  uuid REFERENCES esc_payee(id),                     -- new_payee only
  escrow_id          uuid REFERENCES esc_escrow(id),                    -- null only for a new_account on a shared payee (I-42)
  deposit_event_id   uuid REFERENCES esc_bank_event(id),                -- refund_destination: the deposit to be refunded
  reason             text NOT NULL,
  request_source     text NOT NULL CHECK (request_source IN ('payee_signed_in','staff_in_person',
                       'client_signed_in')),                            -- never a message, email or call (RUL-28)
  bank_name          text,
  account_number_enc bytea,                                             -- new_account and refund_destination
  account_name_enc   bytea,
  account_name_bidx  bytea,
  account_name_source text CHECK (account_name_source IN ('bank_name_check','bank_letter')),   -- 9.2
  account_name_evidence_id uuid REFERENCES evd_evidence(id),
  account_checked_by uuid REFERENCES acc_person(id),                    -- second person for a bank letter
  previous_account_number_enc bytea,                                    -- kept here when applied
  previous_account_name_enc bytea,
  national_id_check_id uuid REFERENCES acc_national_id_check(id),        -- fresh: of the payee, or of the client for
                                                                        -- refund_destination
  client_approved_at timestamptz,                                       -- with MFA (FR-ACC-003), before staff approvals
  approval_request_id uuid REFERENCES core_approval_request(id),       -- payee_change: two staff with release rights
  second_channel_message_id uuid REFERENCES ntf_message(id),            -- the notice to the client (FR-ESC-016)
  applied_at         timestamptz,
  cooling_off_until  timestamptz,                                       -- applied_at + payee_cooling_off_hours
  stopped_by         uuid REFERENCES acc_person(id),
  stopped_at         timestamptz,
  requested_by       uuid NOT NULL REFERENCES acc_person(id),
  requested_at       timestamptz NOT NULL DEFAULT now(),
  status             text NOT NULL CHECK (status IN ('requested','checks_passed','client_approved',
                       'pending_approval','applied','stopped','rejected','withdrawn')),
  CHECK (kind <> 'new_account' OR (payee_id IS NOT NULL AND account_number_enc IS NOT NULL)),
  CHECK (kind <> 'new_payee' OR (payee_id IS NOT NULL AND replaces_payee_id IS NOT NULL AND escrow_id IS NOT NULL)),
  CHECK (kind <> 'refund_destination' OR (payee_id IS NULL AND escrow_id IS NOT NULL
         AND deposit_event_id IS NOT NULL AND account_number_enc IS NOT NULL)),
  CHECK (account_name_source IS DISTINCT FROM 'bank_letter' OR account_checked_by IS NOT NULL),
  CHECK (status NOT IN ('applied','stopped') OR (national_id_check_id IS NOT NULL
         AND approval_request_id IS NOT NULL AND second_channel_message_id IS NOT NULL
         AND applied_at IS NOT NULL AND cooling_off_until > applied_at
         AND (escrow_id IS NULL OR client_approved_at IS NOT NULL))),
  CHECK (status <> 'stopped' OR (stopped_by IS NOT NULL AND stopped_at IS NOT NULL AND stopped_at < cooling_off_until))
);
CREATE UNIQUE INDEX one_open_change_per_payee ON esc_payee_change (payee_id)
  WHERE status IN ('requested','checks_passed','client_approved','pending_approval') AND payee_id IS NOT NULL;
-- Trigger esc.payee_change_checks(): national_id_check_id has result 'match', was requested after requested_at
--   and is of the payee (for an organisation, the person who signs for it, I-44), or of the escrow's client for
--   refund_destination. A new_account needs a fresh account-name check (9.2) and a name match against the payee's
--   legal name; a refund_destination needs account_name_bidx equal to the client's legal name blind index, so the
--   account is in the client's own name (RUL-29). A new_payee needs the new payee 'verified' (6.11).
-- Trigger esc.payee_change_approvers(): approvals for approval_request_id come from two staff holding
--   release_rights (6.4) who are neither the requester nor the payee, and only after client_approved_at when
--   escrow_id is set (RUL-28: the client approves first). Silence is never approval (RUL-11).
-- Function esc.apply_payee_change() (SECURITY DEFINER, the only writer of account columns on esc_payee): copies the
--   old account into previous_*, writes the new one, raises esc_payee.account_version, sets cooling_off_until on
--   the change and on the payee to now() + adm_setting 'payee_cooling_off_hours', withdraws every open approval for
--   an instruction to that payee, ends the old esc_escrow_payee rows, writes a new row for escrow_id with source
--   'payee_change', and asks NTF for the second-channel notice in the same transaction. For refund_destination it
--   touches no payee; the refund instruction names the change (6.5).
-- Stop: while cooling_off_until is in the future, the client (from the notice's single-use link, with MFA) or a
--   reviewer can stop an applied change. The payee is suspended, a reviewer item opens, and nothing is paid to
--   either account until a reviewer decides. No setting, role or endpoint shortens a cooling-off in progress.
```

**Refund to source (RUL-29, FR-ESC-017, FR-PAY-008).** Each `deposit` row in `esc_bank_event` carries its source account from the bank's confirmation or statement line (6.8). A `cancel_refund` instruction names the deposit it refunds (`refund_source_event_id`, one live refund per deposit) and is addressed to that source account (6.5, 9.1). If the source is unknown, or the bank returns the refund because the account cannot receive it, the only way on is a `refund_destination` change above: an account in the client's own name, a fresh national identity check of the client, the client's approval, two staff approvals and the cooling-off. Fee refunds never touch ESC: `pay_refund` calls the provider's refund on the original transaction, so the money returns to the card or mobile money wallet that paid (FR-PAY-008).

**National identity checks for parties and payees (RUL-31, FR-ACC-013; ACC, CASE).**

```sql
CREATE TABLE acc_national_id_check (                  -- FR-ACC-013, RUL-31; IF-03, 9.4
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  subject_role       text NOT NULL CHECK (subject_role IN ('seller','grantor','consenting_party',
                       'signatory','payee','client')),   -- client: RUL-29 exception only
  person_id          uuid REFERENCES acc_person(id),     -- null for a party with no account
  subject_name_enc   bytea NOT NULL,                     -- the name on the deal documents
  subject_name_bidx  bytea NOT NULL,                     -- normalised as in 9.2
  id_number_enc      bytea NOT NULL,                     -- national identity number (Ghana Card number in Ghana)
  id_number_bidx     bytea NOT NULL,
  partner_id         uuid NOT NULL REFERENCES adm_partner(id),   -- kind 'identity': the national system or a licensed provider
  adapter            text NOT NULL CHECK (adapter IN ('api','staff_portal')),  -- never a document check
  requested_by       uuid NOT NULL REFERENCES acc_person(id),
  requested_at       timestamptz NOT NULL DEFAULT now(),
  result             text NOT NULL DEFAULT 'pending'
                       CHECK (result IN ('pending','match','no_match','not_found','unavailable')),
  provider_reference text,                               -- the system's or provider's transaction reference
  response_sha256    bytea,                              -- hash of the raw response; the response itself is not kept
  checked_at         timestamptz,
  checked_by         uuid REFERENCES acc_person(id),     -- staff_portal only: who ran it on the official platform
  CHECK (result IN ('pending','unavailable') OR (provider_reference IS NOT NULL AND checked_at IS NOT NULL)),
  CHECK (adapter <> 'staff_portal' OR result IN ('pending','unavailable') OR checked_by IS NOT NULL)
);
CREATE INDEX ON acc_national_id_check (id_number_bidx);    -- the same person on two sides of a deal is flagged
-- No column holds a photo, fingerprint, face template or any other biometric data, and evd_link has no subject
-- type for this table, so no image of a card or a face can be attached. The adapter drops biometric fields from
-- the response before it reaches the application; a CI schema test fails on a column in acc_* named like
-- '%photo%', '%biometric%', '%finger%', '%face%' or '%selfie%'. 'match' needs the name the system returns to match
-- subject_name_bidx after normalisation; the returned name is compared in memory and not stored. 'unavailable'
-- means the service did not answer: the step that needs the check pauses (9.4).

CREATE TABLE case_party (                             -- FR-ACC-013: who on a case must be identity-checked
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  case_id            uuid NOT NULL REFERENCES case_case(id),
  role               text NOT NULL CHECK (role IN ('seller','grantor','consenting_party',
                       'signatory')),                    -- signatory: signs for an organisation seller (I-44)
  person_id          uuid REFERENCES acc_person(id),
  for_organisation_id uuid REFERENCES acc_organisation(id),
  name_enc           bytea NOT NULL,
  national_id_check_id uuid REFERENCES acc_national_id_check(id),
  added_by           uuid NOT NULL REFERENCES acc_person(id),
  status             text NOT NULL CHECK (status IN ('active','removed')),
  removed_reason     text,
  CHECK ((role = 'signatory') = (for_organisation_id IS NOT NULL)),
  CHECK (status <> 'removed' OR removed_reason IS NOT NULL)
);
-- Trigger rpt.parties_checked() on rpt_report BEFORE UPDATE to 'approved' or 'released': raises if any active
-- case_party has no national_id_check_id, or its check is 'pending' or 'unavailable' (FR-ACC-013). A 'no_match'
-- or 'not_found' result is a finding, not a gap: the report's identity findings must be red, so the report can
-- be released only as red, and no escrow can be opened from it (I-45). Trigger case.party_check_subject(): the
-- check's subject_role equals the party's role and its country equals the case's.
```

**Official searches (RUL-30, FR-CASE-016; CASE).**

```sql
CREATE TABLE case_search_request (                    -- FR-CASE-016, FR-CASE-014, RUL-30; IF-09, 9.5
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  case_id            uuid NOT NULL REFERENCES case_case(id),
  task_id            uuid NOT NULL REFERENCES case_task(id),            -- step_key 'official_search' or 'fresh_search'
  registry_partner_id uuid NOT NULL REFERENCES adm_partner(id),         -- kind 'registry'
  channel            text NOT NULL CHECK (channel IN ('online_portal','registry_office')),
  tenmina_account_ref text NOT NULL,                                    -- Haily's own account at the registry
  submitted_by       uuid NOT NULL REFERENCES acc_person(id),           -- Haily staff
  submitted_at       timestamptz NOT NULL,
  registry_reference text,                                              -- the registry's search or application number
  result_evidence_id uuid REFERENCES evd_evidence(id),                  -- the result exactly as received
  result_received_by uuid REFERENCES acc_person(id),
  result_received_at timestamptz,
  registry_result_date date,                                            -- RUL-07: the date on the registry's result, from
                                                                        -- which the fresh-search window is counted
  confirmed_by       uuid REFERENCES acc_person(id),                    -- registry_office: staff confirmed with the registry
  confirmed_with     text,                                              -- the registry officer's name and post
  confirmed_at       timestamptz,
  status             text NOT NULL CHECK (status IN ('submitted','result_received','confirmed','rejected')),
  rejected_reason    text,
  CHECK (status IN ('submitted','rejected') OR (registry_reference IS NOT NULL AND result_evidence_id IS NOT NULL
         AND result_received_by IS NOT NULL AND result_received_at IS NOT NULL AND registry_result_date IS NOT NULL
         AND registry_result_date <= result_received_at::date)),
  CHECK (status <> 'confirmed' OR (confirmed_by IS NOT NULL AND confirmed_with IS NOT NULL AND confirmed_at IS NOT NULL)),
  CHECK (status <> 'rejected' OR rejected_reason IS NOT NULL)
);
-- Usable as the search task's evidence: channel 'online_portal' and status 'result_received' or 'confirmed', or
-- channel 'registry_office' and status 'confirmed' (RUL-30: no remote channel, so staff confirm before use).
-- Trigger case.search_staff_only(): submitted_by, result_received_by and confirmed_by hold a 'case_manager' or
-- 'reviewer' grant in the country and no 'runner', 'seller', 'developer', 'client', 'errand_agent' or
-- 'representative' grant there. The evidence link is checked by evd.official_search_link() (6.6). A runner may
-- still carry papers to a registry office; what they bring back is stored as 'search_copy_unverified' and never
-- closes the task (6.5). A copy whose content differs from the registry's result opens a fraud review.
```

**Random re-checks (RUL-32, FR-RPT-012; RPT, with the freeze in ESC).**

```sql
CREATE TABLE rpt_recheck_draw (                       -- one random draw per country and month
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  sample_month       date NOT NULL,                                      -- first day of the month sampled
  sample_pct         numeric(5,2) NOT NULL CHECK (sample_pct > 0 AND sample_pct <= 100),  -- from recheck_sample_pct
  population_count   int NOT NULL CHECK (population_count >= 0),
  population_sha256  bytea NOT NULL CHECK (length(population_sha256) = 32),  -- hash of the sorted eligible IDs
  seed               bytea NOT NULL,                                     -- from a cryptographic random source
  drawn_at           timestamptz NOT NULL DEFAULT now(),
  UNIQUE (country_id, sample_month)
);
-- Population: reports released and esc_condition rows closed in the month (RPT keeps them from report.released
-- and condition.closed), plus items skipped last month. The pick is a pure function of seed and population, so an
-- auditor can repeat it. No endpoint chooses, adds or removes an item. tenmina_app has INSERT only.

CREATE TABLE rpt_recheck (                            -- FR-RPT-012, RUL-32
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  draw_id            uuid NOT NULL REFERENCES rpt_recheck_draw(id),
  subject_type       text NOT NULL CHECK (subject_type IN ('report','escrow_condition')),
  subject_id         uuid NOT NULL,                                      -- a released rpt_report or a closed esc_condition
  case_id            uuid NOT NULL REFERENCES case_case(id),
  assignee_id        uuid REFERENCES acc_person(id),                     -- a licensed lawyer or surveyor, no link to the case
  licence_id         uuid REFERENCES acc_professional_licence(id),
  assigned_at        timestamptz,
  due_at             timestamptz,
  result             text CHECK (result IN ('confirmed','correction_needed','failed')),
  findings_enc       bytea,
  result_at          timestamptz,
  incident_id        uuid REFERENCES rpt_incident(id),
  status             text NOT NULL CHECK (status IN ('selected','assigned','done','skipped')),
  skipped_by         uuid REFERENCES acc_person(id),                     -- a reviewer; no unlinked professional available
  skip_reason        text,
  UNIQUE (draw_id, subject_type, subject_id),
  CHECK (status = 'selected' OR status = 'skipped' OR (assignee_id IS NOT NULL AND licence_id IS NOT NULL)),
  CHECK (status <> 'done' OR (result IS NOT NULL AND result_at IS NOT NULL)),
  CHECK (result IS NULL OR result = 'confirmed' OR incident_id IS NOT NULL),
  CHECK (status <> 'skipped' OR (skipped_by IS NOT NULL AND skip_reason IS NOT NULL))
);
-- Trigger rpt.recheck_no_link(): rejects an assignee who held any case_task, rpt_signature or core_approval on the
-- case, closed any of its esc_condition rows, is a case_party or the client or their representative, shares an
-- acc_membership organisation with anyone who did, or appears with any of them in bld_conflict_link; and rejects a
-- licence that is unverified or expires before due_at (RUL-20). Without notice: selectors hide rpt_recheck rows
-- from the case's original team and the client until an incident opens, and no notification goes to them.

CREATE TABLE rpt_incident (                           -- FR-RPT-012: a failed or correcting re-check
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  case_id            uuid NOT NULL REFERENCES case_case(id),
  recheck_id         uuid NOT NULL,                                      -- the rpt_recheck that opened it
  report_id          uuid REFERENCES rpt_report(id),
  condition_id       uuid,                                               -- esc_condition, when that was re-checked
  owner_id           uuid NOT NULL REFERENCES acc_person(id),            -- the reviewer handling it
  correction_report_id uuid REFERENCES rpt_report(id),                   -- new version under FR-RPT-010
  client_notified_at timestamptz,
  status             text NOT NULL CHECK (status IN ('open','closed')),
  closed_by          uuid REFERENCES acc_person(id),
  closure_note       text,
  opened_at          timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'closed' OR (closed_by IS NOT NULL AND closure_note IS NOT NULL)),
  CHECK (status <> 'closed' OR correction_report_id IS NULL OR client_notified_at IS NOT NULL)
);

CREATE TABLE esc_incident_freeze (                    -- ESC: releases frozen while an incident is open (I-43)
  escrow_id          uuid NOT NULL REFERENCES esc_escrow(id),
  incident_id        uuid NOT NULL REFERENCES rpt_incident(id),
  prior_status       text NOT NULL,                                      -- restored when the freeze lifts
  frozen_at          timestamptz NOT NULL DEFAULT now(),
  lifted_at          timestamptz,
  PRIMARY KEY (escrow_id, incident_id)
);
-- On incident.opened, ESC freezes every escrow not yet released or cancelled whose report_id is the incident's
-- report or a version it supersedes, or that holds the re-checked condition; the escrow moves to 'frozen' as for
-- a dispute. On incident.closed it lifts the freeze and restores prior_status unless another freeze or dispute
-- remains. esc.release_blockers() refuses any instruction while a freeze is not lifted (6.5).
```

A re-check that finds a correction leads to a new report version under FR-RPT-010, so the client is notified through the existing correction path; an incident with a correction cannot close until the client has been told. A failed condition re-check on an escrow already released cannot recall the money; the incident records it, the client is told, and a reviewer decides on any claim under the professional's agreement or the insurer's cover `[TO VERIFY]`.

**Data classes.** `acc_national_id_check` and `case_party` are class `case_report` and are kept with the case; identity numbers are field-level encrypted with the person's data key, so crypto-shredding removes them (6.10). `esc_payee_change` and `esc_escrow_payee` are class `payee`. `rpt_recheck` and `rpt_incident` are class `case_report`.

### 6.16 Release timing and confirmed funds per escrow (RUL-33, RUL-34; FR-ESC-018 to FR-ESC-020; NFR-PERF-06; ADR-26)

Three rules from 01 v0.13. Columns added to existing tables are shown in place: `esc_escrow`, `esc_condition` and `esc_release_instruction` (6.5), `esc_bank_event`, `esc_statement_line` and `adm_setting` (6.8), `case_search_request` (6.15). The new tables and the view follow.

```sql
CREATE TABLE esc_programme_account (                  -- RUL-34: the bank's escrow account for the programme
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  bank_partner_id    uuid NOT NULL REFERENCES adm_partner(id),          -- kind escrow_bank
  currency           char(3) NOT NULL,
  kind               text NOT NULL CHECK (kind IN ('programme',         -- one per currency and country
                       'single_escrow')),                               -- pilot: one bank account per escrow, if the bank prefers
  holder             text NOT NULL CHECK (holder = 'bank_as_escrow_agent'),  -- never an account of Haily's
  account_number_enc bytea NOT NULL,
  account_number_bidx bytea NOT NULL,                                   -- checked by adm.operating_not_escrow()
  account_name_enc   bytea NOT NULL,                                    -- as the bank states it
  agreement_evidence_id uuid NOT NULL REFERENCES evd_evidence(id),      -- the agreement with the bank (Q-28, Q-29)
  approval_request_id uuid NOT NULL REFERENCES core_approval_request(id),  -- second administrator (FR-ADM-003)
  status             text NOT NULL CHECK (status IN ('active','closed')),
  opened_on          date NOT NULL,
  closed_on          date,
  CHECK (status <> 'closed' OR closed_on IS NOT NULL)
);
CREATE UNIQUE INDEX one_programme_account_per_currency
  ON esc_programme_account (country_id, currency) WHERE kind = 'programme' AND status = 'active';
-- tenmina_app has no UPDATE of account columns and no DELETE. A new account is a new row with the same approvals.

CREATE TABLE esc_bank_position (                      -- FR-ESC-019, FR-ESC-011: the bank's own daily figure per escrow
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  escrow_id          uuid NOT NULL REFERENCES esc_escrow(id),
  virtual_account_ref text NOT NULL,                                    -- as the bank reported it
  as_of              date NOT NULL,                                     -- the bank's business date
  reported_held_amount numeric(18,2) NOT NULL,                          -- the bank's figure; never used to pay
  currency           char(3) NOT NULL,
  source             text NOT NULL CHECK (source IN ('api','statement','manual')),
  statement_file_id  uuid REFERENCES esc_statement_file(id),
  proof_evidence_id  uuid REFERENCES evd_evidence(id),                  -- required for manual
  entered_by         uuid REFERENCES acc_person(id),
  checked_by         uuid REFERENCES acc_person(id),                    -- second person for manual entry
  derived_held_at_bank numeric(18,2) NOT NULL,                          -- esc_confirmed_funds.held_at_bank at the same cut-off
  status             text NOT NULL CHECK (status IN ('matched','mismatch','resolved')),
  resolved_by        uuid REFERENCES acc_person(id),                    -- a reviewer
  resolution_checked_by uuid REFERENCES acc_person(id),                 -- a second staff member
  resolution_note    text,
  resolution_evidence_id uuid REFERENCES evd_evidence(id),              -- the bank's written explanation
  UNIQUE (escrow_id, currency, as_of),                                  -- one figure per virtual account (01 v0.15, 6.17)
  CHECK (source <> 'manual' OR (proof_evidence_id IS NOT NULL AND entered_by IS NOT NULL
         AND checked_by IS NOT NULL AND checked_by <> entered_by)),
  CHECK ((status = 'matched') = (reported_held_amount = derived_held_at_bank) OR status = 'resolved'),
  CHECK (status <> 'resolved' OR (resolved_by IS NOT NULL AND resolution_checked_by IS NOT NULL
         AND resolution_checked_by <> resolved_by AND resolution_note IS NOT NULL AND resolution_evidence_id IS NOT NULL))
);
-- A mismatch blocks every release and refund on the escrow (6.5) until resolved. Resolving never edits a bank event:
-- a missing or wrong event is fixed by a new esc_bank_event with proof, checked by a second person, and the row is
-- resolved only when the figures agree or the bank explains the difference in writing (document 06 RB-47).

CREATE VIEW esc_confirmed_funds AS                    -- RUL-34, FR-ESC-019: one derivation for every escrow kind;
                                                      -- one row per escrow and currency from 01 v0.15 (RUL-36, 6.17)
WITH va AS (
  SELECT id AS escrow_id, currency, programme_account_id, virtual_account_ref FROM esc_escrow
  UNION ALL
  SELECT escrow_id, currency, programme_account_id, virtual_account_ref FROM esc_fx_account
)
SELECT e.id AS escrow_id, e.kind, e.client_id, e.country_id, va.currency,
       va.programme_account_id, va.virtual_account_ref,
       COALESCE(SUM(b.amount) FILTER (WHERE b.kind IN ('deposit','conversion_credit')), 0)
     - COALESCE(SUM(b.amount) FILTER (WHERE b.kind IN ('release_confirmed','refund_confirmed',
                                                       'conversion_debit')), 0)  AS held_at_bank,
       COALESCE((SELECT SUM(i.amount) FROM esc_release_instruction i
                 WHERE i.escrow_id = e.id AND i.currency = va.currency
                   AND i.status IN ('pending_approval','approved','sent')), 0)
                                                                                 AS instructed_awaiting_bank,
       MAX(b.occurred_at)                                                        AS last_bank_event_at
FROM esc_escrow e
JOIN va ON va.escrow_id = e.id
LEFT JOIN esc_bank_event b ON b.escrow_id = e.id AND b.currency = va.currency
                                                      -- only events matched by virtual account (esc.bank_event_account())
GROUP BY e.id, va.currency, va.programme_account_id, va.virtual_account_ref;
-- The column is named held_at_bank on purpose; the CI test on '%balance%' stands (ADR-18, ADR-26).
```

**Release clock (FR-ESC-018, RUL-33, NFR-PERF-06).** `clock_started_at` is set when the last open condition with the instruction's `release_part` closes, or at preparation when the release has no conditions. At the second staff approval the trigger sets `last_approval_at`, and `send_due_on` to that date in the country's time zone, or the next working day from the country's `holiday_calendar` when the approval falls on a non-working day. `escrow.dispatch_instruction` runs on `release.approved` at once; there is no delay setting (ADR-26). On `sent`, `bank_pay_due_on` is set to the sent date plus `release_bank_pay_working_days`. `escrow.release_clock_watch` raises `release.send_overdue` when an approved instruction is not sent by the end of `send_due_on`, and `release.bank_overdue` when a sent instruction has no bank confirmation by the end of `bank_pay_due_on`. Case managers see the clock on the escrow and in a back-office queue of releases in progress. ANL reports the median from `clock_started_at` to the bank's confirmation for purchase escrows each month against `release_median_target_working_days` (NFR-PERF-06). Changing either setting needs a second administrator (FR-ADM-005).

**Held-back share (FR-ESC-020, Could, R1).** Where the accepted escrow terms set `held_back_amount`, the main release pays `agreed_amount - held_back_amount` once the `main` conditions close. The held-back share stays in the escrow's virtual account and is paid by a second instruction with `release_part = 'held_back'` when its own conditions close, after the client's approval and two staff approvals, with the same blockers, payee lock and fresh checks. While a held-back share is open the escrow stays `partly_released`. Whether part of a land price may be held back until registration is lodged, how much and for how long is Q-30; until the lawyer answers it, no terms version carries a held-back clause.

**Data classes.** `esc_programme_account` is class `payee` (bank details). `esc_bank_position` is in 01's Escrow and payment class and kept with the escrow.

### 6.17 Exchange rates, conversion and deposit routes (RUL-35, RUL-36; FR-ESC-021 to FR-ESC-024; IF-14, IF-15; ADR-27)

Two rules from 01 v0.15. Columns added to existing tables are shown in place: `esc_escrow` and `esc_release_instruction` (6.5), `esc_bank_event`, `adm_setting` and `adm_partner` (6.8), `cty_country_config` (6.9), `esc_bank_position` and `esc_confirmed_funds` (6.16). The new tables follow. Rates are `numeric(18,8)` in units of the to currency per one unit of the from currency. A margin is `(reference rate - rate) / reference rate` as a percentage, so a positive margin means the client receives less than at the reference rate.

```sql
CREATE TABLE esc_fx_account (                         -- RUL-34, RUL-36: an escrow's foreign currency virtual account
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  escrow_id          uuid NOT NULL REFERENCES esc_escrow(id),
  programme_account_id uuid NOT NULL REFERENCES esc_programme_account(id),  -- the programme account for this currency
  currency           char(3) NOT NULL,                                     -- never the escrow's own (price) currency
  virtual_account_ref text NOT NULL,                                       -- issued by the bank
  opened_at          timestamptz NOT NULL DEFAULT now(),
  closed_at          timestamptz,
  UNIQUE (escrow_id, currency),
  UNIQUE (programme_account_id, virtual_account_ref)
);
-- Trigger esc.fx_account_match(): the programme account's country equals the escrow's, its currency equals this row's
-- and differs from esc_escrow.currency. Opened when the client picks a foreign currency deposit route (FR-ESC-021),
-- only for currencies in the country configuration's corridors. Closed only when its confirmed funds are zero.

CREATE TABLE esc_programme_rate (                     -- Q-33: the bank's written programme rate for Haily deals
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  bank_partner_id    uuid NOT NULL REFERENCES adm_partner(id),             -- kind escrow_bank
  from_currency      char(3) NOT NULL,
  to_currency        char(3) NOT NULL,
  band_from          numeric(18,2) NOT NULL CHECK (band_from >= 0),        -- amount band, in from_currency
  band_to            numeric(18,2),                                        -- null: no upper limit
  margin_pct         numeric(7,4) NOT NULL CHECK (margin_pct >= 0),        -- over the reference rate, as agreed
  tolerance_pct      numeric(7,4) NOT NULL DEFAULT 0 CHECK (tolerance_pct >= 0),  -- rounding the agreement allows [TO VERIFY]
  fee_schedule       jsonb NOT NULL,                                       -- every fee the bank may charge on a conversion
  reference_source_id uuid NOT NULL REFERENCES adm_partner(id),            -- kind rate_source: the rate it is measured against
  valid_from         date NOT NULL,
  valid_to           date,
  agreement_evidence_id uuid NOT NULL REFERENCES evd_evidence(id),         -- the bank's written agreement
  approval_request_id uuid NOT NULL REFERENCES core_approval_request(id),   -- second administrator (FR-ADM-003)
  CHECK (from_currency <> to_currency),
  CHECK (band_to IS NULL OR band_to > band_from)
);
-- Exclusion constraint: no two rows overlap in dates and amount band for the same bank and pair. Insert-only for
-- tenmina_app; a new rate is a new row with the same approvals. No bank route is offered for a pair without a row.

CREATE TABLE esc_fx_rate_observation (                -- FR-ESC-024, IF-14, IF-15: every rate collected; never edited
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  source_partner_id  uuid NOT NULL REFERENCES adm_partner(id),             -- rate_source, escrow_bank or transfer_partner
  kind               text NOT NULL CHECK (kind IN ('reference','programme','provider')),
  from_currency      char(3) NOT NULL,
  to_currency        char(3) NOT NULL,
  rate               numeric(18,8) NOT NULL CHECK (rate > 0),
  send_amount        numeric(18,2),                                        -- programme and provider rows: the band amount
  fees_total         numeric(18,2) CHECK (fees_total >= 0),                -- in from_currency
  delivered_amount   numeric(18,2),                                        -- local amount delivered for send_amount
  source_published_at timestamptz,                                         -- the time the source gives for its rate
  collected_at       timestamptz NOT NULL DEFAULT now(),
  method             text NOT NULL CHECK (method IN ('api','file','manual')),
  raw_sha256         bytea NOT NULL CHECK (length(raw_sha256) = 32),       -- hash of the response or captured page
  proof_evidence_id  uuid REFERENCES evd_evidence(id),                     -- required for manual
  entered_by         uuid REFERENCES acc_person(id),
  checked_by         uuid REFERENCES acc_person(id),
  CHECK (kind = 'reference' OR (send_amount IS NOT NULL AND fees_total IS NOT NULL AND delivered_amount IS NOT NULL)),
  CHECK (method <> 'manual' OR (proof_evidence_id IS NOT NULL AND entered_by IS NOT NULL
         AND checked_by IS NOT NULL AND checked_by <> entered_by))
);
-- tenmina_app has INSERT only. A reference observation is usable for quotes until fx_rate_stale_hours after
-- source_published_at (or collected_at when the source gives no time).

CREATE TABLE esc_fx_comparison_run (                  -- FR-ESC-024: one per country, pair, band and working day
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  run_date           date NOT NULL,
  from_currency      char(3) NOT NULL,
  to_currency        char(3) NOT NULL,
  send_amount        numeric(18,2) NOT NULL,                               -- from fx_comparison_amounts
  reference_observation_id uuid REFERENCES esc_fx_rate_observation(id),
  providers_expected int NOT NULL,                                         -- from fx_comparison_providers, plus the bank
  providers_fresh    int NOT NULL,
  status             text NOT NULL CHECK (status IN ('complete','partial','failed')),
  best_observation_id uuid REFERENCES esc_fx_rate_observation(id),         -- highest delivered_amount after fees
  programme_rank     int,                                                  -- 1 when the bank's programme route delivers the most
  published_at       timestamptz,
  UNIQUE (country_id, run_date, from_currency, to_currency, send_amount),
  CHECK (status <> 'complete' OR (providers_fresh = providers_expected AND providers_expected >= 1
         AND reference_observation_id IS NOT NULL AND best_observation_id IS NOT NULL))
);
CREATE TABLE esc_fx_comparison_item (
  run_id             uuid NOT NULL REFERENCES esc_fx_comparison_run(id),
  observation_id     uuid NOT NULL REFERENCES esc_fx_rate_observation(id),
  stale              boolean NOT NULL,
  PRIMARY KEY (run_id, observation_id)
);
-- The comparison ranks by local amount delivered for the band's send amount after all fees, not by rate alone (I-53).
-- A 'partial' or 'failed' run is shown with stale sources marked, publishes fx.comparison_incomplete (document 06
-- AL-62) and can never support a "best rate" statement.

CREATE TABLE esc_fx_quote (                           -- RUL-35, FR-ESC-021, FR-ESC-023: what the client saw and accepted
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  escrow_id          uuid NOT NULL REFERENCES esc_escrow(id),
  purpose            text NOT NULL CHECK (purpose IN ('deposit','release_conversion','refund_conversion')),
  route              text NOT NULL CHECK (route IN (
                       'escrow_fx_account',      -- client pays foreign currency into the escrow's own foreign
                                                 -- currency virtual account; the bank converts at the programme rate
                       'escrow_local_account',   -- client's own bank converts and pays the escrow's local account;
                                                 -- the client's bank rate is an estimate the client confirms
                       'transfer_partner')),     -- IF-15 partner delivers local currency to the escrow's local account
  provider_partner_id uuid NOT NULL REFERENCES adm_partner(id),            -- escrow_bank or transfer_partner
  from_currency      char(3) NOT NULL,
  from_amount        numeric(18,2) NOT NULL CHECK (from_amount > 0),
  to_currency        char(3) NOT NULL,
  reference_observation_id uuid NOT NULL REFERENCES esc_fx_rate_observation(id),  -- the reference rate, its source, its time
  reference_rate     numeric(18,8) NOT NULL CHECK (reference_rate > 0),    -- copied from the observation
  offered_rate       numeric(18,8) NOT NULL CHECK (offered_rate > 0),
  margin_pct         numeric(7,4) GENERATED ALWAYS AS
                       ((reference_rate - offered_rate) / reference_rate * 100) STORED,
  programme_rate_id  uuid REFERENCES esc_programme_rate(id),               -- required for escrow_fx_account
  fees               jsonb NOT NULL,                                       -- every fee: who charges it, name, amount, currency
  fees_total_to      numeric(18,2) NOT NULL CHECK (fees_total_to >= 0),    -- all fees in to_currency
  expected_to_amount numeric(18,2) NOT NULL CHECK (expected_to_amount > 0),  -- what the escrow or payee receives
  limits_text        text,                                                 -- the route's limits per transfer and per day
  tenmina_margin     numeric(18,2) NOT NULL DEFAULT 0 CHECK (tenmina_margin = 0),  -- RUL-35: always zero
  partner_payment_to_tenmina numeric(18,2) NOT NULL DEFAULT 0 CHECK (partner_payment_to_tenmina >= 0),  -- RUL-35: shown
  partner_payment_currency char(3),
  best_rate_claim    boolean NOT NULL DEFAULT false,
  comparison_run_id  uuid REFERENCES esc_fx_comparison_run(id),            -- the day's comparison shown with the quote
  shown_sha256       bytea NOT NULL CHECK (length(shown_sha256) = 32),     -- hash of the rendered text and figures
  quoted_at          timestamptz NOT NULL DEFAULT now(),
  expires_at         timestamptz NOT NULL,                                 -- quoted_at + fx_quote_valid_minutes
  accepted_by        uuid REFERENCES acc_person(id),                       -- the escrow's client, never staff
  accepted_at        timestamptz,
  CHECK (from_currency <> to_currency),
  CHECK ((accepted_by IS NULL) = (accepted_at IS NULL)),
  CHECK (accepted_at IS NULL OR accepted_at <= expires_at),
  CHECK (route <> 'escrow_fx_account' OR programme_rate_id IS NOT NULL),
  CHECK (partner_payment_to_tenmina = 0 OR partner_payment_currency IS NOT NULL),
  CHECK (NOT best_rate_claim OR comparison_run_id IS NOT NULL)
);
-- tenmina_app has INSERT and one UPDATE that sets accepted_by and accepted_at; nothing else changes. Trigger
-- esc.fx_quote_checks() at insert: the reference observation is of kind 'reference' for the pair, from the source the
-- programme rate names (or the country's configured source), and not stale; for 'escrow_fx_account' the offered rate
-- equals the reference rate less the programme margin for the band, so margin_pct equals margin_pct of the programme
-- rate; for 'transfer_partner' the figures come from the partner's own quote or that day's observation for it and
-- partner_payment_to_tenmina from its adm_partner record; to_currency is the escrow's price currency for 'deposit' and
-- 'release_conversion'; best_rate_claim is true only when comparison_run_id is a 'complete' run for that date, pair and
-- band with programme_rank 1 (or the partner's observation as best_observation_id for a partner route). The text that
-- says "best rate" is rendered only from that flag. At accept: accepted_by is the escrow's client, signed in with MFA.

CREATE TABLE esc_fx_conversion (                      -- FR-ESC-023: the confirmed conversion against the quote
  id                 uuid PRIMARY KEY,
  country_id         uuid NOT NULL REFERENCES cty_country(id),
  escrow_id          uuid NOT NULL REFERENCES esc_escrow(id),
  quote_id           uuid NOT NULL REFERENCES esc_fx_quote(id),
  route              text NOT NULL CHECK (route IN ('bank_conversion','transfer_partner','client_bank')),
  instruction_id     uuid REFERENCES esc_release_instruction(id),          -- kind conversion; null when the bank converted
                                                                           -- on arrival or the money came already converted
  debit_event_id     uuid REFERENCES esc_bank_event(id),                   -- conversion_debit (bank_conversion only)
  credit_event_id    uuid NOT NULL REFERENCES esc_bank_event(id),          -- conversion_credit, or the local-currency deposit
  from_amount        numeric(18,2) NOT NULL,
  to_amount          numeric(18,2) NOT NULL,
  applied_rate       numeric(18,8) NOT NULL,                               -- as the bank's advice states it, or to/from
  applied_fees       numeric(18,2) NOT NULL,                               -- in to_currency
  reference_observation_id uuid NOT NULL REFERENCES esc_fx_rate_observation(id),  -- reference for the conversion's date
  reference_rate     numeric(18,8) NOT NULL,
  margin_pct         numeric(7,4) GENERATED ALWAYS AS
                       ((reference_rate - applied_rate) / reference_rate * 100) STORED,
  programme_rate_id  uuid REFERENCES esc_programme_rate(id),               -- bank_conversion only
  short_of_quote     numeric(18,2) NOT NULL,                               -- expected_to_amount scaled to from_amount, less to_amount
  status             text NOT NULL CHECK (status IN ('within','outside','not_checked','resolved')),
  claim_amount       numeric(18,2),                                        -- the difference claimed (RB-48)
  claimed_at         timestamptz,
  claim_reference    text,                                                 -- the bank's or partner's reference
  recovered_event_id uuid REFERENCES esc_bank_event(id),                   -- deposit_route 'bank_correction'
  resolved_by        uuid REFERENCES acc_person(id),                       -- a reviewer
  resolution_checked_by uuid REFERENCES acc_person(id),                    -- a second staff member
  resolution_note    text,
  resolution_evidence_id uuid REFERENCES evd_evidence(id),
  CHECK (route <> 'bank_conversion' OR (debit_event_id IS NOT NULL AND programme_rate_id IS NOT NULL)),
  CHECK (status <> 'resolved' OR (resolved_by IS NOT NULL AND resolution_checked_by IS NOT NULL
         AND resolution_checked_by <> resolved_by AND resolution_note IS NOT NULL AND resolution_evidence_id IS NOT NULL))
);
-- Written by escrow.fx_conversion_check, never by hand. Status 'outside' when, for bank_conversion, margin_pct is
-- above the programme rate's margin_pct plus tolerance_pct, or applied_fees exceed its fee_schedule; for
-- transfer_partner, short_of_quote is above fx_delivery_tolerance. 'not_checked' only for client_bank, where the
-- client's own bank set the rate: the client is shown the local amount that arrived against their estimate.
-- 'outside' publishes fx_conversion.outside_margin and tells the client; it does not block releases.
```

**Deposit routes (FR-ESC-021, RUL-35).** `GET /v1/escrows/{id}/deposit-routes` lists, for the client's currency and amount: the escrow's foreign currency virtual account at the bank (programme rate, margin, the bank's fees, any limits), the escrow's local-currency virtual account (paid from the client's own bank, whose rate Haily cannot see: the client is shown the reference rate and the local amount needed, and enters their bank's quoted rate to see its margin), and each approved transfer partner for that corridor (the partner's rate, margin, fees, limits and delivered amount, and any payment the partner makes to Haily). Each route shows the estimated local amount delivered and the day's comparison with its time and sources. A route whose figures cannot be shown with a fresh reference rate is listed as unavailable today, never with old figures. Choosing a route creates an `esc_fx_quote` with purpose `deposit` for the client to accept; for the foreign currency route this opens the `esc_fx_account` row and shows its virtual account number.

**Conversion choice and buffer (FR-ESC-022, RUL-36).** The default is `on_deposit`. For a deposit into the escrow's foreign currency virtual account the bank converts on arrival under a standing instruction in the escrow terms, where the bank can do this (TQ-36); otherwise `escrow.fx_convert_on_deposit` prepares a `conversion` instruction against the accepted deposit quote on `escrow.funded` for two staff approvals the same working day. With `at_release`, the client is shown the buffer (`fx_hold_buffer_pct`, `[TO VERIFY]`) and the foreign amount it means at the day's programme rate; the escrow is `funded` only when the foreign currency confirmed funds, valued at the day's programme rate, reach the price plus the buffer. The conversion is a `conversion` instruction prepared with the release (5.3); the release waits while local-currency confirmed funds are short of its amount, and `escrow.fx_shortfall` asks the client to top up. A held-funds escrow has no price: conversion at release converts per payment, the buffer is not applied, and each payment waits for its own conversion (I-51). After the last release, `escrow.unused_funds` lists money left in either currency and prepares a refund draft for each deposit to its source; a refund that must convert first needs a `refund_conversion` quote accepted by the client (I-54).

**Quote check (FR-ESC-023).** On every `conversion_credit`, and on every local-currency deposit matched to an accepted `deposit` quote, `escrow.fx_conversion_check` writes an `esc_fx_conversion` row and compares the result with the quote and, for the bank, with the programme rate in force. The client sees each accepted quote beside what arrived. A conversion outside the programme margin, or a partner delivery short of its quote, raises `fx_conversion.outside_margin`; a reviewer claims the difference under the programme or partner agreement and a second staff member checks the resolution (document 06 RB-48). The bank pays any difference back into the escrow's own virtual account as a `bank_correction` deposit; it is then used or refunded like any other money in the escrow.

**Daily comparison (FR-ESC-024).** Each working day `escrow.fx_collect_rates` collects the reference rate and the bank's programme rate and, for each corridor and band in `fx_comparison_amounts`, each provider in `fx_comparison_providers` (at least `[3, TO VERIFY]` besides the bank), through the IF-14 and IF-15 adapters (9.6). Clients and staff see the comparison with each source and its time (`GET /v1/fx/comparison`). A source that fails is retried hourly; if it is still stale at `[TO VERIFY]` local time the run is `partial` or `failed`, the alert goes to operations, and a staff member may enter the rate by hand with a screenshot or the source's document as proof, checked by a second person. A reference rate entered by hand backs quotes only after that check.

**Data classes.** Quotes, conversions and comparison runs are in 01's Escrow and payment class and kept with the escrow. Rate observations and programme rates hold no personal data and are kept as Escrow and payment records `[TO VERIFY]` with Q-08.

---

## 7. API design

### 7.1 Conventions

| Topic | Rule |
|---|---|
| Style | REST over HTTPS, JSON (`application/json`), UTF-8. Resource names are plural nouns. Actions that change state and need approval are sub-resources (`/approvals`, `/close`) rather than PATCH of `status`. |
| Hosts | `api.<domain>` for portal, back office and mobile; `partner-api.<domain>` for partners. Domain `[TO VERIFY]`. |
| Versioning | Major version in the path: `/v1`, `/partner/v1`. Additive changes only within a version. A breaking change gets `/v2` and at least 6 months of overlap for partners (assumption). `Deprecation` and `Sunset` headers announce retirement. |
| Contract | OpenAPI 3.1 generated from DRF serialisers (drf-spectacular). One typed TypeScript client is generated from it and shared by the two Next.js apps and the two React Native apps (ADR-22). Contract tests in CI (document 06). |
| Auth | Web: session cookie plus `X-CSRFToken`. Both mobile apps: `Authorization: Bearer <JWT>`, and a `Tenmina-App` header with app, platform and version (for example `field/ios/1.4.0`) checked against the minimum version (8.10). Partner: OAuth 2.0 client credentials bearer token. |
| Pagination | Cursor-based: `?limit=25&cursor=<opaque>`. Response has `items` and `next_cursor`. Maximum limit 100. |
| Filtering and sorting | Explicit query parameters per endpoint (`status`, `due_before`, `country`), `sort=due_at` or `sort=-created_at`. |
| Idempotency | `Idempotency-Key` header (UUID) required on every POST that creates a resource, starts a payment, approves, sends or submits. Stored per principal for 24 hours (assumption). Same key and same body returns the stored response; same key and a different body returns 422 `idempotency-key-reuse`. |
| Concurrency | Responses carry `ETag` from `row_version`. PATCH and state actions need `If-Match`; a mismatch returns 412. |
| Time and money | RFC 3339 timestamps in UTC. Money as `{"amount": "250.00", "currency": "USD"}` with the amount as a string. |
| Tracing | `traceparent` (W3C) accepted and returned. Every problem response includes `trace_id`. |
| Errors | RFC 9457 `application/problem+json`. |
| Rate limits | Per user and per IP at the WAF; per partner client in the API with Redis counters. `429` with `Retry-After`. |

### 7.2 Error model

```json
{
  "type": "https://api.<domain>/problems/release-blocked",
  "title": "Release instruction is blocked",
  "status": 409,
  "detail": "The escrow has 1 open condition and the fresh search is older than the allowed window.",
  "instance": "/v1/release-instructions/0192f3c1-7b1e-7c2a-9f00-5d7a2e4b1c11/approvals",
  "code": "release_blocked",
  "blocking_reasons": [
    {"rule": "RUL-06", "message": "Condition 'Family consent recorded' is open"},
    {"rule": "RUL-07", "message": "Fresh search dated 2 March is outside the window"}
  ],
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736"
}
```

| Problem type | Status | When |
|---|---|---|
| `validation-error` | 400 | Field errors, listed in `errors[]` with JSON pointers |
| `unauthenticated` | 401 | Missing or expired credentials |
| `mfa-required` | 401 | Action needs a fresh MFA step-up |
| `forbidden` | 403 | Role or object permission missing |
| `not-found` | 404 | Also used when the caller may not know the object exists |
| `state-conflict` | 409 | Transition not allowed from the current state |
| `release-blocked` | 409 | RUL-05, 06, 07, 09, 11 or 15 not met, with `blocking_reasons` |
| `verdict-rule` | 409 | RUL-02 would be broken |
| `licence-invalid` | 409 | RUL-20 |
| `same-approver` | 409 | RUL-03 or RUL-05 second approval by the same person or the preparer |
| `payee-not-verified` | 409 | RUL-22, FR-ESC-015: payee unverified, name mismatch, wrong kind for the subject, or a relative or representative of the client |
| `visit-not-confirmed` | 409 | RUL-23: instruction for a care visit without family confirmation, or an errand step without its receipt |
| `rent-destination-invalid` | 422 | RUL-24: rent account is not the owner's own verified account |
| `insurer-only` | 422 | RUL-25: premium or claim money routed anywhere but the insurer |
| `held-funds-insufficient` | 409 | FR-ESC-014: instruction exceeds what the bank reports holding (ADR-18) |
| `confirmation-code-invalid` | 422 | Wrong, expired or exhausted family confirmation code (ADR-20) |
| `precondition-failed` | 412 | `If-Match` mismatch |
| `idempotency-key-reuse` | 422 | Same key, different body |
| `evidence-rejected` | 422 | Malware, hash mismatch, bad signature, gallery source |
| `rate-limited` | 429 | Limit reached |
| `app-version-unsupported` | 426 | App older than `min_app_version` for its platform (FR-APP-006). Evidence captured before the minimum was raised is still accepted (8.10) |
| `attestation-failed` | 422 | Haily Field registration without a valid store build, key attestation, Play Integrity or App Attest result (8.2) |

### 7.3 Webhooks

**Inbound** (`/v1/hooks/...`): payment provider, identity provider, WhatsApp and SMS delivery reports and replies (family confirmation codes, ADR-20), bank (if API), institution portals (R2, IF-10) and insurer partners (R2, IF-11) where they offer one. Each adapter verifies the vendor signature, stores the raw body hash, deduplicates on the vendor event ID and then fetches the authoritative state from the vendor before acting (never trusts the body alone).

**Outbound** (partners, R2): events `verification.status_changed`, `order.completed`, `consent.withdrawn`. Body is a minimal envelope with IDs; the partner fetches details through the API so consent is checked at read time. Signed with HMAC-SHA256 over `timestamp.body` in a `Tenmina-Signature` header with a per-subscription secret. Delivery is at least once with exponential back-off for 24 hours (assumption), then the subscription is marked failing and the partner is notified.

### 7.4 Endpoint catalogue

Roles: CL client, SE seller, DV developer, CM case manager, RV reviewer, LW lawyer, SV surveyor, RN runner, CT contractor, IN inspector, PT partner, AD administrator, QS quantity surveyor, AR authority representative, FM family member, IC institution contact, CE carer or errand agent, TN tenant, IS insurer partner, Pub public. "own" and "asg" mean own or assigned objects only. RR means the reviewer holds release rights. PR means a contracted professional (lawyer, surveyor, runner, inspector, quantity surveyor or errand agent) acting on their own pay. PY means a reviewer or administrator who holds payment rights (6.4).

| Method | Path | Purpose | Roles | FR IDs |
|---|---|---|---|---|
| POST | `/v1/auth/signup` | Sign up, send one-time codes, accept privacy notice | Pub | FR-ACC-001, FR-DPR-001 |
| POST | `/v1/auth/otp/verify` | Verify email or phone code | Pub | FR-ACC-001 |
| POST | `/v1/auth/login` | Password or one-time code sign-in, lockout. Then the second factor: `mfa-required` with `method` `totp` or `sms` (an SMS code is sent; `sent_to` masked, `expires_in`); post again with `code` | Pub | FR-ACC-002, FR-ACC-009, FR-ACC-015 |
| POST | `/v1/auth/mfa/challenge`, `/v1/auth/mfa/verify` | TOTP or WebAuthn, also step-up | All with MFA | FR-ACC-003 |
| POST | `/v1/auth/mfa/step-up` | Fresh step-up for an approval: `{code}` (the authenticator, or an SMS code for a client without one), `{method: "sms", code}` (FR-ACC-015, recorded `sms_code`), or `{key_id, challenge, signature}` from this phone's approval key (FR-ACC-014). Answers `mfa_at`, `valid_for_seconds` and `mfa_method`. Refuses `sms-not-allowed` for staff and rights holders and `sms-paused` during the 72-hour pause | All with a second factor | FR-ACC-003, FR-ACC-014, FR-ACC-015 |
| POST | `/v1/auth/mfa/sms` | Send a 6-digit step-up code by SMS to the confirmed number; answers `sent_to` (masked) and `expires_in`. 3 in 10 minutes, 10 a day `[TO VERIFY]` | CL, FM, TN | FR-ACC-015 |
| POST | `/v1/me/phone`, `/v1/me/phone/confirm` | Change the mobile number: the new number and the password send a code to it; the code confirms it. SMS approvals then pause 72 hours and approval keys are revoked | Own | FR-ACC-015 |
| POST | `/v1/auth/password-reset`, `/v1/auth/password-reset/confirm` | A code by email (or phone); for a client whose second factor is SMS, an email code and an SMS code (`sms_code`), both needed | Pub | FR-ACC-002, FR-ACC-015 |
| POST | `/v1/auth/mfa/challenge` (approval key) | One-time challenge and the exact `message` to sign; 2 minutes, single use | All with MFA | FR-ACC-014 |
| POST | `/v1/auth/approval-keys` | Register this phone's Ed25519 public key with device name and platform; needs the authenticator `code`, or for a client without one an SMS step-up code, or a code step-up in the last 5 minutes | All with a second factor, in the apps | FR-ACC-014, FR-ACC-015 |
| GET, DELETE | `/v1/me/approval-keys`, `/v1/me/approval-keys/{id}` | List the person's phones; DELETE revokes one (kept, marked revoked) | Own | FR-ACC-014 |
| POST | `/v1/auth/mfa/devices` | Enrol TOTP or WebAuthn | All | FR-ACC-003 |
| POST | `/v1/auth/token`, `/v1/auth/token/refresh` | Mobile JWT and rotating refresh for both apps | CT, IN, RN, SV, CE, CL, FM, TN | FR-MOB-001, FR-APP-001 |
| POST | `/v1/auth/logout` | End session or revoke refresh token | All | NFR-SEC-02 |
| GET, PATCH | `/v1/me` | Profile, language, notification preferences; `second_factor`, `phone_masked` and `sms_pause` (FR-ACC-015) | All | FR-ACC-010, FR-NTF-001, FR-ACC-015 |
| POST | `/v1/me/identity-checks` | Start identity check | CL, SE, DV | FR-ACC-004 |
| POST, DELETE | `/v1/me/representatives` | Name or remove a representative | CL | FR-ACC-008 |
| POST, DELETE | `/v1/me/push-devices`, `/v1/me/push-devices/{id}` | Register or remove the push token of this app install (R2) | All app users | FR-APP-002, FR-NTF-001 |
| GET | `/v1/me/deletion-requests/preview` | What deleting the account removes, what is kept and why, and any open money matters that delay it (R2) | All app users | FR-APP-004, FR-DPR-004 |
| POST | `/v1/me/deletion-requests` | Delete my account from inside either app, with MFA step-up where the user has MFA (R2) | All app users | FR-APP-004, FR-DPR-004 |
| GET | `/v1/app-config?app=&platform=&version=` | Minimum and latest version, store link and fee payment mode for this app and platform (R2) | Pub | FR-APP-006, FR-APP-005 |
| PUT | `/v1/admin/app-versions` | Raise or lower the minimum supported version per app and platform, with a second administrator (R2) | AD | FR-APP-006, FR-ADM-005 |
| POST | `/v1/organisations`, `/v1/organisations/{id}/members` | Organisation accounts (institutions and insurers from R2) | SE, DV, IC, IS | FR-ACC-011 |
| GET | `/v1/home` | Everything the client has running at home: cases, escrows, held funds, family members, institutions, properties, visits, errands, policies, events | CL | FR-ACC-012 |
| GET, POST, PATCH | `/v1/family-members`, `/v1/family-members/{id}` | Add, edit or remove a family member and who may confirm visits | CL | FR-ACC-012, FR-CARE-001 |
| GET, POST | `/v1/bank-accounts`, `/v1/bank-accounts/{id}/verifications` | Register the client's own account (rent destination); staff verify in two steps | CL; CM, RV | RUL-24, FR-PMG-002 |
| GET | `/v1/catalogue/tiers?country=` | Tiers and prices in the client's currency | Pub | FR-ORD-002 |
| GET | `/v1/legal-texts/{kind}/current` | Terms, scope statement, privacy notice | Pub | FR-ORD-003, FR-DPR-001 |
| POST | `/v1/uploads` | Presigned upload slot for a document | Authenticated | FR-EVD-001, FR-EVD-005 |
| POST | `/v1/orders` | Create an order with plot details and terms acceptance | CL, SE, DV | FR-ORD-001 to 003, 005, 006 |
| POST | `/v1/orders/{id}/payments` | Start fee payment | CL own | FR-PAY-001 |
| GET | `/v1/payments/{id}/receipt` | Receipt | CL own, CM | FR-PAY-003 |
| POST | `/v1/offline-payments` | Record offline fee payment with proof | CM | FR-ORD-004 |
| POST | `/v1/refunds`, `/v1/refunds/{id}/approvals` | Refund with reason and approver, only through the payment provider to the original payment method; the request takes no destination | CM, RV | FR-PAY-004, FR-PAY-008 |
| GET | `/v1/reconciliation/issues` | Settlement mismatches | CM | FR-PAY-006 |
| GET | `/v1/cases`, `/v1/cases/{id}` | Case list and tracker | CL own, CM, RV, LW/SV/RN asg | FR-CASE-005, FR-CASE-007 |
| GET | `/v1/work-queue` | Tasks by due date, overdue first | CM, LW, SV, RN | FR-CASE-005, FR-CASE-006 |
| POST | `/v1/cases/{id}/accept` | Accept case, create tasks | CM | FR-CASE-001, FR-CASE-002 |
| PATCH | `/v1/tasks/{id}` | Assign, change due date with reason | CM | FR-CASE-003 |
| POST | `/v1/tasks/{id}/complete` | Complete task with evidence | CM, LW/SV/RN asg | FR-CASE-004, FR-CASE-006 |
| POST | `/v1/tasks/{id}/chase` | Chase the assignee of a late task; at most once a day per task (429 `chased-recently`); recorded on the task and audited | CM, RV | FR-CASE-005 |
| POST | `/v1/cases/{id}/document-requests` | Ask client for documents | CM | FR-CASE-008 |
| POST | `/v1/cases/{id}/messages` | Message thread | CL own, CM | FR-CASE-015 |
| POST | `/v1/cases/{id}/risk-screens` | Record risk screen | CM, RV | FR-CASE-009 |
| POST | `/v1/cases/{id}/safety-incidents` | Log safety incident (write only) | CM, LW, SV, RN, IN | FR-CASE-010 |
| POST | `/v1/cases/{id}/costs` | Record case cost item | CM | FR-CASE-011 |
| POST | `/v1/cases/{id}/hold`, `/resume`, `/cancel` | Pause, resume, cancel with reason | CM | FR-CASE-012 |
| POST | `/v1/assets/{id}/fresh-searches` | Start fresh-search case | CM, system | FR-CASE-014 |
| GET, POST | `/v1/cases/{id}/parties` | Record the sellers, grantors, consenting parties and signatories who must be checked against the national identity system | CM, LW asg | FR-ACC-013 |
| POST | `/v1/cases/{id}/search-requests` | Record an official search submitted from Haily's registry account: channel, account, registry reference | CM, RV only | FR-CASE-016, RUL-30 |
| POST | `/v1/search-requests/{id}/results`, `/v1/search-requests/{id}/confirmations` | Attach the result as received from the registry's channel; confirm it with the registry where there is no remote channel | CM, RV only; never RN, SE, DV, CL | FR-CASE-016, RUL-30 |
| POST, GET | `/v1/national-id-checks`, `/v1/national-id-checks/{id}` | Check a party, a payee or (for a refund exception) the client against the national identity system; returns result, reference and time only; accepts no card image | CM, RV | FR-ACC-013, RUL-31 |
| PUT | `/v1/reports/{id}/sections/{n}` | Enter findings and section verdict | Section owner asg | FR-RPT-002 |
| POST | `/v1/reports/{id}/sections/{n}/signatures` | Sign section | LW, SV asg | FR-RPT-005 |
| POST | `/v1/reports/{id}/submit-review` | Compute verdict, insert scope text, open approval | CM | FR-RPT-003, FR-RPT-004 |
| POST | `/v1/reports/{id}/approvals` | Approve or return report | LW (signer), RV | FR-RPT-006 |
| GET | `/v1/reports/{id}/pdf` | Short-lived signed link to the PDF | CL own, CM, RV, LW asg | FR-RPT-007, FR-EVD-003 |
| POST | `/v1/report-verifications` | Check a PDF hash against a reference | Pub | FR-RPT-008 |
| POST | `/v1/reports/{id}/corrections` | New version with reason | CM, RV | FR-RPT-010 |
| POST | `/v1/reports/{id}/anonymised-copies` | Case study copy with consent | RV | FR-RPT-011 |
| GET | `/v1/rechecks?month=` | The month's random draw, items, assignments and results; hidden from the case's original team | RV, AD | FR-RPT-012, RUL-32 |
| POST | `/v1/rechecks/{id}/assignments`, `/v1/rechecks/{id}/skips` | Assign a licensed professional with no link to the case (checked in the database), or skip with a reason when none is available; a skipped item joins next month's draw | RV | FR-RPT-012, RUL-32 |
| POST | `/v1/rechecks/{id}/results` | Record the re-check result; a correction or failure opens an incident | LW, SV asg | FR-RPT-012 |
| POST | `/v1/report-incidents/{id}/close` | Close an incident after any correction and client notice; frozen escrows return to their prior state | RV | FR-RPT-012 |
| PUT | `/v1/assets/{id}/boundary` | Save polygon, trigger overlay and overlap checks | SV asg, CM | FR-GEO-001, 002, 005 |
| GET | `/v1/assets/{id}/overlay-results` | Results and proposed section 7 verdict | CM, RV, LW asg | FR-GEO-003 |
| GET | `/v1/assets/{id}/satellite-image` | Image with boundary | CM, CL own | FR-GEO-006 |
| GET | `/v1/geo/ghana-post/{code}` | Address to coordinates | CL, CM | FR-GEO-008 |
| POST | `/v1/escrows` | Propose escrow from a report or project | CL own, CM | FR-ESC-001 |
| GET | `/v1/escrows/{id}` | Escrow, conditions, bank payment instructions | Parties own, CM, RV | FR-ESC-003, FR-ESC-009 |
| POST | `/v1/escrows/{id}/acceptances` | Accept escrow terms | CL, SE, DV own | FR-ESC-002 |
| POST | `/v1/escrows/{id}/bank-events` | Manual deposit or confirmation with proof; a deposit records the source account exactly as the bank's confirmation gives it | CM (a second person checks) | FR-ESC-004, FR-ESC-009, FR-ESC-017 |
| POST | `/v1/escrows/{id}/conditions/{cid}/close` | Close condition with evidence | CM | FR-ESC-005 |
| POST | `/v1/escrows/{id}/release-instructions` | Prepare release, partial release, cancel or conversion (a conversion names the client's accepted quote) | CM | FR-ESC-006, 010, 013, FR-ESC-022 |
| POST | `/v1/release-instructions/{id}/client-approval` | Client approves | CL own | RUL-11 |
| POST | `/v1/release-instructions/{id}/approvals` | Staff approval with MFA; payee, subject and held-funds checks run again | RV (RR) | FR-ESC-007, FR-ESC-015 |
| GET | `/v1/release-instructions/{id}/pdf` | The sent instruction as a deterministic PDF, stored as evidence with its SHA-256 (9.1) | RV, AD with RR | FR-ESC-008 |
| GET | `/v1/escrows/{id}/statement?family_member=` | Running statement of a held-funds escrow: bank events and instructions, held at the bank, awaiting the bank | CL own, CM, RV | FR-ESC-014, FR-FEE-007 |
| GET, POST | `/v1/account?country=` | The client's one Haily account: pay-in details, a balance per currency, the free balance and the commitments inside it; POST opens it with its free balance | CL own | FR-ESC-025, FR-ESC-026, FR-ESC-003 |
| GET | `/v1/account/commitments`, `/v1/account/commitments/{id}` | Commitments inside the account: set aside, paid out, still to set aside, moves and releases | CL own | FR-ESC-026 |
| POST | `/v1/account/commitments` | Set money aside for a commitment from the free balance; the client's second factor, no staff approvals; counts when the bank confirms | CL own | FR-ESC-027, RUL-11, RUL-34 |
| POST | `/v1/account/commitments/{id}/keep-in-account` | Keep a cancelled commitment's money in the account instead of a refund to source | CL own | FR-ESC-028, RUL-29 |
| POST | `/v1/account/commitments/own` | Create an own commitment: name, purpose, optional target and date; starts with no payee and nothing set aside | CL own | FR-ESC-029 |
| POST | `/v1/account/commitments/{id}/payees` | Add a verified payee to an own commitment; locked once added | CL own | FR-ESC-029, RUL-22, RUL-28 |
| POST | `/v1/account/commitments/{id}/move-back` | Move an own commitment's money back to the free balance (a `commitment_return` move); the client's second factor, no staff approvals; refused while a release from it is waiting; counts when the bank confirms | CL own | FR-ESC-029, RUL-11, RUL-34 |
| GET, POST | `GET /v1/account/statements`, `POST /v1/account/statements/{yyyy-mm}/pdf`; planned: `/v1/account/statements?from=&to=` | The months with their opening, in, out and closing per currency; the month's PDF in Haily's design (a closed month made once and kept); a statement for chosen dates later. Built only from bank-confirmed lines | CL own | FR-ESC-014, FR-ESC-025 |
| GET | `/v1/account/activity?country=&limit=` | The account's running statement as lines, newest first: money in, money out to a named payee, and moves inside the account (one line each); only bank-confirmed events, never misdirected credits; `limit` up to 200. A paid line carries `proof` (receipt, photos or visit, with an evidence id) once it exists | CL own | FR-ESC-014, RUL-34 |
| GET | `/v1/registrations?status=open` | Registrations after purchase: the client's own, or all for staff | CL own, CM, RV, LW | FR-CASE-017 |
| GET | `/v1/registrations/{id}` | One registration with its steps, the escrow and whether a held-back share is still open | CL own, CM, RV, LW | FR-CASE-017 |
| POST | `/v1/registrations/{id}/originals`, `/lodgement`, `/query`, `/query-answer`, `/certificate` | The lawyer records the originals held, the lodgement with the registry reference and the receipt, a registry query and its answer, and the certificate, each with evidence | LW, CM | FR-CASE-017 |
| POST | `/v1/registrations/{id}/acknowledgement` | Haily staff record the registry's acknowledgement; closes the held-back condition | CM, RV | FR-CASE-017, FR-ESC-030, RUL-30 |
| POST | `/v1/registrations/{id}/handover`, `/refusal` | Hand the certificate to the client, or record the registry's refusal with its reason | CM, RV | FR-CASE-017 |
| GET, POST | `/v1/land-watches` | List watches; start one on an eligible plot with a plan and the accepted terms (creates the fee order: the first month or year and the setup fee). `GET /v1/land-watches/plans`: the plans, their prices and the setup fee | CL own, CM, RV | FR-WCH-001, FR-WCH-008 |
| GET | `/v1/land-watches/eligible-assets` | The client's plots that can be watched, and why | CL | FR-WCH-001 |
| GET | `/v1/land-watches/{id}` | The watch with its timeline of checks, its alerts and the fee order | CL own, CM, RV | FR-WCH-005 |
| POST | `/v1/land-watches/{id}/renew`, `/end`, `/checks` | Renew with a new order for the same or the other plan, no setup fee, one waiting order at a time (a renewal of an active watch runs on from its paid date); end; book an extra search or visit | CL own (renew, end), CM | FR-WCH-002, FR-WCH-008, FR-WCH-009 |
| GET, POST | `/v1/watch-checks`, `/v1/watch-checks/{id}/finding` | Open checks; the reviewer decides "no change" or "change found" once the case's other steps are done | CM, RV (finding) | FR-WCH-004, FR-WCH-005 |
| GET | `/v1/watch-alerts?status=live`, `/v1/watch-alerts/{id}` | Alerts with the client's options | CL own, CM, RV, LW | FR-WCH-005 |
| POST | `/v1/watch-alerts/{id}/incident`, `/instruction`, `/proceed`, `/close` | The case manager's call; the client's choice; acting on it (a lawyer's advice is needed for a letter, caveat, police report or court action); closing | CM (incident, proceed, close), CL own (instruction) | FR-WCH-005, FR-WCH-006, RUL-40 |
| GET | `/v1/accounts`, `/v1/accounts/{id}` | Clients' accounts with their commitments and the bank's position per account and per commitment | CM, RV, AD | FR-ESC-025, FR-ESC-019 |
| GET | `/v1/escrows/{id}/funds` | Confirmed funds for any escrow, per currency from 01 v0.15: virtual account reference, held at the bank, awaiting the bank, latest bank figure and its status | CL own, CM, RV | FR-ESC-019, RUL-34 |
| GET | `/v1/release-instructions?clock=due_today\|send_overdue\|bank_overdue` | Release clock queue: clock start, last approval, send-due and bank-pay-due dates | CM, RV | FR-ESC-018, NFR-PERF-06 |
| POST | `/v1/escrows/{id}/bank-positions` | Manual entry of the bank's daily figure for the escrow with proof, where no file or API gives it | CM (a second person checks) | FR-ESC-019, FR-ESC-011 |
| POST | `/v1/bank-positions/{id}/resolve` | Resolve a mismatch with the bank's written explanation; releases on the escrow resume | RV, then a second staff member | FR-ESC-019 |
| GET, POST | `/v1/admin/programme-accounts` | Record a programme escrow account or a pilot single-escrow account | AD (second administrator approves) | RUL-34, FR-ADM-003 |
| GET | `/v1/escrows/{id}/deposit-routes?currency=&amount=` | Deposit routes: the escrow's foreign currency and local-currency virtual accounts and approved transfer partners, each with reference rate and source, rate, margin, fees, limits, any partner payment to Haily and the estimated local amount delivered; the day's comparison | CL own, CM | FR-ESC-021, FR-ESC-024, RUL-35 |
| POST | `/v1/escrows/{id}/fx-quotes` | Issue a quote for a deposit route, a conversion at release or a refund that converts | CL own, CM | FR-ESC-021, FR-ESC-023, RUL-35 |
| POST | `/v1/fx-quotes/{id}/accept` | Accept a quote exactly as shown; the shown figures' hash is checked | CL own, MFA | FR-ESC-023, RUL-35 |
| PUT | `/v1/escrows/{id}/conversion-choice` | Convert on deposit (default) or at release; at release, shows and records the buffer | CL own, MFA, before the first foreign currency deposit | FR-ESC-022, RUL-36 |
| GET | `/v1/escrows/{id}/conversions` | Accepted quotes beside the bank's or partner's confirmed result, the margin against the programme rate, and any claim | CL own, CM, RV | FR-ESC-023 |
| POST | `/v1/fx-conversions/{id}/resolve` | Record the claim to the bank or partner and its outcome | RV, then a second staff member | FR-ESC-023 |
| GET | `/v1/fx/comparison?country=&from=&amount=` | The day's rate comparison with each source, its time and stale marks | Pub, CL, CM | FR-ESC-024 |
| POST | `/v1/admin/fx-observations` | Enter a rate by hand with proof when a source fails | CM, AD (a second person checks) | FR-ESC-024, IF-14 |
| GET, POST | `/v1/admin/programme-rates` | Record the bank's written programme rate per currency pair and amount band | AD (second administrator approves) | RUL-35, Q-33, FR-ADM-003 |
| GET, POST | `/v1/payees`, `/v1/payees/{id}` | Payee registry: legal name evidence, bank account name evidence, status | CM, RV, AD | RUL-22, FR-ESC-015 |
| POST | `/v1/payees/{id}/verifications` | First and second-person verification of a payee's bank details | CM, RV, AD (two people) | FR-ESC-015, FR-ADM-003 |
| POST | `/v1/payees/{id}/suspensions` | Suspend a payee with reason; withdraws open approvals | RV | RUL-22 |
| POST | `/v1/payees/{id}/changes` | Request a new account for a payee, or a new payee on an agreed escrow, with the bank's name check or a bank letter; there is no other way to change bank details | SE, DV, IC own (signed in, MFA); CM after meeting the payee | FR-ESC-016, RUL-28 |
| POST | `/v1/payee-changes/{id}/client-approval` | Client approves the change for their escrow or held amount, shown old and new account name and last four digits | CL own, MFA | FR-ESC-016, RUL-28 |
| POST | `/v1/payee-changes/{id}/approvals` | Staff approval with MFA; fresh identity and account-name checks must have passed; applies the change and starts the cooling-off at the second approval | RV (RR), two | FR-ESC-016 |
| POST | `/v1/payee-changes/{id}/stop` | Stop an applied change during the cooling-off; the payee is suspended for review | CL own (single-use link from the second-channel notice, MFA), RV | FR-ESC-016 |
| POST | `/v1/escrows/{id}/deposits/{event_id}/refund-exceptions` | RUL-29 exception: refund a deposit to another account in the client's own name; then client approval, two staff and the cooling-off as for a payee change | CM prepares; CL own approves; RV (RR) two | FR-ESC-017, RUL-29 |
| POST | `/v1/bank-statements` | Upload or ingest statement file | CM, system | FR-ESC-011 |
| GET | `/v1/bank-statements/{id}/unmatched` | Unmatched lines | CM | FR-ESC-011 |
| GET | `/v1/evidence/{id}/link` | 15-minute signed link | Per subject permission | FR-EVD-003 |
| POST | `/v1/projects` | Create construction, off-plan or funded project | CL | FR-BLD-001, FR-PRJ-001 |
| GET | `/v1/projects/{id}/dashboard` | Budget against actual, milestones, photos, payments | CL own, CM, RV | FR-BLD-009 |
| POST | `/v1/projects/{id}/boq` | Upload bill of quantities, set split | QS asg, CM | FR-BLD-002 |
| GET, POST | `/v1/panel-members` | Contractors, inspectors, suppliers | CM, RV, AD; CL read | FR-BLD-003, FR-RAT-003 |
| POST | `/v1/panel-members/{id}/removals` | Remove and freeze releases | RV | FR-BLD-010, FR-LST-008 |
| POST | `/v1/projects/{id}/inspector-assignments` | Assign non-conflicted inspector | CM | FR-BLD-004 |
| POST | `/v1/milestones/{id}/evidence-review` | Clear or uphold flags; accept or return | RV, CM | FR-BLD-005, FR-MOB-011 |
| POST | `/v1/milestones/{id}/inspections` | Schedule inspection | CM | FR-BLD-005 |
| POST | `/v1/milestones/{id}/client-approval` | Client approves, sees re-price | CL own | FR-BLD-007 |
| POST | `/v1/defects/{id}/close` | Close defect with evidence, release holdback | IN asg, CM | FR-BLD-006, FR-BLD-012 |
| POST | `/v1/projects/{id}/variations`, `/v1/variations/{id}/agreements` | Scope variation agreed by both | CL, CT own | FR-BLD-008 |
| POST | `/v1/projects/{id}/extra-inspections` | Order extra inspection | CL own | FR-ORD-007 |
| POST | `/v1/projects/{id}/materials-orders` | Materials order (R3) | CM | FR-BLD-013 |
| POST | `/v1/projects/{id}/background-checks` | Check runner and suppliers | CM | FR-PRJ-002, FR-PRJ-004 |
| POST | `/v1/projects/{id}/invoices` | Supplier invoice against stage | CM, CL own | FR-PRJ-003 |
| GET | `/v1/listings`, `/v1/listings/{id}` | Search, map, listing with badge and report link | Pub | FR-LST-003, FR-LST-004, FR-LST-010 |
| POST | `/v1/listings` | Submit listing | SE, DV, AR | FR-LST-001, FR-LST-009 |
| POST | `/v1/listings/{id}/enquiries`, `/reservations` | Enquire or reserve | CL | FR-LST-005 |
| POST | `/v1/listings/{id}/removals` | Remove for misconduct | RV | FR-LST-008 |
| POST | `/v1/ratings`, `/v1/ratings/{id}/hide` | Rate; hide abusive comment | CL; RV | FR-RAT-002, FR-RAT-004 |
| GET | `/v1/track-records/{subject_id}` | Track record | Pub | FR-RAT-001, FR-RAT-003 |
| POST | `/v1/disputes`, `/v1/disputes/{id}/statements` | Open dispute, submit statement | Parties, CM | FR-DSP-001, FR-DSP-002 |
| POST | `/v1/disputes/{id}/withdrawals` | The party who raised the dispute withdraws it; frozen releases return to their prior state | Raising party | FR-DSP-001, 01 C8 Dispute |
| POST | `/v1/disputes/{id}/decisions`, `/referrals` | Decide or refer | RV (not a party) | FR-DSP-004, FR-DSP-005 |
| POST, DELETE | `/v1/consents` | Give or withdraw consent, including partner sharing | CL, SE | FR-PTR-002, FR-DPR-002 |
| POST | `/v1/admin/users/invitations` | Invite and assign roles | AD | FR-ACC-006 |
| POST | `/v1/admin/licences/{id}/verify` | Verify licence | AD, RV | FR-ACC-005 |
| GET, POST | `/v1/admin/config-versions`, `/{id}/publish` | Versioned templates and schedules | AD | FR-ADM-001 |
| GET, PUT | `/v1/admin/prices`, `/v1/admin/fx-rates` | Prices, tiers, FX guides | AD | FR-ADM-002 |
| GET, POST | `/v1/admin/partners` | Partner registry | AD | FR-ADM-003 |
| POST | `/v1/admin/locked-texts/{kind}/versions`, `/approvals` | Scope text change | AD (two) | FR-ADM-004 |
| GET, PUT | `/v1/admin/settings/{key}` | Configurable values | AD | FR-ADM-005 |
| POST | `/v1/admin/overlay-layers/{id}/versions` | Upload layer version | AD | FR-GEO-004 |
| GET, PUT | `/v1/admin/notification-templates` | Templates per language and channel | AD | FR-NTF-002 |
| GET, POST | `/v1/admin/countries` | Country registry: code, currency, cell, status | AD | FR-CTY-001, FR-CTY-002 |
| GET, POST | `/v1/admin/countries/{id}/config-versions` | Draft a country configuration; `copy_from` copies another country's published version | AD | FR-CTY-001, FR-CTY-004 |
| POST | `/v1/admin/countries/{id}/config-versions/{v}/approvals` | Publish with two administrators; activate the country | AD (two) | FR-CTY-004 |
| GET | `/v1/admin/cells` | Cells, regions and data locations | AD | FR-CTY-002 |
| GET | `/v1/audit-events` | Search audit log, newest first; pass `next_cursor` back as `before_seq` for the next page | RV, AD | FR-AUD-003 |
| GET | `/v1/people?search=&role=` | People picker: id, name, roles and masked email of people in the viewer's countries; at least 2 characters; rate-limited; audited | CM, RV, AD | FR-ACC-007 |
| GET, POST | `/v1/satisfaction-surveys`, `/v1/satisfaction-surveys/{id}/answer` | The client's one question (recommend Haily, 0 to 10, optional comment) after a released report, a paid family bill or a completed project | CL own | I-07 |
| GET | `/v1/analytics/metrics` | Dashboard metrics by country, line, tier, including the family, property, errand and insurer metrics in 01 A9 | CM, RV, AD | FR-ANL-001, FR-ANL-003, FR-CTY-003 |
| POST | `/v1/analytics/exports` | CSV export, logged | RV, AD | FR-ANL-002 |
| GET, POST | `/v1/dpr/requests` | Access and correction requests | AD | FR-DPR-003 |
| POST | `/v1/dpr/bulk-exports`, `/{id}/approvals` | Two-person bulk export | AD | FR-DPR-005 |
| GET, POST | `/v1/dpr/legal-holds`, `/v1/dpr/retention-rules` | Retention configuration | AD | FR-DPR-004 |
| GET, POST | `/v1/records/authorities`, `/v1/records/allocations` | Records programme | CM, AR own | FR-REC-001, FR-REC-004 |
| GET | `/v1/records/matches?asset_id=` | Record matches, pre-fill chain | CM, LW asg | FR-REC-002 |
| GET | `/v1/records/revenue-shares` | Revenue owed per authority | AD, AR own | FR-REC-003 |
| POST | `/v1/mobile/devices/challenge` | One-time challenge for key attestation, Play Integrity or App Attest | CT, IN, RN, SV, CE | FR-MOB-004 |
| POST | `/v1/mobile/devices` | Register device public key with attestation from Android or iOS; store builds only | CT, IN, RN, SV, CE | FR-MOB-004 |
| GET | `/v1/mobile/sync?since=` | Assignments, checklists, required evidence, boundaries, visits and plan items, errand steps, registered addresses and radius | CT, IN, RN, SV, CE | FR-MOB-001, 003, 006, 007, 010, 012 |
| POST | `/v1/mobile/evidence`, `/{id}/complete` | Signed manifest, upload slot, finalise | CT, IN, RN, SV, CE | FR-MOB-004, 008, 010, 011 |
| POST | `/v1/mobile/submissions` | Submit milestone, task, visit or errand step evidence set | CT, RN, SV, CE | FR-MOB-006, FR-MOB-010 |
| POST | `/v1/mobile/check-ins`, `/v1/mobile/check-outs` | Signed check-in or check-out at a registered address for a visit, inspection or errand step | CE, IN | FR-MOB-012, FR-CARE-003 |
| PUT | `/v1/mobile/visits/{id}/items/{key}` | Mark a plan item done, with reading or evidence | CE asg | FR-CARE-003 |
| POST | `/v1/mobile/visits/{id}/concerns` | Raise a health, safety or welfare concern | CE asg | FR-CARE-006 |
| POST | `/v1/mobile/errands/{id}/steps/{seq}/receipts` | Upload acknowledgement or receipt for a step | CE asg | FR-TSK-003 |
| POST | `/v1/mobile/inspections` | Inspection result with defects | IN asg | FR-MOB-007 |
| GET, POST | `/v1/institutions`, `/v1/institutions/{id}` | Register an institution; opens its verification case | CL, CM | FR-FEE-001 |
| POST | `/v1/institutions/{id}/contacts` | Name the institution contact (role `institution_contact`) | CM | FR-FEE-001, FR-ACC-011 |
| POST | `/v1/invoices` | Submit an invoice or fee note with reference and document | CL, IC, CM | FR-FEE-002 |
| POST | `/v1/invoices/{id}/checks` | Record the check against institution and family member | CM | FR-FEE-002 |
| POST | `/v1/invoices/{id}/client-approval` | Client approves; shows payee name as the bank states it and held funds | CL own | FR-FEE-003, RUL-11 |
| POST | `/v1/invoices/{id}/instructions` | Prepare the release instruction to the institution from held funds | CM | FR-FEE-003, RUL-22 |
| POST | `/v1/fee-payments/{id}/receipts` | Attach the institution's receipt and confirmation | CM, IC | FR-FEE-004 |
| GET, POST, PATCH | `/v1/fee-schedules` | Recurring fee schedules with reminders | CL own, CM | FR-FEE-005 |
| POST | `/v1/institutions/{id}/eligibility` | Mark an institution not eligible for direct payment, with the reason the client sees; no cash route is offered | CM, RV checks | FR-FEE-006 |
| POST | `/v1/institutions/{id}/runner-tasks` | Ask a runner to collect an invoice or deliver a receipt in person; no amount, no money | CM; RN asg completes | FR-FEE-006 |
| GET | `/v1/family-members/{id}/statement` | Invoices, payments, receipts and held at the bank for one family member | CL own | FR-FEE-007 |
| GET, POST, PATCH | `/v1/care-plans`, `/v1/care-plans/{id}` | Care plan with items, schedule, confirmers | CL own, CM | FR-CARE-001 |
| POST, DELETE | `/v1/standing-approvals`, `/v1/standing-approvals/{id}` | Client gives or withdraws a standing approval for a care plan or errand, up to a monthly amount | CL own, MFA | RUL-11 |
| GET, POST | `/v1/carers`, `/v1/carers/{id}/vetting` | Carer panel and vetting records | CM, RV; CL read for assigned carer | FR-CARE-002 |
| POST | `/v1/care-plans/{id}/assignments` | Assign a vetted carer; family told who to expect | CM | FR-CARE-002 |
| GET | `/v1/care-visits`, `/v1/care-visits/{id}` | Visits with check-in, items, photos, confirmation status | CL own, FM own, CM, CE asg | FR-CARE-003, FR-CARE-005 |
| POST | `/v1/care-visits/{id}/confirmations` | Family member confirms with code or link (locks after 5 wrong attempts); staff record a call and a second staff member checks it | FM (confirmer), CM for call | FR-CARE-004, RUL-23 |
| POST | `/v1/care-visits/{id}/reviewer-decisions` | Reviewer decides a visit still unconfirmed after 72 hours, from check-in evidence and a call to the family | RV | FR-CARE-004 |
| POST | `/v1/care-visits/{id}/instructions` | Instruction to pay the carer for a confirmed visit, batched weekly (assumption) | CM | FR-CARE-004 |
| GET | `/v1/concerns`, `/v1/concerns/{id}` | Concerns routed to the client and a reviewer | CL own, RV | FR-CARE-006 |
| GET, POST | `/v1/managed-properties`, `/v1/managed-properties/{id}` | Register a property; opens onboarding case with inspection | CL (owner), CM | FR-PMG-001 |
| PUT | `/v1/managed-properties/{id}/rent-account` | Set the owner's own verified account as rent destination | CL own | FR-PMG-002, RUL-24 |
| POST | `/v1/managed-properties/{id}/statement-mandates` | Record the owner's written mandate letting the bank share that account's statement lines | CL own, CM | FR-PMG-003 |
| POST | `/v1/managed-properties/{id}/tenancies` | Record tenant, agreement, rent, due day | CM | FR-PMG-002 |
| GET | `/v1/tenancies/{id}` | Agreement and rent record | TN own, CL own, CM | FR-PMG-002, FR-PMG-003 |
| GET | `/v1/managed-properties/{id}/rent-periods` | Rent due and received from statement matching | CL own, CM | FR-PMG-003 |
| POST | `/v1/repairs` | Report a repair | TN own, IN asg, CL own | FR-PMG-004 |
| POST | `/v1/repairs/{id}/quotes` | Add a quote from a panel contractor with verified payee | CM | FR-PMG-004 |
| POST | `/v1/repairs/{id}/quote-approvals` | Owner approves one quote; repair escrow proposed | CL own | FR-PMG-004, RUL-11 |
| POST | `/v1/repairs/{id}/inspections` | Schedule and record the repair inspection | CM, IN asg | FR-PMG-005 |
| POST | `/v1/repairs/{id}/instructions` | Instruction to pay the contractor after inspection pass | CM | FR-PMG-005, RUL-22 |
| GET, POST | `/v1/managed-properties/{id}/inspections`, `/timeline` | Periodic inspections; rent, repairs, inspections and photos in one timeline | CL own, CM | FR-PMG-006 |
| GET | `/v1/errand-catalogue?country=` | Catalogue with checklist, official fees, Haily charge, target time | Pub | FR-TSK-001 |
| POST | `/v1/errands` | Order an errand and upload checklist documents; Haily's charge by card or mobile money through the payment provider (PAY); official fees into held funds at the partner bank | CL | FR-TSK-002 |
| POST | `/v1/errands/{id}/assignments` | Assign a vetted agent with an active `pro_agreement` and the agency payee | CM | FR-TSK-003 |
| GET | `/v1/errands/{id}` | Steps in plain language, receipts, result | CL own, CM, CE asg | FR-TSK-003 |
| POST | `/v1/errands/{id}/steps/{seq}/instructions` | Instruction to pay the official fee to the agency | CM | FR-TSK-003, RUL-22 |
| POST | `/v1/errands/{id}/result-checks` | Staff check the resulting document; completes the errand and sends `work.accepted`, so PRO creates the agent's payable | CM, RV | FR-TSK-004, FR-TSK-003, FR-PRO-002 |
| POST | `/v1/errands/{id}/handovers` | Handover to representative or courier with signature or photo | CE asg, CM | FR-TSK-005 |
| GET | `/v1/chats?case=`, `/v1/chats/{id}` | Chat threads on a case with their messages; a closed thread is read-only | CL own, FM named, CE member, CM, RV | FR-CHT-001, FR-CHT-005 |
| POST | `/v1/chats/{id}/messages` | Send a message while the thread is open; the server checks the country's lists first and answers 422 `message_blocked` with the reason; the attempt is kept | thread members, CM, RV | FR-CHT-002, FR-CHT-003, RUL-37 |
| POST | `/v1/chats/{id}/messages/{mid}/reports`, `/v1/chats/{id}/mute` | Report a message with a reason; the client mutes or unmutes the thread | thread members | FR-CHT-004 |
| GET | `/v1/insurance/products?country=` | Insurer partners' products, with the insurer's name and terms | CL | FR-INS-001 |
| POST | `/v1/insurance/applications` | Apply; passed to the insurer; premium route shown as the insurer's account | CL | FR-INS-002 |
| POST | `/v1/insurance/applications/{id}/outcomes` | Insurer returns acceptance and policy document | IS, CM | FR-INS-002, FR-INS-003 |
| GET | `/v1/insurance/policies`, `/v1/insurance/policies/{id}` | Policy document, renewal date, insurer claim contact | CL own | FR-INS-003 |
| POST | `/v1/insurance/premiums/{id}/instructions` | Instruction from held funds to the insurer's payee, where that route is used | CM | FR-INS-002, RUL-25 |
| POST | `/v1/insurance/policies/{id}/claims`, `/v1/insurance/claims/{id}/updates` | Client starts a claim; insurer updates status | CL own; IS | FR-INS-004 |
| GET, POST | `/v1/events`, `/v1/events/{id}` | Event with budget, date and vendors; budget against actual | CL own, CM | FR-EVT-001, FR-EVT-003 |
| POST | `/v1/events/{id}/vendors` | Add a vendor; opens vendor verification case and payee record | CL own, CM | FR-EVT-001 |
| POST | `/v1/events/{id}/vendor-payments`, `/v1/vendor-payments/{id}/client-approval` | Deposit against signed quote; payment against invoice and delivery evidence | CM; CL own | FR-EVT-002 |
| POST | `/v1/vendor-payments/{id}/instructions` | Instruction to pay the vendor | CM | FR-EVT-002, RUL-22 |
| GET | `/v1/events/{id}/receipts` | Receipt for every payment | CL own | FR-EVT-003 |
| GET | `/v1/me/pro/jobs` | My accepted and pending work with the rate that applies; never the verdict or outcome | PR own | FR-PRO-002, FR-PRO-003 |
| GET | `/v1/me/pro/payables`, `/v1/me/pro/payables/{id}` | My payables: gross, tax withheld, net, due date, run and status | PR own | FR-PRO-002, FR-PRO-007, FR-PRO-008 |
| GET, POST | `/v1/me/pro/expense-claims` | Claim an expense with a receipt photo; see the limit and the claim's status | PR own | FR-PRO-004 |
| GET | `/v1/me/pro/travel-allowances` | Travel allowances for my jobs: band, where measured from, amount, status | PR own | FR-PRO-011 |
| POST | `/v1/me/pro/travel-allowances/{id}/confirm` | Confirm the allowance shown; no amount in the body | PR own | FR-PRO-011, RUL-38 |
| GET, POST | `/v1/me/pro/base` | See my registered base or propose a new one; a staff check activates it | PR own | FR-PRO-011 |
| GET | `/v1/me/pro/statements`, `/v1/me/pro/statements/{id}/pdf` | Remittance advices and yearly statements | PR own | FR-PRO-007 |
| GET | `/v1/me/pro/agreement` | My agreement, current rate card and verified payee account (last four digits) | PR own | FR-PRO-001, FR-PRO-006 |
| GET, POST | `/v1/admin/pro/agreements`, `/v1/admin/pro/agreements/{id}` | Agreements with the signed document and payee link | AD, CM | FR-PRO-001, FR-PRO-006 |
| GET, POST | `/v1/admin/pro/rate-cards` | Draft a rate card version by country, role, unit and scope | AD | FR-PRO-001, FR-PRO-003 |
| POST | `/v1/admin/pro/rate-cards/{id}/approvals` | A second administrator approves the version | AD (not the drafter), MFA | FR-PRO-001 |
| POST | `/v1/pro/runner-months/{agreement_id}/{month}/close` | Close a runner's month; creates the month's payable | CM | FR-PRO-002 |
| GET | `/v1/pro/payables?status=&overdue=` | Payables queue, overdue first | CM, RV, PY | FR-PRO-002, FR-PRO-008 |
| POST | `/v1/pro/payables/{id}/holds`, `/v1/pro/payables/{id}/hold-releases` | Hold for a fraud or misconduct review, or release the hold; never for a result | RV | FR-PRO-002, RUL-26 |
| POST | `/v1/pro/expense-claims/{id}/decisions` | Approve or reject a claim; over the limit or without a receipt opens a second approval | CM, RV (not the claimant) | FR-PRO-004 |
| POST | `/v1/pro/expense-claims/{id}/approvals` | Second staff approval of an exception claim | CM, RV (a different person), MFA | FR-PRO-004 |
| POST | `/v1/pro/expense-claims/{id}/pre-approval` | Approve a hired taxi before the trip | CM | FR-PRO-012 |
| POST | `/v1/pro/travel-allowances/{id}/decisions` | Clear or reject a flagged allowance | CM, RV | FR-PRO-013 |
| POST | `/v1/pro/bases/{id}/decisions` | Check and activate or reject a proposed base | CM, RV | FR-PRO-011 |
| GET, POST | `/v1/pro/payment-runs`, `/v1/pro/payment-runs/{id}` | Prepare a run to a cut-off from approved payables and expenses; lines, totals and excluded items with reasons | CM, RV (preparer) | FR-PRO-005, FR-PRO-006 |
| POST | `/v1/pro/payment-runs/{id}/approvals` | Approve the run; the approver is not the preparer | PY, MFA | FR-PRO-005 |
| GET | `/v1/pro/payment-runs/{id}/file` | Download the bulk payment file after approval; every download logged | PY, preparer | FR-PRO-005 |
| POST | `/v1/pro/payment-runs/{id}/confirmations` | Import the bank's or provider's confirmation file and match it to lines | CM, RV | FR-PRO-009 |
| POST | `/v1/pro/payment-lines/{id}/resolutions` | Resolve a failed or unconfirmed line: next run, cancel, or a bank letter confirms it | CM, RV (a second person checks a bank letter) | FR-PRO-009 |
| GET | `/v1/pro/cost-per-case` | Cost per case and per report from accepted payables and expenses, by country and line | CM, RV, AD | FR-PRO-010, FR-CASE-011 |
| POST | `/partner/oauth/token` | Client credentials token | PT | FR-PTR-004 |
| POST | `/partner/v1/plot-status-queries` | Plot status by reference or coordinates | PT | FR-PTR-001, FR-PTR-002 |
| GET | `/partner/v1/reports/{id}` | Full report with specific consent | PT | FR-PTR-002 |
| POST | `/partner/v1/orders` | Order verification for consenting client | PT | FR-PTR-003 |
| GET | `/partner/v1/usage` | Metered usage | PT | FR-PTR-004 |
| POST, DELETE | `/partner/v1/webhooks` | Webhook subscriptions | PT | IF-08 |
| POST | `/v1/hooks/{adapter}` | Inbound vendor webhooks, including institution and insurer adapters (R2) and messaging replies | Vendors | FR-PAY-001, FR-ACC-004, FR-NTF-005, FR-ESC-012, FR-FEE-002, FR-INS-002 |

### 7.5 Example: create an order

```yaml
paths:
  /v1/orders:
    post:
      summary: Create a verification order (draft) with terms acceptance
      security: [{ sessionCookie: [] }]
      parameters:
        - { name: Idempotency-Key, in: header, required: true, schema: { type: string, format: uuid } }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [country, kind, tier_id, asset, seller, terms_version_id, upload_ids]
              properties:
                country: { type: string, example: GH }
                kind: { type: string, enum: [verification] }
                tier_id: { type: string, format: uuid }
                asset:
                  type: object
                  required: [type, locality]
                  properties:
                    type: { type: string, enum: [plot, building] }
                    locality: { type: string, example: Kasoa }
                    plot_number: { type: string }
                    site_plan_ref: { type: string }
                    ghana_post_gps: { type: string, example: CX-123-4567 }
                seller: { type: object, properties: { name: { type: string }, phone: { type: string } } }
                terms_version_id: { type: string, format: uuid }
                upload_ids: { type: array, items: { type: string, format: uuid }, minItems: 1 }
                lead_source: { type: string, enum: [association, webinar, referral, remittance_partner, other] }
                referral_code: { type: string }
      responses:
        "201":
          description: Order created; price shown before payment
          content:
            application/json:
              example:
                id: 0192f3c1-0000-7000-8000-000000000001
                reference: HLR-GH-2027-00042
                status: awaiting_payment
                price: { amount: "450.00", currency: USD }
                next: { href: /v1/orders/0192f3c1-0000-7000-8000-000000000001/payments }
        "400": { $ref: "#/components/responses/Problem" }
        "422": { $ref: "#/components/responses/Problem" }
```

### 7.6 Example: approve a release instruction

```yaml
paths:
  /v1/release-instructions/{id}/approvals:
    post:
      summary: Record one staff approval. Second distinct approval moves the instruction to approved.
      security: [{ sessionCookie: [] }]
      x-required-permission: escrow.approve_release
      x-requires-mfa-step-up: true
      parameters:
        - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
        - { name: Idempotency-Key, in: header, required: true, schema: { type: string, format: uuid } }
        - { name: If-Match, in: header, required: true, schema: { type: string } }
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [decision, confirm_amount]
              properties:
                decision: { type: string, enum: [approve, reject] }
                confirm_amount: { $ref: "#/components/schemas/Money" }
                comment: { type: string, maxLength: 1000 }
      responses:
        "200":
          description: Approval recorded
          content:
            application/json:
              example:
                instruction_id: 0192f3c1-7b1e-7c2a-9f00-5d7a2e4b1c11
                status: approved
                approvals:
                  - { slot: release_1, approver: "A. Mensah", at: "2027-04-02T10:14:00Z" }
                  - { slot: release_2, approver: "K. Owusu", at: "2027-04-02T10:31:00Z" }
                dispatch: { status: queued }
        "401": { description: mfa-required }
        "403": { description: forbidden }
        "409": { description: release-blocked, same-approver or state-conflict }
        "412": { description: precondition-failed }
```

### 7.7 Example: mobile evidence and milestone submission

```yaml
paths:
  /v1/mobile/evidence:
    post:
      summary: Register a signed evidence item and get an upload URL
      security: [{ bearerJwt: [] }]
      requestBody:
        content:
          application/json:
            schema: { $ref: "#/components/schemas/SignedManifest" }   # see section 8.4
      responses:
        "201":
          content:
            application/json:
              example:
                evidence_id: 0192f400-0000-7000-8000-0000000000aa
                upload: { method: PUT, url: "https://<presigned>", expires_in: 900,
                          headers: { x-amz-checksum-sha256: "<base64 sha256>" } }
        "409": { description: duplicate client_item_id; returns the existing evidence_id }
        "422": { description: evidence-rejected, for example bad signature or revoked device }
  /v1/mobile/submissions:
    post:
      summary: Submit a milestone with its evidence items
      security: [{ bearerJwt: [] }]
      parameters:
        - { name: Idempotency-Key, in: header, required: true, schema: { type: string, format: uuid } }
      requestBody:
        content:
          application/json:
            example:
              client_submission_id: 3f6c1d7e-2a51-4f0c-9a4e-1b8f6f0e9d21
              milestone_id: 0192f3ff-0000-7000-8000-000000000010
              items:
                - { requirement_key: trench_depth_photo, evidence_id: 0192f400-0000-7000-8000-0000000000aa }
                - { requirement_key: trench_walk_video, evidence_id: 0192f400-0000-7000-8000-0000000000ab }
              note: Foundation complete
      responses:
        "202": { description: Accepted; milestone status submitted; checks run asynchronously }
        "409": { description: state-conflict, for example milestone already submitted or returned }
        "422": { description: missing required evidence, FR-MOB-006 }
```

### 7.8 Example: partner plot status

```yaml
paths:
  /partner/v1/plot-status-queries:
    post:
      summary: Status of the latest verification for a plot
      security: [{ partnerOAuth: [plot_status.read] }]
      requestBody:
        content:
          application/json:
            schema:
              oneOf:
                - { type: object, required: [plot_reference], properties: { plot_reference: { type: string } } }
                - type: object
                  required: [point]
                  properties:
                    point: { type: object, properties: { lat: { type: number }, lng: { type: number } } }
      responses:
        "200":
          content:
            application/json:
              examples:
                consented:
                  value: { status: verified, verdict: green, report_date: "2027-03-14",
                           report_reference: HLR-GH-2027-00042, full_report_available: false }
                not_consented:
                  value: { status: report_exists }
                none:
                  value: { status: no_report }
                in_progress:
                  value: { status: in_progress }
        "401": { description: unauthenticated }
        "403": { description: scope missing }
        "429": { description: rate-limited }
```

A point query matches by `ST_Intersects` with the current boundary. If more than one asset matches, the API returns `ambiguous` with no details (TQ-07).

### 7.9 Example: approve and pay an institution invoice (J-09)

```yaml
paths:
  /v1/invoices/{id}/client-approval:
    post:
      summary: Client approves an invoice for payment to the institution from held funds (FR-FEE-003, RUL-11)
      security: [{ sessionCookie: [] }]
      x-requires-mfa-step-up: true          # the client approves a release of client money, FR-ACC-003 (I-13)
      parameters:
        - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
        - { name: Idempotency-Key, in: header, required: true, schema: { type: string, format: uuid } }
        - { name: If-Match, in: header, required: true, schema: { type: string } }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [confirm_amount, confirm_payee_account_name]
              properties:
                confirm_amount: { $ref: "#/components/schemas/Money" }
                confirm_payee_account_name:
                  type: string
                  description: The account name exactly as the bank states it, shown to the client before approval
                note: { type: string, maxLength: 500 }
      responses:
        "200":
          description: Approved. A case manager now prepares the instruction; two staff approve; the bank pays.
          content:
            application/json:
              example:
                invoice_id: 0192f500-0000-7000-8000-000000000301
                status: client_approved
                institution: { name: "Komfo Anokye Teaching Hospital", payee_status: verified, name_match: matched }
                family_member: { id: 0192f500-0000-7000-8000-000000000020, relationship: mother }
                amount: { amount: "1850.00", currency: GHS }
                held_funds:
                  escrow_reference: HLR-GH-HF-2027-00017
                  held_at_bank: { amount: "4200.00", currency: GHS }
                  instructed_awaiting_bank: { amount: "0.00", currency: GHS }
                  available_to_instruct: { amount: "4200.00", currency: GHS }
                next: "Haily prepares the payment. Two staff approve. The bank pays the hospital. You will see the receipt here."
        "401": { description: mfa-required }
        "409": { description: payee-not-verified, held-funds-insufficient or state-conflict }
        "412": { description: precondition-failed }
```

If the held funds are short, the response is `409 held-funds-insufficient` with the bank's payment instructions for a top-up and no Haily account details (FR-ESC-003).

### 7.10 Example: family member confirms a care visit (J-10)

```yaml
paths:
  /v1/care-visits/{id}/confirmations:
    post:
      summary: Confirm a visit with the one-time code sent to the family member (FR-CARE-004, RUL-23, ADR-20)
      description: >
        Called from the one-tap link, from the family member's app, or by a Haily staff member recording a
        phone call. The carer's app has no access to this endpoint and never sees the code.
      security: [{ sessionCookie: [] }, { confirmationLink: [] }]
      parameters:
        - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
        - { name: Idempotency-Key, in: header, required: true, schema: { type: string, format: uuid } }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              oneOf:
                - type: object
                  required: [method, code]
                  properties:
                    method: { type: string, enum: [code, link, app] }
                    code: { type: string, pattern: "^[0-9]{6}$" }
                - type: object
                  required: [method, family_member_id, call_note]
                  properties:
                    method: { type: string, enum: [call] }
                    family_member_id: { type: string, format: uuid }
                    call_note: { type: string, maxLength: 1000 }
      responses:
        "200":
          content:
            application/json:
              example:
                visit_id: 0192f600-0000-7000-8000-000000000410
                status: confirmed
                confirmed_by: { relationship: daughter, method: link, at: "2027-06-03T11:42:10Z" }
                check_in: { at: "2027-06-03T09:02:31Z", within_radius: true }
                check_out: { at: "2027-06-03T11:05:12Z", within_radius: true }
                items_done: 3
                payment: "The carer is paid for this visit in the next weekly batch after two Haily staff approve."
        "403": { description: forbidden, the caller is not a named confirmer or staff }
        "409": { description: state-conflict, visit not checked out or already confirmed }
        "422": { description: confirmation-code-invalid, wrong, expired or 5 tries used }
```

### 7.11 Example: owner approves a repair quote (J-11)

```yaml
paths:
  /v1/repairs/{id}/quote-approvals:
    post:
      summary: Owner approves one of the quotes; a repair escrow is proposed for that amount (FR-PMG-004, RUL-11)
      security: [{ sessionCookie: [] }]
      x-requires-mfa-step-up: true
      parameters:
        - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
        - { name: Idempotency-Key, in: header, required: true, schema: { type: string, format: uuid } }
        - { name: If-Match, in: header, required: true, schema: { type: string } }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [quote_id, confirm_amount]
              properties:
                quote_id: { type: string, format: uuid }
                confirm_amount: { $ref: "#/components/schemas/Money" }
      responses:
        "201":
          description: Quote approved; repair escrow proposed with the bank's payment instructions
          content:
            application/json:
              example:
                repair_id: 0192f700-0000-7000-8000-000000000520
                status: approved
                approved_quote:
                  contractor: { name: "Tema Roofworks Ltd", track_record: { completed: 14, disputes: 0 }, payee_status: verified }
                  amount: { amount: "6400.00", currency: GHS }
                quotes_considered: 2
                escrow:
                  reference: HLR-GH-RP-2027-00031
                  status: proposed
                  pay_to: { bank: "Partner bank", account_name: "Partner Bank Escrow Trust", reference: "HLR-GH-RP-2027-00031" }
                next: "Pay the amount to the bank. Work starts when the bank confirms. The contractor is paid after our inspector passes the work."
        "409": { description: state-conflict, fewer than two quotes or quote expired }
        "422": { description: validation-error, confirm_amount differs from the quote }
```

The `pay_to` block is read from the bank partner's record only (FR-ESC-003). Payment to the contractor needs the inspection pass and the two-person approval in 5.3.

### 7.12 Background jobs and schedules

| Task | Queue | Trigger or schedule (assumption) | Purpose | FR / NFR |
|---|---|---|---|---|
| `core.relay_outbox` | default | Every 2 s and on commit | Publish outbox events | ADR-08 |
| `cases.create_from_order` | default | `order.paid` | Create case and tasks | FR-CASE-001, 002 |
| `evidence.scan_and_hash` | media | S3 object created | ClamAV scan, SHA-256 check, move from quarantine | FR-EVD-001, 005 |
| `evidence.make_previews` | media | `evidence.stored` | Resize images, compress video | FR-EVD-004 |
| `evidence.integrity_sample` | media | Daily 01:00 GMT | Re-hash a random sample against stored hashes | BR-06 |
| `geo.run_overlays` | geo | `asset.boundary_saved` | Overlay checks within 30 s | FR-GEO-002, 003, NFR-PERF-04 |
| `geo.check_overlaps` | geo | `asset.boundary_saved` | Overlap with verified plots | FR-GEO-005 |
| `geo.fetch_image` | integrations | Report in progress | Satellite image with boundary | FR-GEO-006 |
| `geo.monitor_changes` | geo | Weekly | Change detection on listed, active and watched plots: the newest clear image against the fixed baseline, plot against a ring of land around it (`geo.monitoring_surroundings_m`), one open alert per plot | FR-GEO-007 |
| `reports.render_pdf` | media | Approval complete | WeasyPrint, hash, lock, release | FR-RPT-007 |
| `escrow.dispatch_instruction` | integrations | `release.approved`, at once | Re-check blockers, sign, send; no delay after the last approval (RUL-33) | FR-ESC-008, FR-ESC-018 |
| `escrow.import_statement` | integrations | Daily 06:00 GMT or on upload | Import and match statement | FR-ESC-011 |
| `escrow.poll_bank_status` | integrations | Every 15 min where API exists | Deposit and release status | FR-ESC-012 |
| `escrow.fresh_search_watch` | default | Daily | Warn when a fresh search nears the end of `fresh_search_window_days`, counted from the registry result date, while its release is still open | RUL-07 |
| `payments.reconcile` | integrations | Daily 02:00 GMT | Settlement against orders | FR-PAY-006 |
| `mobile.verify_evidence` | default | Evidence complete | Signature and fraud checks | FR-MOB-011 |
| `construction.reprice` | default | Before client approval | Cedi re-price against dollar guide | FR-BLD-007 |
| `administration.refresh_fx` | integrations | Daily, after `escrow.fx_collect_rates` | FX guide rates, taken from the day's IF-14 reference observation so guides and quotes use one source (6.17) | FR-ADM-002, FR-ESC-024 |
| `listings.expire_badges` | default | Hourly | Expire badges, suspend on alerts | FR-LST-006 |
| `listings.lapse_reservations` | default | Hourly | Release lapsed reservations | FR-LST-005 |
| `disputes.deadline_tick` | default | Hourly | Advance states on deadlines | FR-DSP-003 |
| `notifications.send` | notifications | Events | Render, apply content policy, send | FR-NTF-001, 004 |
| `notifications.due_reminders` | notifications | Daily 07:00 GMT | 2 working days before due; overdue alerts | FR-NTF-003 |
| `accounts.licence_expiry` | default | Daily | Flag expiring licences | FR-ACC-005 |
| `ratings.recompute` | default | Nightly | Track records | FR-RAT-001 |
| `partners.meter_rollup` | default | Hourly; monthly invoice | Usage for billing | FR-PTR-004, FR-PAY-007 |
| `partners.deliver_webhooks` | integrations | Events | Outbound webhooks with retries | IF-08 |
| `audit.anchor_head` | default | Hourly | Write chain head to Object Lock | FR-AUD-004 |
| `audit.verify_chain` | default | Daily | Recompute chain, alert on break | FR-AUD-004 |
| `analytics.refresh_views` | default | Every 15 min | Refresh materialised views | FR-ANL-001 |
| `dataprotection.retention_sweep` | default | Nightly | Delete or anonymise, respecting holds | FR-DPR-004 |
| `records.revenue_share` | default | Monthly | Revenue share per authority | FR-REC-003 |
| `fees.schedule_due` | default | Daily 06:30 GMT | Create draft invoices from recurring schedules, remind the client before the due date, ask for approval | FR-FEE-005 |
| `fees.receipt_overdue` | default | Daily | Flag paid invoices with no receipt after `receipt_target_days`; chase the institution contact | FR-FEE-004 |
| `fees.institution_reverify` | default | Monthly | Re-verify institutions and payees past `valid_until` | FR-FEE-001, RUL-22 |
| `care.visit_reminders` | notifications | Daily 06:00 GMT and 2 h before a window | Create visits from plan schedules; remind the carer; tell the family who to expect | FR-CARE-002, FR-CARE-003 |
| `care.missed_and_unconfirmed` | default | Every 15 min | No check-in by window end: missed. No confirmation 24 h after check-out: unconfirmed; alert client and Haily. Still unconfirmed at 72 h: to a reviewer's queue for a decision | FR-CARE-004, FR-CARE-005 |
| `care.route_concerns` | notifications | Event `concern.raised` | Deliver to client and reviewer same day; page on urgent | FR-CARE-006 |
| `care.weekly_payment_batch` | default | Weekly (assumption) | Prepare instructions for confirmed, uninstructed visits per carer or agency | FR-CARE-004 |
| `propertymgmt.match_rent` | integrations | On statement import; daily 07:00 GMT | Match owner-account statement lines to rent periods; alert late rent after `rent_grace_days` | FR-PMG-003 |
| `propertymgmt.schedule_inspections` | default | Monthly | Create periodic inspections per property interval | FR-PMG-006 |
| `errands.target_watch` | default | Daily | Warn when an errand nears or passes its target time | FR-TSK-001 |
| `insurance.renewal_reminders` | notifications | Daily | Remind before renewal; mark lapsed policies | FR-INS-003 |
| `insurance.premium_due` | default | Daily | Create due premiums; prepare instructions where the held-funds route is used | FR-INS-002 |
| `escrow.payee_expiry` | default | Daily | Payees past `valid_until` to pending; withdraw open approvals | RUL-22 |
| `escrow.reconcile_positions` | integrations | Daily after statement import (replaces `escrow.held_funds_reconcile`) | For every escrow and held amount, write the bank's daily figure per virtual account to `esc_bank_position` and compare it with `esc_confirmed_funds.held_at_bank` at the same cut-off; a mismatch blocks releases on that escrow and goes to a reviewer; an escrow with no bank figure for the day is listed for the case manager | FR-ESC-019, FR-ESC-014, FR-ESC-011, RUL-34 |
| `countries.copy_config` | default | On demand | Copy a published country configuration into drafts for a new country | FR-CTY-004 |
| `analytics.publish_country_aggregates` | default | Nightly | Anonymised aggregates per cell to the central metrics bucket | FR-CTY-003 |
| `profpay.create_payables` | default | `work.accepted`, `runner_month.closed` | Create payables at the rate in force at assignment, with tax from the country configuration; write the case cost entry; idempotent on the work key | FR-PRO-002, FR-PRO-003, FR-PRO-007, FR-PRO-010 |
| `profpay.overdue_payables` | default | Daily 07:30 GMT | Alert operations to payables and approved expenses past `due_by`, held ones included | FR-PRO-008 |
| `profpay.build_payment_file` | integrations | `payment_run.approved` | Re-check every payee, build the bulk file in the operating account's format, hash it and store it under Object Lock | FR-PRO-005, FR-PRO-006 |
| `profpay.import_confirmation` | integrations | On upload; daily 09:00 GMT reminder until each issued run is confirmed | Match confirmation lines to payment lines; failed and unconfirmed lines to the reconciliation queue; remittance advice for each paid line | FR-PRO-009, FR-PRO-007 |
| `profpay.yearly_statements` | default | After each country's tax year ends (configuration) | Yearly statement per professional | FR-PRO-007 |
| `profpay.payee_watch` | default | Daily | Agreements whose payee is no longer verified: payables held with `payee_not_verified`; alert | FR-PRO-006 |
| `escrow.release_clock_watch` | default | Every 15 min, and at 15:00 local time on each working day (assumption) | Approved instructions not sent by the end of `send_due_on`: `release.send_overdue` and an alert; sent instructions with no bank confirmation by the end of `bank_pay_due_on`: `release.bank_overdue` and an alert; the 15:00 run lists releases still to send that day | FR-ESC-018, NFR-PERF-06, RUL-33 |
| `escrow.fx_collect_rates` | integrations | Each working day at `[TO VERIFY]` local time; hourly retries for stale sources until `[TO VERIFY]` | Collect the reference rate, the bank's programme rate and each configured provider's rate, fees and delivered amount per corridor and band (IF-14, IF-15); store observations; build and publish comparison runs; `fx.comparison_incomplete` when a run is partial or failed | FR-ESC-024, RUL-35 |
| `escrow.fx_conversion_check` | default | Bank event `conversion_credit`; a local-currency deposit matched to an accepted deposit quote | Write `esc_fx_conversion`; compare with the quote and the programme rate; `fx_conversion.outside_margin` and an alert when outside | FR-ESC-023 |
| `escrow.fx_convert_on_deposit` | default | `escrow.funded` or a foreign currency deposit on an `on_deposit` escrow, where the bank does not convert on arrival | Prepare a `conversion` instruction against the accepted deposit quote for two staff approvals the same working day | FR-ESC-022, RUL-36 |
| `escrow.fx_buffer_watch` | default | Daily after `escrow.fx_collect_rates` | For `at_release` escrows, value the foreign currency held at the day's programme rate; tell the client when it falls below the price plus the buffer, and `escrow.fx_shortfall` when below the price | FR-ESC-022, RUL-36 |
| `escrow.unused_funds` | default | `release.confirmed` for an escrow's last release; `escrow.cancelled` | List money left in either currency; prepare refund drafts to each deposit's source, with a `refund_conversion` quote where the refund converts | FR-ESC-022, RUL-36, RUL-29 |
| `escrow.cooling_off_end` | default | Every 15 min | Tell the client and the case manager when a payee change's cooling-off has ended; releases to the new account then follow 5.3 | FR-ESC-016, RUL-28 |
| `accounts.national_id_retry` | integrations | Every 15 min while checks are `pending` or `unavailable` | Retry with back-off; after 24 h (assumption) a staff queue item and a plain status message to the client; never falls back to a document check | FR-ACC-013, IF-03 |
| `cases.search_result_watch` | default | Daily | Alert the case manager when a submitted search has no result from the registry's channel after `search_result_overdue_days`, or a registry-office result waits for staff confirmation | FR-CASE-016, IF-09 |
| `reports.draw_recheck_sample` | default | Monthly, first working day, 05:00 GMT | Build last month's population per country, record its hash and a random seed, select `recheck_sample_pct` of it, create re-checks; nothing is sent to the original team | FR-RPT-012, RUL-32 |
| `reports.recheck_due` | default | Daily | Alert a reviewer to re-checks with no unlinked professional or past `due_at`; summary of the month's results to the founder | FR-RPT-012 |
| `ownership.registration_delays` | default | Weekdays 07:10 GMT | Alert the case managers and lawyers once when a registration is not lodged, or not acknowledged, by its lodge-by date, and tell the client plainly through the case status (FR-CASE-018) | FR-CASE-018 |
| `ownership.watch_schedule` | default | Daily 05:40 GMT | Open the due searches and visits as cases; lapse watches past their paid date | FR-WCH-002, FR-WCH-003, FR-WCH-008 |
| `ownership.watch_followups` | default | Daily 06:10 GMT | Report a search or visit still open `watch.check_overdue_working_days` after its due date to its case manager, once (`own_watch_check.late_alerted_at`); list for the case managers the watches whose paid period ends within `watch.expiry_notice_days` and those lapsed unpaid, once per paid period (`own_land_watch.expiry_listed_for`, `lapse_listed_at`); remind each client once at each step of `watch.renewal_reminder_days` before the paid date | FR-WCH-002, FR-WCH-003, FR-WCH-008, FR-WCH-009 |
| `ownership.watch_incidents_overdue` | default | Hourly at :25 | Alert the case managers and reviewers again when no incident was opened on an alert by its due time (RUL-40) | FR-WCH-005 |
| `core.purge_idempotency` | default | Daily | Remove expired keys | 7.1 |

---

## 8. Mobile app architecture

Both apps, Haily and Haily Field, come from one React Native and TypeScript codebase and run on iOS and Android (ADR-22). Sections 8.1 to 8.8 describe Haily Field. Section 8.9 describes the client app and 8.10 what both need for store distribution.

### 8.1 Structure

| Layer | Android | iOS |
|---|---|---|
| UI | React Native screens shared by both platforms: sign-in, assignments, milestone, evidence checklist, camera, inspection checklist, queue status; for carers and errand agents: today's visits and steps, check-in and check-out, plan items and readings, concern form, step receipts, handover. The role's grants decide which screens appear (ADR-19). Styling follows each platform's conventions (document 03) | Same screens |
| Capture | Native camera module on CameraX with the app's own preview and capture only. No `ACTION_GET_CONTENT`, no media read permissions, no share intent filters (FR-MOB-002, RUL-08) | Native camera module on AVFoundation (`AVCaptureSession`) with the app's own preview and capture only. No photo picker, no photo library permission, no document picker and no share extension for evidence (FR-MOB-002, RUL-08) |
| Signing | Native `EvidenceSigner`: ECDSA P-256 key in Android Keystore, StrongBox if present, else TEE | Native `EvidenceSigner`: ECDSA P-256 key created in the Secure Enclave, non-exportable, usable only while the device is unlocked (FR-MOB-004) |
| Attestation | Android key attestation certificate chain at registration; Play Integrity token at registration and on later checks (frequency `[TO VERIFY]`) | App Attest key and attestation object at registration; App Attest assertions on later checks |
| Storage | Local SQLite queue for items and cached assignments (op-sqlite with SQLCipher, or WatermelonDB over SQLite; choice by the R2 spike `[TO VERIFY]`). Files in app-private storage encrypted with AES-256-GCM under a Keystore-wrapped key (FR-MOB-009) | Same SQLite queue. Files in the app container under iOS Data Protection, also encrypted with AES-256-GCM under a key held in the Keychain for this device only (FR-MOB-009) |
| Background upload | WorkManager unique work with a network constraint and exponential back-off; survives app close and reboot (FR-MOB-005) | Background `URLSession` upload tasks from files, which iOS continues after the app is suspended or ended by the system; a background task resumes registration and completion calls when iOS allows (timing `[TO VERIFY]`). Whatever iOS has not sent resumes at the next launch. If the user force-quits the app, iOS stops its transfers until it is opened again; the queue screen says so (FR-MOB-005, TR-17) |
| Location | Fused or GNSS provider with accuracy; the mock provider flag is recorded | Core Location with accuracy; the "simulated by software" flag is recorded |
| Network | Certificate pinning to the CA set `[TO VERIFY]` in the network security configuration; shared generated API client | Certificate pinning through App Transport Security pinned domains; shared generated API client |
| Auth | JWT access token in memory; refresh token in Keystore-backed encrypted storage | JWT access token in memory; refresh token in the Keychain, this device only |

The queue, sync rules, manifest building and screens are TypeScript shared by both platforms. Only capture, signing, attestation, background transfer and key storage are native modules.

Download size under 30 MB and cold start under 3 seconds on a 2 GB Android phone and on the oldest supported iPhone (NFR-PERF-05): Hermes bytecode, no heavy SDKs, screens loaded lazily, R8 shrinking and app bundle splits on Android, app thinning on iOS. Start time and size are measured in CI on every release build (document 06).

### 8.2 Device keys and registration

1. On first sign-in Haily Field asks for a one-time challenge (`POST /v1/mobile/devices/challenge`).
2. On Android the app generates a P-256 key pair in the Keystore, non-exportable, with the challenge as attestation challenge, and requests a Play Integrity token bound to the challenge. On iOS the app generates a P-256 key pair in the Secure Enclave, creates an App Attest key and attests it with a hash of the challenge and the new public key, so the attestation covers the evidence signing key.
3. The app sends the platform, the public key and the attestation material to `POST /v1/mobile/devices`.
4. The server checks, on Android: the certificate chain to the Google attestation root, the challenge, the package name, the signing certificate digest and the key security level; and the Play Integrity verdict from Google's server: app recognised by Play, licensed through Play, and device integrity at the level set in `adm_setting` (`[TO VERIFY]`, TQ-25). On iOS: the attestation object to Apple's App Attest root, the challenge and key hash, the team and bundle ID, a counter of zero and the production environment.
5. **Store builds only.** Production accepts Haily Field registration only from builds installed from Google Play or the App Store. A side-loaded, re-signed or development build fails registration with `attestation-failed`. Phones without Google Play cannot install the app and so cannot register (TR-18). TestFlight and Play internal testing builds point at staging.
6. Android devices with only software keys (low-end phones, C-08) are allowed, but every item they sign gets a `software_key` flag for reviewer attention. Every supported iPhone has a Secure Enclave.
7. If Apple's or Google's attestation service cannot be reached, registration waits and retries; the app cannot sign evidence until registration succeeds. A later failed integrity check flags the device (`integrity_failed`) for a reviewer.
8. A device key is bound to one person. Revoking a device (lost phone, misconduct) stops new items; items already verified stay valid with their history.

### 8.3 Capture flow

1. User picks the milestone or task. The app shows the required evidence list from the synced schedule (FR-MOB-006).
2. The native camera module (CameraX on Android, AVFoundation on iOS) captures to app-private storage. The app compresses photos (long edge 2048 px, JPEG quality 80, assumption) and caps video (60 s, 720p, assumption) (FR-MOB-008). The original stays until the server confirms.
3. The app reads GNSS position and accuracy. It warns if the point is more than the configured distance from the plot boundary (FR-MOB-003). The user can still capture; the server flags it.
4. The app computes SHA-256 of the final file bytes, builds the manifest, and signs it.
5. The item is written to the local SQLite queue with state `captured` and the file is encrypted at rest. Both survive the app being closed, ended by iOS or Android, or the phone restarting (FR-MOB-005).

### 8.4 Signed evidence payload

The manifest is canonical JSON (RFC 8785, JSON Canonicalization Scheme). The signature is ECDSA P-256 with SHA-256 over the canonical bytes, DER-encoded and base64url.

```json
{
  "manifest": {
    "schema": "tenmina.evidence.v1",
    "client_item_id": "8d3e5c1a-4b2f-4f7e-9c1d-2e6b7a9f0c13",
    "device_id": "0192f3aa-0000-7000-8000-0000000000d1",
    "subject": { "type": "milestone", "id": "0192f3ff-0000-7000-8000-000000000010",
                 "requirement_key": "trench_depth_photo" },
    "media": { "type": "image/jpeg", "size_bytes": 412337,
               "sha256": "q1y4i2b0p3k8c6w0s9h1n3f7t5e2a4m6r8v0x2z4b6d8" },
    "captured_at_device": "2027-05-10T09:41:22.120Z",
    "elapsed_realtime_ms": 88123456,
    "last_server_time_sync": { "server": "2027-05-10T08:02:10Z", "offset_ms": -350 },
    "location": { "lat": 5.53412, "lng": -0.42571, "accuracy_m": 6.5,
                  "provider": "gps", "fix_time": "2027-05-10T09:41:20Z", "mock": false },
    "camera": { "lens": "back", "model": "SM-A045F", "platform": "android", "app_version": "1.4.0" },
    "previous_item_sha256": "Z2h0bWxwcmV2aXRlbWhhc2hleGFtcGxlMTIzNDU2Nzg"
  },
  "signature": "MEUCIQDv...base64url...",
  "signature_alg": "ES256"
}
```

`previous_item_sha256` chains items on the same device, so dropping or reordering items is detectable. Hashes in the example are placeholders. On iOS `platform` is `ios`, `model` is the hardware identifier (for example `iPhone12,8`) and `location.mock` is the "simulated by software" flag. The manifest format and signature are the same on both platforms.

### 8.5 Sync protocol

| Step | Call | Notes |
|---|---|---|
| 1. Pull | `GET /v1/mobile/sync?since=<token>` | Returns changed assignments, schedules, checklists, plot boundaries and buffers, revoked items. Delta token is opaque. |
| 2. Register item | `POST /v1/mobile/evidence` with the signed manifest | Server verifies signature now and returns a presigned URL. `client_item_id` makes the call idempotent. |
| 3. Upload | `PUT` to S3, multipart for video above 8 MB (assumption) | Resumable parts; S3 checks the SHA-256 checksum. |
| 4. Complete | `POST /v1/mobile/evidence/{id}/complete` | Server re-hashes, runs scan and fraud checks, returns `stored` or `rejected`. |
| 5. Delete local | On `stored` | Device deletes the original and the encrypted copy (FR-MOB-009). |
| 6. Submit | `POST /v1/mobile/submissions` | Only when all required items are `stored`. `client_submission_id` is the idempotency key. |

### 8.6 Conflict handling

- The server owns assignments and milestone state. The device never changes them; it only adds evidence and submissions.
- Evidence items are immutable once signed. There is nothing to merge.
- If the milestone state changed while the device was offline (returned, reassigned, frozen by dispute), the submission gets `409 state-conflict`. The app shows the reason. Stored evidence stays linked to the milestone and can be reused in the next submission if its requirement still applies.
- If an assignment is revoked, queued items still upload (they are evidence), but the server marks them `unassigned_capture` for review and they cannot be submitted.
- Clock: the server uses `received_at` as the authoritative time and compares it with the device time corrected by the last known offset.

### 8.7 Server verification and fraud checks (FR-MOB-011)

| Check | Rule (thresholds are assumptions, set in `adm_setting`) | Flag |
|---|---|---|
| Signature | Manifest signature valid for an active device key of the uploader | `bad_signature` (item rejected) |
| Hash | Recomputed SHA-256 equals manifest and S3 checksum | Item rejected |
| Position | Point outside the plot boundary plus buffer (default 50 m) or accuracy worse than 50 m | `outside_buffer` |
| Time gap | Corrected device time differs from server receipt in a way that cannot be explained by offline time; or capture is more than 7 days before upload | `time_gap` |
| Order | Capture time is before the previous milestone's pass time | `before_previous_pass` |
| Duplicate | Same SHA-256, or near-duplicate perceptual hash, seen on another project | `duplicate_hash` |
| Metadata | EXIF make and model differ from the registered device, or EXIF time differs from the manifest | `metadata_mismatch` |
| Mock location | Android reports a mock provider, or iOS reports a location simulated by software | `outside_buffer` with detail `mock` |
| Software key | Device key is not hardware-backed (Android only) | `software_key` |
| Integrity | A later Play Integrity or App Attest check fails, or the App Attest counter does not increase | `integrity_failed` |

Flagged items go to the reviewer queue before an inspection is scheduled. Clearing or upholding a flag is audited. An upheld flag for work not done triggers FR-BLD-010.

### 8.8 Carers and errand agents (FR-MOB-010, FR-MOB-012, FR-CARE-003, FR-CARE-006, FR-TSK-003)

| Step | Design |
|---|---|
| Sync | `GET /v1/mobile/sync` returns the carer's visits for the next 7 days (assumption) with the registered address point, radius, plan items and what each item needs (photo, reading, tick), and the agent's errand steps with their checklist. No other client data is sent to the device. |
| Check-in | The carer taps "I am here". The app reads position and accuracy, builds a signed manifest of kind `checkin` (8.4, with `subject.type` `care_visit`), queues it offline and uploads it. The server computes the distance to the registered address and sets `within_radius`. Outside the radius is allowed but flagged (`outside_address_radius`), so a visit at a hospital instead of the house is reviewed, not blocked. |
| Plan items | Each item is a form row: tick, reading (for example blood pressure as two integers), or a photo through the in-app camera only (RUL-08). Items are signed and chained like evidence. |
| Check-out | Same as check-in with kind `checkout`. The server rejects a check-out without a check-in and flags `checkout_too_soon` when the visit lasted less than the plan's minimum (assumption, `adm_setting`). Check-out triggers the family confirmation message (ADR-20). The app shows "Waiting for the family to confirm" and never the code. |
| Concerns | A concern form (kind, severity, free text) is encrypted on the device like evidence and sent on the next sync; `urgent` sends immediately when online and shows the Haily emergency number when offline. The carer sees only that it was received. |
| Errand steps | Each step shows its description, the acknowledgement or receipt it needs, and whether its official fee has been paid by the bank to the agency. From R2 the agent captures documents through the in-app camera or the app's own document scan only (RUL-08); the server marks provenance. The result document and the handover record (signature on screen or photo) are evidence items. |
| Minimisation | Between check-in and check-out the app does not track location (NFR-PRIV-02). The carer sees the family member's first name, the address and the plan items, nothing else. Data on the device is deleted after the server confirms receipt (FR-MOB-009). |
| My pay | From R2, Haily Field shows each field professional's own jobs, payables, expense claims and statements through `/v1/me/pro/*` (FR-PRO-002, FR-PRO-004, FR-PRO-007). A receipt for a claim is captured with the in-app camera and sent as a signed evidence item, so a gallery image cannot be claimed. Earnings never show a verdict or outcome next to an amount (RUL-26). Carers are not on PRO: they are paid from the client's held funds for confirmed visits (FR-CARE-004). |
| Safety | The carer can tap a safety button that logs a `safety.incident` row (FR-CASE-010 path) and calls the Haily duty phone. Carers are assigned to no address flagged as unsafe without a risk screen (principle 7 in 01 B2). The carer's own phone number is never shown to the family; contact runs through Haily (RUL-17 by analogy). Haily's duty of care and the carer's own cover are open (01 Q-22). |

### 8.9 Client app, Haily (FR-APP-001 to FR-APP-006)

| Area | Design |
|---|---|
| Scope | The client features of the portal (FR-APP-001): home dashboard, orders, case tracking, reports and the fingerprint check, escrow and invoice approvals, statements, messages and settings. It calls the same `/v1` endpoints with the same rules; the app holds no business rules of its own. Tabs follow the portal: Home, Property, Family, Projects, Account (document 03). Family members and tenants see only what their grants allow. |
| Code | Same codebase as Haily Field (ADR-22): shared API client, types, validation, design tokens and translation files. The client app has no evidence signing keys and no camera-only rule: client document uploads (invoices, identity documents) are not field evidence under RUL-08 and may come from files or the camera. |
| Sign-in | As on the portal (FR-ACC-002), then a mobile JWT with a rotating refresh token (10.3). The refresh token is kept in the Keychain or Keystore-backed storage. |
| Biometric approvals | Face ID, Touch ID or Android BiometricPrompt with a strong biometric releases this phone's approval key (FR-APP-003, FR-ACC-014). After the press and hold the app asks for the biometric, signs the server's one-time challenge and steps up; the approval is then sent and recorded with `mfa_method = 'device_biometric'`. Offered once after sign-in ("Use Face ID for approvals", "fingerprint" on Android); turned on with one code, the authenticator's or for a client without one an SMS code (FR-ACC-015); managed in Account (this phone, other phones, remove). A new face or finger enrolled on the phone invalidates the key in store builds, so the app falls back to the code and offers to turn it on again. No biometric, not set up, a revoked key or three cancelled prompts fall back to the code: "Send me a code" and the six boxes for an SMS client, the authenticator's six boxes otherwise; while SMS approvals are paused the screen says why and until when. Unlocking the app with a biometric alone is never the second factor (10.3, I-31). |
| Push | The app asks for notification permission only after explaining why (document 03), then registers its token at `POST /v1/me/push-devices` (`ntf_push_device`). NTF treats push as one more channel under the user's preferences. worker-integrations sends through APNs (token-based key) and FCM (HTTP v1). Push text follows FR-NTF-004's limits: no report content, no amounts above the threshold, no third-party personal data; the default text is generic ("You have a request to review") and the details load after unlock (FR-APP-002, I-30). Tokens the provider reports invalid are revoked. |
| Deep links | Universal Links on iOS and App Links on Android on the portal domain (`[TO VERIFY]`), for example `/cases/{id}` and `/approvals/{id}`. If the app is installed the link opens it; otherwise the portal. Links carry IDs only. The app checks the session and permissions before showing anything, and opening an approval link never approves. |
| Fees | FR-APP-005. `app_fee_payment_mode` per country and platform. `in_app_provider`: the payment provider's mobile checkout for Haily's own fees, through PAY, whose `purpose` is limited to fee types (ADR-03). `web` (kept for the portal): the app still pays inside the app, through the provider's hosted checkout in a sheet. Since 17 November 2026 the default is `in_app_provider` (`docs/decisions/2026-11-17-in-app-everything.md`); Q-23 and AS-14 stay to be confirmed by the lawyer. No store in-app purchase is used. Escrow, held funds, construction and project money are never paid in the app: the app shows only the bank's payment instructions from the escrow partner's record. |
| Account deletion | FR-APP-004, in both apps. Account, then "Delete my account". The app calls `GET /v1/me/deletion-requests/preview` and shows what will be deleted, what is kept, why and until when (from `dpr_retention_rule` and any `dpr_legal_hold`: for example released reports, escrow records and the audit log). The user confirms, with MFA step-up where they have MFA, and the app calls `POST /v1/me/deletion-requests`, which creates a `dpr_request` of type deletion with source `app`. Sign-in, sessions, push tokens and, in Haily Field, device keys are revoked at once. Personal data is then deleted or anonymised by the retention sweep (6.10), except what retention or a hold keeps. If money is still held or an escrow is open, the app says the account closes to new orders now and deletion completes when those close; Haily contacts the client to complete or cancel each under its terms (I-29). Evidence a field user signed stays under Object Lock as part of the case record. |
| Minimum version | FR-APP-006, in both apps (8.10). |

### 8.10 Store distribution, minimum version and store rules (IF-12, NFR-STORE-01, NFR-STORE-02)

| Area | Design |
|---|---|
| Identities | Two apps, each with its own bundle ID and application ID (for example `com.haily.client` and `com.haily.field`, `[TO VERIFY]`), under organisation accounts in Haily's name on the Apple Developer Program and Google Play Console (IF-12). |
| Builds and release | CI builds both apps for both platforms, signs them and sends them to TestFlight and Play internal testing, then to store review, App Store phased release and Play staged rollout. Pipeline, key custody and store review lead time are in document 06. |
| Minimum version | At start, and on return to the foreground after 24 hours (assumption), the app calls `GET /v1/app-config`. Every API call also carries the `Tenmina-App` header. If the version is below `min_app_version` for its app and platform, the server answers `426 app-version-unsupported` and the app shows "Update required" with a store link. In Haily Field, queued evidence stays encrypted on the phone; the queue database is migrated forward on update and never wiped. Evidence registration and upload keep accepting items whose signed capture time is before the minimum was raised, for 30 days after the raise (`[TO VERIFY]`, document 06 section 3.5), so an update never loses evidence (FR-APP-006, FR-MOB-005). Items captured more than 7 days before upload still get the time-gap flag in 8.7. New capture waits for the update. |
| Over-the-air updates | JavaScript-only updates may be delivered over the air for fixes that change no native code, stay within both stores' rules and do not change money, approval, evidence or signing logic. Those changes ship only as a store release. Tool and policy in document 06 (`[TO VERIFY]`, TQ-23). |
| Privacy disclosures | Apple privacy labels and the Play Data safety form for each app are generated from `dpr_data_catalogue`: each field an app collects or sends maps to a store data category and purpose. A CI check fails when a field the app collects has no mapping, or when the generated disclosure differs from the last submitted one without review (NFR-STORE-01, NFR-PRIV-02). Third-party SDKs in the apps (crash reporting) are included. The iOS privacy manifest lists required-reason APIs. |
| Permissions | Haily Field: camera, location while in use, notifications. No photo library, no background location, no contacts. Haily: notifications, camera for document scans, Face ID. Purpose texts in plain English (document 03). |
| Store rules on money | Fees are for real-world services and use the payment provider or the web, not in-app purchase (FR-APP-005, AS-14, Q-23). The Play financial features declaration and Apple review notes state that Haily holds no client money and name the licensed bank in each country (Q-24, C-01). |
| Review access | Store reviewers get a demo account in production with sample data only, no real money and no real personal data, enabled only while a submission is in review `[TO VERIFY]` whether the stores accept a separate review environment instead. |
| OS support | Android 8.0 and iOS 15 at launch (01 C3, `[TO VERIFY]`). Every six months the share of active users per OS version in each launch country is checked; the minimum moves only while at least 95% stay supported (NFR-STORE-02). |

---

## 9. Integration designs

Each integration has a port in the owning module and adapters chosen per partner in ADM (ADR-10). All outbound calls run in `worker-integrations` with timeouts, retries with jitter and a circuit breaker. All inbound calls are verified, deduplicated and logged.

| ID | Port (owner) | Primary adapter | Fallback adapters | Failure handling | Release |
|---|---|---|---|---|---|
| IF-01 Escrow bank | `BankGateway` (ESC) | `manual`: case manager enters deposit and release confirmations with the bank's document attached; instruction sent as KMS-signed PDF by secure email or bank portal | `file`: daily statement (CSV or MT940 `[TO VERIFY]`) by SFTP; `api`: bank status and instruction API `[TO VERIFY]` | Dispatch retried 3 times, then an alert and manual send. No release state is set without a bank confirmation. Statement lines that do not match go to an unmatched queue. Every deposit confirmation must carry the source account; one that does not is recorded with `source_account_known` false (FR-ESC-017, TQ-31). Every confirmation and statement line must carry the escrow's virtual account number or reference; a line without it is unmatched and never counts towards confirmed funds. The bank reports each escrow's figure daily, by statement per virtual account, a position file or API `[TO VERIFY]`; in R1 manual mode a staff member enters it with proof and a second checks it (RUL-34, FR-ESC-019, Q-29, TQ-15). | R1 manual; R2 file or API |
| IF-02 Payment provider | `FeeGateway` (PAY) | Paystack hosted checkout for cards and Ghana mobile money `[TO VERIFY]` | Bank transfer recorded offline with proof (FR-ORD-004) | Webhook missed: reconcile job verifies pending transactions every 15 min and daily settlement check. Provider outage: portal offers bank transfer. | R1 |
| IF-03 Identity checks | `IdentityVerifier` (ACC) for clients; `NationalIdVerifier` (ACC) for parties and payees (9.4) | Clients: Smile ID for Ghana Card and passports `[TO VERIFY]`. Parties and payees: the national identity system through an approved channel; in Ghana, the National Identification Authority's verification platform, directly or through a licensed provider `[TO VERIFY]` (TQ-32) | Clients: manual document check by staff with the document stored as evidence. Parties and payees: `staff_portal`, a named staff member runs the check on the same official platform and records its reference; never a document check (RUL-31) | Timeout: check stays pending; staff queue after 24 h. For parties and payees the dependent step pauses: no report release, payee verification or payee change until a result arrives. Images sent only over TLS; biometric fields dropped before storage; provider data location recorded. | R1 |
| IF-04 Map layers | `LayerSource` (GEO) | Admin upload of GeoJSON, Shapefile or GeoPackage, validated and versioned | Staff digitise from paper maps (AS-06) | Invalid geometry rejected with a report. Layer version recorded on every result. | R1 |
| IF-05 Satellite imagery | `ImagerySource` (GEO) | Sentinel-2 through a public catalogue `[TO VERIFY]` | Commercial high-resolution provider `[TO VERIFY]`; manual screenshot with source noted | Cloud cover too high: retry with the next scene; report notes the image date. | R1 images; R2 monitoring |
| IF-06 Ghana Post GPS | `AddressResolver` (GEO) | Official service where access is allowed `[TO VERIFY]` | Surveyor coordinates; manual entry | Unavailable: field optional, case continues. | R1 |
| IF-07 Messaging | `Channel` per channel (NTF) | Amazon SES email; Hubtel or Twilio SMS; WhatsApp Business Platform (Meta Cloud API) with approved templates `[TO VERIFY]` | Next channel in the user's preference order; in-portal notice always | Delivery status stored (FR-NTF-005). Content policy blocks report contents, large amounts and third-party personal data in SMS and WhatsApp (FR-NTF-004). | R1 |
| IF-08 Partner API | Partner API (PTR) | `/partner/v1` with OAuth 2.0 client credentials and webhooks | None needed; partners can also receive a signed PDF with consent | Rate limits and quotas per client; usage metered; failing webhooks paused. | R2 |
| IF-09 Lands Commission | `LandsSearch` (CASE) | `online_portal`: Haily staff submit the search on the Lands Commission online portal from Haily's own account and download the result there (RUL-30, 9.5) | `registry_office`: where a region has no remote channel, the search is lodged in Haily's name and a staff member confirms the result with the registry before use; `api` only if offered, none known `[TO VERIFY]` | Portal down: the task waits and the client is told; no runner's copy is used instead. Overdue search raises task alert and client status message. | All releases |
| IF-10 Institutions | `InstitutionChannel` (FEE) | `manual`: the client or the institution contact uploads the invoice; the case manager or contact uploads the receipt; the bank's payment carries the invoice reference | `portal`: the institution contact signs in to the portal to submit invoices and receipts (R2); `file`: a periodic fee list and receipt file by SFTP or email for large schools and hospitals (format per institution `[TO VERIFY]`, Q-16); `api` only where an institution offers one `[TO VERIFY]` | Invoice reference not recognised by the institution: payment is not instructed until the contact confirms. Receipt not returned within `receipt_target_days`: chase job, then a runner collects it. Institution cannot take a transfer: marked not eligible for direct payment and the client told plainly; no cash route (FR-FEE-006). | R1 manual; R2 portal or file |
| IF-11 Insurer partners | `InsurerGateway` (INS) | `manual`: application PDF sent to the insurer's named contact by secure email; policy document and claim outcome uploaded by staff or the insurer partner user in the portal | `file`: application and policy batch files per insurer `[TO VERIFY]` (Q-17); `api` where offered | Insurer silent: application stays `submitted` with reminders; the client is told. Premium route per FR-INS-002, chosen per insurer: the client pays the insurer directly, or the bank pays the insurer from money held for that purpose; never Haily (RUL-25). Claims: Haily records the insurer's status only. | R2 |
| IF-14 Reference rate and rate comparison | `RateSource` (ESC) | `api` or `file` per source: a published reference rate and each provider's published rate, fees and delivered amount for the comparison bands; sources `[TO VERIFY]` (TQ-37) | `manual`: a staff member enters the rate from the source's page or document with a screenshot as proof, checked by a second person | A source stale after hourly retries leaves that day's run `partial` or `failed`; no "best rate" statement; quotes refuse a stale reference rate. Every response hashed and kept (6.17). | R1 |
| IF-15 Licensed money transfer partners | `TransferPartner` (ESC) | `manual`: the partner's published rate, fees, limits and delivered amount entered daily, and its delivery into the escrow's local-currency virtual account confirmed through IF-01 like any deposit | `api` where a partner offers quotes and delivery status `[TO VERIFY]` (TQ-38) | Money counts only when the bank confirms it under the escrow's virtual account (RUL-34); a delivery without the reference stays unmatched. The bank's credit may name only the partner, so `source_account_known` is false and a refund takes the RUL-29 exception path. Delivered less than quoted: alert and claim (RB-48). | R1 |

### 9.1 Release instruction format (IF-01)

- Content: escrow reference, bank reference, payee and their bank details from the bank's own records, amount and currency, holdback, conditions closed with evidence references, the two approvers' names and times, and the instruction ID.
- Form: a PDF for people and a structured file for systems (format agreed with the bank, `[TO VERIFY]`).
- Integrity: SHA-256 of the document, signed with a KMS asymmetric key (ECC NIST P-256) held only by the dispatch task's IAM role. The bank receives the public key in advance. Who signs on the bank side is open (Q-01, TQ-02).
- Payee: the instruction names the payee's account exactly as `esc_payee` holds it from the bank's own record, with the payee kind, the account version and the subject reference (invoice, visit batch, errand step, repair, vendor payment). Every instruction is a bank transfer to that account. There is no cash instruction type (FR-FEE-006).
- Source of funds: the instruction names the programme escrow account and the escrow's virtual account number or reference, and asks the bank to pay only from that escrow's money in it (RUL-34). The amount never exceeds the escrow's confirmed funds (6.5).
- Timing: the instruction is sent the working day the last approval is recorded and asks for payment with no later value date. No waiting period is added by Haily (RUL-33). The bank's cut-off times and payment times per route are TQ-35.
- Held-back share: a main release with a held-back share states the amount left in escrow and the condition that releases it (FR-ESC-020).
- Conversion: a `conversion` instruction names the escrow's two virtual accounts, the amount and currency to convert, the programme rate reference and the client's accepted quote (rate, margin, fees, expected amount), and asks the bank to report the rate and fees it applied. It pays no one (RUL-35, RUL-36, FR-ESC-023).
- Refund: a cancellation refund names the deposit it returns (bank reference and date) and its source account exactly as the bank's confirmation gave it, or, under a RUL-29 exception, the client's own account from the applied `refund_destination` change. The instruction states which, so the bank can check it against its own deposit record (FR-ESC-017, TQ-34).

### 9.2 Bank account name verification (RUL-22, RUL-24, FR-ESC-015)

| Source | When | How it feeds `esc_payee` and `acc_bank_account` |
|---|---|---|
| Bank letter | R1, and later for any account the bank's name check does not cover | The payee or owner provides a letter from their bank stating the account name. Staff enter the name exactly as printed with source `bank_letter`; the letter is evidence. A second staff member checks it (FR-ESC-015, FR-ADM-003). |
| Bank's name check | Wherever the partner bank offers it `[TO VERIFY]` (TQ-14) | The `BankGateway` port gains `lookup_account_name(bank, number)`; the returned name is stored with source `bank_name_check` and its raw response hash. It is the first source under FR-ESC-015 and replaces the letter for accounts it covers. |
| Statement line | Rent destination only | Not a name source. The first rent line received into the owner's account under the mandate confirms the account is live. |
| Payee change | Every `new_account` or `refund_destination` change (RUL-28, RUL-29) | A fresh check from one of the two sources above, made for that change. An earlier letter or name check is never reused, and an account number or name sent by message, email or call is never entered. |

Normalisation for `name_match`: upper case, remove punctuation and double spaces, remove the suffixes LTD, LIMITED, PLC, CO, COMPANY, ENTERPRISE(S) and honorifics for individuals `[TO VERIFY]` with the bank's own conventions. The rule is a pure function with tests in document 05. No user, including an administrator, can override a mismatch (FR-ESC-015); a real difference is fixed only by new evidence from one of the two sources.

### 9.3 Statement access for the owner's rent account (FR-PMG-003, RUL-24)

The rent account belongs to the owner, not to Haily. Haily reads only the bank's statement lines for that account, and only under the owner's written mandate allowing the bank to share them (`pmg_statement_mandate`, FR-PMG-003). Lines for any other account are refused at import. Adapters: `file` (the bank sends the owner's account statement for that account by SFTP, same format as IF-01), `api` where the bank offers third-party read access `[TO VERIFY]`, and `manual` (the owner uploads the bank's statement for that account; a case manager matches it with the owner's confirmation). Lines are stored in `esc_statement_line` with account kind `owner_rent` and are visible to the owner and case managers only. Whether the bank will share a customer's statement with Haily under a mandate is open (TQ-17).

### 9.4 National identity checks for parties and payees (IF-03, RUL-31, FR-ACC-013)

| Topic | Design |
|---|---|
| Who | Every seller, grantor, consenting party and signatory recorded in `case_party`, every individual payee and the person who signs for an organisation payee (6.11), and the client under a RUL-29 refund exception |
| Channel | The national identity system through an approved channel, chosen per country in `adm_partner` (kind `identity`). In Ghana, the National Identification Authority's verification platform, directly or through a licensed provider; access terms `[TO VERIFY]` (TQ-32). A new country adds its own adapter (ADR-10) |
| Input | The identity number and the name on the deal documents, typed by staff from the party in person or from the deed. Never a photocopy, scan or photo of a card: no endpoint accepts one for this check |
| Output kept | Result (`match`, `no_match`, `not_found`), the system's reference, the time and a hash of the raw response. The returned name is compared and discarded. Photos, fingerprints, face data and any other biometric field are dropped by the adapter before storage |
| Service down | Result `unavailable`; the retry job runs every 15 minutes; after 24 hours (assumption) a staff queue item and a client status message. The report, payee verification or payee change waits. There is no manual fallback that skips the official system; the `staff_portal` adapter is the same system used by a named staff member |
| Effect | Report release blocked while any party check is missing, pending or unavailable; a `no_match` or `not_found` makes the identity findings red (I-45). Payee verification and payee changes blocked until `match`. The same identity number on two sides of one deal raises a reviewer item |

### 9.5 Official searches through the registry's channel (IF-09, RUL-30, FR-CASE-016)

| Topic | Design |
|---|---|
| Account | Haily holds its own account on the registry's online portal (in Ghana, the Lands Commission). It is an `adm_partner` of kind `registry`; its credentials sit in Secrets Manager and are used only by named staff (10.5). A runner never holds or uses it |
| Submit | A case manager or reviewer submits the search on the portal and records it with `POST /v1/cases/{id}/search-requests`: channel, account reference, registry reference and time |
| Receive | The same staff group downloads the result from the portal, or receives it from the client service unit addressed to Haily, and attaches it with `/results`. It becomes evidence of kind `official_search_result`, which only staff can link (6.6) |
| No remote channel | The search is lodged in Haily's name at the registry office. Whoever carries the papers, the result counts only after a staff member confirms it with the registry and records the officer's name and post (`/confirmations`) |
| Copies from others | A copy from a runner, seller, agent or client is stored as `search_copy_unverified`. It never closes a search task. If it differs from the registry's result, a fraud review opens |
| Fresh searches | FR-CASE-014 fresh searches use the same record, so a fresh-search case cannot complete, and the RUL-07 blocker in 6.5 cannot pass, without a usable search request |

### 9.6 Exchange rates and transfer partners (IF-14, IF-15, RUL-35, FR-ESC-021, FR-ESC-024)

| Topic | Design |
|---|---|
| Reference rate | One published reference rate per pair, from the source the bank's programme agreement names (`esc_programme_rate.reference_source_id`); a second configured source is collected too, and a difference between them above `[TO VERIFY]`% is an alert, not a silent switch. Which source is open (TQ-37) |
| Programme rate | The bank's written margin over the reference rate per pair and amount band, recorded with the agreement and a second administrator (Q-33). It never changes from a message or a call: a new rate is a new row |
| Providers | At least `[3, TO VERIFY]` providers besides the bank per corridor, chosen by two administrators in `fx_comparison_providers`. The comparison uses each provider's delivered amount for the band's send amount after its fees, as it publishes them. Collection respects each source's terms of use (TQ-37) |
| Transfer partners | Licensed partners approved in `adm_partner` with licence evidence, corridors, limits and source-of-funds checks (Q-33). They deliver local currency to the escrow's local-currency virtual account with its reference. Haily never receives the money and passes partners only the escrow's account and reference, not the client's other data, unless the client sends it themselves |
| What the client sees | For each route: the reference rate and its source and time, the rate offered, the margin as a percentage, every fee, any limits, any payment from the partner to Haily, and the local amount delivered. "Best rate" only from a complete comparison run of the same day (6.17) |
| Country | Sources, providers, partners, corridors and bands are configuration per country. Nothing names the cedi in code; Ghana's configuration sets it (I-50) |

---

## 10. Security architecture

### 10.1 Key assets

| Asset | Why it matters |
|---|---|
| Escrow release instruction | A false instruction moves a client's money to the wrong person |
| Evidence | Fake or altered evidence releases money for work not done |
| Reports | A forged or altered report misleads a buyer or a bank |
| Personal data | Identity documents, consent videos, contact details (Act 843) |
| Audit log | The record that proves who did what |
| Safety log | Names people who may be dangerous or at risk (RUL-17) |
| Payee registry | A wrong or altered payee record sends a client's money to the wrong account (RUL-22) |
| Family and health data | Addresses of elderly parents, visit times, readings, concerns and insurance applications; special category under Act 843 |
| Confirmation codes | A code in the wrong hands pays a carer for a visit that did not happen (RUL-23) |
| Operating account and payment runs | A false or altered bulk payment file pays Haily's money to the wrong person; any link to client money would breach RUL-27 |
| App signing keys and store accounts | A stolen signing key or store account could ship a fake Haily or Haily Field update that steals sign-ins or signs false evidence (IF-12) |
| Payee lock and deposit source accounts | A changed account or refund destination sends a client's money to a fraudster even when every approval is genuine (RUL-28, RUL-29) |
| Official search results and identity checks | A forged search or an impostor seller makes a red plot look green (RUL-30, RUL-31) |
| Registry account | Haily's account on the registry portal; whoever holds it can submit and download searches in Haily's name |

### 10.2 Threat model (STRIDE)

| Asset | Threat | Example | Main controls | Traces |
|---|---|---|---|---|
| Release | Spoofing | Attacker takes over an approver's account | Mandatory MFA, WebAuthn preferred for approvers, step-up within 5 min, new-device alerts | FR-ACC-003, FR-ESC-007 |
| Release | Tampering | Payee details changed after approval | Payee details read from the bank's record; instruction hashed and KMS-signed; any change voids approvals | FR-ESC-008 |
| Release | Repudiation | Approver denies approving | Named approvals with MFA method and time in `core_approval`, hash-chained audit | RUL-05, FR-AUD-004 |
| Release | Information disclosure | Bank details leaked by SMS | Content policy on SMS and WhatsApp | FR-NTF-004 |
| Release | Denial of service | Bank channel down at release time | Manual adapter, retry, alert; escrow stays at release approved | IF-01 |
| Release | Elevation of privilege | Case manager approves own instruction; admin grants self release rights | DB rejects preparer as approver; grants of release rights need two administrators and are audited | RUL-05, C2 |
| Evidence | Spoofing | Photos from another site or phone gallery | Camera-only capture, device key, position and metadata checks | RUL-08, FR-MOB-011 |
| Evidence | Tampering | File swapped after upload | SHA-256 at device and server, S3 checksum, Object Lock, integrity sampling | BR-06, FR-EVD-002 |
| Evidence | Repudiation | Contractor denies submitting | Signature by a key bound to the contractor's device | FR-MOB-004 |
| Evidence | Information disclosure | Public bucket or guessable links | Private buckets, 15-min signed links, CloudFront signed URLs for previews | FR-EVD-003 |
| Evidence | Denial of service | Huge or malicious uploads | Size limits in presigned policy, malware scan, quarantine prefix | FR-EVD-005 |
| Reports | Spoofing | Fake PDF presented as Haily's | Public hash check page; reference lookup | FR-RPT-008 |
| Reports | Tampering | Released report edited | Released rows frozen by trigger; corrections create a new version | FR-RPT-010 |
| Reports | Elevation of privilege | Unlicensed person signs a section | Licence check trigger, MFA on signing | RUL-20 |
| PII | Information disclosure | Professional browses unassigned cases | Object-level permissions by assignment; queries scoped; tests per role | FR-ACC-007 |
| PII | Information disclosure | Database snapshot stolen | KMS encryption at rest plus field-level encryption for sensitive fields | NFR-SEC-01 |
| PII | Tampering | Data changed through mass-assignment | Explicit serializer fields; write permissions per field | NFR-SEC-05 |
| PII | Information disclosure | Bulk export by one insider | Two-person approval; export logged and watermarked | FR-DPR-005 |
| Audit log | Tampering | DBA edits audit rows | Owner role separation, no UPDATE or DELETE, hash chain, hourly anchors to Object Lock | FR-AUD-002, FR-AUD-004 |
| Audit log | Repudiation | Actions without an audit row | Audit written in the same transaction as the change; CI test checks every state service writes one | FR-AUD-001 |
| Safety log | Information disclosure | Incident reveals a threatened witness | Separate schema, role and KMS key; no analytics, search or export access | RUL-17, FR-CASE-010 |
| Partner API | Spoofing and disclosure | Partner queries without client consent; enumeration of plots | OAuth scopes, consent check at read time, rate limits, `ambiguous` answer on multiple matches | RUL-16, FR-PTR-002 |
| Payee | Tampering | Institution or supplier bank details changed to an attacker's account | Two-person verification of every payee; name match against the bank's own record; any account change only through the payee change flow with a cooling-off (ADR-24), withdrawing open approvals; change alerts; instructions carry the payee exactly as verified | RUL-22, RUL-28, FR-ESC-015, FR-ADM-003 |
| Payee | Spoofing | A relative or the client's representative registered as a "supplier" | `esc.payee_not_relative()` checks family members and representative grants; identity and registration evidence; reviewer check on individuals | RUL-22, RUL-21 |
| Payee | Spoofing | Fake invoice from a look-alike institution | Invoice checked against a verified institution and its reference format; institution contact confirms where the channel exists; duplicate reference blocked | FR-FEE-002 |
| Confirmation | Spoofing | Carer obtains the family member's code and confirms their own visit | Code sent only to the family member's registered channel, never shown in the carer app; code hashed; 5 tries; confirmer must be a named family member who is not the carer; visits confirmed by staff call are sampled | RUL-23, ADR-20 |
| Confirmation | Repudiation | Family denies confirming | Confirmation records channel, message ID, method, time and the family member; one-tap links are single use; codes lock after 5 wrong attempts; a call confirmation is checked by a second staff member; a visit unconfirmed after 72 hours goes to a reviewer | FR-CARE-004 |
| Rent | Tampering | Rent destination changed to a third party's account | `acc_bank_account` holder must be the owner; two-person verification; change resets verification and alerts the owner on every channel | RUL-24, FR-PMG-002 |
| Institution payment | Elevation and theft | Staff or a runner tries to route an institution payment through a person or as cash | No cash instruction type exists; `esc.payee_not_staff` stops a runner or staff member becoming a payee; an institution that cannot take a transfer is marked not eligible; runner tasks carry no amount | FR-FEE-006, RUL-22 |
| Family and health data | Information disclosure | Carer or staff browses addresses and readings of people they do not serve | Grants scoped to care plan; carer app receives only assigned visits; concerns and readings under the health and care KMS key; no analytics or search over them; every read of a concern audited | FR-ACC-007, NFR-PRIV-02 |
| Family and health data | Information disclosure | Insurance application data kept or exposed | Pass-through with field-level encryption; retained only until the insurer confirms receipt plus `[TO VERIFY]` days; never in SMS or WhatsApp | FR-INS-002, FR-NTF-004 |
| Carer safety | Physical harm | Carer sent to an unsafe address or threatened by a household | Risk screen on first visit to a new address; safety button in the app; incident log isolated; carer's number hidden from the family | RUL-17, FR-CASE-010 |
| Tenant | Information disclosure | Tenant sees the owner's details or other properties | Tenant grant scoped to one tenancy; selectors filter by scope | FR-ACC-007 |
| App distribution | Spoofing | Side-loaded, re-signed or emulated Haily Field used to create false evidence | Store builds only: Android key attestation of package and signing digest, Play Integrity app and licence verdicts, App Attest in production; signing key bound to the device and person (8.2) | FR-MOB-004, RUL-08, NFR-STORE-01 |
| App distribution | Tampering | Attacker with store account access publishes a malicious update | Organisation accounts in Haily's name; two-person access with hardware security keys; Play App Signing with a separate upload key; phased and staged releases; halt runbook (document 06) | IF-12, C-14 |
| Client app | Spoofing | Someone with an unlocked phone approves a release | Every approval needs a fresh step-up: the code, or the approval key released only by the owner's biometric and checked against a one-time challenge | FR-APP-003, FR-ACC-003, FR-ACC-014 |
| Client app | Spoofing | Someone with the password enrols their own phone's approval key | Enrolment needs the authenticator code; the person is told on two channels; Account lists every phone; a password reset revokes all keys | FR-ACC-014 |
| Client app | Tampering | A signed step-up is captured and replayed | The challenge is random, bound to the person, expires in 2 minutes and is spent on first use, also in the database | FR-ACC-014 |
| Push | Information disclosure | Lock-screen notification shows an amount, a report finding or a family member's details | Generic push text; details load after unlock; FR-NTF-004 limits applied to push | FR-APP-002, FR-NTF-004 |
| Account deletion | Repudiation and loss | A user deletes their account while an escrow is open, or deletion removes records the law requires | Preview of what is kept and why; legal holds and retention classes respected; open money matters closed under their terms before deletion completes | FR-APP-004, FR-DPR-004 |
| Professional pay | Tampering | Rate tampering: an administrator raises a rate, back-dates a card, or links pay to the verdict | Rate cards versioned and immutable once approved; a second administrator for every version (`pro_rate_card_change`); the rate is taken from the card in force at assignment; no column or scope key can hold a result (`pro_scope` seeded by migration, CI test); a rate card change in production alerts (document 06) | FR-PRO-001, FR-PRO-003, RUL-26 |
| Professional pay | Spoofing | Fake expense claim: a reused receipt, a gallery photo, an inflated amount, or a claim for a case not worked | Receipt hash unique across claims; in-app camera capture from R2; claim tied to an assigned case, project or errand; over the limit or without a receipt needs a second staff approval; the approver is never the claimant; unusual claim volume alerts. Travel without a receipt is never an amount typed: the allowance comes from the fare table, needs a signed site check-in and is measured from the last check-in; a base change is checked by staff; FR-PRO-013 flags hold outliers out of the run | FR-PRO-004, FR-PRO-011, FR-PRO-013, RUL-38 |
| Professional pay | Tampering | Duplicate payable for the same work: a replayed event, a second signer, or a re-run after a failed line | One payable per work kind, work reference and period (unique index); a payable sits in one line at a time; a failed line returns its payables, never copies them; confirmation import matches by line | FR-PRO-002, FR-PRO-009 |
| Professional pay | Elevation and theft | Paying a non-verified account: a professional's account swapped to a relative's or a staff member's, or a line edited after approval | The payee must be the agreement's verified `contracted_professional` record with a matched name, checked at approval and again at file build; any payee change resets verification (6.11); a line change withdraws the run's approval; the file hash is stored and shown at upload | FR-PRO-006, RUL-22 |
| Professional pay | Elevation of privilege | A preparer approves their own run, or a professional approves a run that pays them | CHECK `approved_by <> prepared_by`; `core.approval_not_preparer`; payment rights never granted with a contracted role (`acc.no_money_roles`) | FR-PRO-005 |
| Professional pay and escrow | Elevation and theft | Paying a professional from escrow or held funds, or using client money to cover a payment run | No release subject maps to `contracted_professional`; runs debit only an operating account distinct from every escrow account; no foreign key or import between PRO and escrow tables; hourly invariant check | RUL-27, FR-PRO-006 |
| Payee | Tampering | Payment diversion by changed bank details: a message, email or call says the seller or an institution has a new account, or an insider edits the account before a release | No endpoint or field takes bank details from a message; account columns writable only by `esc.apply_payee_change()`; fresh national identity and account-name checks; client approval first, then two staff with release rights; second-channel notice with a stop link; cooling-off before any release; release trigger checks the locked account version (`esc_escrow_payee`) and `cooling_off_until` | RUL-28, FR-ESC-016 |
| Refund | Elevation and theft | Refund redirection: on cancellation someone asks for the refund to "a new account", or takes over the client's sign-in and does so | Refund instruction names the deposit and goes to its source account from the bank's confirmation; another account only if in the client's own name, after a fresh identity check of the client, client approval, two staff and the cooling-off; fee refunds only to the original payment method through the provider | RUL-29, FR-ESC-017, FR-PAY-008 |
| Escrow funds | Elevation and theft | One client's money pays another's release or refund in the shared programme escrow account: a wrong virtual account reference, a deposit matched to the wrong escrow, or an instruction larger than the escrow holds | Each escrow has its own virtual account number or reference; bank events count only when matched by it; the release trigger refuses any amount above the escrow's confirmed funds less other live instructions; the bank's daily figure per escrow is reconciled and a mismatch stops releases on that escrow; manual entries checked by a second person | RUL-34, FR-ESC-019 |
| Exchange | Tampering and repudiation | Hidden margin: a rate shown without its margin, a fee left out, a Haily spread added, or the bank or a partner applying a worse rate than quoted | Every quote stores the reference rate and its source, the offered rate, a generated margin, every fee and the expected amount, with a hash of what was shown and the client's acceptance; `tenmina_margin` constrained to zero; for bank routes the offered rate must equal the written programme rate; partner payments to Haily on every quote; each confirmed conversion and partner delivery compared with the quote and the programme margin, and any difference alerted and claimed | RUL-35, FR-ESC-021, FR-ESC-023 |
| Exchange | Tampering | Stale or manipulated reference rate: a source late, down or altered, or a staff member typing a rate that flatters the offer | Observations insert-only with the source's time, collection time and raw hash; quotes refuse a reference older than `fx_rate_stale_hours`; the reference source fixed by the programme agreement; a second source compared and a divergence alerted; manual entry only with proof and a second person; changes to sources and providers need two administrators | RUL-35, FR-ESC-024, IF-14 |
| Exchange | Spoofing | Misleading "best rate": the claim made on a day with missing providers, by rate while fees make the route worse, or after choosing providers that lose | The phrase is rendered only from `best_rate_claim`, which needs a complete run of the same day where the route delivers the most after fees for the band; the comparison and its sources are shown beside it; provider list changed only by two administrators and logged; CI test that no template or store listing text contains the phrase outside that component | RUL-35, FR-ESC-024 |
| Deposits | Elevation and theft | A transfer partner delivers less than quoted, or without the escrow's reference, or a refund of a partner deposit goes to someone who claims to be the sender | Partner money counts only when the bank confirms it under the escrow's virtual account; delivered amount checked against the quote; partner deposits with no client account refunded only through the RUL-29 exception path to an account in the client's own name | IF-15, FR-ESC-021, RUL-29, RUL-34 |
| Official search | Spoofing | Forged search result handed over by a runner, seller or agent | Searches submitted and received by staff from Haily's own registry account; registry reference recorded; `evd.official_search_link()` refuses search evidence from anyone but staff; copies from others stored as unverified and never close the task; registry-office results confirmed by staff with the registry | RUL-30, FR-CASE-016 |
| Identity | Spoofing | Identity by photocopy: an impostor seller, grantor or payee presents a photocopied or altered identity card | Check against the national identity system through IF-03; no endpoint accepts a card image for it; report release, payee verification and payee changes blocked until a match; the same identity number on two sides of a deal flagged | RUL-31, FR-ACC-013 |
| Identity | Information disclosure | Biometric data from the identity system kept and later leaked | Adapter drops biometric fields before storage; no column or evidence link can hold them; CI schema test; only result, reference, time and a response hash kept | FR-ACC-013, NFR-PRIV-02 |
| Conditions and reports | Repudiation and tampering | Collusion on condition evidence: a case manager and a professional, or a professional and a seller, close a condition or pass a report on weak or false evidence | Monthly random draw by the system with recorded seed and population hash, no endpoint to choose or remove items; re-checker with no link to the case, checked in the database; original team not told; a failure opens an incident, notifies the client of any correction and freezes releases on affected open escrows | RUL-32, FR-RPT-012 |
| Registry account | Spoofing | A runner or former staff member uses Haily's registry login to plant or fetch results | Credentials in Secrets Manager, used only by named staff; registry account activity checked against `case_search_request` monthly `[TO VERIFY]` | RUL-30, IF-09 |
| Multi-country | Information disclosure | Data of one country read from another cell or by the wrong country's staff | `country_id` row-level security; separate cells where law demands; directory holds no personal data beyond a blind index | FR-CTY-002, C-09 |

### 10.3 Authentication

| Actor | Method | MFA | Session |
|---|---|---|---|
| Client, seller, developer | Email or phone with password, or one-time code | A client's second factor is a 6-digit SMS code to the confirmed number at sign-in and for each approval step-up, or the authenticator app if they set one up (FR-ACC-003, FR-ACC-015). SMS approvals pause 72 hours after a number change or a reported SIM swap | Cookie session, 60 min idle and 7 days absolute (assumption). In the client app from R2: JWT 10 min, refresh 30 days rotating with reuse detection (assumption), approvals need the MFA step-up: the phone's approval key after Face ID or a fingerprint (FR-ACC-014), else the SMS code or the authenticator code |
| Staff, reviewers, administrators | Email and password | Mandatory TOTP or WebAuthn, never an SMS code (FR-ACC-015) | 30 min idle (NFR-SEC-02), 12 h absolute (assumption) |
| Lawyers, surveyors, QS | Email and password | Mandatory | As staff |
| Contractors, inspectors, runners (Haily Field, iOS and Android) | Phone and one-time code, then device registration with attestation (8.2) | Device key plus PIN or biometric unlock of the app (assumption) | JWT 10 min, refresh 30 days rotating with reuse detection (assumption) |
| Partner systems | OAuth 2.0 client credentials | Not applicable; IP allow list optional | Token 15 min (assumption) |
| Family member | Phone one-time code; one-tap confirmation links signed per visit, single use, 24 h life | Not required; confirming a visit is not a release approval. The client's standing approval covers the payment (RUL-11) | Short session, 30 min (assumption) |
| Institution contact | Email and password | Mandatory TOTP from R2 organisation accounts; one-time code in R1 (assumption) | 60 min idle |
| Carer, errand agent (mobile) | As contractors: phone and one-time code, then device registration | Device key plus PIN or biometric unlock | As contractors |
| Tenant | Phone one-time code | Optional | 60 min idle |
| Insurer partner | Email and password, organisation account | Mandatory TOTP or WebAuthn | As staff |

Common rules: Argon2id password hashing (NFR-SEC-02); breached-password check against a k-anonymity list `[TO VERIFY]`; lockout after 5 failures for 15 minutes with notice (FR-ACC-009); one-time codes 6 digits, 10-minute life, 5 tries (assumption); SMS second-factor codes 5-minute life, 5 tries, 3 sends in 10 minutes and 10 a day `[TO VERIFY]`, hash only (FR-ACC-015); session rotation on sign-in and privilege change.

### 10.4 Authorisation

Two layers:

1. **Role permissions** (RBAC) from `acc_role_grant`, checked by DRF permission classes named `HasPermission("escrow.approve_release")`.
2. **Object permissions** by scope: country, case, project, listing, organisation or authority. Queries go through module selectors that filter by the caller's grants. PostgreSQL row-level security on `country_id` is a second layer for staff.

| Permission | CL | SE | DV | CM | RV | LW | SV | RN | CT | IN | PT | AD |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Order and pay a report | Y | Y | Y | - | - | - | - | - | - | - | API | - |
| View case and tracker | own | - | own | Y | Y | asg | asg | asg | - | - | - | - |
| Complete task | - | - | - | Y | Y | asg | asg | asg | - | - | - | - |
| Edit report section | - | - | - | Y | Y | asg | asg | - | - | - | - | - |
| Sign report section | - | - | - | - | - | asg+lic | asg+lic | - | - | - | - | - |
| Approve report release | - | - | - | - | Y | signer | - | - | - | - | - | - |
| Accept escrow terms | own | own | own | - | - | - | - | - | - | - | - | - |
| Close escrow condition, enter bank event | - | - | - | Y | Y | - | - | - | - | - | - | - |
| Prepare release instruction | - | - | - | Y | Y | - | - | - | - | - | - | - |
| Approve release instruction | client step | - | - | - | RR | - | - | - | - | - | - | - |
| Submit milestone evidence | - | - | - | - | - | - | - | - | asg | - | - | - |
| Record inspection | - | - | - | - | - | - | - | - | - | asg, no conflict | - | - |
| Review fraud flags | - | - | - | - | Y | - | - | - | - | - | - | - |
| Submit listing | - | Y | Y | - | - | - | - | - | - | - | - | - |
| Remove listing or panel member | - | - | - | - | Y | - | - | - | - | - | - | - |
| Open dispute | own | own | own | Y | - | - | - | - | asg | - | - | - |
| Decide dispute | - | - | - | - | Y, not party | - | - | - | - | - | - | - |
| Query plot status | - | - | - | - | - | - | - | - | - | - | consented | - |
| Manage users, templates, prices, partners | - | - | - | - | - | - | - | - | - | - | - | Y |
| Change scope statement | - | - | - | - | - | - | - | - | - | - | - | two AD |
| Search audit log | - | - | - | - | Y | - | - | - | - | - | - | Y |
| View dashboards | - | - | - | Y | Y | - | - | - | - | - | - | Y |
| Export metrics CSV | - | - | - | - | Y | - | - | - | - | - | - | Y |
| Handle data subject requests, bulk export | - | - | - | - | - | - | - | - | - | - | - | Y (two for bulk) |
| Log safety incident | - | - | - | Y | Y | Y | Y | Y | Y | Y | - | - |
| Read safety log | - | - | - | named | named | - | - | - | - | - | - | - |
| Release money | never | never | never | never | never | never | never | never | never | never | never | never |

Key: Y allowed; own = own objects; asg = assigned objects; lic = valid licence; RR = holds release rights (`release_rights` on the grant, reviewers only per 01 C2); named = individually granted `safety.read`. Administrators get no case access by default (least privilege); break-glass access needs a second administrator and is audited. The bank pays; no role moves money (RUL-11).

Roles added in 01 version 0.3 (FM family member, IC institution contact, CE carer or errand agent, TN tenant, IS insurer partner), with the staff roles that act on the same objects:

| Permission | CL | FM | IC | CE | TN | IS | CM | RV | AD |
|---|---|---|---|---|---|---|---|---|---|
| Add or remove family members, institutions, properties; see the home dashboard | own | - | - | - | - | - | - | - | - |
| Submit an invoice | own | - | own inst. | - | - | - | Y | - | - |
| Check an invoice against institution and family member | - | - | - | - | - | - | Y | Y | - |
| Approve an invoice for payment | own | - | - | - | - | - | - | - | - |
| Give or withdraw a standing approval for visits or errand steps (RUL-11) | own | - | - | - | - | - | - | - | - |
| Attach a receipt or confirmation | - | - | own inst. | - | - | - | Y | - | - |
| Verify a payee (two people) | - | - | - | - | - | - | Y | Y | Y |
| Suspend a payee | - | - | - | - | - | - | - | Y | - |
| Mark an institution not eligible for direct payment (FR-FEE-006) | - | - | - | - | - | - | Y | Y | - |
| Create or change a care plan | own | - | - | - | - | - | Y | - | - |
| Vet a carer or agent; assign | - | - | - | - | - | - | Y | Y | - |
| Check in, check out, complete plan items, upload step receipts | - | - | - | asg | - | - | - | - | - |
| Confirm a visit | - | named confirmer | - | never | - | - | record or check a call (two people) | check a call; decide after 72 h | - |
| See a visit's items, photos and readings | own | own relative | - | asg, until synced | - | - | Y | Y | - |
| Raise a concern | - | - | - | asg | - | - | - | - | - |
| Read a concern | own | - | - | - | - | - | - | Y | - |
| Set the rent destination account | own | - | - | - | - | - | - | - | - |
| Record a tenancy | - | - | - | - | - | - | Y | - | - |
| See the agreement and rent record | own | - | - | - | own | - | Y | - | - |
| Report a repair | own | - | - | IN asg | own | - | Y | - | - |
| Approve a repair quote | own | - | - | - | - | - | - | - | - |
| Order an errand; see steps and result | own | - | - | asg | - | - | Y | - | - |
| Check the errand result | - | - | - | never | - | - | Y | Y | - |
| Apply for cover; start a claim | own | - | - | - | - | - | - | - | - |
| Return a policy or claim outcome | - | - | - | - | - | own applicants | Y | - | - |
| Prepare a release instruction for any line | - | - | - | - | - | - | Y | Y | - |
| Approve a release instruction | client step | - | - | - | - | - | - | RR | - |
| Open a country configuration draft; publish (two) | - | - | - | - | - | - | - | - | Y |
| Receive money | never | never | institution's account | carers: own confirmed visits, via the bank from held funds; errand agents: from Haily's operating account under PRO, never client money | never | insurer's account | never | never | never |

Professional payments (PRO), added for 01 version 0.8. PR is any contracted professional (LW, SV, RN, IN, QS, or CE as an errand agent). PY holds payment rights.

| Permission | PR | CM | RV | AD | PY |
|---|---|---|---|---|---|
| See own jobs, payables, expense claims and statements | own | - | - | - | - |
| Claim an expense | own | - | - | - | - |
| Draft an agreement | - | Y | - | Y | - |
| Draft a rate card version | - | - | - | Y | - |
| Approve a rate card version | - | - | - | a second AD | - |
| Close a runner's month | - | Y | - | - | - |
| Approve an expense claim, or give the second approval of an exception | never own | Y | Y | - | - |
| Hold or release a payable | - | - | Y | - | - |
| Prepare a payment run | - | Y | Y | - | - |
| Approve a payment run | never | - | - | - | Y, not the preparer |
| Import a confirmation; resolve a line | - | Y | Y | - | - |
| See any professional's pay | never | Y (own country) | Y | Y | Y |

Payment rights (`payment_rights` on a reviewer or administrator grant) are given by two administrators (`payment_rights_grant`) and are separate from release rights. Nobody who holds a contracted role holds payment rights (6.4).

Fund and evidence protection, added for 01 version 0.12 (6.15). SE/DV/IC means the payee acting for itself: a seller, developer or institution contact.

| Permission | CL | SE/DV/IC | RN | LW, SV | CM | RV | AD |
|---|---|---|---|---|---|---|---|
| Request a payee's new account or a new payee | - | own, signed in with MFA | never | - | after meeting the payee | - | - |
| Approve a payee change for one's own escrow or held amount | own, first, MFA | - | - | - | - | - | - |
| Approve a payee change or refund exception (two people) | - | - | - | - | - | RR | - |
| Stop a payee change during the cooling-off | own | - | - | - | - | Y | - |
| Prepare a refund exception to the client's own account | - | - | - | - | Y | Y | - |
| Run a national identity check; record case parties | - | - | never | parties only, asg | Y | Y | - |
| Submit an official search; attach or confirm its result | never | never | never | never | Y | Y | - |
| Upload a search copy (stored as unverified only) | own | own | asg | asg | Y | Y | - |
| See the month's re-check draw | - | - | - | - | - | Y | Y |
| Assign or skip a re-check | - | - | - | - | - | Y | - |
| Carry out a re-check | - | - | - | asg, no link, licence | - | - | - |
| Close a re-check incident | - | - | - | - | - | Y | - |
| Change `payee_cooling_off_hours` or `recheck_sample_pct` | - | - | - | - | - | - | two AD |
| See an escrow's confirmed funds and the bank's daily figure (01 v0.13, 6.16) | own | - | - | - | Y | Y | - |
| Enter the bank's daily figure for an escrow by hand | - | - | never | - | Y, a second person checks | Y | - |
| Resolve a balance mismatch (two people) | - | - | - | - | second person only | Y | - |
| Record a programme escrow account | - | - | - | - | - | - | two AD |
| Change `fresh_search_window_days`, `release_bank_pay_working_days` or `release_median_target_working_days` | - | - | - | - | - | - | two AD |
| See deposit routes, quotes, conversions and the day's comparison (01 v0.15, 6.17) | own | - | - | - | Y | Y | Y |
| Accept a quote; choose when to convert | own, MFA | - | never | - | never | never | never |
| Prepare a conversion instruction | - | - | - | - | Y | Y | - |
| Approve a conversion instruction (two people, after the client's accepted quote) | - | - | - | - | - | RR | - |
| Enter a rate by hand when a source fails | - | - | never | - | Y, a second person checks | Y | Y |
| Resolve a conversion outside the programme margin (two people) | - | - | - | - | second person only | Y | - |
| Record the bank's programme rate; approve a transfer partner | - | - | - | - | - | - | two AD |
| Change `fx_hold_buffer_pct`, `fx_comparison_providers`, `fx_comparison_amounts`, `fx_rate_stale_hours`, `fx_quote_valid_minutes` or `fx_delivery_tolerance` | - | - | - | - | - | - | two AD |

A re-check is never visible to the professionals and staff who worked on the case, or to the client, until an incident opens (6.15).

### 10.5 Secrets

- AWS Secrets Manager for database credentials (rotated every 30 days, assumption), vendor API keys and webhook secrets (NFR-SEC-04).
- ECS tasks read secrets at start through task roles; nothing in images, environment files or the repository. Secret scanning in CI (document 06).
- KMS asymmetric key for instruction signing; private key never leaves KMS.
- APNs token signing key and the FCM service account are kept in Secrets Manager and read only by worker-integrations. App signing: Google holds the Play app signing key (Play App Signing); the Play upload key, the Apple distribution certificate and the App Store Connect API key sit in the CI secret store with two-person access and a break-glass copy (document 06).
- The operating account's credentials (bank portal users, any mobile money API key, the bulk-file channel) are separate from everything used for release instructions. They live in their own secrets, readable only by the task role of PRO's integration jobs, never by the ESC dispatch task. Bank portal users are named staff with payment rights and the bank's own two-step sign-in. `kms/release-signing` cannot sign a PRO file, and no PRO credential can reach the escrow bank channel (document 06, 12.1 and 12.5).
- Haily's registry portal account (RUL-30) and its credentials for the national identity platform or provider (RUL-31) live in Secrets Manager. Portal users are named staff with their own sign-in where the registry allows it `[TO VERIFY]`; no runner, contracted professional or seller ever receives them. A staff departure rotates them.
- Break-glass AWS access through IAM Identity Center with MFA and session recording in CloudTrail.

### 10.6 Encryption

| Layer | Control |
|---|---|
| In transit | TLS 1.2 or later at CloudFront and load balancers, TLS 1.3 preferred; HSTS; TLS to RDS and Redis (NFR-SEC-01) |
| At rest | KMS customer-managed keys for RDS, snapshots, S3 buckets, ElastiCache, EBS and logs |
| Field level | Envelope encryption (AES-256-GCM) with per-person data keys wrapped by a KMS key for: full name, email, phone, identity document numbers, date of birth, bank details of individuals and payees, consent subject names, safety narratives, family members' names and addresses, care readings and concerns, insurance applications, tenant details. Keyed HMAC blind indexes for lookups and name matching. Destroying a person's data key anonymises them (6.10) |
| Device | Encrypted SQLite queue and files, with keys wrapped by Android Keystore or held in the iOS Keychain for this device only (FR-MOB-009) |
| Key separation | Separate KMS keys for: database, evidence, previews, field PII (one per country), health and care data (hospital invoices, care plans, visit records, readings, concerns; insurance applications, which hold health answers), identity documents from errands, payee bank details, safety data, audit anchors, instruction signing, backups |

### 10.7 Evidence integrity chain

1. Device hashes and signs (8.4).
2. S3 checks the SHA-256 checksum on upload.
3. Server re-hashes and verifies the signature.
4. Object Lock prevents change or early deletion; versioning keeps any later write separate.
5. `evd_evidence` stores hash, version ID and provenance; the insert is audited.
6. The report appendix lists each evidence item with its hash, so the report PDF hash covers the evidence list.
7. Daily integrity sampling re-hashes stored objects; a mismatch is a security incident.

### 10.8 OWASP ASVS level 2 mapping (NFR-SEC-05)

Mapped to ASVS 4.0.3 chapters. Re-mapping to ASVS 5.0 is `[TO VERIFY]` before the R1 security review.

| Chapter | Main design measures |
|---|---|
| V1 Architecture | This document, threat model 10.2, module boundaries, ADRs |
| V2 Authentication | Argon2id, MFA for staff, lockout, one-time code limits (10.3) |
| V3 Session management | HttpOnly Secure cookies, idle and absolute timeouts, rotation, refresh token reuse detection |
| V4 Access control | RBAC plus object permissions, deny by default, RLS, two-person rules |
| V5 Validation and encoding | DRF serializers with explicit fields, Django ORM only, React output encoding, strict CSP |
| V6 Stored cryptography | KMS, field-level encryption, no custom crypto |
| V7 Errors and logging | Problem details without stack traces, security events (10.10), no PII in logs |
| V8 Data protection | Minimisation catalogue, retention, cache-control no-store on sensitive responses |
| V9 Communication | TLS everywhere, HSTS, certificate pinning in both apps on both platforms |
| V10 Malicious code | Pinned dependencies, SCA and SAST in CI, signed images (document 06) |
| V11 Business logic | Database-enforced rules (6.4 to 6.7), idempotency, rate limits |
| V12 Files and resources | Presigned uploads with size and type limits, malware scan, quarantine, no server-side fetch of user URLs |
| V13 API | OpenAPI contract, auth on every route, scopes, rate limits, problem details |
| V14 Configuration | Terraform, hardened containers as non-root with read-only filesystem, security headers |

### 10.9 Data protection under Act 843 (DPR)

| Measure | Design |
|---|---|
| Registration with each country's data protection authority (in Ghana, the Data Protection Commission; other countries per 01 Q-21) | Organisational task `[TO VERIFY]`; data locations exported from `dpr_data_location` |
| Notice and consent | Versioned privacy notice accepted at sign-up (FR-DPR-001); recorded consent for every person on video (FR-DPR-002) |
| Minimisation | Every field listed with purpose in `dpr_data_catalogue`; CI fails if a model field is missing from it (NFR-PRIV-02) |
| Access and correction | Request workflow with export pack and logged corrections (FR-DPR-003) |
| Retention | Rules per class, legal holds, nightly sweep (FR-DPR-004, 6.10) |
| Bulk export | Two-person approval, logged, encrypted file with 24 h link (FR-DPR-005) |
| Processors | Each vendor recorded with data categories and location; data processing agreements `[TO VERIFY]` |
| Breach response | Security events feed an incident runbook in document 06; notification time `[TO VERIFY]` |
| Safety-log isolation | Schema `safety`, role `tenmina_safety`, own KMS key, no read replica copy, no analytics, no search index, access only with `safety.read` granted to named people, every read audited |
| Special category data | Hospital invoices, care plans, visit records, readings, concerns and insurance applications are health data `[TO VERIFY]` under Act 843 section 37 or its equivalent in each country. Own KMS key, no analytics or search, access by scope only, every read of a concern audited, insurance data passed through and not kept beyond `[TO VERIFY]` days (TR-12) |
| Family members without accounts | Treated as data subjects with their own notice (`acc_family_member.consent_id`) delivered by the client and confirmed on the first confirmation message; access and correction requests through the client or directly (FR-DPR-003) |
| Per-country data location | `cty_cell` records where each country's data lives; `dpr_data_location` lists every service and vendor per cell (NFR-PRIV-01, FR-CTY-002) |

### 10.10 Security event logging

Logged to the audit log and to CloudWatch, with alerts to the on-call channel:

| Event | Alert |
|---|---|
| Sign-in success and failure, lockout, MFA enrolment or removal | Lockout bursts; MFA removed for an approver |
| Grant or removal of roles, especially release rights and `safety.read` | Always |
| Payee created, verified, changed or suspended; rent destination changed | Always, to the reviewer channel; the client or owner is told on every channel |
| Payee change requested, applied or stopped; refund exception requested; cooling-off ended | Always, to the reviewer channel; the client is told on a second channel (FR-ESC-016) |
| National identity check `no_match` or `not_found`; same identity number on two sides of a deal | Always, to the reviewer channel |
| Search evidence link refused; unverified search copy differs from the registry's result | Always; the second opens a fraud review |
| Re-check failed or incident opened; escrow frozen by an incident | Always, to the reviewer channel and the founder |
| Family confirmation code failures | 3 failures on one visit; lockout at 5 (FR-CARE-004); 10 across visits in an hour (assumption) |
| Standing approval given, raised or withdrawn; institution marked not eligible for direct payment | Always |
| Country configuration published or country activated; new cell deployed | Always |
| Approval of any two-person action | Approvals outside working hours (assumption) |
| Evidence rejected (bad signature, hash mismatch, malware) | Always |
| Audit chain verification failure | Always, page immediately |
| Partner rate-limit breaches and consent failures | Repeated failures |
| Break-glass access, AWS root use, KMS key policy change, Object Lock configuration change | Always |
| WAF blocks above baseline | Spike |
| Haily Field registration failing attestation, by platform; `integrity_failed` flags | Spike above baseline per platform |
| Minimum app version changed; store account role or signing certificate changed | Always |

---

## 11. Infrastructure

### 11.1 Accounts and environments

| AWS account | Contents |
|---|---|
| `tenmina-management` | AWS Organizations, IAM Identity Center, consolidated billing. No workloads |
| `tenmina-security` | CloudTrail organisation trail, AWS Config, security findings, log archive with Object Lock, `audit-anchors` bucket |
| `tenmina-shared` | ECR registry, Terraform state, CI role trust |
| `tenmina-dev`, `tenmina-staging`, `tenmina-prod` | Workloads, one account per environment |
| `tenmina-backup` | AWS Backup vault copies for production with Vault Lock, second region `[TO VERIFY]` |

This matches the account layout in document 06, which owns the detail. A second cell (ADR-16, 6.9) adds `tenmina-prod-<country>` and `tenmina-backup-<country>` accounts in the compliant region, applied from the same Terraform roots with the cell's variables; dev and staging stay shared unless the country's rule covers test data too `[TO VERIFY]`.

| Environment | Purpose | Data | Scale (assumption) |
|---|---|---|---|
| dev | Integration of merged work on `main` | Synthetic only | Single-AZ, smallest sizes, scaled down out of hours |
| staging | Release candidates, penetration tests, usability tests, restore drills | Synthetic or anonymised only; never production personal data | Same topology as production at smaller sizes |
| production | Live service | Real data | Multi-AZ |

### 11.2 Network

```mermaid
flowchart TB
    users["Users, app and partners"]
    subgraph aws["AWS region af-south-1, working assumption"]
        cf["CloudFront and WAF"]
        subgraph vpc["VPC"]
            subgraph pub["Public subnets, 2 AZs"]
                alb["Application Load Balancer"]
                nat["NAT gateway"]
            end
            subgraph appnet["Private app subnets, 2 AZs"]
                ecs["ECS Fargate services<br/>portal, backoffice, api, workers, beat, clamav"]
            end
            subgraph datanet["Private data subnets, 2 AZs"]
                rds[("RDS PostgreSQL Multi-AZ")]
                cache[("ElastiCache Redis")]
            end
            vpce["VPC endpoints<br/>S3, KMS, Secrets Manager, ECR, CloudWatch"]
        end
        s3["S3 evidence and previews"]
    end
    subgraph dr["Second region, TO VERIFY"]
        s3r["S3 replica with Object Lock"]
        bk["Backup vault copies"]
    end
    vendors["Vendors: payments, identity, messaging, bank"]

    users --> cf
    cf --> alb
    cf --> s3
    alb --> ecs
    ecs --> rds
    ecs --> cache
    ecs --> vpce
    vpce --> s3
    ecs --> nat
    nat --> vendors
    s3 -.->|"replication"| s3r
    rds -.->|"backup copy"| bk
```

- The load balancer accepts traffic only from CloudFront (managed prefix list and a secret origin header).
- No public IPs on tasks or databases. Outbound internet only through NAT to an allow list of vendor domains `[TO VERIFY]` (egress filtering by a network firewall is a later option for cost reasons).
- Security groups allow only the needed ports between tiers.

### 11.3 Compute and storage

| Service | Platform | Size per task (assumption) | Count in production (assumption) | Scaling |
|---|---|---|---|---|
| api | Fargate | 1 vCPU, 2 GB | 2 to 6 | CPU and request count |
| portal | Fargate | 0.5 vCPU, 1 GB | 2 to 4 | Requests; CloudFront caches listing pages |
| backoffice | Fargate | 0.5 vCPU, 1 GB | 2 | Fixed |
| worker-default | Fargate | 0.5 vCPU, 1 GB | 1 to 4 | Queue depth |
| worker-geo | Fargate | 1 vCPU, 2 GB | 1 to 2 | Queue depth |
| worker-media | Fargate | 1 vCPU, 3 GB | 1 to 4 | Queue depth |
| worker-integrations | Fargate | 0.5 vCPU, 1 GB | 1 to 2 | Queue depth |
| beat | Fargate | 0.25 vCPU, 0.5 GB | 1 exactly | None |
| clamav | Fargate | 1 vCPU, 3 GB | 1 to 2 | Queue depth |
| PostgreSQL | RDS Multi-AZ | db.m7g.large or smaller Graviton class `[TO VERIFY]` | 1 primary + standby; read replica from R2 for analytics | Vertical; storage autoscaling |
| Redis | ElastiCache | cache.t4g.small `[TO VERIFY]` | Primary + replica | Vertical |

| Bucket | Settings |
|---|---|
| `evidence` | Versioning, Object Lock compliance, SSE-KMS, block public access, replication to second region, lifecycle to Infrequent Access after 90 days (assumption) |
| `quarantine` | Uploads land here; objects deleted after 24 h if not promoted |
| `previews` | SSE-KMS, served by CloudFront signed URLs; listing images public through CloudFront only |
| `audit-anchors` | Object Lock compliance, in the `tenmina-security` account |
| `exports` | SSE-KMS, 24 h lifecycle |

### 11.4 Backups and disaster recovery (NFR-AVL-02, NFR-AVL-03)

| Item | Mechanism | RPO | RTO |
|---|---|---|---|
| Database, AZ failure | RDS Multi-AZ automatic failover | ~0 | Minutes |
| Database, data error or corruption | RDS point-in-time restore (35-day window, assumption) | Minutes | Under 2 h (assumption) |
| Database, region loss | RDS cross-region automated backup replication with point-in-time restore in the second region `[TO VERIFY]` availability from af-south-1; fallback is hourly AWS Backup snapshot copies | Under 1 h | Under 4 h: Terraform applies the stack in the second region, restore, switch DNS |
| Evidence | S3 versioning and Object Lock in region; cross-region replication with Replication Time Control | Minutes | Read from replica immediately |
| Redis | Rebuildable; holds no system-of-record data | Not applicable | Minutes |
| Configuration | Terraform state in S3 with versioning and state locking; container images in ECR with cross-region replication | Not applicable | Part of the 4 h |
| Ransomware or account compromise | Backup copies in the separate backup account vault with Vault Lock; Object Lock on evidence | 1 h | 4 h |

DR is rehearsed in staging before R1 go-live and every six months after (assumption). The rehearsal result is recorded in document 06. The second region must meet the same data location ruling as the first (Q-07, TR-01).

### 11.5 Infrastructure as code and delivery

- Terraform for all AWS resources, in `infra/` with modules (`network`, `data`, `ecs-service`, `edge`, `observability`, `backup`) and one root per environment. Remote state in S3 with locking. Plans run on every pull request; applies to production need approval.
- GitHub Actions with OIDC federation to AWS roles (no long-lived keys). Pipeline outline: lint and type checks, unit and rule tests (NFR-MNT-01), import-linter contracts, migrations check, OpenAPI contract diff, SAST, dependency and container scans, build and sign images, deploy to dev, deploy to staging with smoke tests, manual approval, blue-green deploy to production on ECS, post-deploy checks.
- Database migrations are backward compatible (expand, migrate, contract) so a deploy can roll back.
- Both apps are built for iOS and Android in CI (build service `[TO VERIFY]`: EAS Build or fastlane on hosted macOS runners), signed with keys under two-person custody, and released through TestFlight and App Store phased release, and Play internal, closed and staged rollout tracks. Store review time is part of the release calendar (C-14).
- Full detail of the pipeline, branching, release and runbooks is in document 06.

### 11.6 Observability (NFR-OBS-01)

| Signal | Tool | Content |
|---|---|---|
| Traces | OpenTelemetry SDK in Django, Celery and Next.js; AWS Distro for OpenTelemetry collector sidecar exporting to AWS X-Ray `[TO VERIFY]` | Trace ID on every request and job, returned in responses and problem details |
| Metrics | CloudWatch (container, RDS, Redis, S3), custom metrics from the app | Latency, error rate, queue depth per queue, upload backlog, job failures, overlay check duration |
| Logs | CloudWatch Logs, JSON structured, PII-scrubbed, 90-day retention for app logs (assumption) | Request logs with trace ID, job logs |
| Errors | Sentry for backend, web and both apps on iOS and Android, with PII scrubbing and data location `[TO VERIFY]`; Play Console and App Store Connect crash and ANR reports | Exceptions with release tags; crash and ANR rates per app and platform |
| Dashboards | Grafana (managed service `[TO VERIFY]`) over CloudWatch and X-Ray | Service health, business flow health, mobile sync health |
| Uptime | Synthetic checks on portal, API health and partner API | Availability against NFR-AVL-01 |

| Alert (thresholds are assumptions) | Condition |
|---|---|
| API error rate | 5xx above 2% for 5 minutes |
| API latency | p95 reads above 500 ms or writes above 1 s for 10 minutes (NFR-PERF-03) |
| Queue backlog | Any queue older than 5 minutes; `integrations` older than 15 minutes |
| Mobile upload backlog | Evidence registered but not completed for over 24 hours, by device and platform |
| App stability | Crash rate above 1% of sessions or Android ANR rate above 0.47%, per app and platform (assumptions near Play's bad-behaviour thresholds `[TO VERIFY]`) |
| Attestation failures | Registration or integrity failures above baseline per platform |
| Job failures | Any failure of `dispatch_instruction`, `render_pdf`, `verify_chain`, `retention_sweep` |
| Overlay checks | Over 30 s (NFR-PERF-04) |
| Release clock | An approved instruction not sent on the working day of its last approval; a sent instruction not confirmed by the bank within `release_bank_pay_working_days` (FR-ESC-018, NFR-PERF-06) |
| Escrow funds | Any `esc_bank_position` mismatch; an escrow with no bank figure for the last working day (FR-ESC-019) |
| Exchange | Any `esc_fx_conversion` with status `outside`: a bank conversion outside the programme margin or a partner delivery short of its quote (FR-ESC-023) |
| Rate comparison | The day's comparison run `partial` or `failed`; a reference rate older than `fx_rate_stale_hours`; the two reference sources differing above `[TO VERIFY]`% (FR-ESC-024) |
| Backups | Missing backup or failed cross-region copy |

### 11.7 Cost estimate

Monthly, in US dollars. Every figure is an assumption to be checked with the AWS pricing calculator for af-south-1 and vendor quotes `[TO VERIFY]`. Prices in af-south-1 are higher than in older regions.

| Item | dev | staging | production |
|---|---|---|---|
| ECS Fargate (all services) | 60 (assumption) | 150 (assumption) | 450 (assumption) |
| RDS PostgreSQL (Multi-AZ in production) | 60 (assumption) | 120 (assumption) | 450 (assumption) |
| ElastiCache Redis | 25 (assumption) | 40 (assumption) | 90 (assumption) |
| NAT gateways and data transfer | 45 (assumption) | 50 (assumption) | 150 (assumption) |
| Load balancer | 25 (assumption) | 25 (assumption) | 35 (assumption) |
| S3 storage, replication and requests | 5 (assumption) | 10 (assumption) | 60 to start, growing with evidence `[TO VERIFY]` |
| CloudFront and WAF | 10 (assumption) | 15 (assumption) | 60 (assumption) |
| KMS, Secrets Manager | 10 (assumption) | 15 (assumption) | 30 (assumption) |
| CloudWatch, X-Ray, backups | 20 (assumption) | 40 (assumption) | 150 (assumption) |
| Sentry, Grafana | shared | shared | 100 combined (assumption) |
| SES email | 0 to 5 (assumption) | 0 to 5 (assumption) | 10 (assumption) |
| SMS and WhatsApp | test only | test only | Usage-based `[TO VERIFY]` |
| Identity checks | test only | test only | Per check `[TO VERIFY]` |
| Payment provider fees | Not applicable | Not applicable | Per transaction `[TO VERIFY]` |
| **Total (excluding usage-based vendors)** | **about 270 (assumption)** | **about 470 (assumption)** | **about 1,600 (assumption)** |

Savings levers: dev scaled to zero out of hours; Graviton instances; Savings Plans once usage is stable; one NAT gateway in non-production.

The two store apps add, outside the totals above: the Apple Developer Program at about 99 a year, a one-off Google Play Console fee of about 25, mobile build minutes on macOS runners or a build service at about 50 to 150 a month, and push delivery at no charge for expected volumes (all assumptions `[TO VERIFY]`).

A second cell for country 2 adds roughly one more production column, about 1,600 a month (assumption, TR-11), plus its own penetration test and DR rehearsal. A country that joins the Ghana cell adds only usage. Family confirmation messages add one SMS or WhatsApp message per visit (usage-based `[TO VERIFY]`).

---

## 12. Non-functional design

| NFR | Design measures | Verified by (doc 05 or 06) |
|---|---|---|
| NFR-PERF-01 | SSR for portal, CloudFront caching of public pages, small JS bundles, images resized by `make_previews`, lazy loading | 3G-throttled page tests |
| NFR-PERF-02 | Bundle budget of 500 KB enforced in CI, system fonts or one subset web font, no heavy client libraries on first load | CI budget check |
| NFR-PERF-03 | Indexed queries per selector, cursor pagination, Redis caching of catalogue and config, heavy work in Celery, connection pooling (RDS Proxy `[TO VERIFY]`) | Load test at 10 times R1 load |
| NFR-PERF-04 | Dedicated `geo` queue, GiST indexes on layers, simplified layer geometries per zoom, results stored per layer version | Timed test with production-size layers |
| NFR-PERF-05 | React Native with Hermes bytecode, no heavy SDKs, screens and role modules loaded lazily, R8 and app bundle splits on Android, app thinning on iOS; size and cold start measured on every release build (8.1, TR-16) | Device lab on a 2 GB Android phone and the oldest supported iPhone |
| NFR-PERF-06 | Dispatch on `release.approved` with no delay (ADR-26); release clock columns on `esc_release_instruction`; `escrow.release_clock_watch` alerts on a missed send day or bank payment; monthly median from clock start to bank confirmation for purchase escrows in ANL; targets in `adm_setting`, `[TO VERIFY]` | Release timing SLO and alerts (document 06); timed test of dispatch after the last approval (document 05) |
| NFR-AVL-01 | Multi-AZ RDS and Redis, at least 2 tasks per web service in 2 AZs, blue-green deploys, health checks | Uptime monitor |
| NFR-AVL-02 | PITR, cross-region backup replication, Terraform rebuild, DR rehearsal (11.4) | DR rehearsal |
| NFR-AVL-03 | S3 cross-region replication with Object Lock; backup vault copies | Replication metrics |
| NFR-SEC-01 | TLS 1.2+, KMS at rest, field-level encryption (10.6) | Configuration scan |
| NFR-SEC-02 | Argon2id, 30-minute idle timeout for staff (10.3) | Automated tests |
| NFR-SEC-03 | Independent penetration test on staging before each release | Test report |
| NFR-SEC-04 | Secrets Manager, OIDC to AWS, secret scanning (10.5) | CI scan |
| NFR-SEC-05 | ASVS L2 mapping (10.8) | Security review checklist |
| NFR-PRIV-01 | Region decision ADR-09, cells per country where law demands (ADR-16, 6.9), `dpr_data_location` for every service and vendor per cell | Data location register |
| NFR-PRIV-02 | `dpr_data_catalogue` with CI check (10.9) | CI check |
| NFR-USE-01 | Short order flow, saved drafts, phone-first forms, prices shown early | Usability tests |
| NFR-USE-02 | Status messages from reviewed templates in `case_status_message` sets; readability check in CI for templates | Readability check |
| NFR-A11Y-01 | Accessible component library, automated axe checks, manual screen-reader tests; both apps follow Android's and Apple's accessibility guidance from R2 (TalkBack, VoiceOver, font scaling and Dynamic Type), including the carer screens | Accessibility tests on both platforms |
| NFR-OBS-01 | OpenTelemetry trace IDs, alerts in 11.6 | Alert tests |
| NFR-MNT-01 | Rules enforced in services and DB, each with tests; coverage gate at 80% | CI coverage gate |
| NFR-MNT-02 | Versioned configuration (ADR-11), country as configuration from R1 with copying (ADR-16, 6.9), thin line modules (ADR-21), adapters (ADR-10) | R1: open a test country in staging by copying Ghana's configuration with no code change. R2: add a test product line by configuration only |
| NFR-SCL-01 | Indexes and partitioning plan (audit by month; evidence by size of index), read replica for analytics, horizontal workers; recurring lines add many small rows (invoices, visits, rent periods), indexed by client and date | Load test with 2,000 cases, 500 projects, 20,000 listings, plus 5,000 invoices and 4,000 visits a month (assumption) |
| NFR-LOC-01 | Next.js i18n message files; Django gettext; translation files shared by both React Native apps; notification templates per language | Lint for hard-coded strings |
| NFR-AUD-01 | Audit retention at least the longest class covered; partitions kept; readable through search API | Retention test |
| NFR-STORE-01 | Store builds only, privacy labels and Data safety generated from `dpr_data_catalogue` with a CI check, in-app account deletion, fees outside in-app purchase, financial declarations, review demo account (8.9, 8.10) | Store review checklist and store approval of each release (documents 05 and 06) |
| NFR-STORE-02 | Minimum OS set from active-user share per country, reviewed every six months; `min_app_version` per app and platform (8.10) | OS share report every six months |

---

## 13. Requirement coverage

Every FR ID in document 01 version 0.15 appears below, one row per module, so a text comparison of the two documents finds no gap.

| FR module | FR IDs | Django app and front ends | Main tables | Main endpoints | Sections |
|---|---|---|---|---|---|
| ACC | FR-ACC-001, FR-ACC-002, FR-ACC-003, FR-ACC-004, FR-ACC-005, FR-ACC-006, FR-ACC-007, FR-ACC-008, FR-ACC-009, FR-ACC-010, FR-ACC-011, FR-ACC-012, FR-ACC-013 | `accounts`; portal, backoffice, app | `acc_person`, `acc_role_grant`, `acc_professional_licence`, `acc_identity_check`, `acc_national_id_check`, `acc_representative_grant`, `acc_organisation`, `acc_family_member`, `acc_bank_account`, `acc_vetting` | `/v1/auth/*`, `/v1/me*`, `/v1/home`, `/v1/family-members`, `/v1/bank-accounts`, `/v1/organisations`, `/v1/admin/users/invitations`, `/v1/admin/licences`, `/v1/national-id-checks` | 6.4, 6.15, 9.4, 10.3, 10.4, ADR-25 |
| ORD | FR-ORD-001, FR-ORD-002, FR-ORD-003, FR-ORD-004, FR-ORD-005, FR-ORD-006, FR-ORD-007 | `orders`; portal | `ord_order`, `ord_terms_acceptance`, referral tables | `/v1/orders`, `/v1/catalogue/tiers`, `/v1/offline-payments`, `/v1/projects/{id}/extra-inspections` | 5.1, 7.5 |
| PAY | FR-PAY-001, FR-PAY-002, FR-PAY-003, FR-PAY-004, FR-PAY-005, FR-PAY-006, FR-PAY-007, FR-PAY-008 | `payments`; portal, backoffice | `pay_fee_payment`, `pay_refund`, `pay_settlement_line`, `pay_invoice` | `/v1/orders/{id}/payments`, `/v1/refunds`, `/v1/reconciliation/issues`, `/v1/hooks/*` | ADR-03, ADR-24, 6.4, 6.8, 6.15, IF-02 |
| CASE | FR-CASE-001, FR-CASE-002, FR-CASE-003, FR-CASE-004, FR-CASE-005, FR-CASE-006, FR-CASE-007, FR-CASE-008, FR-CASE-009, FR-CASE-010, FR-CASE-011, FR-CASE-012, FR-CASE-013, FR-CASE-014, FR-CASE-015, FR-CASE-016 | `cases`; backoffice, portal | `case_case`, `case_task`, `case_status_message`, `case_risk_screen`, `case_party`, `case_search_request`, `safety.incident` | `/v1/cases*`, `/v1/tasks/*`, `/v1/work-queue`, `/v1/assets/{id}/fresh-searches`, `/v1/cases/{id}/parties`, `/v1/cases/{id}/search-requests`, `/v1/search-requests/*` | 6.5, 6.6, 6.7, 6.15, 9.5, ADR-25 |
| RPT | FR-RPT-001, FR-RPT-002, FR-RPT-003, FR-RPT-004, FR-RPT-005, FR-RPT-006, FR-RPT-007, FR-RPT-008, FR-RPT-009, FR-RPT-010, FR-RPT-011, FR-RPT-012 | `reports`; backoffice, portal | `rpt_report`, `rpt_section`, `rpt_signature`, `rpt_condition`, `rpt_recheck_draw`, `rpt_recheck`, `rpt_incident` | `/v1/reports/*`, `/v1/report-verifications`, `/v1/rechecks*`, `/v1/report-incidents/*` | 5.2, 6.5, 6.15, 7.12, ADR-15, ADR-25 |
| GEO | FR-GEO-001, FR-GEO-002, FR-GEO-003, FR-GEO-004, FR-GEO-005, FR-GEO-006, FR-GEO-007, FR-GEO-008 | `geo`; backoffice | `geo_asset`, `geo_boundary_version`, `geo_overlay_*`, `geo_monitoring_alert` | `/v1/assets/{id}/*`, `/v1/admin/overlay-layers`, `/v1/geo/ghana-post` | 6.4, IF-04 to IF-06 |
| ESC | FR-ESC-001, FR-ESC-002, FR-ESC-003, FR-ESC-004, FR-ESC-005, FR-ESC-006, FR-ESC-007, FR-ESC-008, FR-ESC-009, FR-ESC-010, FR-ESC-011, FR-ESC-012, FR-ESC-013, FR-ESC-014, FR-ESC-015, FR-ESC-016, FR-ESC-017, FR-ESC-018, FR-ESC-019, FR-ESC-020, FR-ESC-021, FR-ESC-022, FR-ESC-023, FR-ESC-024 | `escrow`; portal, backoffice | `esc_escrow`, `esc_condition`, `esc_bank_event`, `esc_release_instruction`, `esc_payee`, `esc_payee_change`, `esc_escrow_payee`, `esc_incident_freeze`, `esc_standing_approval`, `esc_programme_account`, `esc_bank_position`, `esc_fx_account`, `esc_programme_rate`, `esc_fx_quote`, `esc_fx_conversion`, `esc_fx_rate_observation`, `esc_fx_comparison_run`, `esc_fx_comparison_item`, views `esc_confirmed_funds` and `esc_held_statement`, `core_approval*` | `/v1/escrows*`, `/v1/escrows/{id}/statement`, `/v1/escrows/{id}/funds`, `/v1/escrows/{id}/bank-positions`, `/v1/bank-positions/{id}/resolve`, `/v1/escrows/{id}/deposits/{event_id}/refund-exceptions`, `/v1/release-instructions/*`, `/v1/payees*`, `/v1/payee-changes/*`, `/v1/standing-approvals*`, `/v1/bank-statements`, `/v1/admin/programme-accounts`, `/v1/escrows/{id}/deposit-routes`, `/v1/escrows/{id}/fx-quotes`, `/v1/fx-quotes/{id}/accept`, `/v1/escrows/{id}/conversion-choice`, `/v1/escrows/{id}/conversions`, `/v1/fx-conversions/{id}/resolve`, `/v1/fx/comparison`, `/v1/admin/fx-observations`, `/v1/admin/programme-rates` | 5.3, 5.12, 6.5, 6.11, 6.15, 6.16, 6.17, 7.6, 7.12, 9.1, 9.2, 9.6, IF-01, IF-14, IF-15, ADR-17, ADR-18, ADR-24, ADR-26, ADR-27 |
| EVD | FR-EVD-001, FR-EVD-002, FR-EVD-003, FR-EVD-004, FR-EVD-005, FR-EVD-006 | `evidence`; all | `evd_evidence`, `evd_link` | `/v1/uploads`, `/v1/evidence/{id}/link` | ADR-04, 6.6, 10.7 |
| MOB | FR-MOB-001, FR-MOB-002, FR-MOB-003, FR-MOB-004, FR-MOB-005, FR-MOB-006, FR-MOB-007, FR-MOB-008, FR-MOB-009, FR-MOB-010, FR-MOB-011, FR-MOB-012 | `mobile`; Haily Field on iOS and Android | `mob_device`, `mob_submission*`, `mob_checkin`, `mob_fraud_flag` | `/v1/mobile/*`, `/v1/mobile/devices/challenge`, `/v1/mobile/check-ins`, `/v1/mobile/check-outs` | 5.4, 5.8, 7.7, 8, 8.8, ADR-19, ADR-22 |
| APP | FR-APP-001, FR-APP-002, FR-APP-003, FR-APP-004, FR-APP-005, FR-APP-006 | No Django app of its own; Haily client app (all six), Haily Field (FR-APP-004, FR-APP-006); server parts in NTF, DPR, ADM and PAY | `ntf_push_device`, `dpr_request`, `adm_setting` (`min_app_version`, `app_fee_payment_mode`), `pay_fee_payment` | `/v1/auth/token`, `/v1/me/push-devices`, `/v1/me/deletion-requests`, `/v1/app-config`, `/v1/admin/app-versions`, and the portal's client endpoints | 8.9, 8.10, 10.2, 10.3, ADR-22 |
| BLD | FR-BLD-001, FR-BLD-002, FR-BLD-003, FR-BLD-004, FR-BLD-005, FR-BLD-006, FR-BLD-007, FR-BLD-008, FR-BLD-009, FR-BLD-010, FR-BLD-011, FR-BLD-012, FR-BLD-013 | `construction`; portal, backoffice, app | `bld_project`, `bld_milestone`, `bld_inspection`, `bld_defect`, `bld_conflict_link`, `bld_variation`, `bld_reprice` | `/v1/projects/*`, `/v1/milestones/*`, `/v1/panel-members`, `/v1/defects/*` | 5.4, 6.6 |
| PRJ | FR-PRJ-001, FR-PRJ-002, FR-PRJ-003, FR-PRJ-004, FR-PRJ-005 | `projectfunds`; portal, backoffice | `prj_supplier`, `prj_invoice`, `prj_background_check`, `prj_aml_review`, shared `bld_project` and `bld_milestone` | `/v1/projects`, `/v1/projects/{id}/background-checks`, `/v1/projects/{id}/invoices` | 4.2, 6.8 |
| LST | FR-LST-001, FR-LST-002, FR-LST-003, FR-LST-004, FR-LST-005, FR-LST-006, FR-LST-007, FR-LST-008, FR-LST-009, FR-LST-010 | `listings`; portal (SSR) | `lst_listing`, `lst_reservation`, `lst_enquiry` | `/v1/listings*` | 5.5, 6.6 |
| RAT | FR-RAT-001, FR-RAT-002, FR-RAT-003, FR-RAT-004 | `ratings`; portal | `rat_rating`, `rat_track_record` | `/v1/ratings`, `/v1/track-records/*` | 6.8 |
| DSP | FR-DSP-001, FR-DSP-002, FR-DSP-003, FR-DSP-004, FR-DSP-005 | `disputes`; portal, backoffice | `dsp_dispute`, `dsp_subject_link`, `dsp_statement` | `/v1/disputes*` | 6.5 trigger, 6.6 |
| PTR | FR-PTR-001, FR-PTR-002, FR-PTR-003, FR-PTR-004 | `partners`; partner API | `ptr_api_client`, `ptr_usage_event`, `dpr_consent` | `/partner/*` | 5.6, 7.8 |
| NTF | FR-NTF-001, FR-NTF-002, FR-NTF-003, FR-NTF-004, FR-NTF-005 | `notifications` | `ntf_template`, `ntf_message`, `ntf_preference`, `ntf_push_device` | `/v1/me`, `/v1/me/push-devices`, `/v1/admin/notification-templates` | IF-07, 8.9 |
| ADM | FR-ADM-001, FR-ADM-002, FR-ADM-003, FR-ADM-004, FR-ADM-005 | `administration`; backoffice | `adm_config_version`, `adm_locked_text_version`, `adm_setting`, `adm_price`, `adm_partner` | `/v1/admin/*` | ADR-11, 6.8 (`adm_setting` keys, including the foreign currency buffer and the comparison providers from 01 v0.15), 6.9, 6.17 |
| AUD | FR-AUD-001, FR-AUD-002, FR-AUD-003, FR-AUD-004 | `audit`; backoffice | `aud_event`, `aud_anchor` | `/v1/audit-events` | ADR-05, 6.7 |
| ANL | FR-ANL-001, FR-ANL-002, FR-ANL-003 | `analytics`; backoffice | `anl_*` views, `anl_export_log` | `/v1/analytics/*` | 11.6 |
| DPR | FR-DPR-001, FR-DPR-002, FR-DPR-003, FR-DPR-004, FR-DPR-005 | `dataprotection`; backoffice | `dpr_*` | `/v1/dpr/*`, `/v1/consents` | 6.10, 10.9 |
| REC | FR-REC-001, FR-REC-002, FR-REC-003, FR-REC-004 | `records`; backoffice, portal | `rec_*` | `/v1/records/*` | 4.2 |
| CTY | FR-CTY-001, FR-CTY-002, FR-CTY-003, FR-CTY-004 | `countries`; backoffice | `cty_country`, `cty_cell`, `cty_country_config`, `cty_directory`, `country_id` on every tenant-scoped table | `/v1/admin/countries`, `/v1/admin/countries/{id}/config-versions`, `/v1/admin/cells`, `/v1/analytics/metrics` | ADR-16, 6.1, 6.9, 11.1 |
| FEE | FR-FEE-001, FR-FEE-002, FR-FEE-003, FR-FEE-004, FR-FEE-005, FR-FEE-006, FR-FEE-007 | `fees`; portal, backoffice | `fee_institution`, `fee_institution_contact`, `fee_invoice`, `fee_payment`, `fee_schedule`, `fee_runner_task`, shared `esc_payee`, `esc_escrow` (held_funds), `case_case` (institution_verification) | `/v1/institutions*`, `/v1/invoices*`, `/v1/fee-payments/{id}/receipts`, `/v1/fee-schedules`, `/v1/family-members/{id}/statement` | 5.7, 6.11, 6.12, 7.9, 7.12, IF-10 |
| CARE | FR-CARE-001, FR-CARE-002, FR-CARE-003, FR-CARE-004, FR-CARE-005, FR-CARE-006 | `care`; portal, backoffice, field app | `care_plan`, `care_plan_item`, `care_carer`, `care_visit`, `care_visit_item`, `care_confirmation`, `care_concern`, shared `acc_vetting`, `mob_checkin` | `/v1/care-plans*`, `/v1/carers*`, `/v1/care-visits*`, `/v1/concerns`, `/v1/mobile/check-ins`, `/v1/mobile/visits/*` | 5.8, 6.12, 7.10, 7.12, 8.8, ADR-19, ADR-20 |
| PMG | FR-PMG-001, FR-PMG-002, FR-PMG-003, FR-PMG-004, FR-PMG-005, FR-PMG-006 | `propertymgmt`; portal, backoffice, field app | `pmg_managed_property`, `pmg_tenancy`, `pmg_rent_period`, `pmg_statement_mandate`, `pmg_repair`, `pmg_repair_quote`, `pmg_inspection`, shared `acc_bank_account`, `esc_statement_line`, `esc_escrow` (repair) | `/v1/managed-properties*`, `/v1/tenancies/{id}`, `/v1/repairs*` | 5.9, 6.13, 7.11, 7.12, 9.3 |
| TSK | FR-TSK-001, FR-TSK-002, FR-TSK-003, FR-TSK-004, FR-TSK-005 | `errands`; portal, backoffice, field app | `tsk_errand`, `tsk_errand_document`, `tsk_errand_step`, `tsk_agent`, `tsk_handover`, `adm_config_version` (errand_catalogue), shared `acc_vetting`, `esc_escrow` (held_funds), `pay_fee_payment` (Haily's charge, FR-TSK-002), `pro_payable` (the agent's pay, FR-TSK-003) | `/v1/errand-catalogue`, `/v1/errands*`, `/v1/mobile/errands/*` | 5.10, 5.11, 6.13, 6.14, 7.12, 8.8 |
| CHT | FR-CHT-001, FR-CHT-002, FR-CHT-003, FR-CHT-004, FR-CHT-005, FR-CHT-006 | `chat`; portal, backoffice, both apps | `cht_thread`, `cht_message`, `cht_report`, `adm_config_version` (chat_lists), `evd_evidence` (seals) | `/v1/chats*`, `/v1/mobile/chats*` | 6.13 |
| INS | FR-INS-001, FR-INS-002, FR-INS-003, FR-INS-004 | `insurance`; portal, backoffice | `ins_product`, `ins_application`, `ins_policy`, `ins_premium`, `ins_claim`, shared `esc_payee` (insurer) | `/v1/insurance/*` | 6.12, 7.12, IF-11 |
| EVT | FR-EVT-001, FR-EVT-002, FR-EVT-003 | `events`; portal, backoffice | `evt_event`, `evt_vendor`, `evt_vendor_payment`, shared `esc_payee`, `esc_escrow` (event), `case_case` (vendor_verification), `care_confirmation` | `/v1/events*`, `/v1/vendor-payments/*` | 6.13, ADR-20 |
| PRO | FR-PRO-001, FR-PRO-002, FR-PRO-003, FR-PRO-004, FR-PRO-005, FR-PRO-006, FR-PRO-007, FR-PRO-008, FR-PRO-009, FR-PRO-010, FR-PRO-011, FR-PRO-012, FR-PRO-013 | `profpay`; backoffice (professionals' My pay and staff screens), Haily Field from R2 | `pro_agreement`, `pro_scope`, `pro_rate_card`, `pro_payable`, `pro_expense_claim`, `pro_payment_run`, `pro_payment_line`, `pro_document`, shared `esc_payee` (kind `contracted_professional`), `core_approval_request`, `case_cost_item`, `adm_partner` (operating account) | `/v1/me/pro/*`, `/v1/admin/pro/*`, `/v1/pro/*` | ADR-23, 5.11, 6.14, 7.4, 7.12, 8.8, 10.2, 10.4, 10.5 |
| OWN/WCH | FR-CASE-017, FR-CASE-018, FR-ESC-030, FR-WCH-001, FR-WCH-002, FR-WCH-003, FR-WCH-004, FR-WCH-005, FR-WCH-006, FR-WCH-007, FR-WCH-008, FR-WCH-009 | `ownership`, `escrow` (purchase conditions), `cases` (module-driven lines), `geo` (enrolment); portal, backoffice, both apps | `own_registration`, `own_land_watch`, `own_watch_check`, `own_watch_alert`, `esc_condition`, `case_case`, `case_task` | `/v1/registrations*`, `/v1/land-watches*`, `/v1/watch-checks*`, `/v1/watch-alerts*` | 4.2, 6.8, 7.4, 7.12 |

Business rules: RUL-01 (ADR-03, 6.4), RUL-02 (6.5), RUL-03 (ADR-12, 5.2), RUL-04 (6.5, ADR-11), RUL-05 (6.3, 6.5), RUL-06 (6.5, with `release_part` for a held-back share), RUL-07 (6.5 trigger, `fresh_search_window_days` 14 `[TO VERIFY]` counted from `case_search_request.registry_result_date`, 6.15), RUL-08 (8.1, 8.8), RUL-09 (6.5, 6.6), RUL-10 (6.6), RUL-11 (6.5, 6.11 `esc_standing_approval`, 10.4), RUL-12 and RUL-13 (6.6, 7.12), RUL-14 (5.5), RUL-15 (6.5), RUL-16 (5.6, 6.7), RUL-17 (6.5, 6.7, 10.9), RUL-18 (5.4, 7.12), RUL-19 (6.8), RUL-20 (6.5), RUL-21 (6.8, 6.11 payee kind supplier only), RUL-22 (ADR-17, 6.5 trigger, 6.11 `esc_payee`, 9.2), RUL-23 (6.5 trigger, 6.12 `care_visit` and `care_confirmation`, 6.13 `tsk_errand_step`, ADR-20), RUL-24 (6.4 `acc_bank_account`, 6.13 `pmg_managed_property` trigger, 9.3), RUL-25 (6.12 `ins_policy`, `ins_premium`, `ins_claim`; no `premium` purpose in `pay_fee_payment`), RUL-26 (ADR-23, 6.14 `pro_scope`, `pro_rate_card`, `pro_payable`, the `work.accepted` schema), RUL-27 (ADR-23, 6.11 payee kind `contracted_professional`, 6.14 separation table, 10.2, 10.5), RUL-28 (ADR-24, 5.12, 6.5 trigger, 6.11 `account_version` and `cooling_off_until`, 6.15 `esc_payee_change` and `esc_escrow_payee`, 10.2), RUL-29 (ADR-24, 6.5 `refund_source_event_id` and trigger, 6.8 `esc_bank_event` source account and `pay_refund`, 6.15, 9.1), RUL-30 (ADR-25, 6.5 and 6.6 triggers, 6.15 `case_search_request`, 9.5, 10.4, 10.5), RUL-31 (ADR-25, 6.11 `esc.payee_identity()`, 6.15 `acc_national_id_check` and `case_party`, 9.4), RUL-32 (ADR-25, 6.14 unit `recheck`, 6.15 `rpt_recheck_draw`, `rpt_recheck`, `rpt_incident`, `esc_incident_freeze`, 7.12), RUL-33 (ADR-26, 5.3, 6.5 release clock columns, 6.16, 7.12 `escrow.dispatch_instruction` and `escrow.release_clock_watch`, 9.1), RUL-34 (ADR-26, 6.5 `programme_account_id`, `virtual_account_ref` and trigger, 6.8 `esc_bank_event.virtual_account_ref`, 6.16 `esc_programme_account`, `esc_bank_position`, `esc_confirmed_funds`, 9.1, 10.2; from 01 v0.15 per currency with `esc_fx_account`, 6.17), RUL-35 (ADR-27, 6.5 `esc.price_currency()`, 6.17 `esc_fx_quote` with `tenmina_margin` fixed at zero, `esc_programme_rate`, `esc_fx_conversion`, `esc_fx_comparison_run`, 9.1, 9.6, 10.2), RUL-36 (ADR-27, 5.3, 6.5 `conversion_choice`, `fx_buffer_pct`, instruction kind `conversion`, shortfall blocker and `esc.unused_funds()`, 6.17, 7.12 `escrow.fx_buffer_watch` and `escrow.unused_funds`).

Interfaces: IF-01 to IF-09 (section 9; IF-03 also 9.4, IF-09 also 9.5), IF-10 and IF-11 (section 9, 9.2, 9.3), IF-12 (ADR-22, 8.2, 8.10, document 06), IF-13 (6.8 `adm_partner` operating kinds, 6.14), IF-14 (ADR-27, 6.8 `adm_partner` kind `rate_source`, 6.17 `esc_fx_rate_observation`, section 9 and 9.6, 7.12 `escrow.fx_collect_rates`, TQ-37), IF-15 (ADR-27, 3.1, 6.8 `adm_partner` kind `transfer_partner` and `esc_bank_event.deposit_route`, 6.17, section 9 and 9.6, TQ-38). Questions: Q-28 (ADR-24, ADR-26, TQ-02, TQ-34), Q-29 (ADR-26, IF-01, 6.11, TQ-15, TR-26), Q-30 (ADR-26, 6.5 `held_back_amount`, 6.16, I-47), Q-32 (ADR-27, 6.5 `esc.price_currency()`, 6.9 price currencies in the country configuration), Q-33 (ADR-27, 6.17 `esc_programme_rate`, 6.8 `transfer_partner` limits, TR-28, TQ-36, TQ-38). Release timing: NFR-PERF-06 (section 12, 6.16, 7.12, TR-27, TQ-35). Store NFRs: NFR-STORE-01 and NFR-STORE-02 (section 12, 8.10). Journeys: J-01 (5.1, 5.2), J-02 (5.3, 5.12), J-03 (5.4), J-04 (5.5), J-06 (5.6), J-09 (5.7), J-10 (5.8), J-11 (5.9), J-12 (5.10).

---

## 14. Risks and open technical questions

### 14.1 Technical risks

| ID | Risk | Effect | Mitigation | Link |
|---|---|---|---|---|
| TR-01 | Q-07 ruling requires hosting in Ghana | AWS region unusable for personal data | Region-agnostic Terraform; keep options for in-country cloud or colocation `[TO VERIFY]`; split personal data store if needed | Q-07, C-09 |
| TR-02 | Bank offers neither API nor statement file | Manual entry load grows with volume | Manual adapter with proof; volume trigger to renegotiate | Q-01, AS-03 |
| TR-03 | Object Lock periods set before Q-08 is answered | Data kept longer than lawful, or deleted too early | Set the compliance-mode retain-until date to the shortest period the lawyer confirms as safe, since it can be extended later but never shortened; extend by legal hold when needed; get an interim minimum from the lawyer before R1 go-live `[TO VERIFY]` | Q-08 |
| TR-04 | Low-end phones lack hardware key storage | Weaker evidence assurance | Allow with `software_key` flag and reviewer check; inspector visit still required | C-08, FR-MOB-004 |
| TR-05 | Small team cannot run the stack | Outages and slow fixes | Managed services only; runbooks and alerts in document 06 | C-07 |
| TR-06 | Overlay layer data unavailable or poor | Section 7 relies on manual work | Manual digitising path; layer version on every result | AS-06 |
| TR-07 | Vendor data locations conflict with Act 843 | Need to change vendors | Record each in `dpr_data_location`; adapters make switching cheap | Q-02, Q-03, Q-07 |
| TR-08 | Audit chain serialisation becomes a bottleneck | Slower writes | Load test; partition chains per country if needed | NFR-SCL-01 |
| TR-09 | Institutions will not accept bank transfers with an invoice reference (AS-10) | Many institutions are not eligible for direct payment; the line reaches fewer families | No cash route by design (FR-FEE-006). Ask the largest schools and hospitals to accept transfers first; measure the share of requested institutions marked not eligible each month and report it at the line's gate `[TO VERIFY]` | AS-10, FR-FEE-006, Q-16 |
| TR-10 | The bank will not share an owner's account statement under a mandate | Rent tracking falls back to owner uploads | Manual adapter; owner-forwarded credit alerts; consider the rent account at the partner bank only | FR-PMG-003, TQ-17 |
| TR-11 | A second cell for country 2 doubles infrastructure and operations for a team of two or three | Outages, cost, slower releases | Join the Ghana cell unless the law forbids it; automate cell creation fully in Terraform; one shared on-call rota | ADR-16, C-07, Q-15 |
| TR-12 | Care readings, concerns and insurance applications are special category data with stricter rules | Fines or forced redesign | Own KMS key, minimal retention, no analytics, lawyer's opinion before CARE and INS open | C-02, FR-CARE-006, FR-INS-002 |
| TR-13 | Carers face unsafe households or false accusations | Harm to carers; disputes over pay | Risk screen for new addresses, safety button, check-in evidence, concerns path, hidden contact details | RUL-17, FR-CARE-003, P-17 |
| TR-14 | Bank account name verification stays manual (letters) at volume | Slow onboarding of institutions and suppliers; forged letters | Name enquiry API when available (TQ-14); letters checked by two people; re-verification yearly | RUL-22, FR-ESC-015 |
| TR-16 | React Native start time or size misses NFR-PERF-05 on 2 GB Android phones | Slow app for contractors and carers; poor ratings | Performance spike before R2 feature work; Hermes, lazy screens, no heavy SDKs; size and start checks in CI; move a slow screen to a native view if needed | NFR-PERF-05, ADR-22 |
| TR-17 | iOS limits background work: uploads may wait until iOS allows them, and stop if the user force-quits the app | Evidence reaches the server later; time-gap flags | Background `URLSession` transfers from files; resume on launch; queue screen shows what is waiting and asks the user to open the app on Wi-Fi; time-gap rule allows offline time | FR-MOB-005, FR-MOB-011 |
| TR-18 | Attestation gaps: phones without Google Play, old Play services, devices failing integrity, or attestation outages | Some field users cannot register; registration delays | Publish the supported device list; lend a supported phone to panel members who need one `[TO VERIFY]`; retry with back-off; never accept a side-loaded build | FR-MOB-004, C-08, NFR-STORE-02 |
| TR-19 | Store rejection or slow review: payment rules (Q-23), financial app rules (Q-24), privacy disclosures, or a review queue that delays a fix | R2 go-live or an urgent fix slips | Rehearse a first submission early; fees on the web until Q-23 is answered; review notes and demo account ready; review lead time in the release calendar; expedited review request for urgent fixes (document 06) | C-14, NFR-STORE-01, AS-14 |
| TR-15 | A client with activity in two cells gets a split experience | Confusion, support load | Linked accounts through the directory; one cell at a time in the home dashboard; defer until a second cell exists | ADR-16, TQ-13 |
| TR-20 | Haily's operating bank or mobile money provider does not accept a bulk payment file, or changes its format without notice (Q-26) | Each professional is paid by a transfer keyed by hand; pay is late | Spike before build (document 04); fallback is manual entry from the approved run, each entry checked by a second person against the run's lines and hash; format version on `pro_payment_run.file_format` | Q-26, FR-PRO-005, TQ-27 |
| TR-21 | Withholding tax and reporting rules per country are unknown or change (Q-25) | Wrong deductions, penalties, professionals' trust lost | Rules as versioned country configuration; an accountant signs each country's rules before its first run; deductions shown on every remittance advice; corrections are new lines, never edits | Q-25, FR-PRO-007, TQ-28 |
| TR-22 | Access to the national identity system is not granted to Haily or its provider, is slow, or is often down | Reports, payee verifications and payee changes stall; sellers lose patience | Licensed provider as a second adapter; retry job and staff queue; plain client status messages; no fallback to photocopies by design; measure waiting time per check | FR-ACC-013, RUL-31, TQ-32 |
| TR-23 | Some regions' searches can only be done at the registry office, or the online portal is unreliable | Staff time at registry offices; slower searches | Staff confirmation path in 9.5; plan staff visits per region; measure search turnaround and report it at each gate | FR-CASE-016, RUL-30, TQ-33 |
| TR-24 | The cooling-off period delays legitimate payments, for example a seller who changes bank close to completion | Completion slips; pressure on staff to bypass the lock | Lock the account at terms and say so in the escrow terms; ask sellers to confirm their account before agreement; no override path exists to press for | RUL-28, FR-ESC-016 |
| TR-25 | Too few licensed professionals with no link to a case in a small market | Re-checks late or skipped; RUL-32 not met | Pool re-checkers across regions; skipped items carried into the next draw and reported to the founder each month; recruit re-checkers before R1 go-live `[TO VERIFY]` | RUL-32, FR-RPT-012 |
| TR-26 | The partner bank cannot give each escrow its own virtual account number or a daily figure per escrow, or gives them only by hand (Q-29) | No per-escrow reconciliation; manual entry load; releases blocked by late figures | Pilot with one bank account per escrow (`single_escrow`, RUL-34) until the bank offers virtual accounts; manual daily entry with a second-person check; ask for virtual accounts in the bank agreement before R1 escrow go-live | RUL-34, FR-ESC-019, Q-29, TQ-15 |
| TR-27 | The bank's cut-off times or internal approvals make it pay later than `[2 working days, TO VERIFY]`, so NFR-PERF-06 is missed | Sellers wait; completions slip; pressure for a shortcut | The release clock shows where the time goes; instructions sent the same working day; agree payment times and cut-offs in the bank agreement (TQ-35); report the median at each gate; no step of the approval is dropped to save time | NFR-PERF-06, FR-ESC-018, RUL-33 |
| TR-28 | The partner bank will not give a written programme rate per currency and amount band, will not convert between an escrow's own virtual accounts or on arrival, or does not state the rate and fees applied on each conversion (Q-33, Q-29) | No basis to check a conversion; FR-ESC-023 cannot run on bank routes; clients see estimates only | Make the written programme rate and a conversion advice with rate and fees conditions of escrow go-live (document 06); until then offer only routes that deliver local currency into the escrow, with the delivered amount checked | RUL-35, FR-ESC-022, FR-ESC-023, Q-33, TQ-36 |
| TR-29 | Rate sources limit automated collection, change format or go down, or providers deliver less than they publish | Comparison partial; no "best rate" statement; quotes refused while the reference is stale | Two reference sources; manual entry with proof and a second person; partner deliveries checked against their quotes; each source's terms of use checked before collection (TQ-37) | FR-ESC-024, IF-14, IF-15 |
| TR-30 | The exchange rate moves more than the buffer while money is held in foreign currency | A release is short on completion day; the seller waits for a top-up | Conversion on deposit stays the default; `escrow.fx_buffer_watch` warns the client daily; the client may convert early on an accepted quote; the buffer is reviewed with real movements `[TO VERIFY]` | RUL-36, FR-ESC-022 |

### 14.2 Open technical questions

| ID | Question | Owner | Needed by | Link |
|---|---|---|---|---|
| TQ-01 | Final primary and backup regions | Product and engineering lead with lawyer | R1 start | Q-07 |
| TQ-02 | Release instruction format, channel and signature the bank accepts | Founder with bank | R1 escrow go-live | Q-01, Q-28 |
| TQ-03 | Statement file format (CSV, MT940 or other) and delivery (SFTP or portal) | Founder with bank | R2 | Q-01, AS-03 |
| TQ-04 | Is RDS cross-region automated backup replication available from af-south-1 to the chosen second region? | Engineering | R1 | NFR-AVL-02 |
| TQ-05 | If a dispute opens after release approval but before the bank pays, can the bank recall the instruction? | Founder with bank | R1 | RUL-15 |
| TQ-06 | Retention periods per data class for Object Lock | Lawyer, insurer | R1 | Q-08 |
| TQ-07 | How to answer a partner point query that matches several plots | Product | R2 | FR-PTR-001 |
| TQ-08 | Approval window length for milestones and whether lapse counts as approval. Resolved in 01 version 0.2: silence is never approval; reminders follow the configured period; the open part is tracked as Q-13 | Founder, lawyer | R2 | 01 C8 Milestone, Q-13 |
| TQ-09 | Thresholds for fraud flags (buffer, time gap, near-duplicate) | Operations | R2 | FR-MOB-011 |
| TQ-10 | Minimum Android and iOS versions and share of Android devices without hardware keys. Partly answered by 01 v0.6: Android 8.0 and iOS 15 `[TO VERIFY]`, reviewed every six months (NFR-STORE-02); Q-09 is closed | Operations | R2 | C3, NFR-STORE-02 |
| TQ-11 | Is Ghana Post GPS lookup available to third parties, and on what terms? | Product | R1 | IF-06 |
| TQ-12 | Amount threshold for FR-NTF-004 (now configurable in FR-ADM-005; the value is open) | Product | R1 | FR-NTF-004 |
| TQ-13 | Does country 2's law require in-country or in-region hosting, and so a second cell? How are a client's accounts in two cells linked? | Lawyer, product and engineering lead | Country 2 day-90 gate (about month 9) | Q-15, FR-CTY-002, ADR-16 |
| TQ-14 | Does the partner bank offer an account name enquiry for accounts at any bank, and on what terms? | Founder with bank | R1 escrow go-live | RUL-22, FR-ESC-015, 9.2 |
| TQ-15 | How does the bank hold held funds: a named sub-account per client, or one trust account with client references? What deposit reference format? From 01 v0.13 the question covers every escrow and is Q-29: can the bank give each escrow and held amount a virtual account number in one escrow account per currency and country, and report each one's figure daily, by which channel and format? Until answered, a pilot uses one account per escrow (RUL-34) | Founder with bank | R1 escrow go-live | FR-ESC-014, FR-ESC-019, RUL-34, ADR-18, ADR-26, Q-29 |
| TQ-16 | How is a visit confirmed when the family member has no phone of their own? Is a staff call plus sampling acceptable to the lawyer and insurer? | Operations, lawyer | R2 | FR-CARE-004, ADR-20 |
| TQ-17 | Will the bank share a customer's account statement with Haily under the owner's mandate, by file or API? | Founder with bank | R2 | FR-PMG-003, RUL-24, 9.3 |
| TQ-18 | Are carers paid as individuals or through an agency, and which is the payee of record? Errand agents are paid by Haily under PRO from 01 v0.8 (FR-TSK-003); their payee is the party named in their agreement (TQ-29). | Operations, lawyer | R2 | RUL-22, RUL-23, FR-CARE-004, Q-19 |
| TQ-19 | Which of the two premium routes in FR-INS-002 does each insurer accept, and what intermediary licence does each route need? | Founder, lawyer | R2 | FR-INS-002, RUL-25, C-11, Q-17 |
| TQ-20 | Which institutions can send invoices and receipts by portal or file, and in what format? | Operations | R2 | IF-10, Q-16 |
| TQ-21 | Source and update cadence of official fees in the errand catalogue per country | Operations | R2 | FR-TSK-001 |
| TQ-23 | Which build service and over-the-air update tool (EAS Build and EAS Update, or fastlane with another update service), and does each store accept the update policy in 8.10? | Product and engineering lead | Before R2 build starts | ADR-22, C-14 |
| TQ-24 | Will the stores accept fee payment through the payment provider inside the app, and on which platforms and countries? Sets `app_fee_payment_mode` | Product lead | Before R2 app submission | Q-23, AS-14, FR-APP-005 |
| TQ-25 | Which Play Integrity device verdict level to require, and how to serve field users on phones without Google Play | Operations, engineering | R2 | FR-MOB-004, TR-18 |
| TQ-26 | Local queue library on both platforms: op-sqlite with SQLCipher, or WatermelonDB over SQLite | Mobile developer | First R2 spike | FR-MOB-005, FR-MOB-009 |
| TQ-22 | Pricing per line confirms the provisional Haily fee purposes in `pay_fee_payment` (institution service, care service, property management, errand and event service fees) | Founder | R1, R2 | Q-20, FR-PAY-005 |
| TQ-27 | Which bulk payment file formats do Haily's operating bank and mobile money provider accept, through which channel and cut-off times? Do they offer dual authorisation and a confirmation file? | Founder with the bank | R1, before the first payment run | Q-26, FR-PRO-005, FR-PRO-009 |
| TQ-28 | Withholding rates, registration, filing and remittance deadlines for payments to contracted professionals in each country, and whether reimbursed expenses carry withholding | Accountant, lawyer | R1 start for Ghana; each country's manual phase | Q-25, FR-PRO-007 |
| TQ-29 | When a law or survey firm signs the agreement, may the firm be the payee instead of the professional? | Lawyer, founder | R1 | FR-PRO-006, I-35 |
| TQ-30 | Is a runner's part month paid pro rata by calendar days, and who closes the month? | Operations | R1 | FR-PRO-002, I-37 |
| TQ-31 | Does the partner bank's deposit confirmation and statement line give the remitter's account number and name for every deposit, including international transfers, remittance companies, mobile money and cash at a branch? | Founder with bank | R1 escrow go-live | FR-ESC-017, RUL-29, I-41 |
| TQ-32 | How does Haily reach the national identity system: directly on the National Identification Authority's verification platform or through a licensed provider; on what terms; what does a check return; and can the response leave out the photo and other biometric data? The same for each new country | Founder, lawyer | R1 start | FR-ACC-013, RUL-31, IF-03, 9.4 |
| TQ-33 | Can a company hold an account on the Lands Commission online portal, submit searches for every region and download results with a reference that can be checked later? Which regions still need the office, and does the client service unit send results to the applicant's account? | Operations | R1 start | FR-CASE-016, RUL-30, IF-09, 9.5 |
| TQ-34 | Once Q-28 is answered, who is the escrow agent of record, and will the partner bank also enforce the payee lock, the cooling-off and refund to source on its side, or act on Haily's instruction alone? Does the three-party agreement need to name these rules? | Founder with lawyer and bank | Before R1 escrow go-live | Q-28, RUL-28, RUL-29, ADR-03, ADR-24 |
| TQ-35 | What are the bank's cut-off times for release instructions on each channel (secure email, portal, file, API), and how long does it take to pay a seller at the same bank, at another bank in the country and abroad? Can it confirm payment on the same day? | Founder with bank | Before R1 escrow go-live | NFR-PERF-06, FR-ESC-018, RUL-33, TR-27 |
| TQ-36 | Can the bank convert each deposit on arrival under a standing instruction for one virtual account, and convert on instruction between an escrow's own foreign currency and local-currency virtual accounts? Does each conversion advice state the rate, the fees and the reference rate used? What is the written programme rate per currency and amount band (Q-33)? | Founder with bank | Before R1 escrow go-live | RUL-35, RUL-36, FR-ESC-022, FR-ESC-023, Q-29, Q-33, TR-28 |
| TQ-37 | Which published reference rate does the programme agreement measure against, and which second source checks it `[TO VERIFY]`? Do the reference sources and the comparison providers allow automated daily collection and showing their rates to clients? | Founder, lawyer | Before R1 escrow go-live | IF-14, FR-ESC-024, TR-29 |
| TQ-38 | Do the licensed transfer partners deliver into the escrow's local-currency virtual account with its reference, does the bank's credit name the sender, and do they give a firm delivered amount before the client sends? What limits, source-of-funds checks and payments to Haily apply (Q-33)? | Founder with partners and bank | Before R1 escrow go-live | IF-15, FR-ESC-021, FR-ESC-017, RUL-29, RUL-35, Q-33 |

---

## 15. Issues found in document 01

These are gaps or conflicts found while designing. Document 01 is not changed here. The design choice used in the meantime is stated.

Resolved by document 01 version 0.2 and 0.3 and removed from this list: I-01 (the report template now says sections 4 to 10), I-03 (partial release, freeze and cancel paths in the Escrow model), I-04 (cases start at Paid), I-06 (missing roles added to C2), I-07 (release rights defined as a permission held by reviewers; case managers cannot approve), I-08 (client approval step in the Escrow model), I-09 (silence is never approval; Q-13), I-10 (Reserved to Suspended), I-12 (NFR-AVL-03 bounded by NFR-PRIV-01; Q-11), I-14 (SMS and WhatsApp threshold configurable in FR-ADM-005). Numbers are not reused. Items resolved by document 01 version 0.4 stay in the table below, marked resolved, so their numbers remain traceable.

| ID | Issue | Where in 01 | Interim design choice |
|---|---|---|---|
| I-02 | FR-BLD-005 ends the milestone route at "released"; the C8 Milestone model ends at "Paid". (The missing "inspection scheduled" state was added to C8 in version 0.2.) | C4.10, C8 | Status follows C8: `paid`. |
| I-05 | No state models for Report, Release instruction or Project, which have rules attached. | C8 | Design states in 6.5 and 6.6 (report: draft, in review, approved, released, superseded; instruction: draft, pending approval, approved, sent, confirmed, rejected by bank, withdrawn). |
| I-11 | FR-ANL-002 lets reviewers export CSV, while FR-DPR-005 requires two-person approval for bulk exports of personal data. The boundary is still not defined. | C4.19, C4.20 | Metric exports contain no personal data; any export with personal data goes through DPR. |
| I-13 | FR-ACC-003 requires MFA for "any user who approves a release", which includes clients under RUL-11. This affects NFR-USE-01 for diaspora clients, and now applies to every invoice approval and repair quote approval. | C4.1 | Clients enrol MFA at their first approval, not at sign-up. Family confirmation of a visit is not a release approval (I-25). |
| I-15 | FR-PTR-001 now says a partner submits a plot reference or coordinates (fixed in 0.2), but what happens when a point matches several plots is still not stated. | C4.15 | Return `ambiguous` with no details (TQ-07). |
| I-16 | FR-MOB-010 (Should) lets runners, surveyors, carers and errand agents use the app for case tasks, visits and errands, but RUL-08 applies the camera-only rule to milestones only. Whether browser uploads remain valid evidence for tasks, visits and errand steps is not stated. | C4.9, B7 | **Partly resolved by 01 v0.4.** RUL-08 now covers milestone, inspection, care visit and errand evidence from R2, and FR-MOB-001 adds carers and errand agents. Runner and surveyor case tasks are still not named: browser uploads stay accepted there, and `provenance` records which. |
| I-17 | FR-ESC-014 and FR-FEE-007 say "held balance" and "balance held". ADR-03 and C-01 forbid any balance Haily keeps, and this document's CI test fails on a column named like `%balance%`. | C4.7, C4.21 | **Resolved by 01 v0.4.** FR-ESC-014 and FR-FEE-007 now say "amount held at the bank", built only from bank-confirmed events. `esc_held_statement.held_at_bank` is derived from bank events (ADR-18). |
| I-18 | RUL-22 lists institution, supplier, vendor or professional as the only payees, but the payee on the launch product (a land purchase) is the seller, and on off-plan and listings the developer. | B7 | **Resolved by 01 v0.4.** RUL-22 now names the seller or developer in a purchase escrow as a payee. `esc_payee.kind` includes `seller` and `developer`, verified through the report's identity and authority checks. |
| I-19 | FR-FEE-006 lets a runner draw cash against a voucher and pay an institution in person. RUL-22 says Haily never releases cash to a relative or representative, and RUL-01 says Haily never holds client money. Cash in a Haily runner's hands for up to 2 working days sits between the two. | C4.21, B7 | **Resolved by 01 v0.4.** FR-FEE-006 removes the cash route. An institution that cannot receive a bank transfer is marked not eligible for direct payment (`fee_institution.eligible_for_direct_payment`); a runner may only collect the invoice and deliver the receipt (`fee_runner_task`). The voucher table, instruction type, endpoints, job and controls are removed. |
| I-20 | Must requirements depend on Should requirements: FR-CARE-002 to 006 are Must but FR-CARE-001 (create a care plan) is Should; FR-PMG-002, 003 and 005 are Must but FR-PMG-001 is Should; FR-TSK-002 to 004 are Must but FR-TSK-001 is Should. | C4.22 to C4.24 | **Resolved by 01 v0.4.** A Must inside a Should or Could feature is required only if that feature ships in the release, and then blocks the feature, not the release (01 Priority). |
| I-21 | FR-PMG-003 reads rent from "the bank's statement or confirmation" of the owner's own account. No requirement, consent or interface covers the owner's mandate to the bank to share that statement with Haily. | C4.23, C6 | **Resolved by 01 v0.4.** FR-PMG-003 now requires the owner's written mandate and limits matching to that account's statement lines. `pmg_statement_mandate` and 9.3 follow it. Whether the bank will share lines stays open (TQ-17). |
| I-22 | FR-INS-002 says premiums go "to the insurer's account, never to Haily" but not whether the client pays the insurer directly or the bank pays from held funds; neither route appears in the Escrow state model, and C-11 says the intermediary licence is `[TO VERIFY]`. | C4.25, C8, A7 | **Resolved by 01 v0.4 for the route.** FR-INS-002 names both routes (the client pays the insurer directly, or the bank pays the insurer from money held for that purpose), as `ins_premium.route` already does. The state model (I-23) and the intermediary licence (C-11, TQ-19) stay open. |
| I-23 | C8 has no state models for institution payment, care visit, repair, errand or policy, although RUL-22 to RUL-25 attach rules to them. | C8 | States proposed in 6.12 and 6.13 (for example visit: scheduled, checked in, checked out, confirmed, unconfirmed, missed, disputed, instructed, paid). Suggest 01 adopts them. |
| I-24 | The Tenant role in C2 can "see their agreement and rent record" and "report a repair", but no FR in C4.1 gives a tenant an account or a sign-in. | C2, C4.1, C4.23 | Tenant signs in with a phone one-time code, with a grant scoped to one tenancy. |
| I-25 | RUL-11 says the client approves every release. FR-CARE-004 pays the carer on the family's confirmation, and FR-TSK-003 pays official fees per step; neither states a client approval per payment. | B7, C4.22, C4.24 | **Resolved by 01 v0.4.** RUL-11 allows a standing approval for care visits and errand steps up to a stated amount per month; each payment still needs its evidence and two staff approvals. Designed as `esc_standing_approval` (6.11). |
| I-26 | FR-ESC-015 blocks a release when the account name does not match, but 01 does not say where the bank account name comes from or who checks it. | C4.7 | **Resolved by 01 v0.4.** FR-ESC-015 names the bank's name check where offered, otherwise a bank letter checked by a second staff member, with no override. `esc_payee.account_name_source` is `bank_name_check` or `bank_letter` (9.2). |
| I-27 | FR-FEE-001 (R1) needs an institution with a named contact who confirms invoices (C2 role "Institution contact"), but organisation accounts for institutions (FR-ACC-011) are R2. | C2, C4.1, C4.21 | In R1 the contact is a person account with role `institution_contact` scoped to the institution; organisation accounts follow in R2. |
| I-28 | Requirement IDs added in version 0.3 sit out of numeric order in their tables (FR-ACC-012 before FR-ACC-009, FR-ESC-014 and 015 before 011, FR-MOB-012 before 011, FR-CTY-004 before 002). Cosmetic, but it makes range notation such as "001 to 012" misleading. | C4 | This document lists every FR ID in full in section 13. |
| I-29 | FR-APP-004 lets a user delete their account from inside the app, but 01 does not say what happens to open escrows, held funds, active projects or standing approvals when the client deletes the account. RUL-11 needs the client's approval for each release, which nobody can give after deletion. | C4.9a, B7 | The request is recorded at once and the account closes to new orders. Haily completes or cancels each open money matter under its terms; deletion completes when they close. The app says so plainly (8.9). Suggest 01 states this. |
| I-30 | FR-APP-002 sends push "following the user's channel preferences and FR-NTF-004's limits", but FR-NTF-001 lists only email, SMS and WhatsApp, and FR-NTF-004 limits only SMS and WhatsApp. | C4.9a, C4.16 | Push is a fourth channel in `ntf_preference`, and FR-NTF-004's limits apply to push (8.9). Suggest FR-NTF-001 and FR-NTF-004 name push. |
| I-31 | FR-APP-003 says approving a release still needs the second factor, but FR-ACC-003 does not say whether a passkey on the same phone counts as that factor. | C4.1, C4.9a | Resolved in 0.9 by FR-ACC-014: TOTP, a passkey enrolled as an MFA device, or the phone's approval key after the biometric counts. Biometric app unlock alone never does (ADR-13, 8.9, 10.3). |
| I-32 | NFR-PERF-05 says "its download size" for both apps, and does not say whether the 30 MB limit is per app and per platform. | C7 | Each app on each platform stays under 30 MB to download (8.1). |
| I-33 | FR-PRO-005 needs an approver "with payment rights", but C2 defines only release rights. Who holds payment rights, who grants them and whether they may sit with release rights is not stated. | C2, C4.20a | `payment_rights` on a reviewer or administrator grant, given by two administrators, never to anyone with a contracted role, separate from release rights (6.4, 10.4). Suggest C2 defines it. |
| I-34 | C2 lets lawyers and surveyors see their own payables, expenses and statements and lets runners claim expenses, but gives runners no payables or statements and gives inspectors, quantity surveyors and errand agents nothing, although BR-23 says Haily pays all six. | C2, BR-23 | All six contracted roles see their own pay and claim expenses (10.4). Suggest the C2 rows for Runner, Inspector, Quantity surveyor and Carer or errand agent say so. |
| I-35 | FR-PRO-006 pays "to an account verified in the professional's own name". Lawyers and surveyors often contract and invoice through a firm. | C4.20a | The payee is the party that signed the agreement: the person, or the firm when the firm signs (`pro_agreement.contracting_party`). The name match still applies (TQ-29). |
| I-36 | C8 has no state model for a payable, an expense claim or a payment run, although FR-PRO-004, FR-PRO-005, FR-PRO-008 and FR-PRO-009 depend on their states. | C8 | States proposed in 6.14. Suggest 01 adopts them. |
| I-37 | FR-PRO-002 creates a payable when "a runner's month closed", but does not say who closes it or what a part month pays. | C4.20a | A case manager closes the month; a part month under an active agreement is paid pro rata by calendar days (assumption, TQ-30). The monthly fee does not depend on how many tasks were done. |
| I-38 | RUL-26 says pay never depends on the verdict or outcome, but 01 does not say whether pay may be held while the work itself is under a fraud or misconduct review (for example evidence flagged under FR-MOB-011). | B7, C4.20a | A reviewer may hold a payable only for a recorded fraud or misconduct review, with a reason, and never for a result (6.14 `hold_reason`). Suggest RUL-26 says so. |
| I-39 | FR-PRO-007 does not say whether withholding applies to reimbursed expenses. C6 has no interface ID for Haily's operating bank or mobile money provider, which receives the bulk file (Q-26). | C4.20a, C6 | No withholding on receipted reimbursements until Q-25 is answered. The operating account is an `adm_partner` of kind `operating_bank` or `operating_mobile_money`. Suggest 01 adds an IF row. |
| I-40 | FR-PAY-008 refunds fees only through the payment provider to the original payment method, but FR-ORD-004 lets a case manager record an offline fee payment that never passed through the provider. | C4.2, C4.3 | An offline fee payment is refunded from Haily's operating account to the account it came from, as shown on the payment's proof, with FR-PAY-004's reason and approver. Suggest FR-PAY-008 says so. **Closed** by 01 v0.12 review fixes: FR-PAY-008 now refunds offline and transfer fees only to the account they came from. |
| I-41 | RUL-29 and FR-ESC-017 assume the bank's confirmation names the source account. A deposit through a remittance company, mobile money or cash at a branch may name no account of the client's, or only the remitter company's. | B7, C4.7 | `esc_bank_event.source_account_known` is false for such deposits, and any refund of them takes the RUL-29 exception path to an account in the client's own name (TQ-31). Suggest 01 states this. **Closed** by 01 v0.12 review fixes: FR-ESC-017 now sends refunds of deposits with no source account through the RUL-29 exception path. |
| I-42 | RUL-28 needs the client's approval for a payee change, but one payee (an institution, an agency, an insurer, a carer's agency) can serve many clients' held amounts. Whose approval changes the payee record is not stated. | B7, C4.7 | Two staff approve the change to the payee record after the fresh checks; the cooling-off applies; then each client approves the new account for their own escrow or held amount before any release to it. A standing approval never covers a changed account (5.12, 6.15). **Closed** by 01 v0.12 review fixes: RUL-28 now covers institutions and suppliers; each client whose money pays them approves for their own money. |
| I-43 | FR-RPT-012 freezes releases on affected open escrows, but the C8 Escrow model lists only "Dispute opened (R2)" as a cause of Frozen, while FR-RPT-012 is R1. | C4.5, C8 | A failed re-check moves each affected escrow to `frozen` through `esc_incident_freeze`, with the prior state restored when the incident closes, and `esc.release_blockers()` refuses releases meanwhile (6.15). Suggest C8 adds "re-check incident opened" as a cause of Frozen. **Closed** by 01 v0.12 review fixes: the Escrow model now enters Frozen on a failed re-check from R1, with a two-staff unfreeze. |
| I-44 | RUL-31 names sellers, grantors, consenting parties and individual payees, but not the people who sign for an organisation seller or payee (a company, a family or a stool), whose identity carries the same risk. | B7, C4.1 | The person who signs for an organisation is a `case_party` of role `signatory`, or the identity check on an organisation payee, and is checked the same way (6.11, 6.15). The organisation itself is checked through its registration as today. Suggest RUL-31 names signatories. **Closed** by 01 v0.12 review fixes: RUL-31 now covers people who sign for an organisation that sells or is paid. |
| I-45 | FR-ACC-013 blocks report release while a required identity check is "missing or failed". A failed check may be the very finding the client needs: the seller is not who they claim to be. | C4.1, C4.5 | Missing, pending or unavailable checks block release. A `no_match` or `not_found` makes the report's identity findings red, so the report can be released only as red and no escrow can be opened from it; payee verification stays blocked (6.15, 9.4). Suggest FR-ACC-013 says so. **Closed** by 01 v0.12 review fixes: FR-ACC-013 now blocks report release only while a check is missing or pending; a failed check is reported as a finding. |
| I-46 | RUL-30 and IF-09 say Haily submits searches and receives results from its own account, but AS-07 ("done by a runner"), the A5 stakeholder row for field runners ("Lodge searches") and P-07 ("lodging searches") still describe the runner lodging searches. | A5, A8, B3 | A runner may carry papers to a registry office for a search lodged in Haily's name, but never submits from their own account and never supplies the evidence; staff receive or confirm every result (9.5). Suggest AS-07, the A5 runner row and P-07 are updated. **Closed** by 01 v0.12 review fixes: AS-07, P-07 and the field runner row now follow RUL-30. |
| I-47 | FR-ESC-020 releases a held-back share on its own later condition, so that condition is still open when the main release is sent. RUL-06 and FR-ESC-006 block a release while any condition is open. | B7, C4.7 | Each condition belongs to one part of the release (`release_part` `main` or `held_back`); RUL-06 is applied to the conditions of the release being sent; a held-back release also needs the main release confirmed (6.5, 6.16). Suggest RUL-06 and FR-ESC-006 say "any condition of that release". **Closed** by 01 v0.13 review fixes: RUL-06 and FR-ESC-006 now apply to the conditions of the release being sent. |
| I-48 | RUL-07 counts the fresh-search window from the date on the registry's result, but does not say from when the site check is counted, or whether "within 14 days of the release" means the approval, the sending of the instruction or the bank's payment, which can be up to `[2 working days, TO VERIFY]` later (NFR-PERF-06). | B7, C4.7 | Both the registry result date and the site visit date must be within `fresh_search_window_days` of the day the instruction is approved and again of the day it is sent; the bank's payment day is not checked (6.5). Suggest RUL-07 says so. **Closed** by 01 v0.13 review fixes: RUL-07 now counts from the result and site check dates, checked at approval and at sending. |
| I-49 | FR-ESC-018 applies to every release, but NFR-PERF-06, which sets its targets, covers purchase escrows only. Held-funds, construction and other releases have no stated target. | C4.7, C7 | The release clock and both alerts run on every release with the same settings; the median target is reported for purchase escrows only (6.16). Suggest NFR-PERF-06 states whether its first two targets apply to all releases. **Closed** by 01 v0.13 review fixes: NFR-PERF-06 now says the clock runs on every release and the median applies to purchases. |
| I-50 | FR-ESC-021 and IF-15 name the "cedi account" and deliveries "into the escrow's cedi account". Country is configuration, and RUL-35 already says "local currency" with cedis as Ghana's case. | C4.7, C6 | The design uses the escrow's local-currency (price currency) virtual account, set by the country configuration; Ghana's is cedis (6.17, 9.6). Suggest FR-ESC-021 and IF-15 say "local-currency account (cedis in Ghana)". **Closed** by 01 v0.15 review fixes: FR-ESC-021 and IF-15 now say local currency, with cedis as Ghana's case. |
| I-51 | RUL-36 and FR-ESC-022 set the buffer above "the local-currency price" and block a release "short of the price". A held-funds escrow (institution fees, care, errands) has no price, only payments approved one at a time. | B7, C4.7 | For held funds, conversion at release converts per payment; no buffer is applied; each payment waits for its own conversion and is blocked while short (6.5, 6.17). Suggest RUL-36 says how the choice and buffer work for held funds, or that held funds convert on deposit only. **Closed** by 01 v0.15 review fixes: RUL-36 and FR-ESC-022 now measure against the amount due; a held amount converts each payment with no buffer. |
| I-52 | FR-ESC-023 compares each accepted quote "with the bank's confirmed conversion" and alerts outside "the agreed programme margin". On a transfer partner route the partner converts before the money reaches the bank, and on the client's own bank route nobody Haily deals with converts; neither has a programme margin. FR-ESC-021 also asks for the rate, margin and fees of each route, which Haily cannot know for the client's own bank. | C4.7 | Partner routes: the local amount the bank confirms is compared with the partner's quoted amount, and a shortfall above `fx_delivery_tolerance` raises the same alert and a claim on the partner (6.17, RB-48 in document 06). Client's own bank: the client is shown the reference rate and the local amount needed, enters their bank's quoted rate to see its margin, and sees the amount that arrived against their estimate; the check is `not_checked`. Suggest FR-ESC-021 and FR-ESC-023 cover both. **Closed** by 01 v0.15 review fixes: FR-ESC-023 now covers the transfer partner route; FR-ESC-021 shows the client's own bank as an estimate, not checked. |
| I-53 | RUL-35 allows "best rate" only when the day's comparison shows it, but does not say whether the comparison is by rate or by the amount delivered after fees, for what amount, or whether a day with a provider missing counts. | B7, C4.7 | Ranked by local amount delivered after all fees for each send amount in `fx_comparison_amounts`; only a complete run (reference rate, programme rate and every configured provider fresh) can support the claim (6.17). Suggest RUL-35 or FR-ESC-024 states this. **Closed** by 01 v0.15 review fixes: RUL-35 now ranks by the amount delivered after fees, on a complete day only. |
| I-54 | RUL-36 refunds unused money to its source (RUL-29). Where money was converted on deposit, what is left is in local currency, while the source account may be a foreign currency account abroad. 01 does not say whether the refund converts back (a second exchange cost to the client) or may go to a local-currency account in the client's own name (the RUL-29 exception path). | B7, C4.7 | The refund goes to the source account; where it must convert first, the client accepts a `refund_conversion` quote showing the same figures as any conversion (RUL-35). A local account in the client's own name uses the RUL-29 exception path (6.17). Suggest RUL-36 states the choice. **Closed** by 01 v0.15 review fixes: RUL-36 now converts back at an accepted quote, or pays local currency to the client's own account through the RUL-29 exception path. |
