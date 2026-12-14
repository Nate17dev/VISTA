"""Rendering a scan report to a file: shared by the report endpoint and the
report scheduler, so a scheduled report is exactly what a person would get
by generating the same report by hand."""
from pathlib import Path

from . import builder, formats, options as report_options
from .pdf_report import build_pdf_report

FORMATS = {"pdf": "application/pdf", "json": "application/json", "csv": "text/csv", "html": "text/html",
           "sarif": "application/sarif+json"}


def render(scan, fmt: str, opts: report_options.ReportOptions, output: Path) -> Path:
    data = report_options.apply(builder.build(scan), opts)
    output.parent.mkdir(parents=True, exist_ok=True)
    if fmt == "pdf":
        build_pdf_report(data, output)
    else:
        text = {"json": builder.to_json, "csv": builder.to_csv, "html": formats.to_html, "sarif": formats.to_sarif}[fmt](data)
        output.write_text(text, encoding="utf-8", newline="")
    return output


def choices(opts: report_options.ReportOptions) -> list[str]:
    """The non-default choices, as the audit log describes them."""
    return ([opts.audience] if opts.audience != "technical" else []) + (["redacted"] if opts.redact else []) \
        + ([f"{len(opts.sections)} of {len(report_options.SECTIONS)} sections"]
           if opts.sections != report_options.parse({"audience": opts.audience}).sections else [])
