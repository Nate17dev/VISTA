"""nmap: service discovery. Open ports are reported as the scan's open-port
count; network-exposed remote-access and database services become findings."""
import re

from .base import ParsedFinding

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


def build_command(nmap_path: str, host: str) -> list[str]:
    """`host` has already passed target validation (a bare host or IP)."""
    return [nmap_path, "-sV", "-Pn", host]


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
