"""Cross-scanner correlation within one scan.

Two findings are the same issue only when different scanners report exactly
the same set of CVEs on the same port. Titles are never compared: scanners
word them differently, and a wrong match would hide a real issue. No finding
is removed or changed apart from `sources`, so each scanner's own evidence
stays available.
"""
import json


def _key(finding):
    try:
        cves = json.loads(finding.cve_ids) if finding.cve_ids else []
    except ValueError:
        return None
    if not cves or finding.port is None:
        return None
    return finding.port, frozenset(c.upper() for c in cves)


def group(findings) -> list[list]:
    """Findings grouped by issue. One scanner's own findings never merge with
    each other: a group with a single scanner is split back up."""
    keyed, groups = {}, []
    for f in findings:
        key = _key(f)
        if key is None:
            groups.append([f])
        else:
            keyed.setdefault(key, []).append(f)
    for members in keyed.values():
        if len({f.scanner for f in members}) > 1:
            groups.append(members)
        else:
            groups.extend([f] for f in members)
    return groups


def apply(findings) -> list[list]:
    """Records on each finding every scanner that reported its issue (its own
    scanner first) and returns the groups."""
    groups = group(findings)
    for members in groups:
        scanners = {f.scanner for f in members}
        if len(scanners) > 1:
            for f in members:
                f.sources = ",".join([f.scanner, *sorted(scanners - {f.scanner})])
    return groups
