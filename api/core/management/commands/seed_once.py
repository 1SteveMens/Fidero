"""Seed the sample data once: `python manage.py seed_once` (the test server runs it on every deploy).

Runs seed_dev only when the database has no people yet, so a redeploy keeps what testers did. To start the test
server again from fresh sample data, empty the database first (docs/operations/test-server.md).
"""
from django.core.management import call_command
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Run seed_dev only if the database holds no people yet"

    def handle(self, *args, **opts):
        from accounts.models import Person

        if Person.objects.exists():
            self.stdout.write("Sample data already loaded; nothing to do.")
            return
        call_command("seed_dev")
