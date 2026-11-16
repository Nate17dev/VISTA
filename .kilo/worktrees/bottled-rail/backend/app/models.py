import uuid
from datetime import datetime, timezone

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


def _uuid() -> str:
    return str(uuid.uuid4())


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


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

    def to_dict(self):
        return {
            "id": self.id,
            "host": self.host,
            "name": self.name,
            "environment": self.environment,
            "authorized": self.authorized,
            "authorization_ref": self.authorization_ref,
            "authorized_by": self.authorized_by,
            "authorized_at": _iso(self.authorized_at),
            "created_at": _iso(self.created_at),
        }


class Scan(db.Model):
    __tablename__ = "scans"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    asset_id = db.Column(db.String(36), db.ForeignKey("assets.id"), nullable=True)
    target = db.Column(db.String(255), nullable=False)
    status = db.Column(db.String(20), nullable=False, default="pending")  # pending/running/completed/failed/cancelled
    stage = db.Column(db.String(20), nullable=True)  # nmap/nuclei/nikto while running
    error = db.Column(db.String(500), nullable=True)
    started_at = db.Column(db.DateTime, default=utcnow)
    finished_at = db.Column(db.DateTime, nullable=True)
    open_ports = db.Column(db.Integer, default=0)
    core_score = db.Column(db.Float, nullable=True)

    findings = db.relationship("Finding", backref="scan", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "asset_id": self.asset_id,
            "target": self.target,
            "status": self.status,
            "stage": self.stage,
            "error": self.error,
            "started_at": _iso(self.started_at),
            "finished_at": _iso(self.finished_at),
            "open_ports": self.open_ports,
            "core_score": self.core_score,
            "finding_count": len(self.findings),
        }


class Finding(db.Model):
    __tablename__ = "findings"

    id = db.Column(db.String(36), primary_key=True, default=_uuid)
    scan_id = db.Column(db.String(36), db.ForeignKey("scans.id"), nullable=False)

    # Identity used for de-duplication/correlation. Includes the matcher name
    # so distinct checks with the same generic title don't collapse together.
    identity_key = db.Column(db.String(512), nullable=False)

    title = db.Column(db.String(255), nullable=False)
    severity = db.Column(db.String(20), nullable=False, default="info")
    port = db.Column(db.Integer, nullable=True)
    service = db.Column(db.String(100), nullable=True)
    sources = db.Column(db.String(255), default="")  # comma list: nmap,nuclei,nikto
    description = db.Column(db.Text, default="")
    verify_status = db.Column(db.String(30), default="UNVERIFIED")  # UNVERIFIED/VERIFYING/STILL_DETECTED/FIXED/VERIFY_FAILED
    detected_at = db.Column(db.DateTime, default=utcnow)

    diagnosis = db.relationship("Diagnosis", backref="finding", uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "scan_id": self.scan_id,
            "target": self.scan.target if self.scan else None,
            "title": self.title,
            "severity": self.severity,
            "port": self.port,
            "service": self.service,
            "sources": self.sources.split(",") if self.sources else [],
            "description": self.description,
            "verify_status": self.verify_status,
            "detected_at": _iso(self.detected_at),
            "diagnosis": self.diagnosis.text if self.diagnosis else None,
            "remediation": self.diagnosis.remediation if self.diagnosis else None,
        }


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
