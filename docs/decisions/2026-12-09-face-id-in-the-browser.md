# Decision: Face ID in the browser, and no code after Face ID

Date: 9 December 2026
Decided by: the founder

## Context

The founder tried the demo link and the test server on an iPhone. Each approval ended with a 6-digit code, even after Face ID. The founder said: "once approved a payment with face id or fingerprint, there is no need to enter code."

The phone apps already worked that way. An approval key on the phone signs Tenmina's one-time challenge after Face ID or a fingerprint, and no code is asked for (FR-ACC-014, `docs/decisions/2026-11-17-biometric-approvals.md`). But the client app also runs in a browser: on the test server, in the demo, and as the phone-first web app. A browser had no Face ID path, so it always fell back to a code. That decision already named WebAuthn passkeys as "the later web equivalent". This is that step.

The founder also asked to remove the line under the card, "≈ is a guide at the rate of 8 Dec 2026. Not a quote: your bank sets the final rate."

## Decision

1. **A passkey is the approval key in a browser** (FR-ACC-014, spec 01 v0.31). When the client app runs in a browser that can use Face ID, Touch ID, a fingerprint or Windows Hello, it offers to turn it on, as the phone app does. The browser makes a passkey on this device. Only its public key reaches Tenmina. Turning it on needs the code once, as on a phone.
2. **One hold, then Face ID, and no code.** At each approval the browser signs Tenmina's one-time challenge (2 minutes, single use) after Face ID or a fingerprint. The API checks the signature and records the step-up as `device_biometric`, exactly as for a phone. The approval then goes with no code.
3. **Only Tenmina's own site.** The passkey is made for, and works only on, a host Tenmina serves the app from: the origins in `TENMINA_WEBAUTHN_ORIGINS` (default: the CORS list), or the API's own host over HTTPS on the test server. The device must verify the person (Face ID, fingerprint or passcode). A passkey made on another site is refused.
4. **The code stays the fallback.** It is used in a browser without passkeys, after three cancelled prompts, or when "Use the code instead" is tapped.
5. **The demo stands in for the device.** The demo link cannot reach the device's real passkeys, so it draws its own Face ID prompt and answers in memory. Hold, then Face ID, then approved: no code.
6. **No guide line under the card.** The "≈" amounts stay. Where the guide comes from is still explained under You, in "Your currency".

## What to know

- **A passkey can be synced.** iCloud Keychain or Google Password Manager may copy the passkey to the client's other devices signed in to the same account. Each device still needs Face ID, a fingerprint or its passcode. A phone app's approval key never leaves the phone. Whether to require device-bound keys for large payments is open `[TO VERIFY]` with the partner bank.
- **Safari wants the prompt close to the tap.** The hold starts the request and Face ID follows. If a browser refuses the prompt, the person can hold again or use the code. Tested with a software authenticator in Chromium; not yet tried by hand on an iPhone `[TO VERIFY]`.
- No money rule changes. The client approves first, then two staff; silence is never approval; every approval still needs a fresh step-up (RUL-05, RUL-11).

## What changes

- Document 01 v0.31: FR-ACC-014 covers passkeys in a browser.
- Document 02 v0.20: ADR-13 adds passkeys; `acc_approval_key` gains `credential_id`, `rp_id` and `sign_count`; `platform` may be `web`; the enrol and step-up endpoints take a passkey.
- Document 03 v0.26: the web approval follows the app (hold, then Face ID); the guide line under the card is gone.
- API: `accounts/passkeys.py` (the `webauthn` library checks the passkey), migration `accounts 0007`, tests in `accounts/tests/test_passkeys.py`.
- Client app: `packages/mobile/src/passkey.ts`; the Face ID offer, "Phones that can approve" and the approval screens work in a browser.
- Demo link: a Face ID stand-in in `scripts/demo-link/page.html`.
