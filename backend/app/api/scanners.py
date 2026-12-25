"""Scanner registry, configuration, diagnostics, and system information.

GET  /api/scanners[?refresh=1]              availability, versions, health, options
GET  /api/scanners/<name>[?refresh=1]
POST /api/scanners/<name>/diagnostics       offline self-checks (no network)
POST /api/scanners/nuclei/templates/update  operator-initiated only
GET  /api/settings/scanners   PUT /api/settings/scanners
GET  /api/settings/security   PUT /api/settings/security
GET  /api/system/database     GET /api/system/logs?lines=N
"""
import os
import re

from flask import Blueprint, current_app, jsonify, request
from sqlalchemy import text

from .. import audit
from .. import config as app_config
from ..models import db, Event, Finding, Scan, ScanJob
from ..scanning import registry, settings as scan_settings

bp = Blueprint("scanners", __name__, url_prefix="/api")

NAMES = ("nuclei", "nikto", "nmap", "zap", "testssl", "trivy")
SECTIONS = ("nuclei", "nikto", "nmap", "zap", "testssl", "trivy", "scans")


def _actor(payload) -> str | None:
    value = payload.get("actor") if isinstance(payload, dict) else None
    return value.strip()[:120] if isinstance(value, str) and value.strip() else None


def _with_diagnostics(scanner: dict) -> dict:
    return {**scanner, "last_diagnostics": registry.last_diagnostics(scanner["name"])}


@bp.get("/scanners")
def list_scanners():
    data = registry.status(refresh=request.args.get("refresh") == "1")
    return jsonify({"checked_at": data["checked_at"], "scanners": [_with_diagnostics(s) for s in data["scanners"]]})


@bp.get("/scanners/<name>")
def get_scanner(name):
    if name not in NAMES:
        return jsonify({"error": "not found"}), 404
    return jsonify(_with_diagnostics(registry.get(name, refresh=request.args.get("refresh") == "1")))


@bp.post("/scanners/<name>/diagnostics")
def run_diagnostics(name):
    if name not in NAMES:
        return jsonify({"error": "not found"}), 404
    result = registry.diagnose(name)
    audit.record("settings", "diagnostics", f"{name} diagnostics {'passed' if result['passed'] else 'failed'}",
                 actor=_actor(request.get_json(silent=True)), level="info" if result["passed"] else "warning", commit=True)
    return jsonify(result)


@bp.post("/scanners/nuclei/templates/update")
def update_templates():
    try:
        started = registry.start_template_update(current_app._get_current_object(), _actor(request.get_json(silent=True)))
    except scan_settings.SettingsError as exc:
        return jsonify({"error": str(exc)}), 409
    if not started:
        return jsonify({"error": "a template update is already running", "update": registry.template_update_state()}), 409
    return jsonify({"update": registry.template_update_state()}), 202


# ── settings ─────────────────────────────────────────────────────────
PATH_FIELDS = {("nuclei", "path"): "nuclei", ("nmap", "path"): "nmap", ("nikto", "perl_path"): "perl",
               ("nikto", "script_path"): "nikto", ("zap", "path"): "zap", ("zap", "java_path"): "java",
               ("testssl", "script_path"): "testssl", ("testssl", "bash_path"): "bash",
               ("trivy", "path"): "trivy"}
NUMBER_FIELDS = {"nikto": {"default_port", "timeout_seconds"}, "zap": {"timeout_seconds"},
                 "testssl": {"default_port", "timeout_seconds"}, "trivy": {"timeout_seconds"}}


@bp.get("/settings/scanners")
def get_scanner_settings():
    s = scan_settings.load()
    return jsonify({k: s[k] for k in SECTIONS})


@bp.put("/settings/scanners")
def put_scanner_settings():
    """Paths are validated by running the tool's version probe before they
    are saved; a null path clears it (auto-detect again)."""
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or set(payload) - {*SECTIONS, "actor"}:
        return jsonify({"error": "unsupported settings"}), 400
    current = scan_settings.load()
    try:
        patch = scan_settings.validate_defaults({k: v for k, v in payload.items() if k in ("scans", "nikto", "zap", "testssl", "trivy")})
        for section in ("nuclei", "nikto", "nmap", "zap", "testssl", "trivy"):
            values = payload.get(section)
            if values is None:
                continue
            if not isinstance(values, dict):
                raise scan_settings.SettingsError(f"{section} must be an object")
            allowed = {f for (s, f) in PATH_FIELDS if s == section} | NUMBER_FIELDS.get(section, set())
            unknown = set(values) - allowed
            if unknown:
                raise scan_settings.SettingsError(f"unsupported {section} settings: {sorted(unknown)}")
            for field_name in values:
                kind = PATH_FIELDS.get((section, field_name))
                if not kind:
                    continue
                path = values[field_name]
                if path is not None:
                    perl = (values.get("perl_path") or current["nikto"].get("perl_path")
                            or (registry.detect_perl(current).get("path")))
                    bash = (values.get("bash_path") or current["testssl"].get("bash_path")
                            or (registry.detect_bash(current).get("path")))
                    path = registry.validate_path(kind, path, perl_path=perl, bash_path=bash)
                patch.setdefault(section, {})[field_name] = path
    except scan_settings.SettingsError as exc:
        return jsonify({"error": str(exc)}), 400
    updated = scan_settings.update(patch)
    registry.invalidate()
    changed = ", ".join(f"{sec}.{key}" for sec, vals in patch.items() for key in vals) or "nothing"
    audit.record("settings", "scanner_config", f"Scanner settings changed: {changed}", actor=_actor(payload), commit=True)
    return jsonify({k: updated[k] for k in SECTIONS})


@bp.get("/settings/security")
def get_security_settings():
    return jsonify(scan_settings.load()["security"])


@bp.put("/settings/security")
def put_security_settings():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or set(payload) - {"lab_targets", "actor"}:
        return jsonify({"error": "unsupported settings"}), 400
    try:
        patch = scan_settings.validate_defaults({"security": {"lab_targets": payload.get("lab_targets", [])}})
    except scan_settings.SettingsError as exc:
        return jsonify({"error": str(exc)}), 400
    updated = scan_settings.update(patch)
    targets = updated["security"]["lab_targets"]
    audit.record("settings", "lab_targets", f"Lab targets set to: {', '.join(targets) or 'none'}", actor=_actor(payload),
                 level="warning" if targets else "info", commit=True)
    return jsonify(updated["security"])


# ── system ───────────────────────────────────────────────────────────
@bp.get("/system/database")
def database_info():
    uri = current_app.config.get("SQLALCHEMY_DATABASE_URI", "")
    path = uri.replace("sqlite:///", "", 1) if uri.startswith("sqlite:///") else None
    version = db.session.execute(text("SELECT MAX(version) FROM schema_version")).scalar()
    return jsonify({
        "engine": uri.split(":", 1)[0],
        "path": path,
        "size_bytes": os.path.getsize(path) if path and os.path.exists(path) else None,
        "schema_version": version,
        "counts": {"scans": Scan.query.count(), "scan_jobs": ScanJob.query.count(), "findings": Finding.query.count(),
                   "events": Event.query.count()},
    })


# Anything that looks like a credential is masked before a log line leaves the backend.
_SECRET = re.compile(r"(nvapi-[A-Za-z0-9_\-]{6})[A-Za-z0-9_\-]+|((?:Bearer|token|api[_-]?key|password)[\"'=:\s]+)[^\s\"',]+", re.I)


def redact(line: str) -> str:
    return _SECRET.sub(lambda m: (m.group(1) + "…") if m.group(1) else (m.group(2) + "[redacted]"), line)


@bp.get("/system/logs")
def logs():
    try:
        lines = min(max(int(request.args.get("lines", 200)), 1), 1000)
    except ValueError:
        return jsonify({"error": "lines must be a number"}), 400
    path = app_config.LOGS_DIR / "backend.log"
    if not path.exists():
        return jsonify({"path": str(path), "lines": []})
    with open(path, "rb") as fh:
        fh.seek(0, os.SEEK_END)
        size = fh.tell()
        fh.seek(max(0, size - 512 * 1024))
        tail = fh.read().decode("utf-8", "replace").splitlines()[-lines:]
    return jsonify({"path": str(path), "lines": [redact(line) for line in tail]})
