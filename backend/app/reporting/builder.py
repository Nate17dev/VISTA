"""One report model for every format (PDF, JSON, CSV).

Everything comes from the database - the same records the console shows.
Information that is not available is stated as such, never filled in: a
finding without CVSS says "CVSS unavailable", a scanner that did not run is
listed with its status, AI output is labelled as AI output.
"""
import csv
import io
import json
from datetime import datetime, timezone

from .. import decisions
from ..models import Event, Remediation, Scan
from ..analysis import progress, standards, summary
from ..ops import epss, kev
from ..scanning import coverage

UNAVAILABLE = "Not available"
SEVERITY_ORDER = ["critical", "high", "medium", "low", "info", "unclassified"]
CVSS_BANDS = [("critical", 9.0), ("high", 7.0), ("medium", 4.0), ("low", 0.1), ("none", 0.0)]
EVIDENCE_IN_REPORT = 2000


def _cvss_band(score) -> str:
    if score is None:
        return "unavailable"
    for name, low in CVSS_BANDS:
        if score >= low:
            return name
    return "none"


def build(scan: Scan) -> dict:
    findings = sorted(scan.findings, key=lambda f: (SEVERITY_ORDER.index(f.severity) if f.severity in SEVERITY_ORDER else 9,
                                                    -(f.cvss_score or 0), f.title))
    severity = {s: 0 for s in SEVERITY_ORDER}
    cvss = {band: 0 for band in ("critical", "high", "medium", "low", "none", "unavailable")}
    for f in findings:
        severity[f.severity if f.severity in severity else "unclassified"] += 1
        cvss[_cvss_band(f.cvss_score)] += 1

    def remediation_for(f):
        rows = sorted((r for r in f.remediations if r.status != "rejected"), key=lambda r: r.created_at, reverse=True)
        r: Remediation | None = rows[0] if rows else None
        if not r:
            return None
        plan = json.loads(r.plan)
        return {"source": "AI-drafted, human-approved" if r.approved_by else "AI-drafted, not yet approved",
                "title": plan.get("title"), "status": r.outcome(), "approved_by": r.approved_by,
                "steps": [s.get("title") for s in plan.get("steps") or []]}

    def analysis_for(f):
        if not f.ai_analysis:
            return None
        a = json.loads(f.ai_analysis.payload)
        return {"source": f"AI analysis ({f.ai_analysis.model})", "summary": a.get("summary"), "impact": a.get("impact"),
                "confidence": a.get("confidence"), "evidence_conclusive": a.get("evidence_conclusive"),
                "recommended_mitigation": a.get("recommended_mitigation") or None}

    data = {
        "report": {"product": "VISTA - Vulnerability Intelligence & Security Testing Assistant",
                   "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                   "note": "Findings are scanner results; AI sections are generated interpretations and are labelled as such."},
        "scan": {
            "id": scan.id,
            "target": scan.requested_target or scan.target,
            "host": scan.target,
            "environment": scan.asset.environment if scan.asset else None,
            "authorization_ref": scan.asset.authorization_ref if scan.asset else None,
            "permission_confirmed_by": scan.confirmed_by,
            "status": scan.status,
            "started_at": scan.to_dict(with_jobs=False)["started_at"],
            "finished_at": scan.to_dict(with_jobs=False)["finished_at"],
            "core_score": scan.core_score,
            "open_ports": scan.open_ports,
        },
        "scanners": [{"scanner": j.scanner, "version": j.scanner_version, "status": j.status, "exit_code": j.exit_code,
                      "findings": j.findings_count, "configuration": json.loads(j.config or "{}"), "error": j.error}
                     for j in scan.jobs],
        "summary": {"findings": len(findings), "severity": severity, "cvss": cvss},
        "findings": [],
        "coverage": _coverage(scan),
        "progress": _progress(scan),
        **({"attack_paths": None, "top_fixes": None} if scan.status in ("pending", "running") else summary.for_scan(scan)),
    }
    remediations = [r for r in (remediation_for(f) for f in findings) if r]
    data["remediation_summary"] = _count([r["status"] for r in remediations])
    data["verification_summary"] = _count([f.verify_status for f in findings])
    data["timeline"] = timeline(scan, findings)
    kev_total = 0
    epss_high = 0
    table = decisions.current()
    decided = {f.id: row for f in findings if (row := decisions.for_finding(f, table))}
    data["decisions"] = [{"title": f.title, "severity": f.severity, **_decision(decided[f.id])} for f in findings if f.id in decided]
    for f in findings:
        d = f.to_dict(with_evidence=True)
        evidence = d.get("evidence") or ""
        kev_hits = kev.matches(d["cve_ids"])
        false_alarm = f.id in decided and decided[f.id].kind == decisions.FALSE_ALARM
        kev_total += 0 if false_alarm else len(kev_hits)
        epss_best = epss.best(d["cve_ids"])
        if epss_best and epss_best["epss"] >= epss.HIGH and not false_alarm:
            epss_high += 1
        data["findings"].append({
            "id": f.id, "title": f.title, "scanner": d["scanner"], "severity": f.severity,
            "cvss": ({"score": f.cvss_score, "version": f.cvss_version, "vector": f.cvss_vector,
                      "verified": bool(f.cvss_verified), "note": f.cvss_note}
                     if f.cvss_score is not None or f.cvss_vector else None),
            "ai_proposed_cvss": {"score": f.ai_cvss_score, "vector": f.ai_cvss_vector} if f.ai_cvss_vector else None,
            "cve_ids": d["cve_ids"], "standards": d["standards"], "url": f.url, "port": f.port, "method": f.method,
            "template_id": f.template_id, "scanner_ref": f.scanner_ref,
            "description": f.description or None, "references": d["references"],
            "evidence": (evidence[:EVIDENCE_IN_REPORT] + (" [truncated]" if len(evidence) > EVIDENCE_IN_REPORT else "")) or None,
            "decision": _decision(decided[f.id]) if f.id in decided else None,
            "verification": f.verify_status, "detected_at": d["detected_at"],
            "rule_based_diagnosis": d["diagnosis"],
            "ai_analysis": analysis_for(f),
            "remediation": remediation_for(f),
            "kev": {"source": "CISA Known Exploited Vulnerabilities catalog", "matches": kev_hits} if kev_hits else None,
            "epss": {"source": "FIRST EPSS", **epss_best} if epss_best else None,
        })
    data["standards"] = standards.section(data["findings"])
    data["kev_summary"] = {"source": "CISA KEV catalog", "catalog": kev.status(), "findings_matched": kev_total}
    data["epss_summary"] = {"source": "FIRST EPSS", "scores": epss.status(), "findings_high": epss_high,
                            "high_threshold": epss.HIGH}
    data["executive_summary"] = executive_summary(data, [f for f in findings if f.id not in decided])
    return data


def _decision(row) -> dict:
    d = row.to_dict()
    return {"kind": row.kind, "label": decisions.LABEL[row.kind], "reason": row.reason, "decided_by": row.decided_by,
            "decided_at": d["decided_at"], "until": decisions.last_day(row)}


PROGRESS_WEEKS, PROGRESS_LISTED = 12, 20


def _progress(scan: Scan) -> dict | None:
    """How this scan's target has developed: up to today for its newest scan,
    up to the scan itself for an older one."""
    if scan.status not in ("completed", "partial"):
        return None
    newer = Scan.query.filter(Scan.target == scan.target, Scan.status.in_(("completed", "partial")), Scan.started_at > scan.started_at).first()
    data = progress.compute(PROGRESS_WEEKS, now=(scan.finished_at or scan.started_at) if newer else None, target=scan.target)
    keep = ("title", "severity")
    return {"sentence": progress.sentence(data), "weeks": data["weeks"], "comparable": data["change"] is not None,
            "points": [{**p, "end": p["end"][:10]} for p in data["points"] if p["score"] is not None],
            "fix_times": data["fix_times"], "limits": data["limits"], "totals": data["totals"],
            "overdue": [{k: o[k] for k in (*keep, "open_days", "limit_days")} for o in data["overdue"][:PROGRESS_LISTED]],
            "returned": [{k: r[k] for k in (*keep, "times", "open")} for r in data["returned"][:PROGRESS_LISTED]]}


def _coverage(scan: Scan) -> dict | None:
    """What this scan left unchecked, without the console's suggested fixes."""
    result = None if scan.status in ("pending", "running") else coverage.for_scan(scan)
    if result:
        result["areas"] = [{k: a[k] for k in ("label", "scanner", "state", "gaps", "notes")} for a in result["areas"]]
        result["sentence"] = coverage.sentence(result)
    return result


def _count(values) -> dict:
    out: dict[str, int] = {}
    for v in values:
        out[v] = out.get(v, 0) + 1
    return out


def executive_summary(data: dict, undecided) -> dict:
    """A plain-language summary composed from the scan data by fixed rules -
    not generated by AI, and labelled so."""
    scan, sev = data["scan"], data["summary"]["severity"]
    total = data["summary"]["findings"]
    target = scan["target"]
    parts = []
    if scan["status"] in ("pending", "running"):
        parts.append(f"The scan of {target} is still running; this report is not final.")
    elif total == 0:
        parts.append(f"The scan of {target} finished with status '{scan['status']}' and recorded no findings.")
    else:
        serious = sev["critical"] + sev["high"]
        parts.append(f"The scan of {target} recorded {total} finding{'s' if total != 1 else ''}"
                     + (f", {serious} of them critical or high severity." if serious else ", none of them critical or high severity."))
    if scan["core_score"] is not None:
        parts.append(f"Its core score is {scan['core_score']:g} out of 100 (100 means nothing was found).")
    accepted = sum(d["kind"] == decisions.ACCEPTED for d in data["decisions"])
    false_alarms = len(data["decisions"]) - accepted
    if accepted:
        parts.append(f"{accepted} finding{'s are accepted risks' if accepted != 1 else ' is an accepted risk'}: still present and still counted "
                     "in the score, but not listed as work to do.")
    if false_alarms:
        parts.append(f"{false_alarms} finding{'s were' if false_alarms != 1 else ' was'} marked as {'false alarms' if false_alarms != 1 else 'a false alarm'} "
                     "and not counted in the score.")
    failed = [s["scanner"] for s in data["scanners"] if s["status"] != "completed"]
    if failed:
        parts.append(f"Not every scanner completed ({', '.join(failed)}), so the results may be incomplete.")
    parts += summary.sentences(data)
    if data.get("coverage"):
        parts.append(data["coverage"]["sentence"])
    trend = data.get("progress")
    if trend and trend["comparable"]:
        parts.append(trend["sentence"])
    if trend and trend["totals"]["overdue"]:
        n = trend["totals"]["overdue"]
        parts.append(f"{n} finding{'s have' if n != 1 else ' has'} been open longer than the time allowed for a fix.")
    top = [f for f in undecided if f.severity in ("critical", "high")][:3]
    if top:
        parts.append("Most urgent: " + "; ".join(f"{f.title} ({f.severity})" for f in top) + ".")
    kev_total = data.get("kev_summary", {}).get("findings_matched", 0)
    if kev_total:
        parts.append(f"{kev_total} finding{'s' if kev_total != 1 else ''} match a CVE on CISA's Known Exploited "
                      "Vulnerabilities catalog - these are confirmed to be actively exploited and should be prioritized.")
    epss_high = data.get("epss_summary", {}).get("findings_high", 0)
    if epss_high:
        parts.append(f"{epss_high} finding{'s' if epss_high != 1 else ''} carr{'y' if epss_high != 1 else 'ies'} a CVE with an EPSS "
                     "score of 50% or more - FIRST's model estimates at least an even chance of exploitation in the next 30 days.")
    fixed = data["verification_summary"].get("FIXED", 0)
    still = data["verification_summary"].get("STILL_DETECTED", 0)
    plans = sum(data["remediation_summary"].values())
    if plans or fixed or still:
        parts.append(f"{plans} remediation plan{'s' if plans != 1 else ''} recorded; {fixed} finding{'s' if fixed != 1 else ''} "
                     f"verified fixed by re-scan, {still} still detected after a fix.")
    return {"source": "Composed from the scan data by VISTA (not AI-generated)", "text": " ".join(parts)}


TIMELINE_LIMIT = 200


def timeline(scan: Scan, findings) -> list[dict]:
    """The audit events for this scan, its findings and their plans, oldest first."""
    ids = {scan.id} | {f.id for f in findings} | {r.id for f in findings for r in f.remediations}
    rows = (Event.query.filter(Event.ref_id.in_(ids)).order_by(Event.ts.asc()).limit(TIMELINE_LIMIT).all()
            if ids else [])
    return [{"ts": e.to_dict()["ts"], "kind": e.kind, "action": e.action, "actor": e.actor, "message": e.message}
            for e in rows]


def to_json(data: dict) -> str:
    return json.dumps(data, indent=2, ensure_ascii=False)


def _cell(value) -> str:
    """CSV cells are data: a leading = + - @ (or tab/CR) would make a
    spreadsheet evaluate scanner text as a formula."""
    if value is None:
        return ""
    if isinstance(value, (list, tuple)):
        value = "; ".join(str(v) for v in value)
    text = str(value)
    if text[:1] in ("=", "+", "-", "@", "\t", "\r"):
        text = "'" + text
    return text


CSV_COLUMNS = ["id", "title", "scanner", "severity", "cvss_score", "cvss_version", "cvss_verified", "cvss_vector",
               "cve_ids", "url", "port", "verification", "detected_at", "description", "references",
               "ai_summary", "remediation", "cisa_kev", "epss", "epss_percentile",
               "decision", "decision_reason", "decided_by", "decision_until", "owasp_top_10", "pci_dss"]


def to_csv(data: dict) -> str:
    out = io.StringIO()
    writer = csv.writer(out, lineterminator="\r\n")
    writer.writerow(CSV_COLUMNS)
    for f in data.get("findings") or []:
        cvss = f.get("cvss") or {}
        kev_ids = [m["cve_id"] for m in f["kev"].get("matches", [])] if f.get("kev") else []
        writer.writerow([_cell(v) for v in (
            f["id"], f["title"], f["scanner"], f["severity"],
            cvss.get("score") if cvss else "CVSS unavailable", cvss.get("version"), cvss.get("verified"), cvss.get("vector"),
            f.get("cve_ids"), f.get("url"), f.get("port"), f.get("verification"), f.get("detected_at"), f.get("description"),
            f.get("references"), (f.get("ai_analysis") or {}).get("summary"), (f.get("remediation") or {}).get("title"),
            kev_ids,
            (f.get("epss") or {}).get("epss"), (f.get("epss") or {}).get("percentile"),
            *((f.get("decision") or {}).get(k) for k in ("label", "reason", "decided_by", "until")),
            *([s["id"] for s in (f.get("standards") or {}).get(k, [])] for k in ("owasp", "pci")),
        )])
    return out.getvalue()
