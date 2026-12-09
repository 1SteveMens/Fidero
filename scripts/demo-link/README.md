# Demo link for the client app

A private claude.ai page that runs the real Tenmina client app in a browser on recorded sample data, for testing before Expo Go: https://claude.ai/artifact/2BJx3uaBd6VHVSzm1ymgvD

How it works:

- The app is the normal web export (`npx expo export --platform web`), built with `EXPO_PUBLIC_API_URL=https://demo-api.tenmina.invalid`. Nothing in the app changes for the demo.
- `record.js` signs in as `ama@example.com` against the development API with its seeded data, visits every client screen and saves each API reply.
- `page.html` answers the app's API calls from that recording. Sign-in takes any password. Files the recording opened (each month's statement PDF, receipts, photos) open from memory. "Your currency" under You changes in memory, worked out as the API does. Approvals, second-factor steps and marking notifications read answer "done", so an approval runs to the end. Face ID works as in a browser that has passkeys: the page stands in for `navigator.credentials` and draws its own Face ID prompt (the demo cannot reach the device's real passkeys), so after sign-in the app offers Face ID, and then an approval is one hold and Face ID, with no code. Anything that would create a record (an order, an errand, a family member) answers "Demo only". Nothing is sent or saved; a reload starts again.
- `build.py` gives every file a flat relative path (the page is not served from the site root), points the route chunks at the page's own folder, and writes `index.html`, `data.json`, `js/` and `a/`.

The recorded data is the development seed (`seed_dev`): sample people, amounts and banks. All figures in it are working assumptions, not verified data.

## Refresh it after a change

With the development API running on port 8121 (CORS allowing `http://localhost:8141`) and a phone-size audit JSON from `scripts/ui-audit/apps.js --json` for its list of screens:

```bash
EXPO_PUBLIC_API_URL=http://localhost:8121 npx expo export --platform web --output-dir /tmp/demo/record-web
```

```bash
node scripts/demo-link/record.js /tmp/demo/record-web /tmp/demo/rec.json /tmp/demo/audit.json /tmp/demo/api.log /inbox /help /account/security /account/phone /account/notifications /account/bank-accounts /account/representatives /account/data /account/delete /account/currency /account/approval-keys /statement
```

```bash
EXPO_PUBLIC_API_URL=https://demo-api.tenmina.invalid EXPO_PUBLIC_PORTAL_URL=https://tenmina.invalid npx expo export --platform web --output-dir /tmp/demo/web
```

```bash
python3 scripts/demo-link/build.py /tmp/demo/web /tmp/demo/rec.json /tmp/demo/site
```

Run the two exports from `apps/client`. Then publish `/tmp/demo/site/index.html` to the same artifact, with every other file in `/tmp/demo/site` as its supporting files.
