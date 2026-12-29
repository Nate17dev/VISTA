import json
import uuid
from datetime import datetime, timezone

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


def _uuid() -> str:
    return str(uuid.uuid4())


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _duration(start: datetime | None, end: datetime | None) -> float | None:
    if not start or not end:
        return None
    # SQLite returns naive datetimes (stored as UTC); new values are aware.
    start, end = start.replace(tzinfo=None), end.replace(tzinfo=None)
    return round((end - start).total_seconds(), 1)


def _iso(value: datetime | None) -> str | None:
    if value is None:
        return None
    # SQLite hands datetimes back naive; they were written as UTC.
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.isoformat()


class Asset(db.Model):
    """A host VISTA is allowed to know about. Only an authorized asset can be
    scanned: the authorization reference is the operator's record of the
    owner's written permission, and it is required, not optional."""

    __tablename__ = "assets"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    host = db.Column(db.String(253), nullable=False, unique=True)
    name = db.Column(db.String(120), nullable=False)
    environment = db.Column(db.String(20), nullable=False, default="lab")  # production/staging/lab
    authorized = db.Column(db.Boolean, nullable=False, default=False)
    authorization_ref = db.Column(db.String(255), nullable=True)
    authorized_by = db.Column(db.String(120), nullable=True)
    authorized_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow)
    owner = db.Column(db.String(120), nullable=True)   # who is responsible for the host, as an operator recorded it
    os = db.Column(db.String(120), nullable=True)      # operating system, as an operator recorded it
    # "host", or "folder": then `host` is a local path (see scanning/folders.py)
    kind = db.Column(db.String(10), nullable=False, default="host", server_default="host")

    def observed_os(self) -> dict | None:
        """The operator's entry wins; otherwise nmap's newest OS guess for
        this host from a reconnaissance sweep, with its stated accuracy."""
        if self.os:
            return {"name": self.os, "source": "operator", "accuracy": None, "seen_at": None}
        guess = (ReconHost.query.filter(db.or_(ReconHost.address == self.host, ReconHost.hostname == self.host),
                                        ReconHost.os_name.isnot(None))
                 .order_by(ReconHost.seen_at.desc()).first())
        if not guess:
            return None
        return {"name": guess.os_name, "source": "nmap", "accuracy": guess.os_accuracy, "seen_at": _iso(guess.seen_at)}

    def to_dict(self):
        return {
            "id": self.id,
            "kind": self.kind or "host",
            "host": self.host,
            "name": self.name,
            "environment": self.environment,
            "owner": self.owner,
            "os": self.observed_os(),
            "authorized": self.authorized,
            "authorization_ref": self.authorization_ref,
            "authorized_by": self.authorized_by,
            "authorized_at": _iso(self.authorized_at),
            "created_at": _iso(self.created_at),
        }


class Scan(db.Model):
    """A scan session: one target, one authorization confirmation, and one
    job per selected scanner. Sessions created before scan jobs existed have
    no jobs and keep their original pipeline status."""

    __tablename__ = "scans"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    asset_id = db.Column(db.String(36), db.ForeignKey("assets.id"), nullable=True)
    target = db.Column(db.String(255), nullable=False)   # the host
    requested_target = db.Column(db.String(2048), nullable=True)   # URL/host as entered
    status = db.Column(db.String(20), nullable=False, default="pending", index=True)  # pending/running/completed/partial/failed/cancelled
    stage = db.Column(db.String(20), nullable=True)  # legacy pipeline stage
    error = db.Column(db.String(500), nullable=True)
    started_at = db.Column(db.DateTime, default=utcnow, index=True)
    finished_at = db.Column(db.DateTime, nullable=True)
    open_ports = db.Column(db.Integer, default=0)
    core_score = db.Column(db.Float, nullable=True)
    confirmed_by = db.Column(db.String(120), nullable=True)   # who confirmed permission to scan
    confirmed_at = db.Column(db.DateTime, nullable=True)
    resolved_ips = db.Column(db.String(500), nullable=True)
    schedule_id = db.Column(db.String(36), nullable=True, index=True)   # the ScanSchedule that started it, if any

    findings = db.relationship("Finding", backref="scan", cascade="all, delete-orphan")
    jobs = db.relationship("ScanJob", backref="scan", cascade="all, delete-orphan", order_by="ScanJob.created_at")
    asset = db.relationship("Asset")

    @property
    def label(self) -> str:
        """The target as it may leave this computer: a project folder's name,
        never its path."""
        if self.asset and self.asset.kind == "folder":
            return self.asset.name
        return self.requested_target or self.target

    def to_dict(self, with_jobs: bool = True):
        data = {
            "id": self.id,
            "asset_id": self.asset_id,
            "target": self.target,
            "requested_target": self.requested_target or self.target,
            "status": self.status,
            "stage": self.stage,
            "error": self.error,
            "started_at": _iso(self.started_at),
            "finished_at": _iso(self.finished_at),
            "duration_seconds": _duration(self.started_at, self.finished_at),
            "open_ports": self.open_ports,
            "core_score": self.core_score,
            "finding_count": len(self.findings),
            "scanners": [j.scanner for j in self.jobs],
            "confirmed_by": self.confirmed_by,
            "environment": self.asset.environment if self.asset else None,
            "schedule": self._schedule(),
        }
        if with_jobs:
            data["jobs"] = [j.to_dict() for j in self.jobs]
        return data

    def _schedule(self):
        """{id, name} of the schedule that started this scan; the name is None
        once the schedule is deleted (the scan keeps its schedule_id)."""
        if not self.schedule_id:
            return None
        row = db.session.get(ScanSchedule, self.schedule_id)
        return {"id": self.schedule_id, "name": row.name if row else None}


JOB_ACTIVE = ("queued", "initializing", "running")
JOB_TERMINAL = ("completed", "failed", "cancelled", "timed_out")


class ScanJob(db.Model):
    """One scanner run inside a session: its own process, status and output."""

    __tablename__ = "scan_jobs"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    scan_id = db.Column(db.String(36), db.ForeignKey("scans.id"), nullable=False, index=True)
    scanner = db.Column(db.String(20), nullable=False)      # nuclei / nikto / nmap
    status = db.Column(db.String(20), nullable=False, default="queued", index=True)
    target = db.Column(db.String(2048), nullable=False)     # exactly what the scanner was given
    config = db.Column(db.Text, default="{}")                # validated options (JSON)
    created_at = db.Column(db.DateTime, default=utcnow)
    started_at = db.Column(db.DateTime, nullable=True)
    finished_at = db.Column(db.DateTime, nullable=True)
    exit_code = db.Column(db.Integer, nullable=True)
    error = db.Column(db.String(1000), nullable=True)
    stderr_tail = db.Column(db.Text, nullable=True)
    scanner_version = db.Column(db.String(40), nullable=True)
    findings_count = db.Column(db.Integer, default=0)
    output_bytes = db.Column(db.Integer, default=0)
    output_truncated = db.Column(db.Boolean, default=False)
    parser = db.Column(db.String(20), nullable=True)         # jsonl / json / csv / text
    parse_notes = db.Column(db.Text, nullable=True)          # JSON: skipped records, errors
    requested_by = db.Column(db.String(120), nullable=True)
    progress = db.Column(db.Text, nullable=True)             # JSON: the scanner's own statistics, if it reports any
    warning = db.Column(db.String(500), nullable=True)       # e.g. failed requests: results may be incomplete

    def to_dict(self):
        return {
            "id": self.id,
            "scan_id": self.scan_id,
            "scanner": self.scanner,
            "status": self.status,
            "target": self.target,
            "config": json.loads(self.config or "{}"),
            "created_at": _iso(self.created_at),
            "started_at": _iso(self.started_at),
            "finished_at": _iso(self.finished_at),
            "duration_seconds": _duration(self.started_at, self.finished_at),
            "exit_code": self.exit_code,
            "error": self.error,
            "stderr_tail": self.stderr_tail,
            "scanner_version": self.scanner_version,
            "findings_count": self.findings_count or 0,
            "output_bytes": self.output_bytes or 0,
            "output_truncated": bool(self.output_truncated),
            "parser": self.parser,
            "parse_notes": json.loads(self.parse_notes) if self.parse_notes else None,
            "requested_by": self.requested_by,
            "progress": json.loads(self.progress) if self.progress else None,
            "warning": self.warning,
        }


def _json_list(text):
    if not text:
        return []
    try:
        value = json.loads(text)
    except ValueError:
        return []
    return value if isinstance(value, list) else []


class Finding(db.Model):
    __tablename__ = "findings"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    scan_id = db.Column(db.String(36), db.ForeignKey("scans.id"), nullable=False, index=True)
    job_id = db.Column(db.String(36), db.ForeignKey("scan_jobs.id"), nullable=True, index=True)

    # What a re-test of the same check reports (verification matches on it).
    identity_key = db.Column(db.String(512), nullable=False)
    # Stable identity of this check at this location, across scans.
    fingerprint = db.Column(db.String(64), nullable=True, index=True)
    scanner = db.Column(db.String(20), nullable=True, index=True)

    title = db.Column(db.String(255), nullable=False)
    severity = db.Column(db.String(20), nullable=False, default="info", index=True)  # ... info / unclassified
    port = db.Column(db.Integer, nullable=True)
    service = db.Column(db.String(100), nullable=True)
    sources = db.Column(db.String(255), default="")  # comma list: nmap,nuclei,nikto
    description = db.Column(db.Text, default="")
    verify_status = db.Column(db.String(30), default="UNVERIFIED")  # UNVERIFIED/VERIFYING/STILL_DETECTED/FIXED/VERIFY_FAILED
    detected_at = db.Column(db.DateTime, default=utcnow, index=True)

    host = db.Column(db.String(500), nullable=True)
    ip = db.Column(db.String(64), nullable=True)
    protocol = db.Column(db.String(20), nullable=True)
    url = db.Column(db.String(2048), nullable=True)
    method = db.Column(db.String(16), nullable=True)
    template_id = db.Column(db.String(200), nullable=True)
    matcher_name = db.Column(db.String(200), nullable=True)
    scanner_ref = db.Column(db.String(60), nullable=True)   # Nikto test id / OSVDB, nmap service
    cve_ids = db.Column(db.Text, nullable=True)             # JSON list
    cwe_ids = db.Column(db.Text, nullable=True)             # JSON list
    references = db.Column(db.Text, nullable=True)          # JSON list
    tags = db.Column(db.Text, nullable=True)                # JSON list
    extracted = db.Column(db.Text, nullable=True)           # JSON list
    evidence = db.Column(db.Text, nullable=True)            # raw scanner record, capped

    # CVSS as reported by the scanner. Verified = VISTA recomputed a 3.x score
    # from the vector; a 4.0 score is kept as reported (vector validated).
    cvss_score = db.Column(db.Float, nullable=True)
    cvss_vector = db.Column(db.String(200), nullable=True)
    cvss_source = db.Column(db.String(20), nullable=True)   # "scanner" or None
    cvss_version = db.Column(db.String(8), nullable=True)
    cvss_verified = db.Column(db.Boolean, default=False)
    cvss_note = db.Column(db.String(200), nullable=True)
    # A proposal from AI analysis - kept apart, never overwrites the above.
    ai_cvss_vector = db.Column(db.String(200), nullable=True)
    ai_cvss_score = db.Column(db.Float, nullable=True)

    diagnosis = db.relationship("Diagnosis", backref="finding", uselist=False, cascade="all, delete-orphan")

    @property
    def ai_analysis(self):
        """The analysis to read first: the chosen provider's, else the local model's."""
        return self.main_analysis or self.local_analysis

    def to_dict(self, with_evidence: bool = False):
        data = {
            "id": self.id,
            "scan_id": self.scan_id,
            "job_id": self.job_id,
            "target": self.scan.target if self.scan else None,
            "title": self.title,
            "severity": self.severity,
            "port": self.port,
            "service": self.service,
            "scanner": self.scanner or (self.sources.split(",")[0] if self.sources else None),
            "sources": self.sources.split(",") if self.sources else [],
            "description": self.description,
            "verify_status": self.verify_status,
            "detected_at": _iso(self.detected_at),
            "diagnosis": self.diagnosis.text if self.diagnosis else None,
            "remediation": self.diagnosis.remediation if self.diagnosis else None,
            "fingerprint": self.fingerprint,
            "host": self.host,
            "ip": self.ip,
            "protocol": self.protocol,
            "url": self.url,
            "method": self.method,
            "template_id": self.template_id,
            "matcher_name": self.matcher_name,
            "scanner_ref": self.scanner_ref,
            "cve_ids": _json_list(self.cve_ids),
            "cwe_ids": _json_list(self.cwe_ids),
            "references": _json_list(self.references),
            "tags": _json_list(self.tags),
            "cvss_score": self.cvss_score,
            "cvss_vector": self.cvss_vector,
            "cvss_source": self.cvss_source,
            "cvss_version": self.cvss_version,
            "cvss_verified": bool(self.cvss_verified),
            "cvss_note": self.cvss_note,
            "ai_cvss_score": self.ai_cvss_score,
            "ai_cvss_vector": self.ai_cvss_vector,
            "environment": self.scan.asset.environment if self.scan and self.scan.asset else None,
            "has_ai_analysis": self.ai_analysis is not None,
        }
        from .analysis import standards
        data["standards"] = standards.for_finding({**data, "identity_key": self.identity_key})
        if with_evidence:
            data["extracted"] = _json_list(self.extracted)
            data["evidence"] = self.evidence
        return data


class Diagnosis(db.Model):
    __tablename__ = "diagnoses"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    finding_id = db.Column(db.String(36), db.ForeignKey("findings.id"), nullable=False, unique=True)
    text = db.Column(db.Text, nullable=False)
    remediation = db.Column(db.Text, default="")


class ToolStatus(db.Model):
    __tablename__ = "tool_status"

    tool = db.Column(db.String(50), primary_key=True)
    available = db.Column(db.Boolean, default=False)
    version = db.Column(db.String(100), default="")
    checked_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "tool": self.tool,
            "available": self.available,
            "version": self.version,
            "checked_at": _iso(self.checked_at),
        }


class _AnalysisFields:
    """One stored analysis, exactly as the model returned it after schema
    validation. Never made up by VISTA."""

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    model = db.Column(db.String(128), nullable=False)
    payload = db.Column(db.Text, nullable=False)  # JSON
    latency_ms = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "finding_id": self.finding_id,
            "engine": self.ENGINE,
            "model": self.model,
            "analysis": json.loads(self.payload),
            "latency_ms": self.latency_ms,
            "created_at": _iso(self.created_at),
        }


class AIAnalysis(_AnalysisFields, db.Model):
    """The latest analysis by the chosen AI provider."""

    __tablename__ = "ai_analyses"
    ENGINE = "main"

    finding_id = db.Column(db.String(36), db.ForeignKey("findings.id"), nullable=False, unique=True)
    finding = db.relationship(
        "Finding", backref=db.backref("main_analysis", uselist=False, cascade="all, delete-orphan")
    )


class LocalAnalysis(_AnalysisFields, db.Model):
    """The latest analysis by the model on this machine, kept beside the online
    provider's so neither replaces the other."""

    __tablename__ = "local_ai_analyses"
    ENGINE = "local"

    finding_id = db.Column(db.String(36), db.ForeignKey("findings.id"), nullable=False, unique=True)
    finding = db.relationship(
        "Finding", backref=db.backref("local_analysis", uselist=False, cascade="all, delete-orphan")
    )


class Remediation(db.Model):
    """An AI-proposed remediation plan and its approval trail.

    VISTA never applies a plan to a target. The operator applies it, marks it
    applied (an explicit, confirmed step), and VISTA re-scans to verify."""

    __tablename__ = "remediations"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    finding_id = db.Column(db.String(36), db.ForeignKey("findings.id"), nullable=False, index=True)
    status = db.Column(db.String(20), nullable=False, default="proposed")  # proposed/approved/applied/rejected
    model = db.Column(db.String(128), nullable=False)
    plan = db.Column(db.Text, nullable=False)  # JSON
    created_at = db.Column(db.DateTime, default=utcnow)
    approved_by = db.Column(db.String(120), nullable=True)
    approved_at = db.Column(db.DateTime, nullable=True)
    applied_by = db.Column(db.String(120), nullable=True)
    applied_at = db.Column(db.DateTime, nullable=True)
    rejected_by = db.Column(db.String(120), nullable=True)
    rejected_reason = db.Column(db.String(500), nullable=True)
    validation = db.Column(db.Text, nullable=True)       # plan_checks result (JSON)
    exported_by = db.Column(db.String(120), nullable=True)
    exported_at = db.Column(db.DateTime, nullable=True)
    # A person may edit a proposed plan before approving it. The AI's own
    # recommendation is kept as it was, so the two can always be told apart.
    original_plan = db.Column(db.Text, nullable=True)   # JSON, set on the first edit
    modified_by = db.Column(db.String(120), nullable=True)
    modified_at = db.Column(db.DateTime, nullable=True)

    finding = db.relationship("Finding", backref=db.backref("remediations", cascade="all, delete-orphan"))

    def outcome(self) -> str:
        """Where the remediation actually stands. Once applied, the finding's
        verification result is the truth, not the plan's own status."""
        if self.status != "applied" or not self.finding:
            return self.status
        return {
            "VERIFYING": "verifying",
            "FIXED": "verified",
            "STILL_DETECTED": "still_detected",
            "VERIFY_FAILED": "verify_failed",
        }.get(self.finding.verify_status, "applied")

    def to_dict(self):
        finding = self.finding
        return {
            "id": self.id,
            "finding_id": self.finding_id,
            "finding_title": finding.title if finding else None,
            "finding_severity": finding.severity if finding else None,
            "target": finding.scan.target if finding and finding.scan else None,
            "status": self.status,
            "outcome": self.outcome(),
            "model": self.model,
            "plan": json.loads(self.plan),
            "created_at": _iso(self.created_at),
            "approved_by": self.approved_by,
            "approved_at": _iso(self.approved_at),
            "applied_by": self.applied_by,
            "applied_at": _iso(self.applied_at),
            "rejected_by": self.rejected_by,
            "rejected_reason": self.rejected_reason,
            "validation": json.loads(self.validation) if self.validation else None,
            "exported_by": self.exported_by,
            "exported_at": _iso(self.exported_at),
            "original_plan": json.loads(self.original_plan) if self.original_plan else None,
            "modified_by": self.modified_by,
            "modified_at": _iso(self.modified_at),
        }


class Event(db.Model):
    """Audit trail: who did what, to which record, and when."""

    __tablename__ = "events"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    ts = db.Column(db.DateTime, default=utcnow, index=True)
    kind = db.Column(db.String(20), nullable=False)  # asset/scan/verification/ai/remediation/settings
    action = db.Column(db.String(40), nullable=False)
    level = db.Column(db.String(10), nullable=False, default="info")  # info/warning/error
    message = db.Column(db.String(500), nullable=False)
    ref_type = db.Column(db.String(20), nullable=True)
    ref_id = db.Column(db.String(36), nullable=True)
    actor = db.Column(db.String(120), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "ts": _iso(self.ts),
            "kind": self.kind,
            "action": self.action,
            "level": self.level,
            "message": self.message,
            "ref_type": self.ref_type,
            "ref_id": self.ref_id,
            "actor": self.actor,
        }


class PdfAnalysis(db.Model):
    """One static analysis of an uploaded PDF. The file itself is never
    stored - only its hashes and the analysis result."""

    __tablename__ = "pdf_analyses"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    created_at = db.Column(db.DateTime, default=utcnow, index=True)
    filename = db.Column(db.String(255), nullable=False)
    sha256 = db.Column(db.String(64), nullable=False, index=True)
    size = db.Column(db.Integer, nullable=False)
    pdf_version = db.Column(db.String(8), nullable=True)
    encrypted = db.Column(db.Boolean, nullable=False, default=False)
    risk_score = db.Column(db.Integer, nullable=False, default=0)
    risk_level = db.Column(db.String(10), nullable=False, default="clean", index=True)
    findings_count = db.Column(db.Integer, nullable=False, default=0)
    result = db.Column(db.Text, nullable=False)  # JSON from pdf_analyzer.analyze
    actor = db.Column(db.String(120), nullable=True)

    def to_dict(self, full: bool = False):
        data = {
            "id": self.id,
            "created_at": _iso(self.created_at),
            "filename": self.filename,
            "sha256": self.sha256,
            "size": self.size,
            "pdf_version": self.pdf_version,
            "encrypted": self.encrypted,
            "risk_score": self.risk_score,
            "risk_level": self.risk_level,
            "findings_count": self.findings_count,
            "actor": self.actor,
        }
        if full:
            data["result"] = json.loads(self.result)
        return data


class ToolHealthCheck(db.Model):
    """One VAOC check of one tool: a functional self-test, or a change the
    monitor noticed. The latest row per tool is its current state."""

    __tablename__ = "tool_health_checks"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    tool = db.Column(db.String(20), nullable=False, index=True)
    state = db.Column(db.String(20), nullable=False)
    message = db.Column(db.String(500), nullable=True)
    path = db.Column(db.String(500), nullable=True)
    version = db.Column(db.String(120), nullable=True)
    checks = db.Column(db.Text, nullable=False, default="[]")
    trigger = db.Column(db.String(20), nullable=False, default="operator")  # operator | monitor
    actor = db.Column(db.String(120), nullable=True)
    started_at = db.Column(db.DateTime, default=utcnow, index=True)
    finished_at = db.Column(db.DateTime, nullable=True)
    duration_seconds = db.Column(db.Float, nullable=True)

    def to_dict(self):
        return {
            "id": self.id, "tool": self.tool, "state": self.state, "message": self.message,
            "path": self.path, "version": self.version, "checks": json.loads(self.checks or "[]"),
            "trigger": self.trigger, "actor": self.actor, "started_at": _iso(self.started_at),
            "finished_at": _iso(self.finished_at), "duration_seconds": self.duration_seconds,
        }


class ReconRange(db.Model):
    """An address range (IPv4 CIDR) VISTA may sweep for live hosts. Like an
    asset, it carries its own recorded authorization: sweeping a range sends
    traffic to every address in it, so permission is per range, not per host."""

    __tablename__ = "recon_ranges"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    cidr = db.Column(db.String(43), nullable=False, unique=True)
    label = db.Column(db.String(120), nullable=False)
    environment = db.Column(db.String(20), nullable=False, default="lab")
    authorized = db.Column(db.Boolean, nullable=False, default=False)
    authorization_ref = db.Column(db.String(255), nullable=True)
    authorized_by = db.Column(db.String(120), nullable=True)
    authorized_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow)

    sweeps = db.relationship("ReconSweep", backref="range", cascade="all, delete-orphan",
                             order_by="ReconSweep.started_at.desc()")

    def to_dict(self):
        latest = self.sweeps[0] if self.sweeps else None
        return {
            "id": self.id,
            "cidr": self.cidr,
            "label": self.label,
            "environment": self.environment,
            "authorized": self.authorized,
            "authorization_ref": self.authorization_ref,
            "authorized_by": self.authorized_by,
            "authorized_at": _iso(self.authorized_at),
            "created_at": _iso(self.created_at),
            "latest_sweep": latest.to_dict() if latest else None,
        }


class ReconSweep(db.Model):
    """One sweep of a range (or a sub-block of it): host discovery, then a
    port scan, service/version detection and, if asked for, OS fingerprinting
    of the hosts that answered. Each stage records its own state."""

    __tablename__ = "recon_sweeps"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    range_id = db.Column(db.String(36), db.ForeignKey("recon_ranges.id"), nullable=False, index=True)
    cidr = db.Column(db.String(43), nullable=False)            # what was swept: the range or a block of it
    status = db.Column(db.String(20), nullable=False, default="queued", index=True)
    options = db.Column(db.Text, default="{}")                 # JSON: top_ports, os_detection
    stages = db.Column(db.Text, default="[]")                  # JSON: [{name, state, started_at, finished_at, detail, percent}]
    started_at = db.Column(db.DateTime, default=utcnow, index=True)
    finished_at = db.Column(db.DateTime, nullable=True)
    requested_by = db.Column(db.String(120), nullable=True)
    error = db.Column(db.String(1000), nullable=True)
    hosts_up = db.Column(db.Integer, default=0)
    open_ports = db.Column(db.Integer, default=0)
    addresses = db.Column(db.Integer, default=0)               # addresses probed (excluded ones not counted)
    scanner_version = db.Column(db.String(40), nullable=True)

    hosts = db.relationship("ReconHost", backref="sweep", cascade="all, delete-orphan", order_by="ReconHost.address")

    def to_dict(self, with_hosts: bool = False):
        data = {
            "id": self.id,
            "range_id": self.range_id,
            "cidr": self.cidr,
            "status": self.status,
            "options": json.loads(self.options or "{}"),
            "stages": json.loads(self.stages or "[]"),
            "started_at": _iso(self.started_at),
            "finished_at": _iso(self.finished_at),
            "duration_seconds": _duration(self.started_at, self.finished_at),
            "requested_by": self.requested_by,
            "error": self.error,
            "hosts_up": self.hosts_up or 0,
            "open_ports": self.open_ports or 0,
            "addresses": self.addresses or 0,
            "scanner_version": self.scanner_version,
        }
        if with_hosts:
            data["hosts"] = [h.to_dict() for h in self.hosts]
        return data


class ReconHost(db.Model):
    """A host that answered during a sweep, exactly as nmap reported it."""

    __tablename__ = "recon_hosts"
    __table_args__ = (db.UniqueConstraint("sweep_id", "address", name="uq_recon_host_sweep_address"),)

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    sweep_id = db.Column(db.String(36), db.ForeignKey("recon_sweeps.id"), nullable=False, index=True)
    address = db.Column(db.String(45), nullable=False, index=True)
    hostname = db.Column(db.String(253), nullable=True)
    mac = db.Column(db.String(17), nullable=True)
    vendor = db.Column(db.String(120), nullable=True)
    ports = db.Column(db.Text, default="[]")                   # JSON: [{port, protocol, service, product, version}]
    os_name = db.Column(db.String(200), nullable=True)
    os_accuracy = db.Column(db.Integer, nullable=True)
    seen_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "sweep_id": self.sweep_id,
            "address": self.address,
            "hostname": self.hostname,
            "mac": self.mac,
            "vendor": self.vendor,
            "ports": _json_list(self.ports),
            "os_name": self.os_name,
            "os_accuracy": self.os_accuracy,
            "seen_at": _iso(self.seen_at),
        }


class IntelUpdate(db.Model):
    """One run of an intelligence update (signatures, templates, feeds)."""

    __tablename__ = "intel_updates"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    source = db.Column(db.String(30), nullable=False, index=True)
    state = db.Column(db.String(20), nullable=False)  # running | succeeded | failed
    message = db.Column(db.String(500), nullable=True)
    version = db.Column(db.String(120), nullable=True)
    detail = db.Column(db.Text, nullable=True)
    actor = db.Column(db.String(120), nullable=True)
    started_at = db.Column(db.DateTime, default=utcnow, index=True)
    finished_at = db.Column(db.DateTime, nullable=True)

    def to_dict(self):
        return {
            "id": self.id, "source": self.source, "state": self.state, "message": self.message,
            "version": self.version, "detail": json.loads(self.detail) if self.detail else None,
            "actor": self.actor, "started_at": _iso(self.started_at), "finished_at": _iso(self.finished_at),
        }


class FindingDecision(db.Model):
    """What someone decided about a finding, and why: an accepted risk with an
    end date, or a false alarm. Kept after it ends, as a record (decisions.py)."""

    __tablename__ = "finding_decisions"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    target = db.Column(db.String(255), nullable=False, index=True)       # as on the scan
    finding_key = db.Column(db.String(512), nullable=False, index=True)  # the finding's fingerprint
    kind = db.Column(db.String(20), nullable=False)                      # accepted / false_alarm
    reason = db.Column(db.String(500), nullable=False)
    decided_by = db.Column(db.String(120), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    expires_at = db.Column(db.DateTime, nullable=True)                   # None only for a false alarm
    title = db.Column(db.String(255), nullable=False)
    severity = db.Column(db.String(20), nullable=False)                  # when decided
    ended_at = db.Column(db.DateTime, nullable=True)
    ended_by = db.Column(db.String(120), nullable=True)
    end_reason = db.Column(db.String(20), nullable=True)                 # expired / worse / withdrawn / replaced

    def to_dict(self):
        return {"id": self.id, "kind": self.kind, "reason": self.reason, "decided_by": self.decided_by,
                "decided_at": _iso(self.created_at), "expires_at": _iso(self.expires_at), "severity": self.severity,
                "ended_at": _iso(self.ended_at), "ended_by": self.ended_by, "end_reason": self.end_reason}


class Ticket(db.Model):
    """A GitHub issue or Jira issue VISTA created for a fix (tickets.py)."""

    __tablename__ = "tickets"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    provider = db.Column(db.String(10), nullable=False)          # github / jira / pull
    place = db.Column(db.String(150), nullable=False)            # owner/repository, or the Jira site
    ref = db.Column(db.String(60), nullable=False)               # 12, or SEC-12
    title = db.Column(db.String(255), nullable=False)
    created_by = db.Column(db.String(120), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    state = db.Column(db.String(10), nullable=False, default="open")   # open / closed, as last seen
    closed_at = db.Column(db.DateTime, nullable=True)            # when VISTA noticed
    checked_at = db.Column(db.DateTime, nullable=True)
    problem = db.Column(db.String(500), nullable=True)           # why the last check failed

    # Only for a pull request (provider "pull"): the file it changes, that file on
    # this computer when it was made, and whether the merge was tested.
    file = db.Column(db.String(500), nullable=True)
    file_hash = db.Column(db.String(64), nullable=True)
    merged = db.Column(db.Boolean, nullable=False, default=False)
    retested = db.Column(db.Boolean, nullable=False, default=False)

    findings = db.relationship("TicketFinding", cascade="all, delete-orphan")

    @property
    def name(self) -> str:
        return self.ref if self.provider == "jira" else f"{self.place}#{self.ref}"

    @property
    def noun(self) -> str:
        return "pull request" if self.provider == "pull" else "ticket"

    def to_dict(self):
        url = (f"https://{self.place}/browse/{self.ref}" if self.provider == "jira"
               else f"https://github.com/{self.place}/{'pull' if self.provider == 'pull' else 'issues'}/{self.ref}")
        return {"id": self.id, "provider": self.provider, "name": self.name, "url": url, "title": self.title, "state": self.state,
                "created_by": self.created_by, "created_at": _iso(self.created_at), "closed_at": _iso(self.closed_at),
                "checked_at": _iso(self.checked_at), "problem": self.problem, "findings": len(self.findings),
                "merged": self.merged, "waiting": self.merged and not self.retested}


class TicketFinding(db.Model):
    """What a ticket is about: a check at a place, like a decision, so it
    still fits after later scans."""

    __tablename__ = "ticket_findings"

    ticket_id = db.Column(db.String(36), db.ForeignKey("tickets.id"), primary_key=True)
    target = db.Column(db.String(255), primary_key=True)
    finding_key = db.Column(db.String(512), primary_key=True, index=True)


class ThreatSeen(db.Model):
    """What was known about a CVE on a target's current findings when threat
    watch last looked, so an alert is sent once, when that changes (ops/threats.py)."""

    __tablename__ = "threat_seen"

    target = db.Column(db.String(500), primary_key=True)
    cve = db.Column(db.String(30), primary_key=True)
    exploited = db.Column(db.Boolean, nullable=True)            # on CISA's list; null: no list then
    likely = db.Column(db.Boolean, nullable=True)               # high EPSS score; null: no scores then
    exploited_at = db.Column(db.DateTime, nullable=True)        # when VISTA noticed the change
    likely_at = db.Column(db.DateTime, nullable=True)


class CoverageSeen(db.Model):
    """How an asset's areas looked at the last blind spot check, so an alert
    is sent once, when something changes (scanning/coverage_alerts.py)."""

    __tablename__ = "coverage_seen"

    asset_id = db.Column(db.String(36), primary_key=True)
    seen = db.Column(db.Text, nullable=False, default="{}")     # JSON: states, ports, never


class ReportSchedule(db.Model):
    """A report VISTA writes on a schedule: the newest finished scan of an
    asset (or of the whole workspace) rendered with saved report options,
    daily or weekly at an hour of this machine's local time. It only reads
    scan results; it never starts a scan."""

    __tablename__ = "report_schedules"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    name = db.Column(db.String(120), nullable=False)
    asset_id = db.Column(db.String(36), db.ForeignKey("assets.id", ondelete="SET NULL"), nullable=True)  # None = any asset
    format = db.Column(db.String(10), nullable=False, default="pdf")
    options = db.Column(db.Text, default="{}")                  # JSON: audience, redact, sections
    cadence = db.Column(db.String(10), nullable=False, default="weekly")   # daily / weekly
    weekday = db.Column(db.Integer, nullable=True)              # 0 = Monday, for weekly
    hour = db.Column(db.Integer, nullable=False, default=8)     # local time, 0-23
    enabled = db.Column(db.Boolean, nullable=False, default=True)
    created_by = db.Column(db.String(120), nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow)
    last_run_at = db.Column(db.DateTime, nullable=True)
    last_status = db.Column(db.String(20), nullable=True)      # generated / skipped / failed
    last_detail = db.Column(db.String(500), nullable=True)
    last_report = db.Column(db.String(255), nullable=True)     # file name in the scheduled reports folder
    last_scan_id = db.Column(db.String(36), nullable=True)

    asset = db.relationship("Asset")

    def to_dict(self, next_run=None):
        return {
            "id": self.id, "name": self.name, "asset_id": self.asset_id,
            "asset": {"host": self.asset.host, "name": self.asset.name} if self.asset else None,
            "format": self.format, "options": json.loads(self.options or "{}"),
            "cadence": self.cadence, "weekday": self.weekday, "hour": self.hour, "enabled": self.enabled,
            "created_by": self.created_by, "created_at": _iso(self.created_at),
            "last_run_at": _iso(self.last_run_at), "last_status": self.last_status, "last_detail": self.last_detail,
            "last_report": self.last_report, "last_scan_id": self.last_scan_id,
            "next_run_at": next_run,
        }


class ScanSchedule(db.Model):
    """A scan VISTA starts by itself, daily or weekly at an hour of this
    machine's local time, through the same checks as a manual scan. The
    operator's permission is confirmed once and stored with the asset's
    authorization reference; a run whose asset lost its authorization, or
    whose reference changed, pauses the schedule instead of scanning."""

    __tablename__ = "scan_schedules"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    name = db.Column(db.String(120), nullable=False)
    asset_id = db.Column(db.String(36), db.ForeignKey("assets.id", ondelete="SET NULL"), nullable=True)
    target = db.Column(db.String(2048), nullable=False)          # URL or host as entered
    scanners = db.Column(db.Text, nullable=False, default="[]")  # JSON list
    options = db.Column(db.Text, nullable=False, default="{}")   # JSON, keyed by scanner
    cadence = db.Column(db.String(10), nullable=False, default="weekly")   # daily / weekly
    weekday = db.Column(db.Integer, nullable=True)               # 0 = Monday, for weekly
    hour = db.Column(db.Integer, nullable=False, default=1)      # local time, 0-23
    enabled = db.Column(db.Boolean, nullable=False, default=True)
    confirmed_by = db.Column(db.String(120), nullable=True)      # who gave the standing permission
    confirmed_at = db.Column(db.DateTime, nullable=True)
    authorization_ref = db.Column(db.String(255), nullable=True)  # the asset's reference when confirmed
    created_by = db.Column(db.String(120), nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow)
    last_run_at = db.Column(db.DateTime, nullable=True)          # when its latest slot was handled
    last_status = db.Column(db.String(20), nullable=True)       # started / skipped / missed / paused / failed
    last_detail = db.Column(db.String(500), nullable=True)
    last_scan_id = db.Column(db.String(36), nullable=True)

    asset = db.relationship("Asset")

    def to_dict(self, next_run=None):
        return {
            "id": self.id, "name": self.name, "asset_id": self.asset_id,
            "asset": ({"host": self.asset.host, "name": self.asset.name, "environment": self.asset.environment}
                      if self.asset else None),
            "target": self.target, "scanners": json.loads(self.scanners or "[]"),
            "options": json.loads(self.options or "{}"),
            "cadence": self.cadence, "weekday": self.weekday, "hour": self.hour, "enabled": self.enabled,
            "confirmed_by": self.confirmed_by, "confirmed_at": _iso(self.confirmed_at),
            "authorization_ref": self.authorization_ref,
            "created_by": self.created_by, "created_at": _iso(self.created_at),
            "last_run_at": _iso(self.last_run_at), "last_status": self.last_status, "last_detail": self.last_detail,
            "last_scan_id": self.last_scan_id,
            "next_run_at": next_run,
        }
