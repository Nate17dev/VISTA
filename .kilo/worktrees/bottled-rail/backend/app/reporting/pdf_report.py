from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
)

# reportlab's default image backend depends on PIL at import time for some
# platypus flows (e.g. embedding the header mark) - keep this import so
# PyInstaller's dependency scan picks it up and doesn't drop PIL from the
# packaged build.
from PIL import Image  # noqa: F401


def build_pdf_report(scan: dict, findings: list[dict], output_path: Path) -> Path:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    styles = getSampleStyleSheet()
    doc = SimpleDocTemplate(str(output_path), pagesize=letter)
    story = []

    story.append(Paragraph("VISTA Security Assessment Report", styles["Title"]))
    story.append(Spacer(1, 12))
    # Paragraph parses markup, and every value below comes from a scanner or
    # the target itself - escape it so a stray '<' can't break the report.
    story.append(Paragraph(f"Target: {escape(str(scan.get('target')))}", styles["Normal"]))
    story.append(Paragraph(f"Core score: {scan.get('core_score')}", styles["Normal"]))
    story.append(Paragraph(f"Open ports: {scan.get('open_ports')}", styles["Normal"]))
    story.append(Spacer(1, 20))

    story.append(Paragraph("Findings", styles["Heading2"]))
    data = [["Severity", "Title", "Port", "Sources"]]
    for f in findings:
        data.append([
            f.get("severity", ""),
            f.get("title", "")[:60],
            str(f.get("port", "")),
            ",".join(f.get("sources", [])),
        ])
    table = Table(data, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1f2937")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
    ]))
    story.append(table)
    story.append(Spacer(1, 20))

    story.append(Paragraph("Diagnoses", styles["Heading2"]))
    for f in findings:
        story.append(Paragraph(f"<b>{escape(f.get('title', ''))}</b>", styles["Normal"]))
        story.append(Paragraph(escape(f.get("diagnosis") or "No diagnosis available."), styles["Normal"]))
        story.append(Spacer(1, 8))

    doc.build(story)
    return output_path
