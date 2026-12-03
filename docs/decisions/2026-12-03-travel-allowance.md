# Decision: travel is paid as an allowance from a fare table, measured from the last check-in

Date: 3 December 2026
Decided by: the founder

## Context

Field professionals (errand agents, carers, inspectors, runners, surveyors) travel to jobs by trotro and shared taxi. Those trips have no receipt, so a claim for them cannot be checked against one. FR-PRO-004 asked for a receipt photo and sent every claim without one to a second staff approval, which would have meant a second approval for almost every trip and no real check on the amount.

## Decision

1. **A fare table in the country configuration.** Distance bands, each with an amount, versioned with a start date. A change needs a second administrator. Every amount is `[TO VERIFY]` until checked against fares on the routes (Q-36).
2. **Measured from the last check-in.** The allowance for a job is the band for the distance from the professional's last check-in that day to the job's site. For the first job of the day it is measured from their registered base, which staff check when it changes.
3. **The check-in is the proof.** The allowance is due only when the job has a check-in at its site. No check-in, no travel.
4. **Nothing to type.** Tenmina Field shows the band, where it was measured from and the amount. The professional confirms it.
5. **Real costs as exceptions.** An Uber or Bolt trip is paid at cost with the trip receipt from the provider's app, up to a limit. A hired taxi needs the case manager's approval before the trip and a second staff approval after. A claim at cost replaces the allowance for that trip.
6. **Unusual travel is flagged** before the payment run: travel well above others' for the same bands, a base that moves further from the jobs, a full trip from base for jobs next to each other, a check-in outside the radius. Nothing flagged is paid until a staff member clears it.
7. **The client never pays travel on top.** Travel is part of the job's quoted fee, and Tenmina pays it from its own operating account (RUL-27).

## Rules unchanged

Tenmina never holds client money. Professionals are paid only from Tenmina's operating account, in two-person payment runs. Pay never depends on the result of the work.

## Consequences

- Specs: RUL-38, FR-PRO-011 to FR-PRO-013 and Q-36, with FR-PRO-004, F-37 and FR-CTY-001 amended, in document 01 (v0.25); tables `pro_fare_band`, `pro_base` and `pro_travel_allowance` and their endpoints in document 02 (v0.14); SCR-MOB-21, SCR-BO-38 and the new SCR-BO-47 Fare table in document 03 (v0.19); US-PRO-011 to US-PRO-013 in document 04 (v0.16); TC-PRO-011 to TC-PRO-013 in document 05 (v0.14); the quarterly fare table review in document 06 (v0.10).
- Until Tenmina Field records check-ins (R2), travel is claimed under FR-PRO-004 within the limit.
- Prototype: Tenmina Field, Pay, Travel and expenses.

All figures are working assumptions, not verified data. Bands and fares in the prototype are samples.
