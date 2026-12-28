"""Findings grouped by the change that clears them, and what the security
score would become, as src/lib/simulate.ts works it out."""
import re

from .priority import SEVERITY_ORDER, round1, score, tier_for

_PACKAGE = re.compile(r"^(\S+) .+? in (.+?) is affected by ")
_SETTING = re.compile(r"^Unsafe setting in (.+?) \((?:lines?|whole) [^)]*\): ")   # scanning/project_files.py


def is_real(f: dict) -> bool:
    """Still a weakness: not fixed and not a false alarm. Counts in the score and in attack paths."""
    return f["verify_status"] != "FIXED" and (f.get("decision") or {}).get("kind") != "false_alarm"


def is_open(f: dict) -> bool:
    """Still something to do: an accepted risk is real, but not on the list."""
    return is_real(f) and not f.get("decision")


def _target(f: dict) -> str:
    return next((v for v in (f["target"], f["host"]) if v is not None), "unknown target")


def _unfixable(f: dict) -> bool:
    return f["scanner"] == "trivy" and (f["remediation"] or "").startswith("No fixed version")


def _confirmed(f: dict) -> bool:
    return len(f["sources"]) > 1 and bool(f["cve_ids"]) and f["port"] is not None


def _issue(f: dict) -> str:
    return f"{f['port']}|{','.join(sorted(c.upper() for c in f['cve_ids']))}"


def _setup_file(f: dict) -> str | None:
    """The setup file an unsafe setting is in: one edit of that file fixes them all."""
    m = _SETTING.match(f["description"] or "") if f["scanner"] == "trivy" else None
    return m[1] if m else None


def _key(f: dict) -> str:
    target = _target(f)
    if file := _setup_file(f):
        return f"{target}|settings|{file}"
    if f["scanner"] == "trivy":
        m = _PACKAGE.match(f["description"] or "")
        if m:
            return f"{target}|package|{m[1]}|{m[2]}{'|no fix yet' if _unfixable(f) else ''}"
    if _confirmed(f):
        return f"{target}|issue|{_issue(f)}"
    check = f"{f['template_id']}|{f['matcher_name'] or ''}" if f["template_id"] else f["title"]
    port = "" if f["port"] is None else f["port"]
    return f"{target}|check|{f['scanner'] or ''}|{check}|{port}"


def _deductions(findings: list[dict]) -> int:
    from ..scanning.jobs import SEVERITY_WEIGHT
    confirmed, total = {}, 0
    for f in findings:
        weight = SEVERITY_WEIGHT.get(f["severity"], 1)
        file = _setup_file(f)
        issue = _issue(f) if _confirmed(f) else f"settings|{_target(f)}|{file}" if file else None
        if issue:
            confirmed[issue] = max(confirmed.get(issue, 0), weight)
        else:
            total += weight
    return total + sum(confirmed.values())


def security_score(findings: list[dict]) -> float:
    return max(0, round1(100 - _deductions(findings)))


def group(findings: list[dict], include=is_open) -> list[dict]:
    """Open findings as fixes, most urgent first; observations are left out."""
    groups: dict[str, list[dict]] = {}
    for f in findings:
        if include(f) and f["severity"] != "info":
            groups.setdefault(_key(f), []).append(f)
    out = []
    for key, members in groups.items():
        ranked = sorted(members, key=lambda f: (-score(f), SEVERITY_ORDER[f["severity"]]))
        lead = ranked[0]
        file = _setup_file(lead)
        package = _PACKAGE.match(lead["description"] or "") if lead["scanner"] == "trivy" else None
        advice = list(dict.fromkeys(f["remediation"] for f in (ranked if file else members) if f["remediation"]))
        more = f" {len(advice) - 2} more in this file." if file and len(advice) > 2 else ""
        out.append({
            "id": key, "target": _target(lead),
            "title": f"{'No fix yet for' if _unfixable(lead) else 'Update'} {package[1]} in {package[2]}" if package
                     else f"Fix {len(members)} settings in {file}" if file and len(members) > 1 else lead["title"],
            "action": (" ".join(advice[:2]) + more) or None,
            "findings": ranked, "tier": tier_for(score(lead)), "priority": score(lead),
            "severity": min((f["severity"] for f in members), key=SEVERITY_ORDER.get),
            "exploited": any(f["kev_matches"] for f in members),
            "available": not all(_unfixable(f) for f in members),
            "points": _deductions(members),
        })
    return sorted(out, key=lambda g: (-g["priority"], -g["points"], -len(g["findings"]), g["id"]))


def remaining(findings: list[dict], chosen: list[dict]) -> list[dict]:
    gone = {f["id"] for g in chosen for f in g["findings"]}
    return [f for f in findings if is_real(f) and f["id"] not in gone]
