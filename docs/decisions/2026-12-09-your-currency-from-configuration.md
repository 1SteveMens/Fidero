# Decision: your currency comes from configuration, and the client can choose it

Date: 9 December 2026
Decided by: the founder

## Context

The "≈" guide on the card and the Money home (UX proposal 7) shows amounts in the client's own currency beside the home currency. The founder asked whether that currency changes by country. It did: it followed the profile's country of residence. But the list of countries and their currencies was written into the client app and the portal (and a shorter one into the API's guide prices). That breaks "country is configuration", and a client who lives in one country but thinks in another currency had no way to change it.

The founder's answer: "Do both: move it into configuration and let clients choose".

No money rule changes. A guide is never a quote or a conversion (RUL-35). Payees are paid in the home currency, approvals lead with it, and Tenmina moves no money across borders.

## Decision

1. **The map is configuration.** A new setting, `display.residence_currencies`, maps a country of residence to a currency (for example `"GB": "GBP"`, `"DE": "EUR"`). It is set for the platform or per home country, in the back office settings (SCR-BO-18), with one administrator. The default covers the United Kingdom, the United States, Canada, Australia, New Zealand, Switzerland, South Africa, the United Arab Emirates, Nigeria, Norway, Sweden, Denmark and the euro countries. The API is the only place that reads it: the apps and the portal hold no list of countries.
2. **The client may choose** (new FR-ACC-016). Under You in the app and on the profile page in the portal, "Your currency" offers:
   - **Follow where I live** (the default): the currency the setting gives for their country of residence.
   - **Any currency with a published guide rate** against the home currency (FR-ADM-002), for example £ or US$.
   - **Only GH₵** (the home currency): no guide, and no switch on the card.
3. **A currency with no published guide is never offered.** The API refuses it. A client in Germany sees "no guide rate for euros yet" until an administrator publishes a euro guide.
4. **The API works it out.** `GET /v1/me` returns `display_currency` (the choice; blank follows where they live), `residence_currency` (what the setting gives), `guide_currency` (the currency the guide is shown in, or null) and `guide_currencies` (those with a published guide). The app, the portal and the guide price on an order read from here.
5. Choosing a currency also switches the card to it; choosing the home currency switches it back.

## What changes

- Document 01 v0.30: FR-ACC-016; FR-ADM-005 names the setting.
- Document 02 v0.19: `acc_person.display_currency`; the setting; the `/v1/me` fields.
- Document 03 v0.25: "Your currency" under You and on the portal profile.
- API: `accounts/display_currency.py`, the setting in `administration/registry.py`, migration `accounts 0006`. The back office settings form now edits a JSON setting as JSON text.
- Client app: `app/account/currency.tsx` and a row under You. Portal: a "Your currency" field on the profile; the pay-in page takes its default currency from the API.
