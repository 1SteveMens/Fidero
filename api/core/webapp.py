"""The client app's web build, served by the API on the test server (docs/operations/test-server.md).

When TENMINA_CLIENT_WEB_ROOT points at an `expo export --platform web` folder built with
EXPO_PUBLIC_API_URL=same-origin, every path that is not the API answers with that file, or with the app's
index.html so the app's own router shows the screen. The app and the API then share one address: no CORS,
and a phone only needs one link. Production serves the apps from the stores and a CDN, not from here.
"""
import mimetypes
from pathlib import Path

from django.conf import settings
from django.http import FileResponse, Http404

# Python's table does not know the web app manifest; Safari and Chrome want this type.
mimetypes.add_type("application/manifest+json", ".webmanifest")


def client_app(request, path=""):
    root = Path(settings.TENMINA_CLIENT_WEB_ROOT).resolve()
    target = (root / path).resolve() if path else root / "index.html"
    if root not in target.parents and target != root / "index.html":
        raise Http404()
    if not target.is_file():
        # A screen such as /property or /land-watch/<id>: the app's index decides what to show.
        target = root / "index.html"
        if not target.is_file():
            raise Http404()
    kind = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
    resp = FileResponse(open(target, "rb"), content_type=kind)
    # Built files carry a content hash in their name; the pages do not, so a new build shows at once.
    hashed = "/_expo/" in f"/{path}" or "/assets/" in f"/{path}"
    resp["Cache-Control"] = "public, max-age=31536000, immutable" if hashed else "no-cache"
    resp["X-Content-Type-Options"] = "nosniff"
    return resp
