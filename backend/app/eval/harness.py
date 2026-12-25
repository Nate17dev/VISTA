"""Runs a labelled finding set through the AI analysis layer and scores the
result. The prediction is the severity band derived from the CVSS vector the
model returns - the same vector VISTA stores and recomputes, so the eval measures
exactly the number the product uses, not a separate code path."""
from __future__ import annotations

import json
from typing import Callable, Iterable

from ..cvss import base_score, severity_band
from ..ai import nim_client, prompts
from ..ai.schemas import Analysis, parse
from ..models import Finding
from .metrics import SEVERITY_LABELS, classification_report, confusion_matrix

# Finding columns a dataset item may set directly (scalars).
_SCALAR_FIELDS = (
    "title", "scanner", "description", "evidence", "host", "ip", "protocol",
    "url", "method", "template_id", "matcher_name", "scanner_ref", "service",
    "port", "cvss_vector", "cvss_score", "cvss_version",
)
# Finding columns that hold a JSON-encoded list.
_LIST_FIELDS = ("cve_ids", "cwe_ids", "references", "tags")


def build_finding(item: dict) -> Finding:
    """A transient Finding (never added to a session) carrying only what the
    analysis prompt reads. The human-assigned ground-truth label is deliberately
    NOT passed as the scanner severity, so the model must assess the evidence
    rather than echo the answer; a dataset may still supply the genuine
    scanner-reported severity via `scanner_severity`."""
    data: dict = {key: item[key] for key in _SCALAR_FIELDS if item.get(key) is not None}
    for key in _LIST_FIELDS:
        value = item.get(key)
        if value:
            data[key] = json.dumps(value) if isinstance(value, list) else str(value)
    data["title"] = item.get("title") or "Untitled finding"
    data["severity"] = item.get("scanner_severity", "info")
    data["verify_status"] = item.get("verify_status", "UNVERIFIED")
    if item.get("cvss_vector"):
        # Mark a supplied scanner vector as verified so the prompt surfaces it.
        data["cvss_verified"] = True
    return Finding(**data)


def predicted_band(analysis: Analysis) -> str | None:
    """The severity band the model's CVSS vector implies, or None when the model
    declined to give a (valid) vector."""
    if not analysis.cvss_vector:
        return None
    return severity_band(base_score(analysis.cvss_vector))


def model_predict(item: dict) -> str | None:
    """Default predictor: reach the real model through the normal AI layer."""
    finding = build_finding(item)
    result = nim_client.chat(prompts.analysis_messages(finding))
    analysis = parse(Analysis, result["content"])
    return predicted_band(analysis)


def evaluate(items: Iterable[dict], predict: Callable[[dict], str | None] = model_predict,
             labels: list[str] = SEVERITY_LABELS) -> dict:
    """Score `items` (each a dict with a ground-truth `label` plus finding
    fields). `predict` returns a predicted band or None; it is injectable so the
    harness can be tested without a live model.

    Returns the per-finding rows, the classification report and confusion matrix
    over the findings the model scored, and the coverage (share that got a
    usable vector)."""
    rows: list[dict] = []
    for item in items:
        label = item.get("label")
        if label not in labels:
            raise ValueError(f"finding {item.get('title')!r} has no valid ground-truth label: {label!r}")
        row = {"title": item.get("title"), "label": label, "pred": None, "error": None}
        try:
            row["pred"] = predict(item)
        except Exception as exc:  # a bad/absent model response is a miss, not a crash
            row["error"] = f"{type(exc).__name__}: {exc}"
        rows.append(row)

    scored = [(r["label"], r["pred"]) for r in rows if r["pred"] in labels]
    y_true = [t for t, _ in scored]
    y_pred = [p for _, p in scored]
    return {
        "rows": rows,
        "labels": list(labels),
        "report": classification_report(y_true, y_pred, labels),
        "confusion": confusion_matrix(y_true, y_pred, labels),
        "coverage": (len(scored) / len(rows)) if rows else 0.0,
        "total": len(rows),
        "scored": len(scored),
    }
