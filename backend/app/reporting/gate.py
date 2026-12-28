"""A severity gate for CI: given a built report model, decide whether the scan
should fail the build. A finding counts against the gate when its severity is at
or above the chosen threshold, it is not already verified fixed, and nobody has
accepted the risk (until its end date) or marked it a false alarm. The gate
reads the same report model every export format reads, so what fails the build is
exactly what the report shows."""
from __future__ import annotations

# Higher binds tighter. info and unclassified never trip a gate on their own.
SEVERITY_RANK = {"critical": 4, "high": 3, "medium": 2, "low": 1, "info": 0, "unclassified": 0}
GATE_THRESHOLDS = ("critical", "high", "medium", "low")
# A finding verified fixed by re-scan no longer counts against the build.
FIXED_STATUS = "FIXED"


def _rank(severity: str | None) -> int:
    return SEVERITY_RANK.get(severity or "", 0)


def findings_at_or_above(data: dict, threshold: str, *, include_fixed: bool = False) -> list[dict]:
    if threshold not in SEVERITY_RANK:
        raise ValueError(f"threshold must be a severity, one of {list(SEVERITY_RANK)}")
    cutoff = SEVERITY_RANK[threshold]
    out = []
    for f in data.get("findings") or []:
        if not include_fixed and f.get("verification") == FIXED_STATUS:
            continue
        if f.get("decision"):
            continue
        if _rank(f.get("severity")) >= cutoff:
            out.append(f)
    return out


def evaluate(data: dict, threshold: str, *, include_fixed: bool = False) -> dict:
    """Whether the report breaches the gate, with the counts that explain it."""
    matched = findings_at_or_above(data, threshold, include_fixed=include_fixed)
    by_severity: dict[str, int] = {}
    for f in matched:
        sev = f.get("severity") or "unclassified"
        by_severity[sev] = by_severity.get(sev, 0) + 1
    return {
        "threshold": threshold,
        "include_fixed": include_fixed,
        "exceeded": bool(matched),
        "matched": len(matched),
        "decided": sum(1 for f in data.get("findings") or [] if f.get("decision") and _rank(f.get("severity")) >= SEVERITY_RANK[threshold]),
        "by_severity": by_severity,
        "titles": [f.get("title") for f in matched[:25]],
    }


def summary_line(result: dict) -> str:
    n = result["decided"]
    decided = f" Not counted: {n} accepted risk{'s' if n != 1 else ''} or false alarm{'s' if n != 1 else ''}." if n else ""
    if not result["exceeded"]:
        return f"PASS: no findings at or above '{result['threshold']}' severity.{decided}"
    counts = ", ".join(f"{n} {sev}" for sev, n in sorted(result["by_severity"].items(),
                                                          key=lambda kv: -SEVERITY_RANK.get(kv[0], 0)))
    return f"FAIL: {result['matched']} finding(s) at or above '{result['threshold']}' ({counts}).{decided}"
