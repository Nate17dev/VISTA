"""FIRST Exploit Prediction Scoring System (EPSS) scores.

EPSS estimates, for every published CVE, the probability that it will be
exploited in the wild in the next 30 days (0-1), plus its percentile among
all scored CVEs. The scores are published daily as one public file (no key,
no account). VISTA downloads it into its own folder on operator request and
looks up the CVE IDs a scanner already reported on a finding - like the KEV
catalog, it never raises, lowers or invents a finding.

The whole file is downloaded rather than queried per CVE, so the CVE IDs
found on the operator's hosts never leave the machine.

Storage: the CSV (~430k rows) is turned into a small indexed SQLite file of
its own under VISTA_HOME/tools/intel - separate from VISTA's main database,
so no schema migration is involved, and lookups do not hold the whole table
in memory. It is built next to the live file and swapped in atomically.

Network and parsing are kept apart (`fetch` vs. `parse`/`write`) so tests
can exercise validation and lookups without reaching the network.
"""
from __future__ import annotations

import csv
import gzip
import io
import re
import sqlite3
import threading
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from .. import config as app_config

EPSS_URL = "https://epss.empiricalsecurity.com/epss_scores-current.csv.gz"
FETCH_TIMEOUT = 60
MAX_BYTES = 40 * 1024 * 1024          # compressed download
MAX_UNCOMPRESSED = 200 * 1024 * 1024  # guards against a decompression bomb
MIN_ROWS = 1000
STALE_AFTER_DAYS = 7
HIGH = 0.5     # >= 50% chance of exploitation in 30 days
ELEVATED = 0.1  # >= 10%

_CVE = re.compile(r"^CVE-\d{4}-\d{4,}$")
_META = re.compile(r"(\w+):([^,]+)")
_lock = threading.Lock()


class FetchError(RuntimeError):
    pass


def home() -> Path:
    return app_config.VISTA_HOME / "tools" / "intel"


def path() -> Path:
    return home() / "epss_scores.sqlite3"


def fetch() -> bytes:
    """Downloads the current gzipped scores file. Raises FetchError on any
    network or HTTP problem; never returns a partial or oversized body."""
    req = urllib.request.Request(EPSS_URL, headers={"User-Agent": "VISTA-Security-Platform"})
    try:
        with urllib.request.urlopen(req, timeout=FETCH_TIMEOUT) as resp:
            if resp.status != 200:
                raise FetchError(f"the EPSS server returned HTTP {resp.status}")
            raw = resp.read(MAX_BYTES + 1)
    except urllib.error.URLError as exc:
        raise FetchError(f"could not reach the EPSS server: {exc.reason}") from None
    except TimeoutError:
        raise FetchError(f"timed out after {FETCH_TIMEOUT}s reaching the EPSS server") from None
    if len(raw) > MAX_BYTES:
        raise FetchError("the EPSS response was larger than expected; refusing it")
    return raw


def _decompress(raw: bytes) -> str:
    if raw[:2] == b"\x1f\x8b":
        try:
            with gzip.GzipFile(fileobj=io.BytesIO(raw)) as gz:
                data = gz.read(MAX_UNCOMPRESSED + 1)
        except (OSError, EOFError) as exc:
            raise ValueError(f"not a valid gzip file: {exc}") from None
        if len(data) > MAX_UNCOMPRESSED:
            raise ValueError("the EPSS file is larger than expected uncompressed; refusing it")
    else:
        data = raw
    try:
        return data.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise ValueError(f"not UTF-8 text: {exc}") from None


def parse(raw: bytes) -> dict:
    """Validates the file and returns {"model_version", "score_date", "rows"}
    where rows are (cve, epss, percentile). Raises ValueError if it does not
    look like the EPSS scores file - never stored or trusted past this point."""
    text = _decompress(raw)
    lines = text.splitlines()
    meta: dict[str, str] = {}
    if lines and lines[0].startswith("#"):
        meta = {k: v.strip() for k, v in _META.findall(lines[0][1:])}
        lines = lines[1:]
    reader = csv.reader(lines)
    header = next(reader, None)
    if not header or [h.strip().lower() for h in header[:3]] != ["cve", "epss", "percentile"]:
        raise ValueError("does not look like the EPSS scores file (expected columns cve,epss,percentile)")
    rows = []
    for rec in reader:
        if len(rec) < 3:
            continue
        cve = rec[0].strip().upper()
        if not _CVE.match(cve):
            raise ValueError(f"unexpected CVE identifier {rec[0][:40]!r}")
        try:
            score, pct = float(rec[1]), float(rec[2])
        except ValueError:
            raise ValueError(f"non-numeric score for {cve}") from None
        if not (0.0 <= score <= 1.0 and 0.0 <= pct <= 1.0):
            raise ValueError(f"score out of range for {cve}")
        rows.append((cve, score, pct))
    if len(rows) < MIN_ROWS:
        raise ValueError(f"only {len(rows)} scores - too few to be the EPSS file")
    return {"model_version": meta.get("model_version"), "score_date": meta.get("score_date"), "rows": rows}


def write(raw: bytes) -> dict:
    """Validates and atomically replaces the stored scores. Returns
    {"model_version", "score_date", "count"}; raises ValueError and leaves the
    stored scores untouched on a bad payload."""
    data = parse(raw)
    folder = home()
    folder.mkdir(parents=True, exist_ok=True)
    tmp = folder / "epss_scores.sqlite3.tmp"
    tmp.unlink(missing_ok=True)
    con = sqlite3.connect(tmp)
    try:
        con.execute("CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT)")
        con.execute("CREATE TABLE scores (cve TEXT PRIMARY KEY, epss REAL NOT NULL, percentile REAL NOT NULL) WITHOUT ROWID")
        con.executemany("INSERT OR REPLACE INTO scores VALUES (?, ?, ?)", data["rows"])
        con.executemany("INSERT INTO meta VALUES (?, ?)", [
            ("model_version", data["model_version"] or ""),
            ("score_date", data["score_date"] or ""),
            ("downloaded_at", datetime.now(timezone.utc).isoformat()),
        ])
        con.commit()
    finally:
        con.close()
    with _lock:
        tmp.replace(path())
    return {"model_version": data["model_version"], "score_date": data["score_date"], "count": len(data["rows"])}


def _connect() -> sqlite3.Connection | None:
    p = path()
    if not p.exists():
        return None
    try:
        con = sqlite3.connect(f"file:{p.as_posix()}?mode=ro", uri=True)
        con.execute("SELECT 1 FROM scores LIMIT 1")
        return con
    except sqlite3.Error:
        return None


def scores(cve_ids) -> list[dict]:
    """EPSS scores for the CVE IDs a finding already carries, highest first,
    duplicates removed. [] when the scores are not downloaded or none match."""
    wanted = []
    for c in cve_ids or []:
        if isinstance(c, str):
            c = c.strip().upper()
            if _CVE.match(c) and c not in wanted:
                wanted.append(c)
    if not wanted:
        return []
    with _lock:
        con = _connect()
        if con is None:
            return []
        try:
            marks = ",".join("?" * len(wanted))
            found = con.execute(f"SELECT cve, epss, percentile FROM scores WHERE cve IN ({marks})", wanted).fetchall()
        except sqlite3.Error:
            return []
        finally:
            con.close()
    out = [{"cve_id": c, "epss": e, "percentile": p} for c, e, p in found]
    return sorted(out, key=lambda s: (-s["epss"], s["cve_id"]))


def best(cve_ids) -> dict | None:
    """The highest EPSS score among a finding's CVEs, or None."""
    hits = scores(cve_ids)
    return hits[0] if hits else None


def status() -> dict:
    p = path()
    empty = {"available": False, "count": 0, "model_version": None, "score_date": None,
             "age_days": None, "stale": True, "path": str(p)}
    with _lock:
        con = _connect()
        if con is None:
            return empty
        try:
            meta = dict(con.execute("SELECT key, value FROM meta").fetchall())
            count = con.execute("SELECT COUNT(*) FROM scores").fetchone()[0]
        except sqlite3.Error:
            return empty
        finally:
            con.close()
    score_date = meta.get("score_date") or None
    age_days = None
    if score_date:
        try:
            age_days = (datetime.now(timezone.utc) - datetime.fromisoformat(score_date.replace("Z", "+00:00"))).days
        except ValueError:
            age_days = None
    return {"available": True, "count": count, "model_version": meta.get("model_version") or None,
            "score_date": score_date, "age_days": age_days,
            "stale": age_days is None or age_days > STALE_AFTER_DAYS, "path": str(p)}
