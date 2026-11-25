"""CISA Known Exploited Vulnerabilities (KEV) catalog.

A public feed (no key, no account) of CVEs CISA has confirmed are being
actively exploited in the wild. VISTA downloads it into its own folder on
operator request and matches it against the CVE IDs a scanner already
reported on a finding - it never raises, lowers or invents a finding; it
only flags a CVE that is already there.

Network and parsing are kept apart (`fetch` vs. `parse`/`write`) so tests
can exercise validation and matching without reaching the network.
"""
from __future__ import annotations

import json
import threading
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from .. import config as app_config

KEV_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
FETCH_TIMEOUT = 30
MAX_BYTES = 20 * 1024 * 1024
STALE_AFTER_DAYS = 14

_lock = threading.Lock()
_cache: dict = {"mtime": None, "data": None}


class FetchError(RuntimeError):
    pass


def home() -> Path:
    return app_config.VISTA_HOME / "tools" / "intel"


def path() -> Path:
    return home() / "kev_catalog.json"


def fetch() -> bytes:
    """Downloads the raw catalog from CISA. Raises FetchError on any network
    or HTTP problem; never returns a partial or oversized body."""
    req = urllib.request.Request(KEV_URL, headers={"User-Agent": "VISTA-Security-Platform"})
    try:
        with urllib.request.urlopen(req, timeout=FETCH_TIMEOUT) as resp:
            if resp.status != 200:
                raise FetchError(f"CISA returned HTTP {resp.status}")
            raw = resp.read(MAX_BYTES + 1)
    except urllib.error.URLError as exc:
        raise FetchError(f"could not reach CISA: {exc.reason}") from None
    except TimeoutError:
        raise FetchError(f"timed out after {FETCH_TIMEOUT}s reaching CISA") from None
    if len(raw) > MAX_BYTES:
        raise FetchError("the KEV catalog response was larger than expected; refusing it")
    return raw


def parse(raw: bytes) -> dict:
    """Validates the catalog shape. Raises ValueError if it does not look
    like CISA's KEV feed - never stored or trusted past this point."""
    try:
        data = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, ValueError) as exc:
        raise ValueError(f"not valid JSON: {exc}") from None
    if not isinstance(data, dict):
        raise ValueError("expected a JSON object")
    vulns = data.get("vulnerabilities")
    if not isinstance(vulns, list) or not vulns:
        raise ValueError("does not look like the CISA KEV catalog (no vulnerabilities list)")
    sample_ok = all(isinstance(v, dict) and isinstance(v.get("cveID"), str) and v["cveID"] for v in vulns[:5])
    if not sample_ok:
        raise ValueError("catalog entries are missing a cveID")
    return data


def write(raw: bytes) -> dict:
    """Validates and atomically replaces the stored catalog. Returns the
    parsed data on success; raises ValueError and writes nothing on a bad
    payload."""
    data = parse(raw)
    folder = home()
    folder.mkdir(parents=True, exist_ok=True)
    tmp = folder / "kev_catalog.json.tmp"
    tmp.write_bytes(raw)
    tmp.replace(path())
    invalidate()
    return data


def invalidate() -> None:
    with _lock:
        _cache.update(mtime=None, data=None)


def _load() -> dict | None:
    p = path()
    try:
        mtime = p.stat().st_mtime
    except OSError:
        return None
    with _lock:
        if _cache["mtime"] == mtime and _cache["data"] is not None:
            return _cache["data"]
    try:
        data = parse(p.read_bytes())
    except (OSError, ValueError):
        return None
    by_cve = {v["cveID"].upper(): v for v in data["vulnerabilities"] if isinstance(v.get("cveID"), str)}
    bundle = {"raw": data, "by_cve": by_cve}
    with _lock:
        _cache.update(mtime=mtime, data=bundle)
    return bundle


def lookup(cve_id: str | None) -> dict | None:
    if not cve_id:
        return None
    bundle = _load()
    if not bundle:
        return None
    entry = bundle["by_cve"].get(cve_id.strip().upper())
    if not entry:
        return None
    return {
        "cve_id": entry.get("cveID"),
        "vulnerability_name": entry.get("vulnerabilityName"),
        "date_added": entry.get("dateAdded"),
        "due_date": entry.get("dueDate"),
        "known_ransomware_use": entry.get("knownRansomwareCampaignUse"),
    }


def matches(cve_ids) -> list[dict]:
    """Every KEV entry for the CVE IDs a finding already carries - in order,
    duplicates removed. [] when the catalog is not downloaded or nothing matches."""
    out, seen = [], set()
    for cve in cve_ids or []:
        hit = lookup(cve if isinstance(cve, str) else None)
        if hit and hit["cve_id"] not in seen:
            seen.add(hit["cve_id"])
            out.append(hit)
    return out


def status() -> dict:
    bundle = _load()
    p = path()
    if not bundle:
        return {"available": False, "count": 0, "catalog_version": None, "date_released": None,
                "age_days": None, "stale": True, "path": str(p)}
    raw = bundle["raw"]
    released = raw.get("dateReleased")
    age_days = None
    if isinstance(released, str):
        try:
            released_dt = datetime.fromisoformat(released.replace("Z", "+00:00"))
            age_days = (datetime.now(timezone.utc) - released_dt).days
        except ValueError:
            age_days = None
    return {"available": True, "count": len(bundle["by_cve"]), "catalog_version": raw.get("catalogVersion"),
            "date_released": released, "age_days": age_days,
            "stale": age_days is None or age_days > STALE_AFTER_DAYS, "path": str(p)}
