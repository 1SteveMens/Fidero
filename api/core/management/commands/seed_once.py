"""Seed the sample data once: `python manage.py seed_once` (the test server runs it on every deploy).

Runs seed_dev only when the database has no people yet, so a redeploy keeps what testers did.

To start the test server again from fresh sample data, change `TENMINA_SEED_GENERATION` in render.yaml (any new
value) and push. On the next start this command sees a generation it has not loaded yet, empties every table and the
evidence disk, and loads the sample data again (docs/operations/test-server.md). It does this only where test codes
are allowed (dev, test, or staging with TENMINA_TEST_CODES on), never in prod.
"""
import os
import shutil
from pathlib import Path

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction

MARKER = "core_seed_generation"  # one row: the generation of sample data loaded; not a Django model, never emptied
# Kept: the migration record, PostGIS's own table, the marker, and pro_scope, which only a migration may fill.
KEEP = {"django_migrations", "spatial_ref_sys", MARKER, "pro_scope"}
SCHEMAS = ("public", "safety")


def _stored() -> str | None:
    with connection.cursor() as c:
        c.execute(f"CREATE TABLE IF NOT EXISTS {MARKER} (value text NOT NULL)")
        c.execute(f"SELECT value FROM {MARKER} LIMIT 1")
        row = c.fetchone()
    return row[0] if row else None


def _store(value: str) -> None:
    with connection.cursor() as c:
        c.execute(f"DELETE FROM {MARKER}")
        c.execute(f"INSERT INTO {MARKER} (value) VALUES (%s)", [value])


def empty_database() -> int:
    """Every table except the migration record, PostGIS's own table and the marker. TRUNCATE fires no row triggers,
    so the append-only tables empty too. Returns how many tables were emptied."""
    q = connection.ops.quote_name
    with connection.cursor() as c:
        c.execute("SELECT table_schema, table_name FROM information_schema.tables "
                  "WHERE table_type = 'BASE TABLE' AND table_schema = ANY(%s)", [list(SCHEMAS)])
        tables = [f"{q(schema)}.{q(name)}" for schema, name in c.fetchall() if name not in KEEP]
        if tables:
            c.execute("TRUNCATE " + ", ".join(tables) + " RESTART IDENTITY")
    return len(tables)


def empty_media() -> None:
    """The evidence, audit anchors and staged uploads of the old sample data. The folder itself (a mounted disk on the
    test server) stays."""
    root = Path(settings.MEDIA_ROOT)
    if not root.is_dir():
        return
    for child in root.iterdir():
        if child.name == "lost+found":
            continue
        if child.is_dir() and not child.is_symlink():
            shutil.rmtree(child)
        else:
            child.unlink()


class Command(BaseCommand):
    help = "Run seed_dev only if the database holds no people yet, or when TENMINA_SEED_GENERATION changed"

    def handle(self, *args, **opts):
        from accounts.adapters import test_codes_allowed
        from accounts.models import Person

        generation = os.environ.get("TENMINA_SEED_GENERATION", "").strip()
        if generation and not test_codes_allowed():
            raise CommandError("TENMINA_SEED_GENERATION empties the database; it works only on a test server.")
        if generation and _stored() != generation and Person.objects.exists():
            self.stdout.write(f"Sample data generation {generation}: emptying the database and the evidence disk.")
            with transaction.atomic():
                n = empty_database()
            empty_media()
            # What the post-migrate step installs (allowed state transitions, triggers, content types) was emptied
            # with the rest; migrate puts it back even when there is nothing new to apply.
            call_command("migrate", interactive=False, verbosity=0)
            self.stdout.write(f"Emptied {n} tables.")
        if Person.objects.exists():
            self.stdout.write("Sample data already loaded; nothing to do.")
        else:
            call_command("seed_dev")
        if generation:
            _store(generation)
