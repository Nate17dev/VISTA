"""Classification metrics, implemented directly so the harness needs no
scientific-computing dependency. Severity is an ordered set of bands, but these
functions treat it as plain multi-class classification (the ordering only shows
up in how the confusion matrix reads)."""
from __future__ import annotations

# CVSS 3.1 severity bands, from the FIRST specification, in increasing order.
SEVERITY_LABELS = ["none", "low", "medium", "high", "critical"]


def confusion_matrix(y_true: list[str], y_pred: list[str], labels: list[str]) -> list[list[int]]:
    """Rows are the true label, columns the predicted label (both in `labels`
    order). Any pair with a label outside `labels` is skipped."""
    index = {label: i for i, label in enumerate(labels)}
    matrix = [[0 for _ in labels] for _ in labels]
    for true, pred in zip(y_true, y_pred):
        if true in index and pred in index:
            matrix[index[true]][index[pred]] += 1
    return matrix


def _safe_div(numerator: float, denominator: float) -> float:
    return numerator / denominator if denominator else 0.0


def classification_report(y_true: list[str], y_pred: list[str], labels: list[str]) -> dict:
    """Per-class precision / recall / F1 / support, overall accuracy, and both
    macro and support-weighted averages. Classes with no support still appear,
    with zeroed metrics, so the report shape is stable across datasets."""
    matrix = confusion_matrix(y_true, y_pred, labels)
    total = sum(sum(row) for row in matrix)
    per_class: dict[str, dict[str, float]] = {}
    correct = 0
    for i, label in enumerate(labels):
        tp = matrix[i][i]
        correct += tp
        predicted_positive = sum(matrix[r][i] for r in range(len(labels)))  # column sum
        actual_positive = sum(matrix[i])                                    # row sum
        precision = _safe_div(tp, predicted_positive)
        recall = _safe_div(tp, actual_positive)
        f1 = _safe_div(2 * precision * recall, precision + recall)
        per_class[label] = {
            "precision": precision,
            "recall": recall,
            "f1": f1,
            "support": actual_positive,
        }

    supported = [label for label in labels if per_class[label]["support"] > 0]
    n = len(supported) or 1

    def macro(metric: str) -> float:
        return sum(per_class[label][metric] for label in supported) / n

    def weighted(metric: str) -> float:
        return _safe_div(
            sum(per_class[label][metric] * per_class[label]["support"] for label in supported),
            total,
        )

    return {
        "labels": list(labels),
        "per_class": per_class,
        "accuracy": _safe_div(correct, total),
        "macro_avg": {m: macro(m) for m in ("precision", "recall", "f1")},
        "weighted_avg": {m: weighted(m) for m in ("precision", "recall", "f1")},
        "support": total,
    }


def format_report(report: dict, matrix: list[list[int]] | None = None, *, coverage: float | None = None) -> str:
    """Render the report (and optional confusion matrix) as GitHub-flavoured
    Markdown, suitable for pasting into the project report or a CI summary."""
    labels = report["labels"]
    lines: list[str] = []
    lines.append("### AI severity-classification report")
    lines.append("")
    lines.append(f"- Accuracy: **{report['accuracy']:.3f}** over {report['support']} scored finding(s)")
    if coverage is not None:
        lines.append(f"- Coverage: **{coverage:.3f}** of findings received a CVSS vector from the model")
    lines.append("")
    lines.append("| Class | Precision | Recall | F1 | Support |")
    lines.append("|---|---:|---:|---:|---:|")
    for label in labels:
        row = report["per_class"][label]
        lines.append(f"| {label} | {row['precision']:.3f} | {row['recall']:.3f} | {row['f1']:.3f} | {int(row['support'])} |")
    for name, key in (("Macro avg", "macro_avg"), ("Weighted avg", "weighted_avg")):
        avg = report[key]
        lines.append(f"| **{name}** | {avg['precision']:.3f} | {avg['recall']:.3f} | {avg['f1']:.3f} | {report['support']} |")

    if matrix is not None:
        lines.append("")
        lines.append("### Confusion matrix (rows = actual, columns = predicted)")
        lines.append("")
        lines.append("| actual \\ predicted | " + " | ".join(labels) + " |")
        lines.append("|---|" + "|".join("---:" for _ in labels) + "|")
        for i, label in enumerate(labels):
            lines.append(f"| {label} | " + " | ".join(str(matrix[i][j]) for j in range(len(labels))) + " |")
    return "\n".join(lines)
