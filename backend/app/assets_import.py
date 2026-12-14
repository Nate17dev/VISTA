"""Importing assets from a CSV file or an nmap XML report.

Imported hosts are registered *unauthorized*: permission to scan is a
person's record for each host (who authorized it and the reference), so it
is never taken from a file. Hosts that are already registered are skipped,
never overwritten. Every host goes through the same target validation as a
host typed into the console.

CSV: a header row with `host` (or `address`/`ip`/`hostname`) and optionally
`name`, `environment`, `owner`, `os`. An nmap XML report (-oX): every host
nmap reported as up, by address, named after its first hostname. nmap's OS
guess is not copied: VISTA shows OS guesses from its own reconnaissance,
labelled as nmap's, and an imported guess would lose that provenance.
"""
import csv
import io
import xml.etree.ElementTree as ET

from .security import InvalidTarget, normalize_target

MAX_BYTES = 2 * 1024 * 1024
MAX_ROWS = 2000
ENVIRONMENTS = {"production", "staging", "lab"}
HOST_COLUMNS = ("host", "address", "ip", "hostname", "target")


class ImportError_(ValueError):
    """The file as a whole cannot be read."""


def _clean(value, limit: int) -> str | None:
    if not isinstance(value, str):
        return None
    value = value.strip()
    return value[:limit] or None


def parse_csv(content: str, default_env: str) -> tuple[list[dict], list[dict]]:
    """Returns (rows, problems). A row is {host, name, environment, owner, os, line}."""
    reader = csv.DictReader(io.StringIO(content.lstrip("﻿")))
    if not reader.fieldnames:
        raise ImportError_("the CSV file has no header row")
    columns = {f.strip().lower(): f for f in reader.fieldnames if f}
    host_col = next((columns[c] for c in HOST_COLUMNS if c in columns), None)
    if not host_col:
        raise ImportError_(f"the CSV needs a host column (one of: {', '.join(HOST_COLUMNS)})")
    rows, problems = [], []
    for n, raw in enumerate(reader, start=1):
        i = reader.line_num   # the file's own line number, so blank lines don't shift it
        if n > MAX_ROWS:
            problems.append({"line": i, "host": None, "reason": f"only the first {MAX_ROWS} rows are read"})
            break
        get = lambda name: raw.get(columns[name]) if name in columns else None  # noqa: E731
        host = (raw.get(host_col) or "").strip()
        if not host:
            continue   # blank lines are not problems
        env = (_clean(get("environment"), 20) or default_env).lower()
        if env not in ENVIRONMENTS:
            problems.append({"line": i, "host": host, "reason": f"environment must be one of {sorted(ENVIRONMENTS)}"})
            continue
        rows.append({"line": i, "host": host, "name": _clean(get("name"), 120), "environment": env,
                     "owner": _clean(get("owner"), 120), "os": _clean(get("os"), 120)})
    return rows, problems


def parse_nmap(content: str, default_env: str) -> tuple[list[dict], list[dict]]:
    prolog = content.split("<nmaprun", 1)[0]
    # nmap writes a plain <!DOCTYPE nmaprun>; an internal subset or any entity is refused (no entity expansion)
    if "<!ENTITY" in content or ("<!DOCTYPE" in prolog and "[" in prolog):
        raise ImportError_("the XML declares entities, which VISTA does not read")
    start = content.find("<nmaprun")
    if start < 0:
        raise ImportError_("this is not an nmap XML report (no <nmaprun> element); use nmap -oX")
    try:
        root = ET.fromstring(content[start:])
    except ET.ParseError as exc:
        raise ImportError_(f"the nmap XML could not be read: {exc}") from None
    rows, problems = [], []
    for host in root.iter("host"):
        status = host.find("status")
        if status is not None and status.get("state") != "up":
            continue
        address = next((a.get("addr") for a in host.findall("address") if a.get("addrtype") in ("ipv4", "ipv6")), None)
        if not address:
            continue
        name_el = host.find("hostnames/hostname")
        rows.append({"line": None, "host": address, "name": _clean(name_el.get("name") if name_el is not None else None, 120),
                     "environment": default_env, "owner": None, "os": None})
        if len(rows) >= MAX_ROWS:
            problems.append({"line": None, "host": None, "reason": f"only the first {MAX_ROWS} hosts are read"})
            break
    return rows, problems


def plan(content: str, fmt: str, default_env: str, existing: set[str]) -> dict:
    """What an import would do, without changing anything."""
    if not isinstance(content, str) or not content.strip():
        raise ImportError_("the file is empty")
    if len(content.encode("utf-8")) > MAX_BYTES:
        raise ImportError_("the file is larger than 2 MB")
    if default_env not in ENVIRONMENTS:
        raise ImportError_(f"environment must be one of {sorted(ENVIRONMENTS)}")
    if fmt == "csv":
        rows, problems = parse_csv(content, default_env)
    elif fmt == "nmap":
        rows, problems = parse_nmap(content, default_env)
    else:
        raise ImportError_("format must be csv or nmap")
    new, skipped, seen = [], [], set()
    for row in rows:
        try:
            host = normalize_target(row["host"])
        except InvalidTarget as exc:
            problems.append({"line": row["line"], "host": row["host"], "reason": str(exc)})
            continue
        if host in existing:
            skipped.append({"line": row["line"], "host": host, "reason": "already registered"})
            continue
        if host in seen:
            skipped.append({"line": row["line"], "host": host, "reason": "listed twice in the file"})
            continue
        seen.add(host)
        new.append({**row, "host": host, "name": row["name"] or host})
    return {"new": new, "skipped": skipped, "problems": problems}
