# Decision: the company and product name is Haily, with a new logo

Date: 9 December 2026. Decided by the founder. Replaces Tenmina (`2026-11-12-name-tenmina.md`), which replaced the working name Fidero.

## Why Haily

To hail someone is to call them over. That is the job: someone abroad calls, someone trusted at home answers, gets it done and shows the proof.

## The logo

The founder chose option A of four (logo options page: https://claude.ai/artifact/CgPTcnTBqcs6aA8jrf57nU).

- A lowercase h with a lime dot over its right leg, so it reads "hi". The dot is the same lime the apps use for proof.
- Haily (clients): white h, lime dot, on cobalt. Haily Field: ink h, cobalt dot, on lime.
- The wordmark is "haily" in DM Sans, lowercase and heavy, in plain cobalt or ink. The lime dot belongs to the mark only.
- Flat, no gradients or shadows, as in `2026-12-03-cobalt-and-lime.md`.
- Drawn in `packages/ui/src/Mark.tsx` (the apps), `scripts/brand/make_icons.py` (app and web icons) and the landing page. The portal and the back office show the wordmark alone, as before.

Options not chosen: B, an h with a roof and a tick (strong for property, narrow for family payments); C, an h that lands on a lime dot; D, a speech bubble with a tick (chat apps use bubbles a lot).

## Name screen

One web search on 9 December 2026, not a trademark search:

- An iOS health app is listed as "Haily: Understand Your Body". It is not a financial service, but the App Store and Google Play may refuse the exact name "Haily" [TO VERIFY]. A store name such as "Haily: family and land" may be needed.
- No payments or money-transfer company called Haily was found. HaiPay and HaitiPay are payment names that sound close.

## What changed

- Every document, both apps, the portal, the back office, the prototype and the business plan say Haily. The apps are **Haily** and **Haily Field**.
- App identifiers: `com.haily.client` and `com.haily.field`; links `haily://` and `hailyfield://`; Expo slugs `haily` and `haily-field`. Nothing was published under the old ones.
- Reference prefixes: case and escrow references `TMN-` became `HLY-`; order, deposit and job references `TMR-` became `HLR-`. Records made before the change keep their old reference.
- Sample staff sign in as `...@haily.test`.

## What stays, for now

Names that only the code sees still say tenmina. Changing them moves data or the test server and gains nothing a person can see:

- the `@tenmina/*` packages and the `api/tenmina` settings package;
- `TENMINA_*` settings and the test server's names on Render (`tenmina-test`, its database and disk);
- database and API field names such as `tenmina_charge` and `has_tenmina_role`;
- the `Tenmina-App`, `Tenmina-Signature` and `Tenmina-Export-Id` headers;
- signing formats such as `tenmina.evidence.v1` and `tenmina-step-up:v1:`, because evidence sealed under them must still check.

They can be renamed together later, with a migration and a fresh test server.

## Still to do (founder)

1. Formal trademark search for Haily in Ghana (Registrar-General), then Nigeria, Kenya, the UK and the US, in the financial services and software classes.
2. Check and buy a domain (for example haily.com, .africa or .co) [TO VERIFY]. Addresses in the documents such as haily.com are placeholders until then.
3. Reserve the app names on the App Store and Google Play.
4. Register the company name in Ghana.
5. Optionally rename the GitHub repository to `Haily`.
