"""Command-line entry point for the AI severity-classification evaluation.

    python -m app.eval.run                      # bundled dataset, real model
    python -m app.eval.run --dataset my.json    # a custom labelled set
    python -m app.eval.run --out report.md      # also write the Markdown report
    python -m app.eval.run --json result.json   # also write the raw result

The model is reached through the normal AI layer, so the configured provider
(ai.json / environment) and its API key must be set, exactly as for in-app
analysis. Nothing is written to the database."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .harness import evaluate, model_predict
from .metrics import format_report

DEFAULT_DATASET = Path(__file__).resolve().parent / "data" / "labelled_findings.json"


def load_dataset(path: Path) -> list[dict]:
    data = json.loads(path.read_text(encoding="utf-8"))
    findings = data.get("findings") if isinstance(data, dict) else data
    if not isinstance(findings, list) or not findings:
        raise SystemExit(f"{path}: expected a non-empty list of findings (or an object with a 'findings' list)")
    return findings


def run(items: list[dict]) -> dict:
    # The model layer reads provider settings from the app config, so run inside
    # an application context. Imported lazily to keep metric-only use dependency-free.
    from app import create_app

    flask_app, _ = create_app(static_folder=None)
    with flask_app.app_context():
        return evaluate(items, predict=model_predict)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Evaluate VISTA's AI severity classification against a labelled set.")
    parser.add_argument("--dataset", type=Path, default=DEFAULT_DATASET, help="labelled findings JSON (default: bundled set)")
    parser.add_argument("--out", type=Path, help="write the Markdown report to this file")
    parser.add_argument("--json", type=Path, dest="json_out", help="write the raw result as JSON to this file")
    parser.add_argument("--limit", type=int, help="evaluate only the first N findings")
    args = parser.parse_args(argv)

    items = load_dataset(args.dataset)
    if args.limit:
        items = items[: args.limit]

    result = run(items)
    report_md = format_report(result["report"], result["confusion"], coverage=result["coverage"])
    print(report_md)

    errors = [r for r in result["rows"] if r["error"]]
    if errors:
        print(f"\n{len(errors)} finding(s) could not be scored by the model:", file=sys.stderr)
        for row in errors:
            print(f"  - {row['title']}: {row['error']}", file=sys.stderr)

    if args.out:
        args.out.write_text(report_md + "\n", encoding="utf-8")
        print(f"\nWrote Markdown report to {args.out}", file=sys.stderr)
    if args.json_out:
        args.json_out.write_text(json.dumps(result, indent=2), encoding="utf-8")
        print(f"Wrote raw result to {args.json_out}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
