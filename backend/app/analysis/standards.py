"""Which entries of OWASP Top 10:2025 and PCI DSS v4.0.1 a finding belongs to.

OWASP publishes, for each category, the weakness types (CWEs) in it. A finding
whose scanner reported one of those is linked by that list. Some findings are
linked by what they are, because no CWE is reported: a package with a known
flaw, an unsafe setting, weak encryption, a service that is open to the network.

PCI DSS publishes no such list. Those links are VISTA's reading, kept to the
few requirements a scanner result can speak to. None of this is a compliance
result: a scan sees part of what a standard asks, and "none found" is not a pass.

OWASP lists: https://top10.owasp.org/2025 (read 2026-12-29).
"""
import re

OWASP_NAME, PCI_NAME = "OWASP Top 10:2025", "PCI DSS v4.0.1"

OWASP = {
    "A01": ("Broken Access Control", "A01_2025-Broken_Access_Control",
            (22, 23, 36, 59, 61, 65, 200, 201, 219, 276, 281, 282, 283, 284, 285, 352, 359, 377, 379, 402, 424, 425, 441, 497, 538,
             540, 548, 552, 566, 601, 615, 639, 668, 732, 749, 862, 863, 918, 922, 1275)),
    "A02": ("Security Misconfiguration", "A02_2025-Security_Misconfiguration",
            (5, 11, 13, 15, 16, 260, 315, 489, 526, 547, 611, 614, 776, 942, 1004, 1174)),
    "A03": ("Software Supply Chain Failures", "A03_2025-Software_Supply_Chain_Failures", (447, 1035, 1104, 1329, 1357, 1395)),
    "A04": ("Cryptographic Failures", "A04_2025-Cryptographic_Failures",
            (261, 296, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330, 331, 332, 334, 335, 336, 337, 338, 340, 342, 347,
             523, 757, 759, 760, 780, 916, 1240, 1241)),
    "A05": ("Injection", "A05_2025-Injection",
            (20, 74, 76, 77, 78, 79, 80, 83, 86, 88, 89, 90, 91, 93, 94, 95, 96, 97, 98, 99, 103, 104, 112, 113, 114, 115, 116, 129,
             159, 470, 493, 500, 564, 610, 643, 644, 917)),
    "A06": ("Insecure Design", "A06_2025-Insecure_Design",
            (73, 183, 256, 266, 269, 286, 311, 312, 313, 316, 362, 382, 419, 434, 436, 444, 451, 454, 472, 501, 522, 525, 539, 598,
             602, 628, 642, 646, 653, 656, 657, 676, 693, 799, 807, 841, 1021, 1022, 1125)),
    "A07": ("Authentication Failures", "A07_2025-Authentication_Failures",
            (258, 259, 287, 288, 289, 290, 291, 293, 294, 295, 297, 298, 299, 300, 302, 303, 304, 305, 306, 307, 308, 309, 346, 350,
             384, 521, 613, 620, 640, 798, 940, 941, 1390, 1391, 1392, 1393)),
    "A08": ("Software or Data Integrity Failures", "A08_2025-Software_or_Data_Integrity_Failures",
            (345, 353, 426, 427, 494, 502, 506, 509, 565, 784, 829, 830, 915, 926)),
    "A09": ("Security Logging & Alerting Failures", "A09_2025-Security_Logging_and_Alerting_Failures", (117, 221, 223, 532, 778)),
    "A10": ("Mishandling of Exceptional Conditions", "A10_2025-Mishandling_of_Exceptional_Conditions",
            (209, 215, 234, 235, 248, 252, 274, 280, 369, 390, 391, 394, 396, 397, 460, 476, 478, 484, 550, 636, 703, 754, 755, 756)),
}
_BY_CWE: dict[int, list[str]] = {}
for _id, (_, _, _cwes) in OWASP.items():
    for _cwe in _cwes:
        _BY_CWE.setdefault(_cwe, []).append(_id)

PCI = {
    "2.2.2": "Vendor default accounts are changed, removed or disabled",
    "2.2.4": "Only the services and functions that are needed are switched on",
    "2.2.6": "Security settings are configured to prevent misuse",
    "2.2.7": "Administration over the network is encrypted",
    "4.2.1": "Card numbers are strongly encrypted on open, public networks",
    "6.2.4": "Your own software is built to prevent common attacks",
    "6.3.3": "Known flaws are patched; critical ones within one month",
}
_DEFAULT_LOGIN = {1392, 1393}
_CLEAR_TEXT_ADMIN = {"telnet", "vnc", "rsh", "rlogin", "rexec"}
# Reported without a weakness type, or with one that was withdrawn, but the same problem other scanners give this type.
_SAME_AS = [
    (re.compile(r"\bsecurity header missing\b", re.I), 693),
    (re.compile(r"\baccess-control-allow-origin header: \\?\*|^cross-domain misconfiguration$", re.I), 942),
    (re.compile(r"\bexposed \.(git|svn|hg|env)\b", re.I), 538),
]
# In A01, but something left readable rather than an attack on how the software checks access.
_LEFT_READABLE = {200, 201, 219, 497, 538, 540, 548, 552, 615}
_OWN_CODE = {"A01", "A04", "A05"}     # the attacks requirement 6.2.4 names: access control, cryptography, injection
ASV_FAILS_AT = 4.0

NOTE = ("OWASP links follow the weakness types OWASP lists for each category. PCI DSS links are VISTA's reading. This is not a "
        "compliance result: a scan sees only part of what these standards ask, and \"none found\" is not a pass.")
RANK = ["critical", "high", "medium", "low", "unclassified"]


def _numbers(cwe_ids) -> set[int]:
    return {int(c[4:]) for c in cwe_ids or [] if isinstance(c, str) and c[:4].upper() == "CWE-" and c[4:].isdigit()}


def links(scanner: str | None, cwe_ids, cve_ids, tags, identity_key: str | None,
          title: str = "") -> tuple[list[str], list[str]]:
    """The OWASP and PCI DSS ids for one finding, in order. Either list may be empty."""
    cwes, tags = _numbers(cwe_ids), set(tags or [])
    if not any(c in _BY_CWE for c in cwes):
        cwes |= {cwe for pattern, cwe in _SAME_AS if pattern.search(title or "")}
    owasp = {o for c in cwes for o in _BY_CWE.get(c, ())}
    pci: set[str] = set()
    exposed = identity_key.split(":")[1].lower() if (identity_key or "").startswith("exposure:") else None
    if "dependency" in tags:
        # The weakness is inside someone else's package; what is wrong here is that the package is outdated.
        owasp, pci = {"A03"}, {"6.3.3"}
    elif "setting" in tags:
        owasp, pci = owasp or {"A02"}, {"2.2.6"}
    elif exposed is not None:
        owasp, pci = owasp or {"A02"}, {"2.2.4"} | ({"2.2.7"} if exposed in _CLEAR_TEXT_ADMIN else set())
    elif scanner == "testssl":
        owasp, pci = owasp or {"A04"}, {"4.2.1"}
    elif cve_ids:
        owasp, pci = owasp | {"A03"}, {"6.3.3"}
    else:
        if any(o in _OWN_CODE for c in cwes - _LEFT_READABLE for o in _BY_CWE.get(c, ())):
            pci.add("6.2.4")
        if "A02" in owasp:
            pci.add("2.2.6")
    if cwes & _DEFAULT_LOGIN:
        pci.add("2.2.2")
    return sorted(owasp), sorted(pci)


def describe(owasp: list[str], pci: list[str]) -> dict:
    return {"owasp": [{"id": f"{o}:2025", "title": OWASP[o][0], "url": f"https://top10.owasp.org/2025/{OWASP[o][1]}/"} for o in owasp],
            "pci": [{"id": p, "title": PCI[p]} for p in pci]}


def for_finding(f: dict) -> dict:
    """From a finding as Finding.to_dict() gives it, plus its identity_key."""
    return describe(*links(f.get("scanner"), f.get("cwe_ids"), f.get("cve_ids"), f.get("tags"), f.get("identity_key"), f.get("title") or ""))


def section(findings: list[dict]) -> dict:
    """The report section. Takes report findings with their `standards`; informational results and false alarms are left out."""
    counted = [f for f in findings if f["severity"] != "info" and (f.get("decision") or {}).get("kind") != "false_alarm"]

    def rows(key: str, every: list[tuple[str, str]]) -> list[dict]:
        out = []
        for ident, title in every:
            hits = [f for f in counted if any(s["id"] == ident for s in f["standards"][key])]
            worst = min((f["severity"] for f in hits), key=lambda s: RANK.index(s) if s in RANK else 9, default=None)
            out.append({"id": ident, "title": title, "findings": len(hits), "worst": worst})
        return out
    linked = sum(bool(f["standards"]["owasp"] or f["standards"]["pci"]) for f in counted)
    return {"note": NOTE, "owasp": rows("owasp", [(f"{o}:2025", t) for o, (t, _, _) in OWASP.items()]),
            "pci": rows("pci", list(PCI.items())), "counted": len(counted), "linked": linked,
            "asv": sum(((f.get("cvss") or {}).get("score") or 0) >= ASV_FAILS_AT for f in counted)}


def footer(s: dict) -> str:
    parts = [f"{s['linked']} of {s['counted']} findings are linked; informational results and false alarms are left out."]
    if s["asv"]:
        parts.append(f"{s['asv']} finding{'s have' if s['asv'] != 1 else ' has'} a CVSS score of 4.0 or more. On a system that faces the "
                     "Internet, that fails the external scan PCI DSS requires (11.3.2).")
    return " ".join(parts)


def text(standards: dict) -> str:
    """One line for a finding: ids and titles."""
    return "; ".join([f"OWASP {o['id']} {o['title']}" for o in standards["owasp"]] + [f"PCI DSS {p['id']} {p['title']}" for p in standards["pci"]])


def table(rows: list[dict]) -> list[list[str]]:
    return [[r["id"], r["title"], str(r["findings"]) if r["findings"] else "None found", (r["worst"] or "-").capitalize()] for r in rows]
