"""PDF rendering of the shared report model (reporting.builder).

Every value comes from a scanner, the target or a model, so everything is
escaped before reportlab's markup parser sees it."""
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import KeepTogether, Paragraph, Preformatted, SimpleDocTemplate, Spacer, Table, TableStyle

# reportlab's image backend depends on PIL at import time for some platypus
# flows - keep this import so PyInstaller's dependency scan keeps PIL.
from PIL import Image  # noqa: F401

from ..analysis import standards
from .builder import UNAVAILABLE
from .formats import COVERAGE_INTRO, COVERAGE_STATE, PROGRESS_NOTE, DECISIONS_NOTE, DECISIONS_TITLE, NO_BREAK, NO_PATHS, decision_text, fix_score, fixes_footer, path_findings, path_place, progress_tables
from .options import SECTION_LABEL

SEVERITY_COLOURS = {"critical": "#c0304a", "high": "#d9731f", "medium": "#b8961c", "low": "#2f6fc4",
                    "info": "#6b7a90", "unclassified": "#6b7a90"}


def _t(value, fallback: str = UNAVAILABLE) -> str:
    if value is None or value == "" or value == []:
        return escape(fallback)
    if isinstance(value, (list, tuple)):
        value = ", ".join(str(v) for v in value)
    return escape(str(value))


def _table(rows, widths, header=True):
    table = Table(rows, colWidths=widths, repeatRows=1 if header else 0)
    style = [("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#c7ced9")),
             ("FONTSIZE", (0, 0), (-1, -1), 8), ("VALIGN", (0, 0), (-1, -1), "TOP")]
    if header:
        style += [("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1f2937")), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white)]
    table.setStyle(TableStyle(style))
    return table


def build_pdf_report(data: dict, output_path: Path) -> Path:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    styles = getSampleStyleSheet()
    styles["Heading2"].keepWithNext = 1    # no heading alone at the end of a page
    small = ParagraphStyle("small", parent=styles["Normal"], fontSize=8, leading=10)
    body = ParagraphStyle("body", parent=styles["Normal"], fontSize=9, leading=12)
    code = ParagraphStyle("code", parent=styles["Code"], fontSize=7, leading=9)
    doc = SimpleDocTemplate(str(output_path), pagesize=A4, leftMargin=16 * mm, rightMargin=16 * mm,
                            topMargin=16 * mm, bottomMargin=16 * mm, title="VISTA Security Assessment Report")
    scan, summary = data["scan"], data["summary"]
    story = [Paragraph("VISTA Security Assessment Report", styles["Title"]),
             Paragraph(_t(data["report"]["note"]), small)]
    opts = data["report"].get("options")
    if opts:
        chosen = ", ".join(SECTION_LABEL[s] for s in opts.get("sections", []))
        story.append(Paragraph(_t(f"Audience: {opts.get('audience')} · sections: {chosen or 'none'}"
                                  + (" · hostnames and IP addresses redacted" if opts.get("redact") else "")), small))
    story.append(Spacer(1, 10))

    summary_text = data.get("executive_summary") or {}
    if summary_text.get("text"):
        story += [Paragraph("Executive summary", styles["Heading2"]), Paragraph(_t(summary_text["text"]), body),
                  Paragraph(f"<i>{_t(summary_text.get('source'))}</i>", small), Spacer(1, 8)]

    story.append(Paragraph("Scan", styles["Heading2"]))
    story.append(_table([[Paragraph(f"<b>{escape(k)}</b>", small), Paragraph(v, small)] for k, v in (
        ("Scan ID", _t(scan["id"])), ("Target", _t(scan["target"])), ("Environment", _t(scan["environment"])),
        ("Authorization", _t(scan["authorization_ref"])), ("Permission confirmed by", _t(scan["permission_confirmed_by"])),
        ("Status", _t(scan["status"])), ("Started", _t(scan["started_at"])), ("Finished", _t(scan["finished_at"])),
        ("Core score", _t(scan["core_score"])), ("Open ports", _t(scan["open_ports"])),
        ("Report generated", _t(data["report"]["generated_at"])),
    )], [45 * mm, 133 * mm], header=False))

    if "scanners" not in data:
        pass
    elif data["scanners"]:
        story += [Spacer(1, 10), Paragraph("Scanners", styles["Heading2"])]
        rows = [["Scanner", "Version", "Status", "Findings", "Configuration"]]
        for s in data["scanners"]:
            config = "; ".join(f"{k}={v}" for k, v in s["configuration"].items() if v not in (None, [], ""))
            rows.append([_t(s["scanner"]), _t(s["version"]), Paragraph(_t(s["status"]) + (f"<br/>{_t(s['error'])}" if s["error"] else ""), small),
                         _t(s["findings"]), Paragraph(_t(config, "defaults"), small)])
        story.append(_table(rows, [20 * mm, 20 * mm, 38 * mm, 16 * mm, 84 * mm]))
    else:
        story += [Spacer(1, 10), Paragraph("Scanners", styles["Heading2"]),
                  Paragraph("Scanner details are not available for scans made before scan jobs were recorded.", body)]

    story += [Spacer(1, 10), Paragraph("Summary", styles["Heading2"])]
    story.append(_table([["Severity", *[s.capitalize() for s in summary["severity"]]],
                         ["Findings", *[str(v) for v in summary["severity"].values()]]], None))
    story.append(Spacer(1, 4))
    story.append(_table([["CVSS", "Critical", "High", "Medium", "Low", "None", "Unavailable"],
                         ["Findings", *[str(v) for v in summary["cvss"].values()]]], None))
    remediation, verification = data.get("remediation_summary") or {}, data.get("verification_summary") or {}
    if remediation or verification:
        story += [Spacer(1, 10), Paragraph("Remediation and verification", styles["Heading2"])]
        rows = [["Remediation plans", Paragraph(_t(", ".join(f"{k.replace('_', ' ')}: {v}" for k, v in remediation.items()), "None"), small)],
                ["Verification", Paragraph(_t(", ".join(f"{k.replace('_', ' ').lower()}: {v}" for k, v in verification.items()), "None"), small)]]
        story.append(_table(rows, [45 * mm, 133 * mm], header=False))

    if data.get("attack_paths"):
        story += [Spacer(1, 10), Paragraph("Attack paths", styles["Heading2"]), Paragraph(_t(data["attack_paths"]["note"]), body)]
        if not data["attack_paths"]["paths"]:
            story.append(Paragraph(NO_PATHS, body))
        for p in data["attack_paths"]["paths"]:
            block = [Paragraph(f"<b>{_t(p['outcome'])}</b> ({_t(path_place(p))})", body)]
            block += [Paragraph(f"{i}. <b>{_t(s['label'])}</b>: {_t(path_findings(s))}", small) for i, s in enumerate(p["steps"], start=1)]
            block += [Paragraph(_t(p["why"]), small), Paragraph(f"<b>To break it, fix:</b> {_t(p['break_with'], NO_BREAK)}", small)]
            story += [Spacer(1, 6), KeepTogether(block)]
    if data.get("top_fixes"):
        top = data["top_fixes"]
        story += [Spacer(1, 10), Paragraph("What to fix first", styles["Heading2"]), Paragraph(_t(top["note"]), body), Spacer(1, 4)]
        rows = [["#", "Fix", "Priority", "Clears", "Score after"]]
        for i, f in enumerate(top["fixes"], start=1):
            rows.append([str(i), Paragraph(_t(f["title"]) + (f"<br/><i>{_t(f['action'])}</i>" if f["action"] else ""), small),
                         f["tier"], str(f["clears"]), fix_score(f)])
        if top["fixes"]:
            story.append(_table(rows, [8 * mm, 118 * mm, 16 * mm, 14 * mm, 22 * mm]))
        story.append(Paragraph(_t(fixes_footer(top)), small))

    if data.get("standards"):
        s = data["standards"]
        story += [Spacer(1, 10), Paragraph("Security standards", styles["Heading2"]), Paragraph(_t(s["note"]), body)]
        for name, key in ((standards.OWASP_NAME, "owasp"), (standards.PCI_NAME, "pci")):
            rows = [["Entry", "What it covers", "Findings", "Worst"],
                    *[[r[0], Paragraph(_t(r[1]), small), r[2], r[3]] for r in standards.table(s[key])]]
            story.append(KeepTogether([Spacer(1, 6), Paragraph(f"<b>{_t(name)}</b>", body), Spacer(1, 2),
                                       _table(rows, [22 * mm, 108 * mm, 24 * mm, 24 * mm])]))
        story.append(Paragraph(_t(standards.footer(s)), small))

    if data.get("decisions"):
        story += [Spacer(1, 10), Paragraph(DECISIONS_TITLE, styles["Heading2"]), Paragraph(DECISIONS_NOTE, body), Spacer(1, 4)]
        rows = [["Finding", "Decision", "Until", "By", "Reason"]]
        for d in data["decisions"]:
            rows.append([Paragraph(f"{_t(d['title'])} ({_t(d['severity'])})", small), Paragraph(_t(d["label"]), small), _t(d["until"], "-"),
                         Paragraph(_t(d["decided_by"]), small), Paragraph(_t(d["reason"]), small)])
        story.append(_table(rows, [58 * mm, 24 * mm, 20 * mm, 24 * mm, 52 * mm]))

    findings = data.get("findings")
    if findings is not None:
        story += [Spacer(1, 10), Paragraph(f"Findings ({len(findings)})", styles["Heading2"])]
    if findings == []:
        story.append(Paragraph("No findings were recorded.", body))
    for i, f in enumerate(findings or [], start=1):
        colour = SEVERITY_COLOURS.get(f["severity"], "#6b7a90")
        cvss = f["cvss"]
        cvss_text = (f"{cvss['score']} (CVSS {cvss['version'] or 'version unknown'}, "
                     f"{'verified' if cvss['verified'] else 'not verified'}) {cvss['vector'] or ''}" if cvss else "CVSS unavailable")
        rows = [("Scanner", _t(f["scanner"])), ("CVSS", _t(cvss_text)), ("CVE", _t(f["cve_ids"], "None reported"))]
        if "url" in f:  # the executive audience leaves raw locations and scanner text out
            rows.append(("Location", _t(f["url"] or (f"port {f['port']}" if f["port"] else None))))
        if f.get("verification") is not None:
            rows.append(("Verification", _t(f["verification"])))
        if f.get("decision"):
            rows.append(("Decision", _t(decision_text(f["decision"]))))
        if f.get("standards"):
            rows.append(("Standards", _t(standards.text(f["standards"]), "Not linked")))
        rows.append(("Detected", _t(f.get("detected_at"))))
        for key, label, fallback in (("description", "Description", UNAVAILABLE), ("references", "References", "None reported"),
                                     ("rule_based_diagnosis", "Diagnosis (rule-based)", UNAVAILABLE)):
            if key in f:
                rows.append((label, _t(f[key], fallback)))
        block = [Paragraph(f"{i}. <font color='{colour}'>[{escape(f['severity'].upper())}]</font> <b>{_t(f['title'])}</b>", body),
                 _table([[Paragraph(f"<b>{k}</b>", small), Paragraph(v, small)] for k, v in rows], [38 * mm, 140 * mm], header=False)]
        if f.get("evidence"):
            block += [Paragraph("Scanner evidence", small), Preformatted(f["evidence"][:2000], code, maxLineLength=110)]
        if f.get("ai_analysis"):
            a = f["ai_analysis"]
            conclusive = ("" if "evidence_conclusive" not in a else
                          f", evidence {'conclusive' if a['evidence_conclusive'] else 'not conclusive'}")
            block.append(Paragraph(f"<b>{_t(a['source'])}</b> - confidence {_t(a.get('confidence'))}{conclusive}: {_t(a.get('summary'))}"
                                   + (f" <i>Mitigation:</i> {_t(a.get('recommended_mitigation'))}" if "recommended_mitigation" in a else ""), small))
        if f.get("remediation"):
            r = f["remediation"]
            block.append(Paragraph(f"<b>Remediation ({_t(r['source'])}, {_t(r['status'])}):</b> {_t(r['title'])}"
                                   + (f" - {_t(r['steps'])}" if "steps" in r else ""), small))
        block.append(Spacer(1, 8))
        story.append(KeepTogether(block[:2]))
        story += block[2:]

    if data.get("progress"):
        story += [Spacer(1, 10), Paragraph("Progress over time", styles["Heading2"]), Paragraph(_t(data["progress"]["sentence"]), body),
                  Paragraph(PROGRESS_NOTE, small)]
        for title, rows in progress_tables(data["progress"]):
            first = (178 - 30 * (len(rows[0]) - 1)) * mm
            story += [Spacer(1, 6), Paragraph(f"<b>{_t(title)}</b>", body), Spacer(1, 2),
                      _table([rows[0], *[[Paragraph(_t(c), small) for c in r] for r in rows[1:]]], [first] + [30 * mm] * (len(rows[0]) - 1))]
    if data.get("coverage"):
        story += [Spacer(1, 10), Paragraph("Blind spots", styles["Heading2"]), Paragraph(COVERAGE_INTRO, body)]
        rows = [["Area", "State", "What is missing"]]
        for a in data["coverage"]["areas"]:
            lines = [_t(g["text"]) + (f" {_t(g['detail'])}" if g.get("detail") else "") for g in a["gaps"]]
            lines += [f"<i>{_t(n)}</i>" for n in a["notes"]]
            rows.append([Paragraph(_t(a["label"]), small), Paragraph(COVERAGE_STATE[a["state"]], small),
                         Paragraph("<br/>".join(lines) or "-", small)])
        story.append(_table(rows, [44 * mm, 28 * mm, 106 * mm]))

    events = data.get("timeline") or []
    if "timeline" in data:
        story += [Spacer(1, 10), Paragraph("Timeline", styles["Heading2"])]
    if "timeline" not in data:
        pass
    elif events:
        rows = [["Time (UTC)", "Event", "By", "Detail"]]
        for e in events:
            rows.append([Paragraph(_t((e["ts"] or "")[:19].replace("T", " ")), small), Paragraph(_t(f"{e['kind']} · {e['action']}"), small),
                         Paragraph(_t(e["actor"], "system"), small), Paragraph(_t(e["message"]), small)])
        story.append(_table(rows, [30 * mm, 32 * mm, 24 * mm, 92 * mm]))
    else:
        story.append(Paragraph("No audit events were recorded for this scan.", body))

    doc.build(story)
    return output_path
