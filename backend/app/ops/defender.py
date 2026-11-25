"""Read-only lookup of Microsoft Defender detections that touch a tool's
files - so a scanner quarantined by antivirus is reported as exactly that,
instead of as "not installed".

VISTA never restores, excludes or allows anything in Defender: that is a
security decision for the machine's owner. This only reads the detection
history (Get-MpThreatDetection / Get-MpThreat, which need no elevation).
The PowerShell command is a fixed string; no input reaches it.
"""
from __future__ import annotations

import json
import logging
import sys

from ..scanning import process

log = logging.getLogger(__name__)

_COMMAND = (
    "$d = @(Get-MpThreatDetection | Select-Object ThreatID,InitialDetectionTime,ActionSuccess,Resources); "
    "$t = @(Get-MpThreat | Select-Object ThreatID,ThreatName); "
    "@{detections=$d; threats=$t} | ConvertTo-Json -Depth 4 -Compress"
)


def _ps_date(value) -> str | None:
    """ConvertTo-Json on Windows PowerShell 5.1 renders dates as /Date(ms)/."""
    if isinstance(value, str) and value.startswith("/Date("):
        import datetime
        try:
            ms = int(value[6:].split(")")[0].split("+")[0].split("-")[0])
            return datetime.datetime.fromtimestamp(ms / 1000, datetime.timezone.utc).isoformat()
        except ValueError:
            return None
    return value if isinstance(value, str) else None


def parse(raw: str) -> list[dict]:
    """Normalizes the PowerShell JSON into [{threat_id, threat_name, detected_at, resources}]."""
    try:
        data = json.loads(raw or "{}")
    except ValueError:
        return []
    if not isinstance(data, dict):
        return []
    names = {}
    threats = data.get("threats") or []
    for t in threats if isinstance(threats, list) else [threats]:
        if isinstance(t, dict) and t.get("ThreatID") is not None:
            names[t["ThreatID"]] = t.get("ThreatName")
    out = []
    dets = data.get("detections") or []
    for d in dets if isinstance(dets, list) else [dets]:
        if not isinstance(d, dict):
            continue
        res = d.get("Resources") or []
        res = res if isinstance(res, list) else [res]
        # Resources look like "file:_C:\\Tools\\nikto\\program\\nikto.pl"
        paths = [r.split("_", 1)[1] if isinstance(r, str) and r.startswith("file:_") else str(r) for r in res]
        out.append({"threat_id": d.get("ThreatID"), "threat_name": names.get(d.get("ThreatID")),
                    "detected_at": _ps_date(d.get("InitialDetectionTime")), "resources": paths[:20]})
    return out


def detections() -> list[dict] | None:
    """All recorded detections, or None if they could not be read."""
    if sys.platform != "win32":
        return None
    try:
        result = process.run(["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", _COMMAND], timeout=45)
    except process.ToolFailed as exc:
        log.info("Defender history unavailable: %s", exc)
        return None
    if not result.succeeded:
        return None
    return parse(result.stdout)


def matching(items: list[dict] | None, folder_markers: list[str]) -> list[dict]:
    """Detections whose files sit under any of the given folders (case-insensitive)."""
    if not items or not folder_markers:
        return []
    markers = [m.lower().rstrip("\\/") for m in folder_markers if m]
    hits = [d for d in items if any(any(p.lower().startswith(m) for m in markers) for p in d["resources"])]
    return sorted(hits, key=lambda d: d.get("detected_at") or "", reverse=True)
