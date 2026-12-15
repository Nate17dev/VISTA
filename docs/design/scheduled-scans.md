# Scheduled scans: design

Status: **approved and built** (15 December 2026), including migration 8.
The Electron IPC allowlist entries for the write routes are pending approval.

## What it does

An operator saves a scan as a schedule: an authorized asset, the scanners and
their options, and a time (daily, or weekly on a chosen day, at an hour of
this computer's local time). VISTA then starts that scan by itself at each
slot, through exactly the same checks as a scan started by hand.

It pairs with the scheduled reports that already exist: a scan on Sunday at
01:00 and a weekly report on Monday at 08:00 gives a fresh report every week,
because a report schedule already renders the newest finished scan of its
asset. The two stay separate; nothing links them.

## What it does not do

- It never scans anything that a manual scan could not. Each run goes through
  `jobs.prepare()` and `jobs.create_session()` unchanged: the asset must still
  be registered and authorized, the destination check must pass, and the
  scanners must be available.
- It does not run while VISTA is closed. The scheduler is a thread in the
  backend, like the report scheduler. VISTA keeps running in the tray when
  "Run in background" is on; otherwise schedules wait until VISTA is open.
  The Schedules panel says this. A Windows service or Task Scheduler entry
  is out of scope.
- It does not apply fixes, re-test, or change findings. It starts scans only.

## Permission

Scanning without a person present needs a standing permission statement,
recorded once and checked on every run:

1. Creating or editing a schedule needs `confirm_authorized: true`, as a
   manual scan does. The schedule stores who confirmed it, when, and the
   asset's `authorization_ref` at that moment.
2. At each run, before anything starts, the run is **skipped and the
   schedule paused** (enabled = false) if:
   - the asset was removed, or is no longer authorized, or
   - the asset's `authorization_ref` changed since the schedule was
     confirmed (a new authorization needs a new confirmation).
   The pause is recorded in the activity log with the reason. Turning the
   schedule back on needs a fresh confirmation.
3. The scan's own record says it was scheduled: `confirmed_by` reads
   `schedule "<name>" (confirmed by <operator> on <date>)`, and the audit
   entry for the scan says the same.

## When it runs

Same slot rules as scheduled reports (`reporting/schedules.py`): one run per
slot, never a slot from before the schedule was created. The slot logic
(`latest_slot`, `next_slot`, `is_due`) moves to a small shared module that
both schedulers use; report behaviour does not change.

One difference: **a missed slot is caught up only within 2 hours.** A report
written late does no harm; a scan starting at an unexpected time can. If
VISTA was closed at 01:00 and opens at 02:30, the 01:00 scan runs. If it
opens at 09:00, the slot is recorded as `missed` and the schedule waits for
the next one.

A run is also skipped (recorded, the schedule stays on) when:

- the same scanner is still scanning that asset (the existing 409 clash
  check), for example last week's scan has not finished;
- a scanner is unavailable (for example Nikto quarantined); the detail names
  the scanner and its message.

Scans started by a schedule queue for the same slots as manual scans
(`max_concurrent`), so a schedule cannot overload the machine.

## Data: migration 8 (needs approval)

Additive only. No existing data is changed or removed. An older VISTA opening
the upgraded database ignores the new table and column.

New table `scan_schedules`:

| Column | Type | Notes |
|---|---|---|
| id | VARCHAR(36) PK | uuid |
| name | VARCHAR(120) | required |
| asset_id | VARCHAR(36) FK assets.id | ON DELETE SET NULL; a removed asset pauses the schedule |
| target | VARCHAR(2048) | URL or host as entered (must belong to the asset) |
| scanners | TEXT | JSON list, validated against `SCANNERS` |
| options | TEXT | JSON, per scanner, validated by each scanner's `parse_options` |
| cadence | VARCHAR(10) | daily / weekly |
| weekday | INTEGER NULL | 0 = Monday, weekly only |
| hour | INTEGER | 0 to 23, local time |
| enabled | BOOLEAN | |
| confirmed_by | VARCHAR(120) | who gave the standing permission |
| confirmed_at | DATETIME | |
| authorization_ref | VARCHAR(255) | the asset's reference when confirmed |
| created_by, created_at | | |
| last_run_at | DATETIME NULL | |
| last_status | VARCHAR(20) NULL | started / skipped / missed / paused / failed |
| last_detail | VARCHAR(500) NULL | |
| last_scan_id | VARCHAR(36) NULL | the scan it started |

New column on `scans`: `schedule_id VARCHAR(36) NULL` (index). Lets the scan
list show a "scheduled" tag and the schedule link to its scans. No foreign
key, so deleting a schedule leaves its scans as they are.

Migration step `(8, "scheduled scans", _v8_scan_schedules)`: create the table
if missing, then `_add_columns(conn, "scans", [("schedule_id", "VARCHAR(36)")])`
and the index. Both are safe to run on a database that already has them.

## API

Mirrors `/api/reports/schedules`.

| Method and path | Does |
|---|---|
| GET `/api/scans/schedules` | List, each with `next_run` and last outcome |
| POST `/api/scans/schedules` | Create; needs `confirm_authorized: true` |
| PUT `/api/scans/schedules/<id>` | Edit; turning it on, or changing asset, target, scanners or their options, needs `confirm_authorized: true` again |
| DELETE `/api/scans/schedules/<id>` | Delete the schedule; its scans stay |
| POST `/api/scans/schedules/<id>/run` | Run now, through the same checks; 409 with the reason when nothing started |

Validation on create and edit runs `jobs.prepare()` in dry-run form, so a
schedule that could not start today is refused with the same message a manual
scan would get. Every create, edit, delete, pause and run is in the activity
log.

## Interface

- Scanning page: a **Schedules** panel, built like the report Schedules
  panel: name, asset, scanners, when, next run, last outcome with its detail,
  on/off switch, run now, edit, delete.
- The create dialog reuses the scan form's scanner and option controls and
  ends with the same permission confirmation as a manual scan.
- A paused schedule shows why ("authorization changed on 12 Jan; confirm
  again to resume").
- The scan list and scan detail show a small "Scheduled" tag with the
  schedule's name.
- Live workspace shows only backend data. The demo workspace gets mock
  schedules in `src/demo/mock/`, under its existing "illustrative demo" footer.

## Tests

Backend, all with the existing fake scanners (no real processes):

- slot rules: daily and weekly, created after a slot, the 2-hour catch-up
  window, missed slots recorded;
- permission: refused without `confirm_authorized`; paused when the asset is
  unauthorized, removed, or its authorization reference changes; resuming
  needs confirmation;
- skips: scanner unavailable, same scanner already running;
- a due schedule starts a scan whose jobs, options, `schedule_id` and
  `confirmed_by` text are right, and which queues behind `max_concurrent`;
- migration 8 on a version-7 database and on a fresh one; report schedules
  behave the same after the slot code moves.

Front end: the panel renders live data, the confirmation is required, and a
paused schedule shows its reason. The end-to-end journey gets one step that
creates a schedule and runs it now.

## Decisions to confirm

1. **Catch-up window of 2 hours** for missed slots (reports keep catching up
   once with no limit).
2. **Production assets:** allow schedules on assets marked `production`, with
   a warning in the dialog. The alternative is to refuse them.
3. **Migration 8** as described above.

## Size

About 2 to 3 days: backend and tests 1 day, interface and demo data 1 day,
end-to-end and docs half a day.
