from flask import Blueprint, current_app, jsonify
from sqlalchemy.exc import IntegrityError

from ..models import db, ToolStatus, utcnow
from ..scanning import registry
from ..utils.tool_detection import detect_all

bp = Blueprint("tools", __name__, url_prefix="/api/tools")


def _upsert_tool_status(result: dict):
    """Concurrent polling can race between the read and the insert (two
    requests both see no row, both try to insert). Retry once on
    IntegrityError by falling back to an update instead of failing the
    request with a 500."""
    try:
        row = db.session.get(ToolStatus, result["tool"])
        if row:
            row.available = result["available"]
            row.version = result["version"]
            row.checked_at = utcnow()
        else:
            row = ToolStatus(
                tool=result["tool"], available=result["available"],
                version=result["version"], checked_at=utcnow(),
            )
            db.session.add(row)
        db.session.commit()
        return row
    except IntegrityError:
        db.session.rollback()
        row = db.session.get(ToolStatus, result["tool"])
        if row:
            row.available = result["available"]
            row.version = result["version"]
            row.checked_at = utcnow()
            db.session.commit()
        return row


@bp.get("/health")
def tools_health():
    """Legacy summary kept for existing callers. Nuclei, Nikto, Perl and
    nmap come from the scanner registry (the single detection path);
    ClamAV and YARA are detected separately - VISTA does not scan with them."""
    status = registry.status(refresh=True)
    results = []
    for s in status["scanners"]:
        results.append({"tool": s["name"], "available": bool(s.get("available")), "version": s.get("version") or ""})
        if s["name"] == "nikto":
            perl = s.get("perl") or {}
            results.append({"tool": "perl", "available": bool(perl.get("available")), "version": perl.get("version") or ""})
    results += detect_all(current_app.config)
    rows = [_upsert_tool_status(r) for r in results]
    return jsonify([r.to_dict() for r in rows if r])
