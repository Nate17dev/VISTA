"""Remediation priority, as src/lib/priority.ts works it out."""
import math

SEVERITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3, "unclassified": 4, "info": 5}
SEVERITY_BASE = {"critical": 9.5, "high": 7.9, "medium": 5.5, "low": 2.0, "info": 0, "unclassified": 2.0}
ENVIRONMENT = {"production": 1.0, "staging": 0, "lab": -1.0}
SENSITIVE_PORTS = {21, 22, 23, 445, 1433, 1521, 2375, 3306, 3389, 5432, 5900, 6379, 9200, 11211, 27017}
TIERS = ("P1", "P2", "P3", "P4")


def round1(value: float) -> float:
    """One decimal, halves up, as JavaScript's Math.round does."""
    return math.floor(value * 10 + 0.5) / 10


def tier_for(score: float) -> str:
    return "P1" if score >= 9 else "P2" if score >= 7 else "P3" if score >= 4 else "P4"


def score(f: dict) -> float:
    if f["verify_status"] == "FIXED" or (f.get("decision") or {}).get("kind") == "false_alarm":
        return 0
    severity = f["severity"] if f["severity"] in SEVERITY_BASE else "unclassified"
    value = f["cvss_score"] if f["cvss_score"] is not None else f["ai_cvss_score"]
    if value is None:
        value = SEVERITY_BASE[severity]
    value += ENVIRONMENT.get(f.get("environment") or "", 0)
    if f["port"] in SENSITIVE_PORTS:
        value += 0.5
    if f["verify_status"] == "STILL_DETECTED":
        value += 0.5
    if len(f["sources"]) > 1:
        value += 0.3
    if f["kev_matches"]:
        value += 1.5
    likelihood = f["epss"]["epss"] if f["epss"] else 0
    value += 1.0 if likelihood >= 0.5 else 0.5 if likelihood >= 0.1 else 0
    if f["severity"] == "info":      # an observation never outranks a real weakness
        value = min(value, 1)
    return round1(min(10, max(0, value)))
