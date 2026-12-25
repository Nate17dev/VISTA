"""Measuring how well VISTA's AI classifies finding severity.

The harness feeds a labelled set of findings through the AI analysis layer,
derives a predicted severity band from the model's CVSS vector, and compares it
against the human-assigned ground-truth label. It reports accuracy, per-class
precision / recall / F1 and a confusion matrix, so the "evidence-grounded, honest
AI" claim can be backed by numbers rather than asserted.

Nothing here calls a scanner. The model is reached only through the normal AI
layer, and the harness never persists anything to the database.
"""
from .metrics import SEVERITY_LABELS, classification_report, confusion_matrix, format_report
from .harness import evaluate, model_predict, predicted_band

__all__ = [
    "SEVERITY_LABELS",
    "classification_report",
    "confusion_matrix",
    "format_report",
    "evaluate",
    "model_predict",
    "predicted_band",
]
