"""CVSS scoring: v3.x base scores (FIRST CVSS v3.1 specification, section 7)
and CVSS 4.0 vector validation.

v3 scores are always computed from the vector here, never taken from a
scanner's or a model's say-so, so a stored vector and score cannot disagree."""
import math
import re

_VECTOR = re.compile(r"^CVSS:3\.[01]/(?P<metrics>(?:[A-Z]{1,2}:[A-Z](?:/|$)){8})$")

_WEIGHTS = {
    "AV": {"N": 0.85, "A": 0.62, "L": 0.55, "P": 0.2},
    "AC": {"L": 0.77, "H": 0.44},
    "UI": {"N": 0.85, "R": 0.62},
    "C": {"H": 0.56, "L": 0.22, "N": 0.0},
    "I": {"H": 0.56, "L": 0.22, "N": 0.0},
    "A": {"H": 0.56, "L": 0.22, "N": 0.0},
}
_PR = {"U": {"N": 0.85, "L": 0.62, "H": 0.27}, "C": {"N": 0.85, "L": 0.68, "H": 0.5}}
_REQUIRED = ("AV", "AC", "PR", "UI", "S", "C", "I", "A")


class InvalidVector(ValueError):
    pass


def _roundup(value: float) -> float:
    """The spec's Roundup: smallest one-decimal number >= value, computed on
    integers to avoid floating point surprises."""
    as_int = round(value * 100000)
    if as_int % 10000 == 0:
        return as_int / 100000.0
    return (math.floor(as_int / 10000) + 1) / 10.0


def parse_vector(vector: str) -> dict[str, str]:
    if not isinstance(vector, str):
        raise InvalidVector("vector must be a string")
    vector = vector.strip()
    match = _VECTOR.match(vector)
    if not match:
        raise InvalidVector("not a CVSS:3.x base vector")
    metrics = dict(part.split(":") for part in match.group("metrics").rstrip("/").split("/"))
    if set(metrics) != set(_REQUIRED):
        raise InvalidVector("vector must contain exactly the eight base metrics")
    if metrics["S"] not in ("U", "C") or metrics["PR"] not in _PR["U"]:
        raise InvalidVector("invalid scope or privileges value")
    for key, table in _WEIGHTS.items():
        if metrics[key] not in table:
            raise InvalidVector(f"invalid value for {key}")
    return metrics


def base_score(vector: str) -> float:
    m = parse_vector(vector)
    changed = m["S"] == "C"
    iss = 1 - (1 - _WEIGHTS["C"][m["C"]]) * (1 - _WEIGHTS["I"][m["I"]]) * (1 - _WEIGHTS["A"][m["A"]])
    impact = 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 if changed else 6.42 * iss
    exploitability = 8.22 * _WEIGHTS["AV"][m["AV"]] * _WEIGHTS["AC"][m["AC"]] * _PR[m["S"]][m["PR"]] * _WEIGHTS["UI"][m["UI"]]
    if impact <= 0:
        return 0.0
    raw = 1.08 * (impact + exploitability) if changed else impact + exploitability
    return _roundup(min(raw, 10))


def normalize_vector(vector: str) -> str:
    """Canonical metric order, so equal vectors compare equal."""
    metrics = parse_vector(vector)
    version = vector.strip()[:8]
    return version + "/" + "/".join(f"{k}:{metrics[k]}" for k in _REQUIRED)


def severity_band(score: float | None) -> str | None:
    if score is None:
        return None
    if score == 0:
        return "none"
    if score < 4:
        return "low"
    if score < 7:
        return "medium"
    if score < 9:
        return "high"
    return "critical"


# ── CVSS 4.0 (vector validation only) ────────────────────────────────
# VISTA validates 4.0 vectors but does not recompute 4.0 scores (that needs
# the specification's MacroVector lookup tables). A 4.0 score is therefore
# kept exactly as the scanner reported it and marked as not recomputed.
_V4_BASE = {
    "AV": "NALP", "AC": "LH", "AT": "NP", "PR": "NLH", "UI": "NPA",
    "VC": "HLN", "VI": "HLN", "VA": "HLN", "SC": "HLN", "SI": "HLN", "SA": "HLN",
}
_V4_OPTIONAL = {
    "E": "XAPU", "CR": "XHML", "IR": "XHML", "AR": "XHML",
    "MAV": "XNALP", "MAC": "XLH", "MAT": "XNP", "MPR": "XNLH", "MUI": "XNPA",
    "MVC": "XHLN", "MVI": "XHLN", "MVA": "XHLN", "MSC": "XHLN", "MSI": "XSHLN", "MSA": "XSHLN",
    "S": "XNP", "AU": "XNY", "R": "XAUI", "V": "XDC", "RE": "XLMH", "U": ("X", "Clear", "Green", "Amber", "Red"),
}


def parse_vector_v4(vector: str) -> dict[str, str]:
    if not isinstance(vector, str) or not vector.strip().startswith("CVSS:4.0/"):
        raise InvalidVector("not a CVSS:4.0 vector")
    metrics: dict[str, str] = {}
    for part in vector.strip()[len("CVSS:4.0/"):].split("/"):
        if ":" not in part:
            raise InvalidVector("malformed CVSS 4.0 metric")
        key, value = part.split(":", 1)
        allowed = _V4_BASE.get(key) or _V4_OPTIONAL.get(key)
        if allowed is None or key in metrics:
            raise InvalidVector(f"unknown or repeated CVSS 4.0 metric {key}")
        if value not in (allowed if isinstance(allowed, tuple) else tuple(allowed)):
            raise InvalidVector(f"invalid value for {key}")
        metrics[key] = value
    if set(_V4_BASE) - set(metrics):
        raise InvalidVector("CVSS 4.0 vector is missing base metrics")
    return metrics


def version_of(vector: str | None) -> str | None:
    if not isinstance(vector, str):
        return None
    m = re.match(r"^CVSS:(3\.0|3\.1|4\.0)/", vector.strip())
    return m.group(1) if m else None


def assess(vector, reported_score) -> dict:
    """Turns whatever a scanner reported into a stored CVSS record.

    Returns {"version", "vector", "score", "verified", "note"}; every value
    is None when nothing usable was reported. Never derives a score from a
    severity label."""
    empty = {"version": None, "vector": None, "score": None, "verified": False, "note": None}
    reported = None
    if isinstance(reported_score, (int, float)) and not isinstance(reported_score, bool) and 0 <= reported_score <= 10:
        reported = round(float(reported_score), 1)
    version = version_of(vector)
    if version in ("3.0", "3.1"):
        try:
            normalized = normalize_vector(vector)
        except InvalidVector:
            return {**empty, "note": "the scanner reported an invalid CVSS vector"}
        computed = base_score(normalized)
        note = None
        if reported is not None and abs(reported - computed) > 0.05:
            note = f"scanner reported {reported}; recomputed from the vector as {computed}"
        return {"version": version, "vector": normalized, "score": computed, "verified": True, "note": note}
    if version == "4.0":
        try:
            parse_vector_v4(vector)
        except InvalidVector:
            return {**empty, "note": "the scanner reported an invalid CVSS 4.0 vector"}
        return {"version": "4.0", "vector": vector.strip(), "score": reported, "verified": False,
                "note": "CVSS 4.0 vector validated; score as reported by the scanner (not recomputed)"}
    if reported is not None:
        return {**empty, "score": reported, "note": "score reported without a vector; version unknown, not verified"}
    return empty
