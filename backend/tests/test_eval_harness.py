"""Harness tests. The model is never called: a fake predictor stands in, so
these run offline exactly like the rest of the suite."""
import json

import pytest

from app.ai.schemas import Analysis
from app.eval.harness import build_finding, evaluate, predicted_band
from app.eval.metrics import SEVERITY_LABELS


def _analysis(vector=None):
    return Analysis(summary="s", impact="i", likelihood="low", confidence="low", cvss_vector=vector)


def test_predicted_band_from_cvss_vector():
    # AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H == 9.8 == critical
    crit = _analysis("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H")
    assert predicted_band(crit) == "critical"
    med = _analysis("CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:L/I:N/A:N")
    assert predicted_band(med) in ("low", "medium")


def test_predicted_band_none_when_model_gives_no_vector():
    assert predicted_band(_analysis(None)) is None


def test_build_finding_withholds_label_and_encodes_lists(app):
    item = {
        "title": "SQLi in login",
        "label": "critical",              # must NOT leak into the model input
        "scanner_severity": "high",
        "cve_ids": ["CVE-2017-9805"],
        "description": "d", "evidence": "e", "url": "http://x/login", "method": "POST",
    }
    finding = build_finding(item)
    assert finding.title == "SQLi in login"
    assert finding.severity == "high"          # the scanner's value, never the label
    assert finding.severity != item["label"]
    assert json.loads(finding.cve_ids) == ["CVE-2017-9805"]


def test_build_finding_defaults_severity_to_info_when_unknown(app):
    finding = build_finding({"title": "t", "label": "low"})
    assert finding.severity == "info"


def test_evaluate_scores_against_a_fake_predictor():
    items = [
        {"title": "a", "label": "low", "p": "low"},
        {"title": "b", "label": "high", "p": "high"},
        {"title": "c", "label": "high", "p": "medium"},   # wrong
        {"title": "d", "label": "critical", "p": None},    # model declined -> unscored
    ]
    result = evaluate(items, predict=lambda it: it["p"])
    assert result["total"] == 4
    assert result["scored"] == 3
    assert result["coverage"] == pytest.approx(0.75)
    # two of three scored correctly
    assert result["report"]["accuracy"] == pytest.approx(2 / 3)
    assert result["labels"] == SEVERITY_LABELS


def test_evaluate_turns_predictor_errors_into_misses():
    def boom(_item):
        raise RuntimeError("model unavailable")

    result = evaluate([{"title": "a", "label": "low"}], predict=boom)
    assert result["scored"] == 0 and result["coverage"] == 0.0
    assert "model unavailable" in result["rows"][0]["error"]


def test_evaluate_rejects_missing_or_bad_label():
    with pytest.raises(ValueError):
        evaluate([{"title": "a", "label": "nonsense"}], predict=lambda it: "low")
