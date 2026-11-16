import logging
import threading

from flask import Blueprint, current_app, jsonify, request

from ..models import db, Asset, Finding, Scan
from ..scanning.nuclei_runner import run_nuclei
from ..scanning.nikto_runner import run_nikto

log = logging.getLogger(__name__)

bp = Blueprint("findings", __name__, url_prefix="/api")

SEVERITIES = {"critical", "high", "medium", "low", "info"}


@bp.get("/findings")
def list_all_findings():
    query = Finding.query.order_by(Finding.detected_at.desc())
    severity = request.args.get("severity")
    if severity:
        wanted = {s for s in severity.lower().split(",") if s in SEVERITIES}
        query = query.filter(Finding.severity.in_(wanted))
    return jsonify([f.to_dict() for f in query.all()])


@bp.get("/findings/<finding_id>")
def get_finding(finding_id):
    finding = db.session.get(Finding, finding_id)
    if not finding:
        return jsonify({"error": "not found"}), 404
    return jsonify(finding.to_dict())


@bp.get("/scans/<scan_id>/findings")
def list_findings(scan_id):
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404
    return jsonify([f.to_dict() for f in scan.findings])


def _run_verification(app, finding_id: str):
    """Re-runs the relevant scanner(s) against the original target and
    checks whether this specific finding still shows up."""
    with app.app_context():
        finding = db.session.get(Finding, finding_id)
        target = finding.scan.target
        try:
            still_present = False
            for source in finding.sources.split(","):
                if source == "nuclei":
                    results = run_nuclei(target, app.config.get("NUCLEI_PATH", "nuclei"))
                elif source == "nikto":
                    results = run_nikto(target, app.config.get("NIKTO_PATH", "nikto"))
                else:
                    continue
                if any(r["identity_key"] == finding.identity_key for r in results):
                    still_present = True
                    break
            finding.verify_status = "STILL_DETECTED" if still_present else "FIXED"
        except Exception:
            log.exception("verification of finding %s failed", finding_id)
            finding.verify_status = "VERIFY_FAILED"
        db.session.commit()


@bp.post("/findings/<finding_id>/verify")
def verify_finding(finding_id):
    """Starts a re-test in the background and returns immediately; poll the
    finding for the result. Authorization is re-checked here, because it may
    have been revoked since the original scan."""
    finding = db.session.get(Finding, finding_id)
    if not finding:
        return jsonify({"error": "not found"}), 404

    scan = finding.scan
    asset = db.session.get(Asset, scan.asset_id) if scan and scan.asset_id else None
    if not asset or not asset.authorized:
        return jsonify({"error": "asset is no longer authorized for scanning"}), 403
    if finding.verify_status == "VERIFYING":
        return jsonify(finding.to_dict()), 202

    finding.verify_status = "VERIFYING"
    db.session.commit()
    log.info("verification started finding=%s target=%s", finding_id, asset.host)

    app = current_app._get_current_object()
    threading.Thread(target=_run_verification, args=(app, finding_id), daemon=True).start()
    return jsonify(finding.to_dict()), 202
