"""The test server on Render (docs/operations/test-server.md): test codes only where allowed, and the client app's web
build served at the API's own address."""
import importlib
import os
from types import SimpleNamespace

import pyotp
import pytest
from django.core.exceptions import ImproperlyConfigured
from django.http import Http404
from django.test import RequestFactory, override_settings

from accounts import services
from accounts import adapters  # not imported by name: pytest would collect test_codes_allowed
from core import webapp


@pytest.mark.parametrize("env, codes, allowed", [
    ("dev", False, True), ("test", False, True),
    ("staging", False, False), ("staging", True, True),
    ("prod", True, False), ("prod", False, False),
])
def test_test_codes_only_where_allowed(settings, env, codes, allowed):
    settings.ENVIRONMENT, settings.TENMINA_TEST_CODES = env, codes
    assert adapters.test_codes_allowed() is allowed


def test_staff_authenticator_takes_000000_only_on_the_test_server(settings):
    staff = SimpleNamespace(mfa_secret=pyotp.random_base32())
    settings.ENVIRONMENT, settings.TENMINA_TEST_CODES = "staging", True
    assert services.mfa_verify(staff, "000000")
    settings.TENMINA_TEST_CODES = False
    assert not services.mfa_verify(staff, "000000")
    settings.ENVIRONMENT = "prod"
    assert not services.mfa_verify(staff, "000000")
    assert services.mfa_verify(staff, pyotp.TOTP(staff.mfa_secret).now())  # the real code still works
    assert not services.mfa_verify(SimpleNamespace(mfa_secret=""), "000000")  # no authenticator, no entry


def test_prod_refuses_test_codes(monkeypatch):
    import tenmina.settings as live

    monkeypatch.setenv("TENMINA_ENV", "prod")
    monkeypatch.setenv("TENMINA_DEBUG", "0")
    monkeypatch.setenv("TENMINA_SECRET_KEY", "a-real-looking-secret-for-this-check")
    monkeypatch.setenv("TENMINA_TEST_CODES", "1")
    try:
        with pytest.raises(ImproperlyConfigured):
            importlib.reload(live)
        monkeypatch.setenv("TENMINA_TEST_CODES", "0")
        importlib.reload(live)  # prod with test codes off loads
    finally:
        for k in ("TENMINA_ENV", "TENMINA_DEBUG", "TENMINA_SECRET_KEY", "TENMINA_TEST_CODES"):
            monkeypatch.delenv(k, raising=False)
        os.environ.setdefault("DJANGO_SETTINGS_MODULE", "tenmina.settings")
        importlib.reload(live)


def test_client_app_is_served_with_its_router_fallback(tmp_path):
    (tmp_path / "_expo" / "static").mkdir(parents=True)
    (tmp_path / "index.html").write_text("<html>app</html>")
    (tmp_path / "_expo" / "static" / "entry-abc123.js").write_text("console.log(1)")
    (tmp_path.parent / "secret.txt").write_text("not served")
    rf = RequestFactory()
    with override_settings(TENMINA_CLIENT_WEB_ROOT=str(tmp_path)):
        page = webapp.client_app(rf.get("/land-watch/123"), "land-watch/123")
        assert b"app" in b"".join(page.streaming_content) and page["Cache-Control"] == "no-cache"
        js = webapp.client_app(rf.get("/_expo/static/entry-abc123.js"), "_expo/static/entry-abc123.js")
        assert js["Content-Type"].startswith("text/javascript") and "immutable" in js["Cache-Control"]
        with pytest.raises(Http404):
            webapp.client_app(rf.get("/../secret.txt"), "../secret.txt")


def test_reseed_refused_outside_a_test_server(settings, monkeypatch):
    """TENMINA_SEED_GENERATION empties the database, so it works only where test codes are allowed."""
    from django.core.management import CommandError, call_command

    settings.ENVIRONMENT, settings.TENMINA_TEST_CODES = "prod", False
    monkeypatch.setenv("TENMINA_SEED_GENERATION", "2")
    with pytest.raises(CommandError):
        call_command("seed_once")
    settings.ENVIRONMENT = "staging"  # staging without test codes: refused too
    with pytest.raises(CommandError):
        call_command("seed_once")


def test_empty_media_keeps_the_disk_and_lost_and_found(tmp_path, settings):
    from core.management.commands.seed_once import empty_media

    (tmp_path / "evidence" / "ab").mkdir(parents=True)
    (tmp_path / "evidence" / "ab" / "x.jpg").write_bytes(b"x")
    (tmp_path / "lost+found").mkdir()
    (tmp_path / "loose.txt").write_text("x")
    settings.MEDIA_ROOT = str(tmp_path)
    empty_media()
    assert tmp_path.is_dir() and [p.name for p in tmp_path.iterdir()] == ["lost+found"]
