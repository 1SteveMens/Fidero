# Decision: land watch is a monthly or yearly plan

Date: 10 December 2026
Decided by: the founder

## Context

Land watch (F-40, FR-WCH-001 to FR-WCH-009) was specified as one fee for a year of searches and visits. The founder asked for it to be a monthly subscription, and then chose, from four questions:

- how to pay for the setup work: **a setup fee** on the first payment;
- a yearly option: **yes, with a discount**;
- a missed monthly payment: **the watch lapses at once**, with no grace period;
- satellite pictures in a monthly report: **only when something changes**.

## Decision

1. **Two plans.** The client chooses monthly or yearly when starting a watch, and may switch at each renewal. The yearly price is lower than twelve monthly payments. Prices are country configuration (`order_catalogue.land_watch`); the defaults are working assumptions `[TO VERIFY]`: `[12 USD a month, 120 USD a year, TO VERIFY]`.
2. **A setup fee on the first payment only.** It pays for the starting point: the last official search, the boundary and the photos the watch compares against. Default `[50 USD, TO VERIFY]`. A renewal, or a renewal after a lapse, has no setup fee.
3. **No grace period.** A watch is watched up to and including its paid date. If the next month or year is not paid by then, the watch lapses the next day and the client is told (FR-WCH-008).
4. **Reminders before each payment.** A monthly plan reminds the client `[5 days and 1 day, TO VERIFY]` before the paid date (setting `watch.monthly_reminder_days`); a yearly plan `[30 and 7 days, TO VERIFY]` before (`watch.renewal_reminder_days`). Each reminder goes once. A payment before the date runs on from that date, so there is no gap (FR-WCH-009).
5. **The client pays each month in the app.** There is no automatic charge yet: the payment provider must first confirm it can charge a saved card or a mobile money mandate each month with the client's consent (Q-41). Until then, the reminder links to a one-tap payment. Only one renewal order waits at a time.
6. **Satellite images only when something changes.** The satellite comparison still runs each month where imagery allows. The client sees images with an alert, and in the timeline, not in a monthly report.
7. **Staff are not told each month.** The case managers' list of watches ending soon (AL-65) covers yearly plans only. Every lapse is still listed.

## What to know

- Every price is a working assumption. None has been tested with clients `[TO VERIFY]`.
- With no grace period and no automatic charge, a client who misses a reminder loses the watch for the days until they pay again. Renewing after a lapse restarts the watch from the day of payment, from the same starting point. Whether to re-take the starting point after a long lapse is open `[TO VERIFY]`.
- Watches started before this decision paid for a year and are yearly.
- No money rule changes. Haily's own fee is paid through the payment provider; Haily does not hold client money.

## What changes

- Document 01 v0.35: FR-WCH-001 (plans and setup fee), FR-WCH-008 (no grace period), FR-WCH-009 (reminders per plan, switching plan), Q-40 (price answered as plans), new Q-41 (automatic monthly charging).
- Documents 02 to 06 trace to these.
- API: `orders/pricing.py` (`DEFAULT_WATCH`, `watch_prices`), `ownership` (`LandWatch.plan`, migration `0005`, `plans()`, `GET /v1/land-watches/plans`, `renew(plan=)`), setting `watch.monthly_reminder_days`; `watch.period_months` removed.
- Client app and portal: plan choice when starting a watch; "Pay next month" and "Pay a year instead" on a monthly watch.
- Business plan: land watch pricing in section 4.7.
