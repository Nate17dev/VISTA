"""Attack paths: findings that are worse together than apart, by the fixed
rules in attack_rules.json, as src/lib/attackPaths.ts applies them. A path is
possible, not proven: VISTA never tries it."""
import json
import re
from pathlib import Path

from . import fixes
from .priority import SEVERITY_ORDER, score

_RULEBOOK = json.loads((Path(__file__).with_name("attack_rules.json")).read_text(encoding="utf-8"))
RULES, SIGNALS = _RULEBOOK["rules"], _RULEBOOK["signals"]
_CWE = re.compile(r"CWE-([0-9]+)", re.I)
_ORIGIN = re.compile(r"(https?)://(?:\[[^\]]+\]|[^/:]+)(?::([0-9]+))?", re.I)


def _port(f: dict) -> int | None:
    if f["port"]:
        return f["port"]
    m = _ORIGIN.match(f["url"] or "")
    if not m:
        return None
    return int(m[2]) if m[2] else 443 if m[1].lower() == "https" else 80


def _meets(f: dict, c: dict) -> bool:
    if "scanner" in c and f["scanner"] != c["scanner"]:
        return False
    if "ref" in c and f["scanner_ref"] not in c["ref"]:
        return False
    if "cwe" in c and not any(int(m[1]) in c["cwe"] for m in map(_CWE.fullmatch, f["cwe_ids"]) if m):
        return False
    if "tags" in c:
        tags = {t.lower() for t in f["tags"]}
        if f["scanner"] != "nuclei" or not all(tags & set(wanted) for wanted in c["tags"]):
            return False
    if c.get("cve") and not f["cve_ids"]:
        return False
    if c.get("kev") and not f["kev_matches"]:
        return False
    return "min_severity" not in c or SEVERITY_ORDER[f["severity"]] <= SEVERITY_ORDER[c["min_severity"]]


def _steps(rule: dict, candidates: list[dict], fix_of: dict) -> list[dict] | None:
    used, steps = set(), []
    for step in rule["steps"]:
        matched = [f for f in candidates if f["id"] not in used and any(_meets(f, c) for c in SIGNALS[step["signal"]])]
        if not matched:
            return None
        used |= {f["id"] for f in matched}
        found = [fix_of.get(f["id"]) for f in matched]
        steps.append({"label": step["label"], "findings": matched,
                      "fixes": None if None in found else list({g["id"]: g for g in found}.values())})
    return steps


def find(findings: list[dict]) -> list[dict]:
    # An accepted risk is still there for an attacker to use.
    open_ = [f for f in findings if fixes.is_real(f) and f["scanner"] != "trivy" and f["target"]]
    fix_of = {f["id"]: g for g in fixes.group(open_, fixes.is_real) if g["available"] for f in g["findings"]}
    by_target: dict[str, list[dict]] = {}
    for f in open_:
        by_target.setdefault(f["target"], []).append(f)
    out = []
    for target, listed in by_target.items():
        for order, rule in enumerate(RULES):
            if rule["scope"] == "host":
                scopes = [(None, listed)]
            else:
                ports = [p for p in dict.fromkeys(map(_port, listed)) if p is not None]
                scopes = [(p, [f for f in listed if _port(f) == p]) for p in ports]
            for port, candidates in scopes:
                steps = _steps(rule, candidates, fix_of)
                if not steps:
                    continue
                involved = [f for s in steps for f in s["findings"]]
                # A step nobody has accepted comes first: that is the one still to be fixed.
                options = [s["fixes"] for s in sorted(steps, key=lambda s: (any(f.get("decision") for f in s["findings"]), len(s["fixes"] or [])))
                           if s["fixes"]]
                out.append({"id": f"{rule['id']}|{target}|{'' if port is None else port}", "rule": rule["id"],
                            "outcome": rule["outcome"], "why": rule["why"], "target": target, "port": port, "steps": steps,
                            "break_with": options[0] if options else None, "priority": max(map(score, involved)),
                            "exploited": any(f["kev_matches"] for f in involved), "_order": order})
    out.sort(key=lambda p: (-p["priority"], p["_order"], p["id"]))
    for p in out:
        del p["_order"]
    return out
