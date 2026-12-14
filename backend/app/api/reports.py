"""Scan reports in PDF, JSON or CSV.

POST /api/scans/<id>/report?format=pdf|json|csv|html|sarif      generate
     options (query or JSON body): audience=technical|executive, redact=1,
     sections=scanners,findings,ai,remediation,verification,timeline
GET  /api/scans/<id>/report/download?format=...      fetch (the desktop shell saves it)
POST /api/scans/<id>/report/exported {format, actor} record that it was saved
"""
from pathlib import Path

from flask import Blueprint, current_app, jsonify, request, send_file

from .. import audit
from ..models import db, Scan
from ..reporting import options as report_options
from ..reporting.generate import FORMATS, choices as option_choices, render

bp = Blueprint("reports", __name__, url_prefix="/api/scans")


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
    try:
        opts = report_options.parse({**request.args.to_dict(), **(request.get_json(silent=True) or {})})
    except report_options.OptionError as err:
        return jsonify({"error": str(err)}), 400
    output = render(scan, fmt, opts, _path(scan_id, fmt))
    # The local audit log keeps the real target, plus any non-default choices after " · ".
    choices = option_choices(opts)
    audit.record("report", "generated", f"{fmt.upper()} report generated for {scan.requested_target or scan.target}"
                 + (f" · {', '.join(choices)}" if choices else ""), ref_type="scan", ref_id=scan.id, commit=True)
    # The filename only - the absolute path on this machine is nobody's business.
    return jsonify({"report": output.name, "format": fmt, "options": opts.to_dict(),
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
