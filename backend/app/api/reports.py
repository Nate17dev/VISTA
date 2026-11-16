"""Scan reports in PDF, JSON or CSV.

POST /api/scans/<id>/report?format=pdf|json|csv      generate
GET  /api/scans/<id>/report/download?format=...      fetch (the desktop shell saves it)
POST /api/scans/<id>/report/exported {format, actor} record that it was saved
"""
from pathlib import Path

from flask import Blueprint, current_app, jsonify, request, send_file

from .. import audit
from ..models import db, Scan
from ..reporting import builder
from ..reporting.pdf_report import build_pdf_report

bp = Blueprint("reports", __name__, url_prefix="/api/scans")

FORMATS = {"pdf": "application/pdf", "json": "application/json", "csv": "text/csv"}


def _format():
    fmt = request.args.get("format", "pdf")
    return fmt if fmt in FORMATS else None


def _path(scan_id: str, fmt: str) -> Path:
    return Path(current_app.config["REPORTS_DIR"]) / f"vista-report-{scan_id}.{fmt}"


@bp.post("/<scan_id>/report")
def generate_report(scan_id):
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404
    fmt = _format()
    if not fmt:
        return jsonify({"error": f"format must be one of {sorted(FORMATS)}"}), 400
    if scan.status in ("pending", "running"):
        return jsonify({"error": "the scan is still running"}), 409
    data = builder.build(scan)
    output = _path(scan_id, fmt)
    if fmt == "pdf":
        build_pdf_report(data, output)
    else:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(builder.to_json(data) if fmt == "json" else builder.to_csv(data), encoding="utf-8", newline="")
    audit.record("report", "generated", f"{fmt.upper()} report generated for {scan.requested_target or scan.target}",
                 ref_type="scan", ref_id=scan.id, commit=True)
    # The filename only - the absolute path on this machine is nobody's business.
    return jsonify({"report": output.name, "format": fmt,
                    "download": f"/api/scans/{scan_id}/report/download?format={fmt}"})


@bp.get("/<scan_id>/report/download")
def download_report(scan_id):
    if not db.session.get(Scan, scan_id):
        return jsonify({"error": "not found"}), 404
    fmt = _format()
    if not fmt:
        return jsonify({"error": f"format must be one of {sorted(FORMATS)}"}), 400
    output = _path(scan_id, fmt)
    if not output.exists():
        return jsonify({"error": "report not generated yet"}), 404
    return send_file(output, mimetype=FORMATS[fmt], as_attachment=True, download_name=output.name)


@bp.post("/<scan_id>/report/exported")
def report_exported(scan_id):
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404
    payload = request.get_json(silent=True) or {}
    fmt = payload.get("format")
    if fmt not in FORMATS:
        return jsonify({"error": "format is required"}), 400
    actor = payload.get("actor") if isinstance(payload.get("actor"), str) else None
    audit.record("report", "exported", f"{fmt.upper()} report exported for {scan.requested_target or scan.target}",
                 ref_type="scan", ref_id=scan.id, actor=actor, commit=True)
    return jsonify({"ok": True})
