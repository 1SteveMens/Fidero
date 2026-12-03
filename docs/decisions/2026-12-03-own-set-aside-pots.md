# Decision: clients can create their own set-aside commitments

Date: 3 December 2026
Decided by: the founder

## Context

Inside the one client account (`2026-11-17-one-client-account.md`), money can be set aside only for a commitment Tenmina creates for a deal: a purchase, a build, a project fund, an event or a repair. People abroad also put money aside for things that are not yet a deal: a parent's bills for the year, next term's fees, a medical emergency, Christmas at home. They had to keep that money in the free balance, mixed with everything else.

## Decision

1. **A client can create a commitment of their own** inside their account. They give it a name ("Mum's bills", "Emergencies"), choose a purpose from the country's list, and may add a target amount and a date.
2. **It starts with no payee.** The client adds payees when they know them. Each payee is verified (RUL-22) and locked once added (RUL-28).
3. **It pays out like any other commitment.** Every release names a verified payee and needs the client's approval, then two Tenmina staff (RUL-11). Its money pays only its own payees.
4. **Setting money aside needs the client's second factor** (FR-ESC-027), and counts only when the bank confirms the move.
5. **The client can move the money back** to the free balance with their second factor, while no release from it is waiting. Nobody is paid, so no staff approve it. Closing it follows FR-ESC-028.

## Rules unchanged

Tenmina never holds client money. Money is never released as cash to a relative. Silence is never approval.

## Consequences

- Specs: FR-ESC-029 and RUL-34 in document 01 (v0.23); the `own` commitment kind and its endpoints in document 02 (v0.12); SCR-PTL-58 in document 03 (v0.17); US-ESC-029 in document 04; TC-ESC-029 tests in document 05.
- Partner bank: each client-made commitment is one more sub-ledger reference inside the client's account (Q-29).
- Prototype: `docs/specs/03-prototype-cobalt/`.

All figures are working assumptions, not verified data.
