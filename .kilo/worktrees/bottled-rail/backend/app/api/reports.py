from pathlib import Path

from flask import Blueprint, current_app, jsonify, send_file

from ..models import db, Scan
from ..reporting.pdf_report import build_pdf_report

bp = Blueprint("reports", __name__, url_prefix="/api/scans")


@bp.post("/<scan_id>/report")
def generate_report(scan_id):
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404

    findings = [f.to_dict() for f in scan.findings]
    reports_dir = Path(current_app.config["REPORTS_DIR"])
    output_path = reports_dir / f"vista-report-{scan_id}.pdf"
    build_pdf_report(scan.to_dict(), findings, output_path)
    # The filename only - the absolute path on this machine is nobody's business.
    return jsonify({"report": output_path.name, "download": f"/api/scans/{scan_id}/report/download"})


@bp.get("/<scan_id>/report/download")
def download_report(scan_id):
    if not db.session.get(Scan, scan_id):
        return jsonify({"error": "not found"}), 404
    reports_dir = Path(current_app.config["REPORTS_DIR"])
    output_path = reports_dir / f"vista-report-{scan_id}.pdf"
    if not output_path.exists():
        return jsonify({"error": "report not generated yet"}), 404
    return send_file(output_path, as_attachment=True, download_name=output_path.name)
