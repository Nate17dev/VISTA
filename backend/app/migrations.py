"""Versioned, additive schema migrations for existing vista-core.db files.

db.create_all() creates missing tables but never alters existing ones, so
every column or index added after a database was first created is added
here, in numbered steps recorded in the `schema_version` table. Each step is
idempotent (it checks before it alters) so a fresh database - already
complete from create_all - simply records the version. Nothing is dropped
and no existing row is deleted.
"""
import logging

from sqlalchemy import inspect, text

log = logging.getLogger(__name__)


def _columns(conn, table: str) -> set[str]:
    return {c["name"] for c in inspect(conn).get_columns(table)}


def _add_columns(conn, table: str, columns: list[tuple[str, str]]) -> None:
    present = _columns(conn, table)
    for name, sql_type in columns:
        if name not in present:
            conn.execute(text(f'ALTER TABLE {table} ADD COLUMN "{name}" {sql_type}'))
            log.info("schema: added %s.%s", table, name)


def _index(conn, name: str, table: str, column: str) -> None:
    if column in _columns(conn, table):
        conn.execute(text(f"CREATE INDEX IF NOT EXISTS {name} ON {table} ({column})"))


def _v1_cvss(conn) -> None:
    _add_columns(conn, "findings", [("cvss_score", "FLOAT"), ("cvss_vector", "VARCHAR(200)"), ("cvss_source", "VARCHAR(20)")])


def _v2_scan_jobs(conn) -> None:
    """Scan sessions and jobs, scanner-specific finding fields, CVSS
    version/verification, separate AI CVSS proposals, indexes."""
    _add_columns(conn, "scans", [
        ("requested_target", "VARCHAR(2048)"), ("confirmed_by", "VARCHAR(120)"),
        ("confirmed_at", "DATETIME"), ("resolved_ips", "VARCHAR(500)"),
    ])
    _add_columns(conn, "findings", [
        ("job_id", "VARCHAR(36)"), ("fingerprint", "VARCHAR(64)"), ("scanner", "VARCHAR(20)"),
        ("host", "VARCHAR(500)"), ("ip", "VARCHAR(64)"), ("protocol", "VARCHAR(20)"), ("url", "VARCHAR(2048)"),
        ("method", "VARCHAR(16)"), ("template_id", "VARCHAR(200)"), ("matcher_name", "VARCHAR(200)"),
        ("scanner_ref", "VARCHAR(60)"), ("cve_ids", "TEXT"), ("cwe_ids", "TEXT"), ("references", "TEXT"),
        ("tags", "TEXT"), ("extracted", "TEXT"), ("evidence", "TEXT"),
        ("cvss_version", "VARCHAR(8)"), ("cvss_verified", "BOOLEAN DEFAULT 0"), ("cvss_note", "VARCHAR(200)"),
        ("ai_cvss_vector", "VARCHAR(200)"), ("ai_cvss_score", "FLOAT"),
    ])
    # Backfill from the columns that already existed.
    conn.execute(text("""UPDATE findings SET scanner =
        CASE WHEN instr(sources, ',') > 0 THEN substr(sources, 1, instr(sources, ',') - 1) ELSE sources END
        WHERE scanner IS NULL AND sources IS NOT NULL AND sources != ''"""))
    conn.execute(text("""UPDATE findings SET template_id = substr(identity_key, 8, instr(substr(identity_key, 8), ':') - 1)
        WHERE template_id IS NULL AND identity_key LIKE 'nuclei:%:%'"""))
    # An AI proposal previously shared the scanner's CVSS columns; move it out.
    conn.execute(text("""UPDATE findings SET ai_cvss_vector = cvss_vector, ai_cvss_score = cvss_score,
        cvss_vector = NULL, cvss_score = NULL, cvss_source = NULL WHERE cvss_source = 'ai'"""))
    conn.execute(text("""UPDATE findings SET cvss_version = substr(cvss_vector, 6, 3), cvss_verified = 1
        WHERE cvss_version IS NULL AND cvss_source = 'scanner' AND cvss_vector LIKE 'CVSS:3._/%'"""))
    for name, table, column in (
        ("ix_findings_scan_id", "findings", "scan_id"), ("ix_findings_job_id", "findings", "job_id"),
        ("ix_findings_severity", "findings", "severity"), ("ix_findings_scanner", "findings", "scanner"),
        ("ix_findings_fingerprint", "findings", "fingerprint"), ("ix_findings_detected_at", "findings", "detected_at"),
        ("ix_scans_status", "scans", "status"), ("ix_scans_started_at", "scans", "started_at"),
        ("ix_events_ref_id", "events", "ref_id"),
    ):
        _index(conn, name, table, column)


def _v3_remediation_review(conn) -> None:
    if "remediations" in set(inspect(conn).get_table_names()):
        _add_columns(conn, "remediations", [("validation", "TEXT"), ("exported_by", "VARCHAR(120)"),
                                            ("exported_at", "DATETIME")])
        _index(conn, "ix_remediations_finding_id", "remediations", "finding_id")


def _v4_job_progress(conn) -> None:
    if "scan_jobs" in set(inspect(conn).get_table_names()):
        _add_columns(conn, "scan_jobs", [("progress", "TEXT"), ("warning", "VARCHAR(500)")])


def _v5_remediation_edits(conn) -> None:
    if "remediations" in set(inspect(conn).get_table_names()):
        _add_columns(conn, "remediations", [("original_plan", "TEXT"), ("modified_by", "VARCHAR(120)"),
                                            ("modified_at", "DATETIME")])


def _v6_asset_details(conn) -> None:
    if "assets" in set(inspect(conn).get_table_names()):
        _add_columns(conn, "assets", [("owner", "VARCHAR(120)"), ("os", "VARCHAR(120)")])


def _v7_report_schedules(conn) -> None:
    """report_schedules is a new table, which create_all() makes; this step
    only records the version (and covers a database made without it)."""
    if "report_schedules" not in set(inspect(conn).get_table_names()):
        from .models import ReportSchedule
        ReportSchedule.__table__.create(conn)


def _v8_scan_schedules(conn) -> None:
    """scan_schedules is a new table (create_all() makes it on a fresh
    database); scans gains schedule_id, the schedule that started it."""
    if "scan_schedules" not in set(inspect(conn).get_table_names()):
        from .models import ScanSchedule
        ScanSchedule.__table__.create(conn)
    _add_columns(conn, "scans", [("schedule_id", "VARCHAR(36)")])
    _index(conn, "ix_scans_schedule_id", "scans", "schedule_id")


def _v9_asset_kind(conn) -> None:
    """Assets can be project folders; everything registered before is a host."""
    if "assets" in set(inspect(conn).get_table_names()):
        _add_columns(conn, "assets", [("kind", "VARCHAR(10) NOT NULL DEFAULT 'host'")])


def _v10_finding_decisions(conn) -> None:
    """finding_decisions is a new table (create_all() makes it on a fresh database)."""
    if "finding_decisions" not in set(inspect(conn).get_table_names()):
        from .models import FindingDecision
        FindingDecision.__table__.create(conn)


def _v11_threat_seen(conn) -> None:
    """threat_seen is a new table (create_all() makes it on a fresh database)."""
    if "threat_seen" not in set(inspect(conn).get_table_names()):
        from .models import ThreatSeen
        ThreatSeen.__table__.create(conn)


def _v12_tickets(conn) -> None:
    """tickets and ticket_findings are new tables (create_all() makes them on a fresh database)."""
    from .models import Ticket, TicketFinding
    have = set(inspect(conn).get_table_names())
    for model in (Ticket, TicketFinding):
        if model.__tablename__ not in have:
            model.__table__.create(conn)


def _v13_pulls(conn) -> None:
    """Pull requests are kept with the tickets."""
    _add_columns(conn, "tickets", [("file", "VARCHAR(500)"), ("file_hash", "VARCHAR(64)"), ("merged", "BOOLEAN NOT NULL DEFAULT 0"),
                                   ("retested", "BOOLEAN NOT NULL DEFAULT 0")])


MIGRATIONS = [
    (1, "CVSS columns on findings", _v1_cvss),
    (2, "scan jobs, scanner finding fields, CVSS provenance, indexes", _v2_scan_jobs),
    (3, "remediation validation and export trail", _v3_remediation_review),
    (4, "scan job progress and completeness warnings", _v4_job_progress),
    (5, "operator edits to proposed remediation plans", _v5_remediation_edits),
    (6, "asset owner and operating system", _v6_asset_details),
    (7, "scheduled reports", _v7_report_schedules),
    (8, "scheduled scans", _v8_scan_schedules),
    (9, "project folders as assets", _v9_asset_kind),
    (10, "accepted risks and false alarms", _v10_finding_decisions),
    (11, "threat watch", _v11_threat_seen),
    (12, "tickets", _v12_tickets),
    (13, "fix pull requests", _v13_pulls),
]
LATEST = MIGRATIONS[-1][0]


def current_version(conn) -> int:
    conn.execute(text("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)"))
    row = conn.execute(text("SELECT MAX(version) FROM schema_version")).scalar()
    return int(row or 0)


def upgrade(db) -> int:
    """Applies pending migrations in order, each in its own transaction.
    Returns the resulting schema version."""
    with db.engine.begin() as conn:
        version = current_version(conn)
    for number, description, step in MIGRATIONS:
        if number <= version:
            continue
        with db.engine.begin() as conn:
            tables = set(inspect(conn).get_table_names())
            if {"findings", "scans", "events"} <= tables:
                step(conn)
            conn.execute(text("INSERT INTO schema_version (version) VALUES (:v)"), {"v": number})
        log.info("schema: migrated to version %s (%s)", number, description)
        version = number
    return version
