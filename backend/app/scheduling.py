"""Slot arithmetic shared by scheduled reports and scheduled scans.

A schedule has a cadence ("daily" or "weekly"), a weekday (0 = Monday, for
weekly) and an hour (0-23) in this machine's local time. A slot is one such
moment. Times stored in the database are naive UTC; the helpers here work
in aware local time.
"""
from datetime import datetime, timedelta, timezone

CADENCES = ("daily", "weekly")


def local(dt: datetime | None) -> datetime | None:
    """A stored naive-UTC time as an aware local time."""
    if dt is None:
        return None
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).astimezone()


def to_utc(dt: datetime) -> datetime:
    """An aware time the way the database stores it: naive UTC."""
    return dt.astimezone(timezone.utc).replace(tzinfo=None)


def latest_slot(row, now: datetime) -> datetime:
    """The most recent slot at or before `now` (aware, local)."""
    slot = now.replace(hour=row.hour, minute=0, second=0, microsecond=0)
    if row.cadence == "weekly":
        slot -= timedelta(days=(slot.weekday() - (row.weekday or 0)) % 7)
    if slot > now:
        slot -= timedelta(days=7 if row.cadence == "weekly" else 1)
    return slot


def next_slot(row, now: datetime) -> datetime:
    return latest_slot(row, now) + timedelta(days=7 if row.cadence == "weekly" else 1)


def pending_slot(row, now: datetime) -> datetime | None:
    """The latest slot if it has not been handled yet and came after the
    schedule was created; otherwise None."""
    slot = latest_slot(row, now)
    created = local(row.created_at)
    last = local(row.last_run_at)
    if (created is None or created <= slot) and (last is None or last < slot):
        return slot
    return None


def validate_timing(payload: dict, current=None) -> dict:
    """cadence, weekday and hour from a create/update payload; raises ValueError."""
    out = {}
    cadence = payload.get("cadence", current.cadence if current else "weekly")
    if cadence not in CADENCES:
        raise ValueError(f"cadence must be one of {list(CADENCES)}")
    out["cadence"] = cadence
    weekday = payload.get("weekday", current.weekday if current else 0)
    if cadence == "weekly":
        if not isinstance(weekday, int) or isinstance(weekday, bool) or not 0 <= weekday <= 6:
            raise ValueError("weekday must be 0 (Monday) to 6 (Sunday)")
        out["weekday"] = weekday
    else:
        out["weekday"] = None
    if "hour" in payload or current is None:
        hour = payload.get("hour", 8)
        if not isinstance(hour, int) or isinstance(hour, bool) or not 0 <= hour <= 23:
            raise ValueError("hour must be 0 to 23")
        out["hour"] = hour
    return out


WEEKDAYS = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")


def describe(row) -> str:
    """"daily at 08:00" or "Mondays at 08:00"."""
    at = f"{row.hour:02d}:00"
    return f"daily at {at}" if row.cadence == "daily" else f"{WEEKDAYS[row.weekday or 0]}s at {at}"
