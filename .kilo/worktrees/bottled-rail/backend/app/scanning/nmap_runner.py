import re

from .process import run_tool


def run_nmap(target: str, nmap_path: str = "nmap", scan_id: str | None = None) -> list[dict]:
    """Runs nmap -sV against target, returns list of {port, service, product}.

    Falls back to an empty list (rather than raising) if nmap is unavailable
    or the scan fails, so the rest of the pipeline can still proceed.
    """
    stdout = run_tool([nmap_path, "-sV", "-Pn", target], target, timeout=300, scan_id=scan_id)

    results = []
    # Example line: "3389/tcp open  ms-wbt-server Microsoft Terminal Services"
    line_re = re.compile(r"^(\d+)/(tcp|udp)\s+open\s+(\S+)\s*(.*)$")
    for line in stdout.splitlines():
        m = line_re.match(line.strip())
        if m:
            port, proto, service, product = m.groups()
            results.append({
                "port": int(port),
                "protocol": proto,
                "service": service,
                "product": product.strip(),
            })
    return results


# Services that represent a network-exposed remote-access surface even though
# their Nmap-reported service name isn't self-evidently "remote access"
# (e.g. RDP shows up as ms-wbt-server, not "rdp").
SERVICE_EXPOSURE_ALIASES = {
    "ms-wbt-server": "RDP (Remote Desktop Protocol) exposure",
    "vnc": "VNC remote access exposure",
    "telnet": "Telnet cleartext remote access exposure",
    "ms-sql-s": "MSSQL database exposure",
    "mysql": "MySQL database exposure",
}
