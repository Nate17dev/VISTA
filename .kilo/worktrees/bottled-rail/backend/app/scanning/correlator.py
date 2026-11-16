"""Merges findings from nmap/nuclei/nikto that describe the same underlying
issue (e.g. Nikto and Nuclei both flagging a missing X-Frame-Options header
on the same port become one correlated finding with both sources listed)."""
import re

_HEADER_RE = re.compile(r"(x-frame-options|x-content-type-options|strict-transport-security|content-security-policy)", re.I)


def _normalize_topic(title: str, description: str) -> str | None:
    combined = f"{title} {description}"
    m = _HEADER_RE.search(combined)
    if m:
        return f"missing-header:{m.group(1).lower()}"
    return None


def correlate(raw_findings: list[dict]) -> list[dict]:
    """raw_findings: list of dicts with keys identity_key, title, severity,
    port, source, description. Returns merged findings with `sources` set
    to a list and duplicate identity_keys collapsed."""
    by_key: dict[str, dict] = {}
    topic_index: dict[tuple, str] = {}  # (topic, port) -> identity_key

    for f in raw_findings:
        topic = _normalize_topic(f.get("title", ""), f.get("description", ""))
        merge_key = f["identity_key"]

        if topic:
            topic_port = (topic, f.get("port"))
            if topic_port in topic_index:
                merge_key = topic_index[topic_port]
            else:
                topic_index[topic_port] = merge_key

        if merge_key in by_key:
            existing = by_key[merge_key]
            if f["source"] not in existing["sources"]:
                existing["sources"].append(f["source"])
            if len(f.get("description", "")) > len(existing.get("description", "")):
                existing["description"] = f["description"]
        else:
            entry = dict(f)
            entry["sources"] = [f["source"]]
            by_key[merge_key] = entry

    return list(by_key.values())


# Nmap open ports that represent a network-exposed remote-access service and
# should always surface as a finding, even with no CVE/nuclei match.
def service_exposure_findings(nmap_results: list[dict]) -> list[dict]:
    from .nmap_runner import SERVICE_EXPOSURE_ALIASES

    findings = []
    for r in nmap_results:
        service = r.get("service", "")
        if service in SERVICE_EXPOSURE_ALIASES:
            findings.append({
                "identity_key": f"exposure:{service}:{r['port']}",
                "title": SERVICE_EXPOSURE_ALIASES[service],
                "severity": "medium",
                "port": r["port"],
                "source": "nmap",
                "description": f"Port {r['port']} exposes {service} ({r.get('product', '')}).",
            })
    return findings
