"""Validation of AI remediation plans before a person is asked to approve.

VISTA never runs a plan, but a person might copy a command from it. Every
command, configuration snippet and patch is checked for operations that are
destructive, disable protections, fetch-and-execute code or embed secrets.
The result is advisory and shown with the plan; approving a plan that has
warnings requires explicitly acknowledging them.
"""
import re

DANGER = "danger"
CAUTION = "caution"

_PATTERNS: list[tuple[str, re.Pattern, str]] = [
    (DANGER, re.compile(r"\brm\s+(-[a-z]*\s+)*-[a-z]*r[a-z]*\b", re.I), "recursively deletes files"),
    (DANGER, re.compile(r"\b(del|erase)\s+(/[a-z]\s+)*/s\b|\bremove-item\b[^\n]*-recurse|\brd\s+/s\b|\brmdir\s+/s\b", re.I),
     "recursively deletes files"),
    (DANGER, re.compile(r"\bmkfs(\.\w+)?\b|\bformat(-volume)?\s+[a-z]:|\bdiskpart\b|\bclear-disk\b", re.I), "formats or wipes a disk"),
    (DANGER, re.compile(r"\bdd\s+[^\n]*\bof=/dev/", re.I), "writes raw data to a device"),
    (DANGER, re.compile(r"\b(curl|wget|iwr|invoke-webrequest)\b[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh\b|\biex\s*\(|invoke-expression|downloadstring\(",
                        re.I), "downloads and executes code"),
    (DANGER, re.compile(r"netsh\s+advfirewall\s+set\s+\w+\s+state\s+off|\bufw\s+disable\b|systemctl\s+(stop|disable)\s+firewalld|"
                        r"\biptables\s+-F\b|set-netfirewallprofile[^\n]*-enabled\s+false", re.I), "disables the firewall"),
    (DANGER, re.compile(r"set-mppreference[^\n]*-disable\w*\s+\$?true|\bsetenforce\s+0\b|\bsc\s+stop\s+windefend\b", re.I),
     "disables a security protection"),
    (DANGER, re.compile(r"\bchmod\s+(-R\s+)?0?777\b|icacls[^\n]*everyone:\(?f", re.I), "makes files writable by everyone"),
    (CAUTION, re.compile(r"\b(shutdown|reboot|restart-computer|stop-computer)\b", re.I), "restarts or shuts down the system"),
    (CAUTION, re.compile(r"\b(drop\s+(table|database)|truncate\s+table)\b", re.I), "deletes database data"),
    (CAUTION, re.compile(r"(password|passwd|secret|api[_-]?key|token)\s*[=:]\s*[\"']?[^\s\"'<>${}]{6,}", re.I),
     "contains what looks like a literal credential"),
    (CAUTION, re.compile(r"set-executionpolicy\s+(unrestricted|bypass)", re.I), "weakens PowerShell's execution policy"),
]


def _texts(plan: dict):
    for i, step in enumerate(plan.get("steps") or [], start=1):
        if step.get("command"):
            yield f"step {i} command", step["command"]
        if step.get("detail"):
            yield f"step {i}", step["detail"]
    if plan.get("config_snippet"):
        yield "configuration example", plan["config_snippet"]
    if plan.get("patch"):
        yield "patch", plan["patch"]


def validate_plan(plan: dict) -> dict:
    warnings: list[dict] = []
    for where, text in _texts(plan):
        for level, pattern, message in _PATTERNS:
            if pattern.search(text):
                warnings.append({"level": level, "where": where, "message": message})
    if not (plan.get("rollback") or "").strip():
        warnings.append({"level": CAUTION, "where": "plan", "message": "no rollback is described"})
    if not (plan.get("verification") or "").strip():
        warnings.append({"level": CAUTION, "where": "plan", "message": "no way to check the fix is described"})
    if plan.get("requires_downtime"):
        warnings.append({"level": CAUTION, "where": "plan", "message": "the change requires downtime"})
    return {"passed": not any(w["level"] == DANGER for w in warnings), "warnings": warnings}
