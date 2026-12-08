# The test server on Render

A Tenmina server on the internet, with sample data, for testing on a phone without a laptop. The client app opens in Safari and can be added to the home screen. Everything you do is saved. The back office runs beside it, so staff steps (assigning, approving, recording a registration) can be done too.

It holds **sample data only**. Never put a real client, a real document or a real bank detail into it. Anyone who has the address, a sample email address and the sample password can sign in, because the code is always 000000.

Every price and time below is a working assumption `[TO VERIFY]`.

## What it is

The file `render.yaml` at the top of the repository describes it. Render reads that file and creates three things in Frankfurt, the Render region closest to Ghana:

| Name in Render | What it is | Address (Render may add letters if the name is taken) |
|---|---|---|
| `tenmina-test` | The API, and the Tenmina client app at the same address, with a 1 GB disk for evidence files | `https://tenmina-test.onrender.com` |
| `tenmina-test-backoffice` | The back office for staff | `https://tenmina-test-backoffice.onrender.com` |
| `tenmina-test-db` | The database (PostgreSQL 16 with PostGIS for maps) | Not public |

Cost on Render's paid plans, as listed when this was written: two Starter web services and a Basic database, roughly US$20 a month in total `[TO VERIFY]`. Render shows the price before you confirm.

## Set it up once

1. Sign in to Render with the existing login. Open the workspace menu (top left) and choose **New workspace**, named Tenmina, so Tenmina's billing, settings and people stay apart from any other venture's. Add a payment card to it if Render asks.
2. In the Tenmina workspace choose **New**, then **Blueprint**.
3. Pick the repository `1SteveMens/Fidero`, branch `claude/quirky-wozniak-an94wx`. If it is not listed, choose **Configure GitHub** and give Render's GitHub app access to `Fidero`.
4. Render lists the three items above. It asks for one value, `TENMINA_SEED_PASSWORD`. Type a password of your own for all the sample accounts, at least 12 characters, and keep it private. Render fills in everything else.
5. Choose **Apply**. The first build takes about 15 minutes `[TO VERIFY]`: the app is built, then the database is filled with sample data (about 5 minutes). `tenmina-test` shows **Live** when it is ready.
6. Open each service in Render and copy its address from the top of the page (it ends in `.onrender.com`).

## Use it on the iPhone

1. Open the `tenmina-test` address in Safari.
2. Tap Share, then **Add to Home Screen**. Tenmina now opens from its own icon, full screen.
3. Sign in as the sample client: `ama@example.com`, your `TENMINA_SEED_PASSWORD`, then the code **000000**.
4. Approvals ask for a code by text message: type **000000**. No text is sent.

## Use the back office

Open the `tenmina-test-backoffice` address on a laptop or a phone. Sign in with a staff account, your password, and **000000** where the authenticator code is asked.

| Account | Who | Use it for |
|---|---|---|
| `ama@example.com` | Ama Mensah, client in the UK | The client app |
| `kofi@example.com` | Kofi Boateng, client in the US | A second client |
| `cm@tenmina.test` | Esi, case manager | Cases, assigning work, registrations, watch alerts |
| `rv1@tenmina.test`, `rv2@tenmina.test` | Yaw and Akosua, reviewers | Reports, watch findings, the two staff approvals |
| `admin@tenmina.test`, `admin2@tenmina.test` | Kwame and Abena, administrators | Settings, flags, prices |
| `lawyer@example.com` | Nana, Tenmina's lawyer | Title review, lodging a registration |
| `runner@example.com` | Efua, runner | Field jobs (the field app is not on this server yet) |

All of them use the same password, `TENMINA_SEED_PASSWORD`.

## How it updates

Each time Claude pushes to the branch, Render rebuilds both services and restarts them, usually within 15 minutes `[TO VERIFY]`. What you did in the app is kept: the database and the evidence disk survive a restart. The sample data is loaded only once, into an empty database.

To start again from fresh sample data, ask Claude. Claude changes `TENMINA_SEED_GENERATION` in `render.yaml` and pushes. On the next start the server empties the database and the evidence disk and loads the sample data again, which takes about 5 minutes more than a normal deploy `[TO VERIFY]`. Everything testers did is lost. If Render does not pick up the new value by itself, open the Blueprint in Render and choose **Manual sync**.

## What does not work here yet

- **No texts, emails or push notifications go out.** The server only writes them to its log (Render, `tenmina-test`, Logs). The in-app inbox works.
- **Face ID approvals** need the TestFlight build. In Safari the approval uses the code instead.
- **Tenmina Field and the portal** are not on this server yet.
- **Scheduled jobs do not run by themselves**: the release clock, fee reminders, the land watch schedule and similar. To run one, open `tenmina-test` in Render, choose Shell, and type for example `python manage.py run_jobs ownership.watch_schedule`. `python manage.py run_jobs --list` shows them all.
- **Payments** use the fake payment provider: card payments succeed without a card. No money moves.

## If something goes wrong

- **The page stays blank or says "No connection"**: check that `tenmina-test` is **Live** in Render. A deploy in progress takes a few minutes.
- **A deploy failed**: open the service, then Events, and copy the last lines of the log to Claude.
- **Sign-in says the password is wrong**: the password is the `TENMINA_SEED_PASSWORD` you typed in step 4. You can see it under `tenmina-test`, Environment. Changing it there does not change the accounts already created; ask Claude.

## How it is built (for Claude)

- `api/Dockerfile` builds the client app's web export with `EXPO_PUBLIC_API_URL=same-origin`, then an Ubuntu 24.04 image with Python, GDAL and GEOS. `core/webapp.py` serves the app at every path that is not the API, so the app and the API share one address and need no CORS.
- At each start the container runs `migrate`, then `seed_once` (sample data only into an empty database, or again from empty when `TENMINA_SEED_GENERATION` differs from the generation recorded in the table `core_seed_generation`), then gunicorn. Emptying keeps `django_migrations`, PostGIS's `spatial_ref_sys` and `pro_scope`, which only a migration fills, and refuses to run where test codes are not allowed. This is not in Render's pre-deploy step because that step has no access to the evidence disk.
- `TENMINA_ENV=staging` with `TENMINA_TEST_CODES=1` accepts 000000 for SMS codes and for staff authenticator codes (`accounts/adapters.py`, `test_codes_allowed`). The settings refuse to start with `TENMINA_ENV=prod` and test codes on.
- The back office reaches the API over Render's private network (`TENMINA_API_URL` is the API's `host:port`). `TENMINA_CSRF_ORIGINS=https://*.onrender.com` lets its proxied requests through Django's CSRF check.
- To check a change before pushing, build and run the image locally: `docker build -f api/Dockerfile -t tenmina-test .` from the repository root.
