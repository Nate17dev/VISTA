"""HTML and SARIF renderings of the shared report model.

HTML is one self-contained file: inline CSS, no scripts, no external
resources, every value escaped. SARIF 2.1.0 is what GitHub code scanning and
most CI tools read; each scanner becomes one run.
"""
import json
import re
from html import escape

from ..analysis import standards
from .builder import UNAVAILABLE
from .options import SECTION_LABEL, included

SEVERITY_COLOURS = {"critical": "#c0304a", "high": "#d9731f", "medium": "#b8961c", "low": "#2f6fc4",
                    "info": "#6b7a90", "unclassified": "#6b7a90"}

COVERAGE_STATE = {"checked": "Checked", "partial": "Partly checked", "outdated": "Out of date", "not_checked": "Not checked",
                  "unknown": "Unknown", "not_applicable": "Nothing to check"}
COVERAGE_INTRO = "What this scan did and did not look at. No finding in an unchecked area does not mean it is safe."

NO_PATHS = ("None of the open findings match a combination VISTA knows. That does not rule out an attack: single findings still "
            "matter, and unchecked areas may hide more.")
NO_BREAK = "nothing yet; no fix is recorded for either step"


def path_place(p: dict) -> str:
    return p["target"] + (f", port {p['port']}" if p["port"] is not None else "") + (", known to be exploited" if p["exploited"] else "")


def path_findings(step: dict) -> str:
    return "; ".join(step["findings"]) + (f"; and {step['more']} more" if step["more"] else "")


def fix_score(fix: dict) -> str:
    return "-" if fix["score_after"] is None else f"{fix['score_after']:g}"


def fixes_footer(top: dict) -> str:
    parts = [f"Score with today's open findings: {top['score_now']:g} out of 100."] if top["score_now"] is not None else []
    if top["score_now"] == 0:
        parts.append("The score cannot go below 0, so it may take several fixes before it moves.")
    if top["more"]:
        parts.append(f"{top['more']} less urgent fix{'es are' if top['more'] != 1 else ' is'} not listed.")
    if top["no_fix_yet"]:
        parts.append(f"{top['no_fix_yet']} item{'s have' if top['no_fix_yet'] != 1 else ' has'} no fix yet.")
    return " ".join(parts)


DECISIONS_TITLE = "Accepted risks and false alarms"
DECISIONS_NOTE = ("Decided by a person, as of the day this report was made. An accepted risk is still there and still counts in the score; "
                  "a false alarm does not count.")


def decision_text(d: dict) -> str:
    until = f" until {d['until']}" if d["until"] else ""
    return f"{d['label']}{until}, by {d['decided_by']}: {d['reason']}"


def _e(value, fallback: str = UNAVAILABLE) -> str:
    if value is None or value == "" or value == []:
        return escape(fallback)
    if isinstance(value, (list, tuple)):
        value = ", ".join(str(v) for v in value)
    return escape(str(value))


def _kv(rows) -> str:
    return "<table class='kv'>" + "".join(f"<tr><th>{escape(k)}</th><td>{v}</td></tr>" for k, v in rows) + "</table>"


CSS = """
body{font:14px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:#1f2937;max-width:960px;margin:32px auto;padding:0 20px}
h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:28px 0 8px;border-bottom:1px solid #e5e7eb;padding-bottom:4px}
.note{color:#6b7280;font-size:12px}table{border-collapse:collapse;width:100%;font-size:13px;margin:6px 0}
th,td{border:1px solid #e5e7eb;padding:5px 8px;text-align:left;vertical-align:top}thead th{background:#1f2937;color:#fff}
.kv th{width:200px;background:#f9fafb;font-weight:600}.finding{border:1px solid #e5e7eb;border-radius:8px;padding:10px 14px;margin:10px 0}
.sev{display:inline-block;border-radius:4px;color:#fff;font-size:11px;font-weight:700;padding:1px 6px;margin-right:6px}
pre{background:#f3f4f6;padding:8px;border-radius:6px;white-space:pre-wrap;word-break:break-word;font-size:12px}
.ai{border-left:3px solid #7c3aed;padding-left:8px;color:#4c1d95}
@media (prefers-color-scheme:dark){body{background:#111317;color:#e5e7eb}.kv th,pre{background:#1b1f24}th,td,.finding,h2{border-color:#2b3038}.ai{color:#c4b5fd}}
"""


PROGRESS_NOTE = ("A finding counts as fixed only when a re-test, or a later scan that looked at least as widely, did not find it any more. "
                 "The days are typical (median) days from first seen to gone.")


def progress_tables(p: dict) -> list[tuple[str, list[list[str]]]]:
    """The progress section as titled tables, the same in HTML and PDF."""
    def days(value):
        return "-" if value is None else f"{value:g}"
    out = [("Score per week", [["Week to", "Score", "Fixed", "New"], *[[w["end"], f"{w['score']:g}", str(w["fixed"]), str(w["found"])] for w in p["points"]]])] if p["points"] else []
    out.append(("Time to fix", [["Severity", "Days allowed", "Fixed", "Typical days", "Typical days before"],
                                *[[f["severity"].capitalize(), str(p["limits"][f["severity"]]), str(f["fixed"]), days(f["days"]), days(f["days_before"])] for f in p["fix_times"]]]))
    total = p["totals"]["overdue"]
    if p["overdue"]:
        out.append((f"Overdue ({total})" + (f", the first {len(p['overdue'])}" if total > len(p["overdue"]) else ""),
                    [["Finding", "Severity", "Open for", "Allowed"], *[[o["title"], o["severity"], f"{o['open_days']} days", f"{o['limit_days']} days"] for o in p["overdue"]]]))
    if p["returned"]:
        out.append(("Came back after it was gone", [["Finding", "Severity", "Times", "Now"], *[[r["title"], r["severity"], str(r["times"]), "open" if r["open"] else "gone again"] for r in p["returned"]]]))
    return out


def to_html(data: dict) -> str:
    scan, report = data["scan"], data["report"]
    opts = report.get("options") or {}
    parts = ["<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'>",
             "<meta name='viewport' content='width=device-width,initial-scale=1'>",
             "<meta http-equiv='Content-Security-Policy' content=\"default-src 'none'; style-src 'unsafe-inline'\">",
             f"<title>VISTA report · {_e(scan['target'])}</title><style>{CSS}</style></head><body>",
             "<h1>VISTA Security Assessment Report</h1>", f"<p class='note'>{_e(report['note'])}</p>"]
    if opts:
        chosen = ", ".join(SECTION_LABEL[s] for s in opts.get("sections", []))
        parts.append(f"<p class='note'>Audience: {_e(opts.get('audience'))} · sections: {_e(chosen, 'none')}"
                     + (" · hostnames and IP addresses redacted" if opts.get("redact") else "") + "</p>")
    summary = data.get("executive_summary") or {}
    if summary.get("text"):
        parts += ["<h2>Executive summary</h2>", f"<p>{_e(summary['text'])}</p>", f"<p class='note'>{_e(summary.get('source'))}</p>"]
    parts += ["<h2>Scan</h2>", _kv([
        ("Scan ID", _e(scan["id"])), ("Target", _e(scan["target"])), ("Environment", _e(scan["environment"])),
        ("Authorization", _e(scan["authorization_ref"])), ("Permission confirmed by", _e(scan["permission_confirmed_by"])),
        ("Status", _e(scan["status"])), ("Started", _e(scan["started_at"])), ("Finished", _e(scan["finished_at"])),
        ("Core score", _e(scan["core_score"])), ("Open ports", _e(scan["open_ports"])), ("Report generated", _e(report["generated_at"]))])]
    if "scanners" in data and included(data, "scanners"):
        rows = "".join(f"<tr><td>{_e(s['scanner'])}</td><td>{_e(s['version'])}</td><td>{_e(s['status'])}"
                       + (f"<br><span class='note'>{_e(s['error'])}</span>" if s.get("error") else "")
                       + f"</td><td>{_e(s['findings'])}</td></tr>" for s in data["scanners"])
        parts += ["<h2>Scanners</h2>", "<table><thead><tr><th>Scanner</th><th>Version</th><th>Status</th><th>Findings</th></tr></thead>"
                  f"<tbody>{rows or '<tr><td colspan=4>No scanner details recorded.</td></tr>'}</tbody></table>"]
    sev = data["summary"]["severity"]
    parts += ["<h2>Summary</h2>", "<table><thead><tr>" + "".join(f"<th>{escape(k.capitalize())}</th>" for k in sev)
              + "</tr></thead><tbody><tr>" + "".join(f"<td>{v}</td>" for v in sev.values()) + "</tr></tbody></table>"]
    for key, title in (("remediation_summary", "Remediation plans"), ("verification_summary", "Verification")):
        if key in data:
            text = ", ".join(f"{k.replace('_', ' ').lower()}: {v}" for k, v in data[key].items()) or "None"
            parts.append(f"<p><b>{title}:</b> {_e(text)}</p>")
    if data.get("attack_paths"):
        parts += ["<h2>Attack paths</h2>", f"<p>{_e(data['attack_paths']['note'])}</p>"]
        for p in data["attack_paths"]["paths"]:
            steps = "".join(f"<li><b>{_e(s['label'])}</b>: {_e(path_findings(s))}</li>" for s in p["steps"])
            parts.append(f"<div class='finding'><p><b>{_e(p['outcome'])}</b> <span class='note'>{_e(path_place(p))}</span></p><ol>{steps}</ol>"
                         f"<p>{_e(p['why'])}</p><p><b>To break it, fix:</b> {_e(p['break_with'], NO_BREAK)}</p></div>")
        if not data["attack_paths"]["paths"]:
            parts.append(f"<p>{_e(NO_PATHS)}</p>")
    if data.get("top_fixes"):
        top = data["top_fixes"]
        rows = "".join(f"<tr><td>{i}</td><td>{_e(f['title'])}" + (f"<br><span class='note'>{_e(f['action'])}</span>" if f["action"] else "")
                       + f"</td><td>{_e(f['tier'])}</td><td>{f['clears']}</td><td>{fix_score(f)}</td></tr>"
                       for i, f in enumerate(top["fixes"], start=1))
        parts += ["<h2>What to fix first</h2>", f"<p>{_e(top['note'])}</p>",
                  f"<table><thead><tr><th>#</th><th>Fix</th><th>Priority</th><th>Findings cleared</th><th>Score after</th></tr></thead><tbody>{rows}</tbody></table>",
                  f"<p class='note'>{_e(fixes_footer(top))}</p>"]
    if data.get("standards"):
        s = data["standards"]
        parts += ["<h2>Security standards</h2>", f"<p>{_e(s['note'])}</p>"]
        for name, key in ((standards.OWASP_NAME, "owasp"), (standards.PCI_NAME, "pci")):
            rows = "".join("<tr>" + "".join(f"<td>{_e(c)}</td>" for c in row) + "</tr>" for row in standards.table(s[key]))
            parts.append(f"<p><b>{_e(name)}</b></p><table><thead><tr><th>Entry</th><th>What it covers</th><th>Findings</th><th>Worst</th></tr></thead>"
                         f"<tbody>{rows}</tbody></table>")
        parts.append(f"<p class='note'>{_e(standards.footer(s))}</p>")
    if data.get("decisions"):
        rows = "".join(f"<tr><td>{_e(d['title'])}</td><td>{_e(d['severity'])}</td><td>{_e(d['label'])}</td><td>{_e(d['until'], '-')}</td>"
                       f"<td>{_e(d['decided_by'])}</td><td>{_e(d['reason'])}</td></tr>" for d in data["decisions"])
        parts += [f"<h2>{DECISIONS_TITLE}</h2>", f"<p>{_e(DECISIONS_NOTE)}</p>",
                  f"<table><thead><tr><th>Finding</th><th>Severity</th><th>Decision</th><th>Until</th><th>By</th><th>Reason</th></tr></thead><tbody>{rows}</tbody></table>"]
    if "findings" in data:
        parts.append(f"<h2>Findings ({len(data['findings'])})</h2>")
        if not data["findings"]:
            parts.append("<p>No findings were recorded.</p>")
        for i, f in enumerate(data["findings"], start=1):
            colour = SEVERITY_COLOURS.get(f["severity"], "#6b7a90")
            cvss = f.get("cvss")
            cvss_text = (f"{cvss['score']} (CVSS {cvss.get('version') or 'version unknown'}, "
                         f"{'verified' if cvss.get('verified') else 'not verified'}) {cvss.get('vector') or ''}" if cvss else "CVSS unavailable")
            rows = [("Scanner", _e(f.get("scanner"))), ("CVSS", _e(cvss_text)), ("CVE", _e(f.get("cve_ids"), "None reported"))]
            if "url" in f:
                rows.append(("Location", _e(f.get("url") or (f"port {f['port']}" if f.get("port") else None))))
            if f.get("verification") is not None:
                rows.append(("Verification", _e(f["verification"])))
            if f.get("decision"):
                rows.append(("Decision", _e(decision_text(f["decision"]))))
            if f.get("standards"):
                rows.append(("Standards", _e(standards.text(f["standards"]), "Not linked")))
            for key, label in (("description", "Description"), ("references", "References"), ("rule_based_diagnosis", "Diagnosis (rule-based)")):
                if key in f:
                    rows.append((label, _e(f.get(key), "None reported")))
            if f.get("kev"):
                rows.append(("CISA KEV", _e([m.get("cve_id") for m in f["kev"].get("matches", [])])))
            if f.get("epss"):
                e = f["epss"]
                rows.append(("EPSS", _e(f"{e['epss'] * 100:.1f}% chance of exploitation in 30 days "
                                        f"({e['percentile'] * 100:.0f}th percentile, {e['cve_id']})")))
            block = [f"<div class='finding'><p><span class='sev' style='background:{colour}'>{escape(f['severity'].upper())}</span>"
                     f"<b>{i}. {_e(f['title'])}</b></p>", _kv(rows)]
            if f.get("evidence"):
                block.append(f"<p class='note'>Scanner evidence</p><pre>{_e(f['evidence'])}</pre>")
            if f.get("ai_analysis"):
                a = f["ai_analysis"]
                block.append(f"<p class='ai'><b>{_e(a.get('source'))}</b> · confidence {_e(a.get('confidence'))}: {_e(a.get('summary'))}"
                             + (f"<br><i>Mitigation:</i> {_e(a['recommended_mitigation'])}" if a.get("recommended_mitigation") else "") + "</p>")
            if f.get("remediation"):
                r = f["remediation"]
                steps = r.get("steps")
                block.append(f"<p><b>Remediation ({_e(r.get('source'))}, {_e(r.get('status'))}):</b> {_e(r.get('title'))}"
                             + (f" - {_e(steps)}" if steps else "") + "</p>")
            block.append("</div>")
            parts.append("".join(block))
    if data.get("progress"):
        parts += ["<h2>Progress over time</h2>", f"<p>{_e(data['progress']['sentence'])}</p>", f"<p class='note'>{_e(PROGRESS_NOTE)}</p>"]
        for title, (head, *body) in progress_tables(data["progress"]):
            parts.append(f"<p><b>{_e(title)}</b></p><table><thead><tr>" + "".join(f"<th>{_e(h)}</th>" for h in head) + "</tr></thead><tbody>"
                         + "".join("<tr>" + "".join(f"<td>{_e(c)}</td>" for c in row) + "</tr>" for row in body) + "</tbody></table>")
    if data.get("coverage"):
        rows = "".join(f"<tr><td>{_e(a['label'])}</td><td>{_e(COVERAGE_STATE[a['state']])}</td><td>"
                       + ("<br>".join([_e(g["text"]) + (f" <span class='note'>{_e(g['detail'])}</span>" if g.get("detail") else "")
                                       for g in a["gaps"]] + [f"<span class='note'>{_e(n)}</span>" for n in a["notes"]]) or "-")
                       + "</td></tr>" for a in data["coverage"]["areas"])
        parts += ["<h2>Blind spots</h2>", f"<p>{_e(COVERAGE_INTRO)}</p>",
                  f"<table><thead><tr><th>Area</th><th>State</th><th>What is missing</th></tr></thead><tbody>{rows}</tbody></table>"]
    if "timeline" in data:
        rows = "".join(f"<tr><td>{_e((e['ts'] or '')[:19].replace('T', ' '))}</td><td>{_e(e['kind'])} · {_e(e['action'])}</td>"
                       f"<td>{_e(e['actor'], 'system')}</td><td>{_e(e['message'])}</td></tr>" for e in data["timeline"])
        parts += ["<h2>Timeline</h2>", "<table><thead><tr><th>Time (UTC)</th><th>Event</th><th>By</th><th>Detail</th></tr></thead>"
                  f"<tbody>{rows or '<tr><td colspan=4>No audit events were recorded for this scan.</td></tr>'}</tbody></table>"]
    parts.append("</body></html>")
    return "".join(parts)


# ── SARIF 2.1.0 ──────────────────────────────────────────────────────
SARIF_SCHEMA = "https://json.schemastore.org/sarif-2.1.0.json"
LEVEL = {"critical": "error", "high": "error", "medium": "warning", "low": "note", "info": "note", "unclassified": "none"}
# GitHub reads properties.security-severity (a CVSS-like number) to rank alerts
SEVERITY_SCORE = {"critical": "9.5", "high": "8.0", "medium": "5.5", "low": "2.0", "info": "0.0", "unclassified": "0.0"}


def _rule_id(f: dict) -> str:
    base = f.get("template_id") or f.get("scanner_ref") or f["title"]
    return re.sub(r"[^A-Za-z0-9._/-]+", "-", f"{f.get('scanner') or 'vista'}/{base}").strip("-")[:200]


def to_sarif(data: dict) -> str:
    scan = data["scan"]
    versions = {s["scanner"]: s.get("version") for s in data.get("scanners") or []}
    runs: dict[str, dict] = {}
    for f in data.get("findings") or []:
        tool = f.get("scanner") or "vista"
        run = runs.setdefault(tool, {"tool": {"driver": {"name": tool, "rules": [], "_ids": set()}}, "results": []})
        if tool in versions and versions[tool]:
            run["tool"]["driver"]["version"] = str(versions[tool])
        rid = _rule_id(f)
        driver = run["tool"]["driver"]
        if rid not in driver["_ids"]:
            driver["_ids"].add(rid)
            cvss = f.get("cvss") or {}
            score = cvss.get("score")
            rule = {"id": rid, "name": f["title"][:120], "shortDescription": {"text": f["title"]},
                    "properties": {"security-severity": str(score) if score is not None else SEVERITY_SCORE.get(f["severity"], "0.0"),
                                   "tags": ["security", f["severity"], *(f.get("cve_ids") or []),
                                            *(f"OWASP {o['id']}" for o in (f.get("standards") or {}).get("owasp", []))]}}
            if f.get("description"):
                rule["fullDescription"] = {"text": f["description"][:1000]}
            refs = f.get("references") or []
            if refs:
                rule["helpUri"] = refs[0]
            driver["rules"].append(rule)
        location = f.get("url") or (f"{scan['target']}:{f['port']}" if f.get("port") else scan["target"])
        message = f["title"]
        if (f.get("ai_analysis") or {}).get("summary"):
            message += f" - {f['ai_analysis']['source']}: {f['ai_analysis']['summary']}"
        result = {"ruleId": rid, "level": LEVEL.get(f["severity"], "none"), "message": {"text": message},
                  "locations": [{"physicalLocation": {"artifactLocation": {"uri": str(location)}}}],
                  "partialFingerprints": {"vistaFindingId": f["id"]},
                  "properties": {"severity": f["severity"], "verification": f.get("verification"),
                                 "cveIds": f.get("cve_ids") or [], "cvss": f.get("cvss"),
                                 "cisaKev": bool(f.get("kev")),
                                 "epss": (f.get("epss") or {}).get("epss")}}
        if f.get("decision"):   # what SARIF readers use to leave a result out of their open list
            result["suppressions"] = [{"kind": "external", "status": "accepted", "justification": decision_text(f["decision"])}]
        run["results"].append(result)
    for run in runs.values():
        run["tool"]["driver"].pop("_ids")
        run["invocations"] = [{"executionSuccessful": scan["status"] == "completed",
                               "properties": {"scanId": scan["id"], "target": scan["target"]}}]
        run["properties"] = {"generatedBy": "VISTA", "note": data["report"]["note"],
                             "options": data["report"].get("options")}
    if not runs:  # a valid, empty log still records that the scan ran
        runs["vista"] = {"tool": {"driver": {"name": "VISTA", "rules": []}}, "results": [],
                         "invocations": [{"executionSuccessful": scan["status"] == "completed",
                                          "properties": {"scanId": scan["id"], "target": scan["target"]}}]}
    return json.dumps({"$schema": SARIF_SCHEMA, "version": "2.1.0", "runs": list(runs.values())}, indent=2, ensure_ascii=False)
