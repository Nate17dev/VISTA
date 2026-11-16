import json

from .process import run_tool


def run_nuclei(target: str, nuclei_path: str = "nuclei", scan_id: str | None = None) -> list[dict]:
    """Runs nuclei against target with JSON-lines output.

    Identity is built from (template-id, matcher-name) rather than just the
    template/title - a bare title collapses genuinely distinct checks into
    one finding, which is a real de-duplication bug, not a feature.
    """
    stdout = run_tool([nuclei_path, "-target", target, "-jsonl", "-silent"], target, timeout=600, scan_id=scan_id)

    findings = []
    for line in stdout.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            evt = json.loads(line)
        except json.JSONDecodeError:
            continue

        template_id = evt.get("template-id", evt.get("templateID", "unknown"))
        matcher_name = evt.get("matcher-name", evt.get("matcher_name", ""))
        info = evt.get("info", {})
        findings.append({
            "identity_key": f"nuclei:{template_id}:{matcher_name}",
            "title": info.get("name", template_id),
            "severity": info.get("severity", "info"),
            "port": _extract_port(evt),
            "source": "nuclei",
            "description": info.get("description", ""),
        })
    return findings


def _extract_port(evt: dict):
    matched = evt.get("matched-at") or evt.get("host") or ""
    if ":" in matched:
        maybe_port = matched.rsplit(":", 1)[-1]
        if maybe_port.isdigit():
            return int(maybe_port)
    return None
