"""Ownership background jobs (02 section 7.12; the beat schedule is in tenmina/celery_schedule.py)."""
from celery import shared_task

from . import services


@shared_task(name="ownership.registration_delays")
def registration_delays():
    return services.registration_delays()


@shared_task(name="ownership.watch_schedule")
def watch_schedule():
    return services.run_schedule()


@shared_task(name="ownership.watch_incidents_overdue")
def watch_incidents_overdue():
    return services.incident_overdue()


@shared_task(name="ownership.watch_followups")
def watch_followups():
    return services.watch_followups()
