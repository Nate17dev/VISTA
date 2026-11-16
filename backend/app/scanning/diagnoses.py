"""Generates a human-readable diagnosis + remediation per finding.

Uses severity- and category-specific templates rather than one generic
fallback sentence, so findings that don't match a specific rule still get
varied, useful text instead of all reading identically.
"""

_TEMPLATES = {
    "missing-header": {
        "diagnosis": "The {port} service does not set the {detail} header, leaving responses without a browser-enforced protection that other services on this host do set.",
        "remediation": "Add the {detail} header at the web server or application layer and re-run the scan to confirm it is present on every route.",
    },
    "exposure": {
        "diagnosis": "Port {port} exposes {detail} directly to the network, which is a common initial-access target if credentials are weak or the service is unpatched.",
        "remediation": "Restrict access to this port via firewall rules or a VPN, enforce strong authentication, and confirm the service is on its latest patch level.",
    },
    "default_high": {
        "diagnosis": "This is a high-severity issue on port {port} that could allow significant impact if exploited; it was flagged by {sources}.",
        "remediation": "Prioritize this finding for immediate remediation and validate the fix with a follow-up scan.",
    },
    "default_medium": {
        "diagnosis": "This medium-severity issue on port {port} was identified by {sources} and represents a real but more limited risk.",
        "remediation": "Schedule remediation in the current cycle and re-scan to verify.",
    },
    "default_low": {
        "diagnosis": "This lower-severity observation on port {port} from {sources} is worth tracking even though exploitability is limited on its own.",
        "remediation": "Address when convenient; consider whether it compounds with other findings on the same host.",
    },
    "default_info": {
        "diagnosis": "{sources} reported this as informational context about port {port} rather than a direct vulnerability.",
        "remediation": "No immediate action required; use this to inform the overall risk picture for the host.",
    },
}


def generate_diagnosis(finding: dict) -> dict:
    title = finding.get("title", "")
    sources = "/".join(finding.get("sources", [])) or finding.get("source", "the scanner")
    port = finding.get("port") or "an unspecified"
    severity = finding.get("severity", "info").lower()

    if title.startswith("missing-header:") or "header" in title.lower():
        key = "missing-header"
        detail = title.split(":")[-1] if ":" in title else title
    elif "exposure" in title.lower():
        key = "exposure"
        detail = title
    else:
        key = f"default_{severity}" if f"default_{severity}" in _TEMPLATES else "default_info"
        detail = title

    tpl = _TEMPLATES[key]
    return {
        "text": tpl["diagnosis"].format(port=port, detail=detail, sources=sources),
        "remediation": tpl["remediation"].format(port=port, detail=detail, sources=sources),
    }
