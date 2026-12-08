# The Tenmina test server: the API, with the client app's web build served at the same address
# (docs/operations/test-server.md). Built from the repository root: docker build -f api/Dockerfile .

# 1. The client app's web build. EXPO_PUBLIC_API_URL=same-origin: the app calls the address it was opened from.
FROM node:22-bookworm-slim AS client
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@10.28.0 --activate
COPY . .
RUN pnpm install --frozen-lockfile --filter "@tenmina/client..."
ARG EXPO_PUBLIC_HELP_EMAIL=""
RUN cd apps/client && EXPO_PUBLIC_API_URL=same-origin npx expo export --platform web --output-dir /client-web

# 2. The API, on Ubuntu 24.04 like the development and test machines: Python 3.12, GDAL 3.8 and GEOS for GeoDjango.
FROM ubuntu:24.04
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-venv libgdal34t64 libgeos-c1t64 ca-certificates \
    && rm -rf /var/lib/apt/lists/*
RUN python3 -m venv /venv
ENV PATH=/venv/bin:$PATH
WORKDIR /srv/api
COPY api/requirements.txt .
RUN pip install -r requirements.txt gunicorn==23.0.0
COPY api/ .
COPY --from=client /client-web /srv/client-web
ENV TENMINA_CLIENT_WEB_ROOT=/srv/client-web PORT=10000
EXPOSE 10000
# Each start applies migrations and, on an empty database, loads the sample data (about 5 minutes the first time).
# Not in Render's pre-deploy step: that runs without the evidence disk, where the sample files go.
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py seed_once && exec gunicorn tenmina.wsgi --bind 0.0.0.0:${PORT} --workers ${WEB_CONCURRENCY:-2} --timeout 120 --access-logfile -"]
