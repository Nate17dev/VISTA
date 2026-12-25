"""The CI severity gate and the headless report CLI."""
import json

import pytest

from app.models import Scan, db
from app.reporting import gate
from app.reporting.cli import main
from app.reporting.generate import build_report, render_text
from app.reporting import options as report_options

from conftest import start_scan, wait_for_scan


def _report(*severities, verification="UNVERIFIED"):
    return {"findings": [{"title": f"f{i}", "severity": s, "verification": verification}
                         for i, s in enumerate(severities)]}


# ── pure gate ────────────────────────────────────────────────────────
def test_findings_at_or_above_is_inclusive_of_higher():
    data = _report("critical", "high", "medium", "low", "info")
    assert len(gate.findings_at_or_above(data, "high")) == 2       # critical + high
    assert len(gate.findings_at_or_above(data, "low")) == 4         # all but info
    assert len(gate.findings_at_or_above(data, "critical")) == 1


def test_info_and_unclassified_never_trip_the_gate():
    data = _report("info", "unclassified")
    assert gate.evaluate(data, "low")["exceeded"] is False


def test_fixed_findings_excluded_unless_requested():
    data = _report("critical", verification="FIXED")
    assert gate.evaluate(data, "critical")["exceeded"] is False
    assert gate.evaluate(data, "critical", include_fixed=True)["exceeded"] is True


def test_evaluate_counts_and_summary():
    result = gate.evaluate(_report("high", "high", "medium"), "high")
    assert result["exceeded"] and result["matched"] == 2 and result["by_severity"] == {"high": 2}
    assert gate.summary_line(result).startswith("FAIL:")
    assert gate.summary_line(gate.evaluate(_report("low"), "high")).startswith("PASS:")


def test_bad_threshold_rejected():
    with pytest.raises(ValueError):
        gate.findings_at_or_above(_report("high"), "nonsense")


# ── gate CLI subcommand (offline, no database) ───────────────────────
def test_cli_gate_exit_codes(tmp_path):
    report = tmp_path / "r.json"
    report.write_text(json.dumps(_report("high", "low")), encoding="utf-8")
    assert main(["gate", "--report", str(report), "--fail-on", "high"]) == 2
    assert main(["gate", "--report", str(report), "--fail-on", "critical"]) == 0


def test_cli_gate_rejects_non_report(tmp_path):
    bad = tmp_path / "bad.json"
    bad.write_text(json.dumps({"nope": 1}), encoding="utf-8")
    assert main(["gate", "--report", str(bad)]) == 1
    assert main(["gate", "--report", str(tmp_path / "missing.json")]) == 1


def test_cli_export_rejects_bad_format():
    # Format is validated before any database/app work, so this needs no scan.
    assert main(["export", "--scan", "whatever", "--format", "docx"]) == 1


# ── the export pipeline the CLI runs, against a real scan ────────────
@pytest.fixture()
def scan(client, authorized_asset, fake_scanners):
    return wait_for_scan(client, start_scan(client, actor="sam").json["id"])


def test_export_pipeline_renders_sarif_and_gates(client, scan):
    scan_obj = db.session.get(Scan, scan["id"])
    data = build_report(scan_obj, report_options.parse({}))

    sarif = json.loads(render_text(data, "sarif"))
    assert sarif["version"] == "2.1.0"

    # The fixture scan has one high-severity finding and lower ones.
    assert gate.evaluate(data, "high")["exceeded"] is True
    assert gate.evaluate(data, "critical")["exceeded"] is False
