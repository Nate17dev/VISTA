"""Headless report CLI, for CI pipelines.

    # Export a scan already in the VISTA database to SARIF for code scanning
    python -m app.reporting.cli export --scan <scan_id> --format sarif --out vista.sarif

    # Fail the build when a scan has findings at or above a severity
    python -m app.reporting.cli export --scan <scan_id> --format sarif --out vista.sarif --fail-on high

    # Gate an already-generated JSON report without touching the database
    python -m app.reporting.cli gate --report vista-report.json --fail-on critical

Exit codes: 0 = ok, 2 = the severity gate was exceeded, 1 = usage or lookup error.
So a CI step can upload the SARIF and still fail the build on its exit code."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from . import gate as gate_mod

GATE_EXIT = 2
ERROR_EXIT = 1


def _opts(args):
    from . import options as report_options

    return report_options.parse({
        "audience": args.audience,
        "redact": args.redact,
        **({"sections": args.sections} if args.sections else {}),
    })


def _apply_gate(data: dict, args, *, out=sys.stdout) -> int:
    if not args.fail_on:
        return 0
    result = gate_mod.evaluate(data, args.fail_on, include_fixed=args.include_fixed)
    print(gate_mod.summary_line(result), file=out)
    return GATE_EXIT if result["exceeded"] else 0


def _cmd_export(args) -> int:
    from .generate import FORMATS, build_report, render_text
    from .pdf_report import build_pdf_report

    if args.format not in FORMATS:
        print(f"format must be one of {sorted(FORMATS)}", file=sys.stderr)
        return ERROR_EXIT

    from app import create_app
    from ..models import Scan, db

    flask_app, _ = create_app(static_folder=None)
    with flask_app.app_context():
        scan = db.session.get(Scan, args.scan)
        if not scan:
            print(f"no scan with id {args.scan!r}", file=sys.stderr)
            return ERROR_EXIT
        if scan.status in ("pending", "running"):
            print("the scan is still running", file=sys.stderr)
            return ERROR_EXIT
        data = build_report(scan, _opts(args))
        if args.format == "pdf":
            if not args.out:
                print("PDF output needs --out (it is not text)", file=sys.stderr)
                return ERROR_EXIT
            build_pdf_report(data, Path(args.out))
        else:
            text = render_text(data, args.format)
            if args.out:
                Path(args.out).write_text(text, encoding="utf-8", newline="")
            else:
                sys.stdout.write(text)
        if args.out:
            print(f"Wrote {args.format.upper()} report to {args.out}", file=sys.stderr)
        return _apply_gate(data, args, out=sys.stderr)


def _cmd_gate(args) -> int:
    try:
        data = json.loads(Path(args.report).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"could not read report {args.report!r}: {exc}", file=sys.stderr)
        return ERROR_EXIT
    if not isinstance(data, dict) or "findings" not in data:
        print(f"{args.report!r} is not a VISTA JSON report (no 'findings')", file=sys.stderr)
        return ERROR_EXIT
    args.fail_on = args.fail_on or "high"
    return _apply_gate(data, args)


def _add_option_args(p):
    p.add_argument("--audience", choices=("technical", "executive"), default="technical")
    p.add_argument("--redact", action="store_true", help="replace hostnames/IPs with placeholders")
    p.add_argument("--sections", help="comma list: scanners,findings,ai,remediation,verification,timeline")
    p.add_argument("--fail-on", dest="fail_on", choices=gate_mod.GATE_THRESHOLDS,
                   help="exit 2 if any non-fixed finding is at or above this severity")
    p.add_argument("--include-fixed", dest="include_fixed", action="store_true",
                   help="count findings already verified fixed against the gate too")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="VISTA headless report export and CI severity gate.")
    sub = parser.add_subparsers(dest="command", required=True)

    exp = sub.add_parser("export", help="export a scan from the database to a report file")
    exp.add_argument("--scan", required=True, help="scan id in the VISTA database")
    exp.add_argument("--format", default="sarif", help="pdf|json|csv|html|sarif (default: sarif)")
    exp.add_argument("--out", help="output file (default: stdout for text formats)")
    _add_option_args(exp)
    exp.set_defaults(func=_cmd_export)

    g = sub.add_parser("gate", help="apply the severity gate to an existing JSON report")
    g.add_argument("--report", required=True, help="a VISTA JSON report file")
    _add_option_args(g)
    g.set_defaults(func=_cmd_gate)
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
