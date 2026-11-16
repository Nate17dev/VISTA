"""An approved remediation plan as a Markdown document a person can review,
share through their change process and follow. Nothing in it is executed by
VISTA. Model and scanner text is placed in code blocks or escaped so it
cannot restructure the document."""
import json
import re

from ..models import Remediation

_MD_SPECIAL = re.compile(r"([\\`*_{}\[\]<>#|])")


def _esc(text) -> str:
    return _MD_SPECIAL.sub(r"\\\1", str(text or "")).strip()


def _fence(text: str, lang: str = "") -> str:
    body = str(text or "").rstrip()
    fence = "````" if "```" in body else "```"
    return f"{fence}{lang}\n{body}\n{fence}"


def to_markdown(row: Remediation) -> str:
    plan = json.loads(row.plan)
    finding = row.finding
    validation = json.loads(row.validation) if row.validation else {"warnings": []}
    out = [
        f"# Remediation: {_esc(plan.get('title'))}",
        "",
        "> Drafted by AI and approved by a person. Review every step before running it; VISTA does not apply changes.",
        "",
        "| | |", "|---|---|",
        f"| Finding | {_esc(finding.title if finding else '-')} |",
        f"| Severity | {_esc(finding.severity if finding else '-')} |",
        f"| Target | {_esc(finding.scan.target if finding and finding.scan else '-')} |",
        f"| Model | {_esc(row.model)} |",
        f"| Approved by | {_esc(row.approved_by or '-')} ({row.approved_at.isoformat() if row.approved_at else '-'}) |",
        f"| Effort / downtime | {_esc(plan.get('estimated_effort'))} / {'yes' if plan.get('requires_downtime') else 'no'} |",
        "",
        "## Why", "", _esc(plan.get("explanation")), "",
    ]
    if plan.get("prerequisites"):
        out += ["## Prerequisites", ""] + [f"- {_esc(p)}" for p in plan["prerequisites"]] + [""]
    if plan.get("required_permissions"):
        out += ["## Required permissions", ""] + [f"- {_esc(p)}" for p in plan["required_permissions"]] + [""]
    out += ["## Steps", ""]
    for i, step in enumerate(plan.get("steps") or [], start=1):
        out += [f"{i}. **{_esc(step.get('title'))}**"]
        if step.get("detail"):
            out += ["", f"   {_esc(step['detail'])}"]
        if step.get("command"):
            out += ["", _fence(step["command"])]
        out += [""]
    if plan.get("config_snippet"):
        out += ["## Configuration example", "", _fence(plan["config_snippet"]), ""]
    if plan.get("patch"):
        out += ["## Patch", "", _fence(plan["patch"], "diff"), ""]
    for heading, key in (("Side effects", "side_effects"), ("Risk of the change", "risk_of_change"),
                         ("Rollback", "rollback"), ("Check it yourself", "verification")):
        if plan.get(key):
            out += [f"## {heading}", "", _esc(plan[key]), ""]
    if validation.get("warnings"):
        out += ["## Validation warnings (acknowledged at approval)", ""]
        out += [f"- **{_esc(w['level'])}** - {_esc(w['where'])}: {_esc(w['message'])}" for w in validation["warnings"]]
        out += [""]
    out += ["---", "After applying the change, mark it applied in VISTA; it re-scans the target to verify the fix.", ""]
    return "\n".join(out)
