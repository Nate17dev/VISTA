import logging
import threading

from flask import Blueprint, current_app, jsonify, request
from sqlalchemy import case

from .. import audit, decisions, tickets
from ..models import db, Asset, Finding, Scan
from ..ops import epss, kev
from ..scanning import verify
from ..scanning.process import ToolFailed

log = logging.getLogger(__name__)

bp = Blueprint("findings", __name__, url_prefix="/api")

SEVERITIES = {"critical", "high", "medium", "low", "info", "unclassified"}
SCANNERS = {"nuclei", "nikto", "nmap", "zap", "testssl", "trivy"}
VERIFY_STATUSES = {"UNVERIFIED", "VERIFYING", "STILL_DETECTED", "FIXED", "VERIFY_FAILED"}
_SEVERITY_RANK = case({"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}, value=Finding.severity, else_=5)
SORTS = {
    "detected_at": Finding.detected_at,
    "severity": _SEVERITY_RANK,
    "cvss": Finding.cvss_score,
    "title": Finding.title,
    "scanner": Finding.scanner,
    "target": Scan.target,
}
MAX_PAGE = 200


class BadQuery(ValueError):
    pass


def present(findings: list[Finding], with_evidence: bool = False) -> list[dict]:
    """Findings as the app reads them, with KEV, EPSS and any decision."""
    table = decisions.current()
    return [_with_kev(decisions.attach(f.to_dict(with_evidence), f, table)) for f in findings]


def _with_kev(data: dict) -> dict:
    """Flags any CVE a finding already carries that CISA's KEV catalog lists
    as actively exploited. [] if the catalog is not downloaded or nothing
    matches - never used to add or change a finding's severity."""
    data["kev_matches"] = kev.matches(data.get("cve_ids"))
    # The highest FIRST EPSS exploit-likelihood score among the CVEs the
    # finding carries; None if the scores are not downloaded or none match.
    data["epss"] = epss.best(data.get("cve_ids"))
    return data


def _csv_param(name: str, allowed: set[str], upper: bool = False) -> set[str] | None:
    raw = request.args.get(name)
    if not raw:
        return None
    values = {v.strip().upper() if upper else v.strip().lower() for v in raw.split(",") if v.strip()}
    bad = values - allowed
    if bad:
        raise BadQuery(f"{name} must be from {sorted(allowed)}")
    return values


def _like(text: str) -> str:
    return "%" + text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"


def _query():
    q = Finding.query.join(Scan, Finding.scan_id == Scan.id)
    if (sev := _csv_param("severity", SEVERITIES)) is not None:
        q = q.filter(Finding.severity.in_(sev))
    if (scn := _csv_param("scanner", SCANNERS)) is not None:
        q = q.filter(Finding.scanner.in_(scn))
    if (st := _csv_param("status", VERIFY_STATUSES, upper=True)) is not None:
        q = q.filter(Finding.verify_status.in_(st))
    if (min_cvss := request.args.get("min_cvss")) is not None:
        try:
            value = float(min_cvss)
        except ValueError:
            raise BadQuery("min_cvss must be a number") from None
        q = q.filter(Finding.cvss_score >= value)
    if request.args.get("cvss") == "unavailable":
        q = q.filter(Finding.cvss_score.is_(None))
    for param, column in (("cve", Finding.cve_ids), ("target", Scan.target), ("q", Finding.title)):
        value = (request.args.get(param) or "").strip()
        if value:
            if len(value) > 200:
                raise BadQuery(f"{param} is too long")
            q = q.filter(column.like(_like(value), escape="\\"))
    if scan_id := request.args.get("scan_id"):
        q = q.filter(Finding.scan_id == scan_id)
    sort = request.args.get("sort", "detected_at")
    if sort not in SORTS:
        raise BadQuery(f"sort must be one of {sorted(SORTS)}")
    order = request.args.get("order", "asc" if sort in ("severity", "title", "scanner", "target") else "desc")
    if order not in ("asc", "desc"):
        raise BadQuery("order must be asc or desc")
    column = SORTS[sort]
    primary = column.asc() if order == "asc" else column.desc()
    return q.order_by(primary.nulls_last(), Finding.detected_at.desc(), Finding.id)


@bp.get("/findings")
def list_all_findings():
    """Without `limit`: every matching finding (a list). With `limit`
    (and optional `offset`): one page as {items, total, limit, offset}."""
    try:
        query = _query()
        if "limit" not in request.args:
            return jsonify(present(query.all()))
        limit, offset = int(request.args["limit"]), int(request.args.get("offset", 0))
        if not 1 <= limit <= MAX_PAGE or offset < 0:
            raise BadQuery(f"limit must be 1-{MAX_PAGE} and offset >= 0")
    except ValueError as exc:
        return jsonify({"error": str(exc) if isinstance(exc, BadQuery) else "limit and offset must be numbers"}), 400
    total = query.order_by(None).count()
    items = query.limit(limit).offset(offset).all()
    return jsonify({"items": present(items), "total": total, "limit": limit, "offset": offset})


@bp.get("/findings/<finding_id>")
def get_finding(finding_id):
    finding = db.session.get(Finding, finding_id)
    if not finding:
        return jsonify({"error": "not found"}), 404
    return jsonify({**present([finding], with_evidence=True)[0], "decision_history": decisions.history(finding),
                    "tickets": [t.to_dict() for t in tickets.of([finding])]})


@bp.get("/scans/<scan_id>/findings")
def list_findings(scan_id):
    scan = db.session.get(Scan, scan_id)
    if not scan:
        return jsonify({"error": "not found"}), 404
    return jsonify(present(scan.findings))


_VERIFY_MESSAGES = {
    "FIXED": ("info", "no longer detected - fix verified"),
    "STILL_DETECTED": ("warning", "still detected after re-test"),
    "VERIFY_FAILED": ("error", "verification re-test failed to run"),
}


def _run_verification(app, finding_id: str):
    """Re-runs the scanner(s) that reported the finding against the original
    target and checks whether this specific finding still shows up.

    "Fixed" needs positive evidence: at least one reporting scanner ran to
    completion and no longer reports it. A scanner that is missing or timed
    out proves nothing, so that outcome is VERIFY_FAILED, never FIXED."""
    with app.app_context():
        finding = db.session.get(Finding, finding_id)
        target = finding.scan.target
        reason = None
        try:
            still_present, checked = False, 0
            scanners = [finding.scanner] if finding.scanner else list(filter(None, (finding.sources or "").split(",")))
            for scanner in scanners:
                results = verify.retest(finding, scanner)
                if results is None:
                    continue
                checked += 1
                if verify.still_detected(finding, results):
                    still_present = True
                    break
            if still_present:
                finding.verify_status = "STILL_DETECTED"
            elif checked:
                finding.verify_status = "FIXED"
            else:
                finding.verify_status = "VERIFY_FAILED"
                reason = f"no re-testable scanner reported it ({finding.sources or 'none'})"
        except ToolFailed as exc:
            finding.verify_status = "VERIFY_FAILED"
            reason = str(exc)
        except Exception:
            log.exception("verification of finding %s failed", finding_id)
            finding.verify_status = "VERIFY_FAILED"
            reason = "unexpected error - see backend.log"
        level, outcome = _VERIFY_MESSAGES[finding.verify_status]
        if reason:
            outcome = f"{outcome}: {reason}"
        audit.record("verification", finding.verify_status.lower(), f"{finding.title} on {target}: {outcome}",
                     ref_type="finding", ref_id=finding.id, level=level)
        db.session.commit()


def begin_verification(finding: Finding, actor: str | None = None, start: bool = True):
    """Starts a re-test of `finding` in the background. Returns
    (http_status, error_message_or_None). Authorization is re-checked here,
    because it may have been revoked since the original scan. With
    start=False the caller runs _run_verification itself."""
    scan = finding.scan
    asset = db.session.get(Asset, scan.asset_id) if scan and scan.asset_id else None
    if not asset or not asset.authorized:
        return 403, "asset is no longer authorized for scanning"
    if finding.verify_status == "VERIFYING":
        return 202, None

    finding.verify_status = "VERIFYING"
    audit.record("verification", "started", f"Re-testing {finding.title} on {asset.host}",
                 ref_type="finding", ref_id=finding.id, actor=actor)
    db.session.commit()
    log.info("verification started finding=%s target=%s", finding.id, asset.host)

    if not start:
        return 202, None
    app = current_app._get_current_object()
    threading.Thread(target=_run_verification, args=(app, finding.id), name=f"verify-{finding.id[:8]}", daemon=True).start()
    return 202, None


@bp.post("/findings/<finding_id>/verify")
def verify_finding(finding_id):
    """Starts a re-test in the background and returns immediately; poll the
    finding for the result."""
    finding = db.session.get(Finding, finding_id)
    if not finding:
        return jsonify({"error": "not found"}), 404
    actor = (request.get_json(silent=True) or {}).get("actor")
    status, error = begin_verification(finding, actor if isinstance(actor, str) else None)
    if error:
        return jsonify({"error": error}), status
    return jsonify(present([finding])[0]), status
