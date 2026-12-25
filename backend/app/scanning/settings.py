"""Scanner and scan-policy settings (config/scanners.json).

Non-secret, operator-editable configuration: executable paths, defaults,
concurrency and the lab-target allowlist. Environment variables from the
original configuration (VISTA_NUCLEI_PATH, ...) still work and are used when
no path has been saved here.

An executable path is a sensitive setting - VISTA will run what it points
to - so a path is only accepted when the file exists, has the expected name
and answers a version probe like the real tool (see registry.validate_path).
"""
import ipaddress
import json
import logging
import re
import threading

from .. import config as app_config

log = logging.getLogger(__name__)

SEVERITIES = ["critical", "high", "medium", "low", "info"]

# Template categories offered for Nuclei, mapped to directories inside the
# installed templates. Only these names are accepted; no free-form paths.
NUCLEI_CATEGORIES = {
    "cve": ["http/cves", "network/cves"],
    "misconfiguration": ["http/misconfiguration"],
    "exposure": ["http/exposures"],
    "technologies": ["http/technologies"],
    "network": ["network"],
    "dns": ["dns"],
    "http": ["http"],
}

# Never run, whatever the operator selects: these can disrupt the target.
NUCLEI_ALWAYS_EXCLUDED_TAGS = ["dos", "intrusive", "fuzz", "bruteforce"]

DEFAULTS = {
    "nuclei": {"path": None},
    "nikto": {"script_path": None, "perl_path": None, "default_port": 80, "timeout_seconds": 1200},
    "nmap": {"path": None},
    "zap": {"path": None, "java_path": None, "timeout_seconds": 1800},
    "testssl": {"script_path": None, "bash_path": None, "default_port": 443, "timeout_seconds": 1200},
    "trivy": {"path": None, "timeout_seconds": 900},
    "scans": {
        "timeout_seconds": 1800,
        "max_concurrent": 2,
        "default_severities": ["critical", "high", "medium", "low"],
        "nuclei_rate_limit": 50,
    },
    # Destinations that would otherwise be refused as internal (loopback,
    # private, link-local). Hostnames or CIDR ranges, e.g. "10.20.0.0/24".
    "security": {"lab_targets": []},
}

_lock = threading.Lock()
_TAG = re.compile(r"^[a-z0-9][a-z0-9_.-]{0,62}$", re.I)


class SettingsError(ValueError):
    pass


def _file():
    return app_config.CONFIG_DIR / "scanners.json"


def _merge(base: dict, extra: dict) -> dict:
    out = {k: (dict(v) if isinstance(v, dict) else v) for k, v in base.items()}
    for section, values in extra.items():
        if section in out and isinstance(values, dict):
            out[section].update({k: v for k, v in values.items() if k in out[section]})
    return out


def load() -> dict:
    stored = {}
    path = _file()
    if path.exists():
        try:
            stored = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(stored, dict):
                stored = {}
        except (OSError, ValueError):
            log.warning("ignoring unreadable scanner settings file")
    return _merge(DEFAULTS, stored)


def _write(settings: dict) -> None:
    path = _file()
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(settings, indent=2), encoding="utf-8")
    tmp.replace(path)


def _int(value, name, low, high):
    if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
        raise SettingsError(f"{name} must be a whole number between {low} and {high}")
    return value


def _lab_target(value: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise SettingsError("lab targets must be hostnames or CIDR ranges")
    value = value.strip().lower()
    try:
        net = ipaddress.ip_network(value, strict=False)
    except ValueError:
        from ..security import InvalidTarget, normalize_target
        try:
            return normalize_target(value)
        except InvalidTarget:
            raise SettingsError(f"'{value}' is not a hostname, IP address or CIDR range") from None
    if net.prefixlen < (8 if net.version == 4 else 32):
        raise SettingsError(f"'{value}' is too broad for a lab range")
    return str(net)


def validate_defaults(patch: dict) -> dict:
    """Validates the non-path sections (scans, nikto numbers, security)."""
    out: dict = {}
    scans = patch.get("scans")
    if scans is not None:
        if not isinstance(scans, dict):
            raise SettingsError("scans must be an object")
        s = {}
        if "timeout_seconds" in scans:
            s["timeout_seconds"] = _int(scans["timeout_seconds"], "scan timeout", 60, 6 * 3600)
        if "max_concurrent" in scans:
            s["max_concurrent"] = _int(scans["max_concurrent"], "maximum concurrent scans", 1, 4)
        if "nuclei_rate_limit" in scans:
            s["nuclei_rate_limit"] = _int(scans["nuclei_rate_limit"], "rate limit", 1, 150)
        if "default_severities" in scans:
            sev = scans["default_severities"]
            if not isinstance(sev, list) or not sev or any(v not in SEVERITIES for v in sev):
                raise SettingsError(f"default severities must be a non-empty subset of {SEVERITIES}")
            s["default_severities"] = [v for v in SEVERITIES if v in sev]
        out["scans"] = s
    nikto = patch.get("nikto")
    if nikto is not None:
        if not isinstance(nikto, dict):
            raise SettingsError("nikto must be an object")
        n = {}
        if "default_port" in nikto:
            n["default_port"] = _int(nikto["default_port"], "default port", 1, 65535)
        if "timeout_seconds" in nikto:
            n["timeout_seconds"] = _int(nikto["timeout_seconds"], "Nikto timeout", 60, 6 * 3600)
        out["nikto"] = n
    zap = patch.get("zap")
    if zap is not None:
        if not isinstance(zap, dict):
            raise SettingsError("zap must be an object")
        if "timeout_seconds" in zap:
            out["zap"] = {"timeout_seconds": _int(zap["timeout_seconds"], "ZAP timeout", 300, 6 * 3600)}
    testssl = patch.get("testssl")
    if testssl is not None:
        if not isinstance(testssl, dict):
            raise SettingsError("testssl must be an object")
        t = {}
        if "default_port" in testssl:
            t["default_port"] = _int(testssl["default_port"], "default port", 1, 65535)
        if "timeout_seconds" in testssl:
            t["timeout_seconds"] = _int(testssl["timeout_seconds"], "testssl timeout", 60, 6 * 3600)
        out["testssl"] = t
    trivy = patch.get("trivy")
    if trivy is not None:
        if not isinstance(trivy, dict):
            raise SettingsError("trivy must be an object")
        if "timeout_seconds" in trivy:
            out["trivy"] = {"timeout_seconds": _int(trivy["timeout_seconds"], "Trivy timeout", 60, 6 * 3600)}
    security = patch.get("security")
    if security is not None:
        if not isinstance(security, dict) or not isinstance(security.get("lab_targets", []), list):
            raise SettingsError("security.lab_targets must be a list")
        targets = security.get("lab_targets", [])
        if len(targets) > 50:
            raise SettingsError("at most 50 lab targets")
        out["security"] = {"lab_targets": sorted({_lab_target(t) for t in targets})}
    return out


def update(patch: dict) -> dict:
    """Applies already-validated values and returns the new settings."""
    with _lock:
        current = load()
        for section, values in patch.items():
            current.setdefault(section, {}).update(values)
        _write(current)
        return current


def valid_tag(value: str) -> bool:
    return isinstance(value, str) and bool(_TAG.match(value))
