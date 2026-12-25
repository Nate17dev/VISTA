"""Deterministic checks of the evaluation metrics (no model, no database)."""
import math

from app.eval.metrics import classification_report, confusion_matrix, format_report

LABELS = ["low", "medium", "high"]
# A small worked example used across the assertions below.
Y_TRUE = ["low", "low", "medium", "high", "high"]
Y_PRED = ["low", "medium", "medium", "high", "low"]


def test_confusion_matrix_counts():
    # rows = actual (low, medium, high), columns = predicted
    assert confusion_matrix(Y_TRUE, Y_PRED, LABELS) == [
        [1, 1, 0],
        [0, 1, 0],
        [1, 0, 1],
    ]


def test_confusion_matrix_ignores_unknown_labels():
    assert confusion_matrix(["low", "bogus"], ["low", "low"], LABELS) == [
        [1, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
    ]


def test_classification_report_values():
    report = classification_report(Y_TRUE, Y_PRED, LABELS)
    assert math.isclose(report["accuracy"], 0.6)
    assert report["support"] == 5

    low = report["per_class"]["low"]
    assert math.isclose(low["precision"], 0.5) and math.isclose(low["recall"], 0.5)
    assert math.isclose(low["f1"], 0.5) and low["support"] == 2

    medium = report["per_class"]["medium"]
    assert math.isclose(medium["precision"], 0.5) and math.isclose(medium["recall"], 1.0)
    assert math.isclose(medium["f1"], 2 / 3) and medium["support"] == 1

    high = report["per_class"]["high"]
    assert math.isclose(high["precision"], 1.0) and math.isclose(high["recall"], 0.5)
    assert math.isclose(high["f1"], 2 / 3) and high["support"] == 2

    assert math.isclose(report["macro_avg"]["precision"], 2 / 3)
    assert math.isclose(report["weighted_avg"]["precision"], 0.7)
    assert math.isclose(report["weighted_avg"]["recall"], 0.6)
    assert math.isclose(report["weighted_avg"]["f1"], 0.6)


def test_perfect_prediction_scores_one():
    report = classification_report(Y_TRUE, Y_TRUE, LABELS)
    assert math.isclose(report["accuracy"], 1.0)
    assert math.isclose(report["macro_avg"]["f1"], 1.0)


def test_empty_report_is_zeroed_not_crashing():
    report = classification_report([], [], LABELS)
    assert report["accuracy"] == 0.0 and report["support"] == 0
    assert report["macro_avg"]["f1"] == 0.0


def test_format_report_is_markdown():
    report = classification_report(Y_TRUE, Y_PRED, LABELS)
    matrix = confusion_matrix(Y_TRUE, Y_PRED, LABELS)
    text = format_report(report, matrix, coverage=0.8)
    assert "AI severity-classification report" in text
    assert "| Class | Precision | Recall | F1 | Support |" in text
    assert "Confusion matrix" in text
    assert "Coverage: **0.800**" in text
