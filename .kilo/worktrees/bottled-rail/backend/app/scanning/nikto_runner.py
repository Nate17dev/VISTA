import csv
import io
import re

from .process import run_tool


def run_nikto(target: str, nikto_path: str = "nikto", scan_id: str | None = None) -> list[dict]:
    """Runs nikto against target with CSV output.

    Nikto 2.1.x's CSV "ip" column is unreliable - it sometimes contains the
    port or a mangled value instead of the IP. We never trust that column
    for the port; instead we parse the port out of the "id"/description
    field via regex, which is what actually carries the accurate port info.
    """
    stdout = run_tool([nikto_path, "-h", target, "-Format", "csv", "-output", "-"], target, timeout=600, scan_id=scan_id)

    findings = []
    reader = csv.reader(io.StringIO(stdout))
    port_re = re.compile(r":(\d{2,5})\b")
    for row in reader:
        if len(row) < 6:
            continue
        _host, _ip_col_unreliable, port_col, description = row[0], row[1], row[2], row[5] if len(row) > 5 else ""
        port = None
        if port_col.strip().isdigit():
            port = int(port_col.strip())
        else:
            m = port_re.search(description)
            if m:
                port = int(m.group(1))

        findings.append({
            "identity_key": f"nikto:{description[:80]}",
            "title": description[:120] or "Nikto finding",
            "severity": "info",
            "port": port,
            "source": "nikto",
            "description": description,
        })
    return findings
