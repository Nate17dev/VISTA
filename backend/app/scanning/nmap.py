"""nmap: service discovery. Open ports are reported as the scan's open-port
count; network-exposed remote-access and database services become findings.

A standard scan looks at nmap's 1,000 most used TCP ports. A deep one, only
when asked for, looks at all 65,535 with raw packets (SYN), at common UDP
ports, guesses the operating system, and runs nmap's own checks for known
flaws. Those are limited to the ones nmap calls safe: none that log in, guess
passwords, exploit, crash a service or contact anyone but the target.
Raw packets need Npcap on Windows and root elsewhere. Without them a deep
scan falls back to ordinary connections, and says what it left out.
"""
import re
from dataclasses import dataclass

from .base import ParsedFinding, find_cves

# Services that are an exposure worth reporting on their own, even though
# their nmap service name is not self-evidently "remote access".
SERVICE_EXPOSURE_ALIASES = {
    "ms-wbt-server": "RDP (Remote Desktop Protocol) exposure",
    "vnc": "VNC remote access exposure",
    "telnet": "Telnet cleartext remote access exposure",
    "ms-sql-s": "MSSQL database exposure",
    "mysql": "MySQL database exposure",
}

_LINE = re.compile(r"^(\d+)/(tcp|udp)\s+open\s+(\S+)\s*(.*)$")


DEPTHS = ("standard", "deep")
DEEP_TIMEOUT = 3600
# DNS, DHCP, TFTP, RPC, NTP, NetBIOS, SNMP, LDAP, IKE, syslog, RIP, IPMI, SQL Server, SSDP, STUN, NAT-T, SIP, mDNS, LLMNR, CoAP, memcached
UDP_PORTS = "53,67,69,111,123,137,138,161,389,500,514,520,623,1434,1900,3478,4500,5060,5353,5355,5683,11211"
SAFE_CHECKS = "(default or vuln) and safe and not (external or broadcast or intrusive or dos or exploit or brute)"
_SCRIPT = re.compile(r"[a-z0-9][a-z0-9-]{1,60}")


class OptionError(ValueError):
    pass


@dataclass
class NmapOptions:
    depth: str = "standard"
    timeout_seconds: int = 1800

    def to_dict(self) -> dict:
        return dict(self.__dict__)


def parse_options(raw, cfg: dict) -> NmapOptions:
    raw = raw or {}
    if not isinstance(raw, dict):
        raise OptionError("nmap options must be an object")
    unknown = set(raw) - {"depth", "timeout_seconds"}
    if unknown:
        raise OptionError(f"unsupported nmap options: {', '.join(sorted(map(str, unknown)))}")
    depth = raw.get("depth", "standard")
    if depth not in DEPTHS:
        raise OptionError("nmap depth must be standard or deep")
    timeout = raw.get("timeout_seconds", max(DEEP_TIMEOUT, cfg["scans"]["timeout_seconds"]) if depth == "deep" else cfg["scans"]["timeout_seconds"])
    if isinstance(timeout, bool) or not isinstance(timeout, int) or not 60 <= timeout <= 6 * 3600:
        raise OptionError("nmap timeout_seconds must be between 60 and 21600")
    return NmapOptions(depth, timeout)


def build_command(nmap_path: str, host: str) -> list[str]:
    """`host` has already passed target validation (a bare host or IP)."""
    return [nmap_path, "-sV", "-Pn", host]


def build_deep_command(nmap_path: str, host: str, raw: bool = True) -> list[str]:
    kinds = ["-sS", "-sU", "-O", "--osscan-limit", "-p", f"T:1-65535,U:{UDP_PORTS}"] if raw else ["-sT", "-p", "1-65535"]
    return [nmap_path, *kinds, "-sV", "-Pn", "-T4", "--max-retries", "2", "--min-rate", "300",
            "--script", SAFE_CHECKS, "--script-timeout", "60s", "--stats-every", "5s", host]


def build_retest_command(nmap_path: str, host: str, port: int | None, protocol: str | None, script: str | None) -> list[str]:
    """Looks at the finding's own port: a standard scan would skip an unusual
    one, and the finding would read as fixed. A check without a port is one
    of the Windows file sharing checks, which use 445 or 139."""
    udp = protocol == "udp"
    return [nmap_path, "-sV", "-Pn", *(["-sU"] if udp else []), "-p", str(port) if port else "139,445",
            *(["--script", script] if script else []), host]


def raw_refused(output: str) -> bool:
    """Whether nmap stopped because it may not send raw packets here."""
    return bool(re.search(r"root privileges|requires administrator|npcap|winpcap|raw scans|dnet:", output, re.I))


_TIMING = re.compile(r"^(.+?) Timing: About ([\d.]+)% done")
_PHASES = {"SYN Stealth Scan": "All TCP ports", "Connect Scan": "All TCP ports", "UDP Scan": "Common UDP ports",
           "Service scan": "Identifying services", "NSE": "Safe checks for known flaws"}


def progress(line: str) -> dict | None:
    """nmap's own percentage, which starts again for each phase."""
    m = _TIMING.match((line or "").strip())
    return {"phase": _PHASES.get(m[1], m[1]), "percent": min(99, int(float(m[2])))} if m else None


def os_guess(stdout: str) -> str | None:
    m = re.search(r"^OS details: (.+)$", stdout or "", re.M)
    return m[1].strip()[:200] if m else None


def parse_ports(stdout: str) -> list[dict]:
    results = []
    for line in (stdout or "").splitlines():
        m = _LINE.match(line.strip())
        if m:
            port, proto, service, product = m.groups()
            results.append({"port": int(port), "protocol": proto, "service": service, "product": product.strip()})
    return results


def exposure_findings(ports: list[dict], host: str | None = None) -> list[ParsedFinding]:
    findings = []
    for r in ports:
        service = r.get("service", "")
        if service not in SERVICE_EXPOSURE_ALIASES:
            continue
        port = r["port"]
        product = r.get("product") or "unknown product"
        findings.append(ParsedFinding(
            scanner="nmap",
            title=SERVICE_EXPOSURE_ALIASES[service],
            severity="medium",
            identity_key=f"exposure:{service}:{port}",
            description=f"Port {port} exposes {service} ({product}).",
            host=host,
            port=port,
            protocol=r.get("protocol"),
            service=service,
            scanner_ref=service,
            evidence=f"{port}/{r.get('protocol')} open {service} {product}".strip(),
        ))
    return findings


# ── nmap's checks for known flaws ────────────────────────────────────
CHECK = "nmap-check:"
_ANY_PORT = re.compile(r"^(\d+)/(tcp|udp)\s+\S+\s+(\S+)")
_HEADER = re.compile(r"^\|[ _]([a-z0-9][a-z0-9-]*):(?:\s|$)")
_STATE = re.compile(r"^State: (LIKELY )?VULNERABLE\b")
_RISK = re.compile(r"^Risk factor: (\w+)", re.I)


def check_findings(stdout: str, host: str | None = None) -> list[ParsedFinding]:
    """Flaws that nmap's checks report in their common format: the name, then
    "State: VULNERABLE" and the details. NOT VULNERABLE and plain information
    are not findings."""
    findings, port, protocol, service, script = [], None, None, None, None
    block: list[str] = []

    def flush() -> None:
        starts = [i for i, text in enumerate(block) if _STATE.match(text) and i]
        for n, i in enumerate(starts):
            body = block[i - 1:(starts[n + 1] - 1) if n + 1 < len(starts) else len(block)]
            risk = next((m[1].lower() for m in map(_RISK.match, body) if m), "medium")
            likely = bool(_STATE.match(body[1])[1])
            where = f"port {port}/{protocol}" if port else "the host"
            findings.append(ParsedFinding(
                scanner="nmap", title=body[0][:255], severity=risk if risk in ("low", "medium", "high", "critical") else "medium",
                identity_key=f"{CHECK}{script}:{port or 'host'}:{body[0][:120]}",
                description=(f"nmap's {script} check reports {where} as {'likely ' if likely else ''}vulnerable: {body[0]}."
                             + (" nmap could not confirm it, so check it by hand." if likely else "")),
                host=host, port=port, protocol=protocol, service=service, scanner_ref=script, cve_ids=find_cves(" ".join(body)),
                references=[t for t in body if re.match(r"https?://\S+$", t)][:20], evidence="\n".join(body)[:4000]))

    for line in (stdout or "").splitlines():
        header, at = _HEADER.match(line), _ANY_PORT.match(line)
        if header or not line.startswith("|"):
            if script:
                flush()
            # fingerprint-strings quotes what the target sent, which could imitate a result
            block, script = [], header[1] if header and header[1] != "fingerprint-strings" else None
        elif script:
            text = line[1:].lstrip("_ ").strip()
            if text:
                block.append(text)
        if at:
            port, protocol, service = int(at[1]), at[2], at[3]
        elif line.startswith("Host script results"):
            port = protocol = service = None
    if script:
        flush()
    return findings


def script_of(identity_key: str | None) -> str | None:
    """The check that made this finding, to run it again."""
    name = (identity_key or "").removeprefix(CHECK).split(":", 1)[0] if (identity_key or "").startswith(CHECK) else ""
    return name if _SCRIPT.fullmatch(name) else None
