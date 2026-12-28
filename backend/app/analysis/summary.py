"""Attack paths and the fixes to make first for one scan, in report form."""
from .. import decisions
from ..models import Scan
from ..ops import epss, kev
from ..scanning import folders
from . import fixes, paths

FIXES_SHOWN = 10
TITLES_SHOWN = 5
URGENT = ("P1", "P2")
PATHS_NOTE = ("Findings on this target that could be combined into a bigger attack, from fixed rules and not AI. "
              "These paths are possible, not proven: VISTA never tries them.")
FIXES_NOTE = ("Most urgent first. The score is what the target would have after this fix and every one above it, "
              "assuming each works and causes no new problems. Scan again to confirm.")


def _titles(findings: list[dict]) -> dict:
    titles = list(dict.fromkeys(f["title"] for f in findings))
    return {"findings": titles[:TITLES_SHOWN], "more": max(0, len(titles) - TITLES_SHOWN)}


def for_scan(scan: Scan) -> dict:
    """{attack_paths, top_fixes}. A project folder has no attack paths (None):
    nobody reaches source code over a network."""
    findings, table = [], decisions.current()
    for f in scan.findings:
        d = decisions.attach(f.to_dict(), f, table)
        findings.append({**d, "kev_matches": kev.matches(d["cve_ids"]), "epss": epss.best(d["cve_ids"])})
    folder = bool(scan.asset and scan.asset.kind == folders.KIND)
    found = [] if folder else paths.find(findings)
    return {"attack_paths": None if folder else _paths(found), "top_fixes": _fixes(scan, findings, folder)}


def _paths(found: list[dict]) -> dict:
    return {"note": PATHS_NOTE, "paths": [
        {**{k: p[k] for k in ("outcome", "why", "target", "port", "exploited")},
         "steps": [{"label": s["label"], **_titles(s["findings"])} for s in p["steps"]],
         "break_with": [g["title"] for g in p["break_with"]] if p["break_with"] else None} for p in found]}


def _fixes(scan: Scan, findings: list[dict], folder: bool) -> dict | None:
    groups = fixes.group(findings)
    if not groups:
        return None
    # Like the scan's own score, only scanners that completed count.
    completed = {j.id for j in scan.jobs if j.status == "completed"}
    counted = [f for f in findings if f["job_id"] is None or f["job_id"] in completed]

    def score(chosen):
        return fixes.security_score(fixes.remaining(counted, chosen)) if counted else None

    doable = [g for g in groups if g["available"]]
    urgent = [g for g in doable if g["tier"] in URGENT]
    return {
        "note": FIXES_NOTE, "score_now": score([]),
        "urgent": {"fixes": len(urgent), "score": score(urgent),
                   "paths_left": None if folder else len(paths.find(fixes.remaining(findings, urgent)))} if urgent else None,
        "fixes": [{**{k: g[k] for k in ("title", "action", "tier", "severity", "exploited")},
                   "clears": len(g["findings"]), "score_after": score(doable[:i + 1])} for i, g in enumerate(doable[:FIXES_SHOWN])],
        "more": max(0, len(doable) - FIXES_SHOWN), "no_fix_yet": len(groups) - len(doable),
    }


def sentences(result: dict) -> list[str]:
    """For the executive summary."""
    out = []
    listed = (result["attack_paths"] or {}).get("paths") or []
    if listed:
        n = len(listed)
        out.append(f"{n} possible attack path{'s combine' if n != 1 else ' combines'} findings on this target; "
                   f"the most urgent could let an attacker: {listed[0]['outcome'][0].lower()}{listed[0]['outcome'][1:]}.")
    top = result["top_fixes"]
    if top and top["urgent"]:
        u = top["urgent"]
        one = u["fixes"] == 1
        text = "Making the most urgent fix" if one else f"Making the {u['fixes']} most urgent fixes (priority P1 and P2)"
        if u["score"] is not None and u["score"] > top["score_now"]:
            out.append(f"{text} would raise the score from {top['score_now']:g} to {u['score']:g}, if {'it' if one else 'each one'} works.")
        else:
            out.append(f"{text} comes first.")
    return out
