"""FIRST EPSS scores: parsing/validation, storage and lookups, the update
workflow, its API, and enrichment of findings and reports. No real network
call anywhere here - `epss.fetch` is monkeypatched wherever a download
would happen."""
import csv
import gzip
import io
import json
import threading
import time

import pytest

from app.models import db
from app.ops import epss, intel

from conftest import start_scan, wait_for_scan
from test_vaoc import fake_detect  # noqa: F401 - reused fixture: no real tool probing in /api/ops/status

FILLER = [(f"CVE-2020-{10000 + i}", 0.001, 0.05) for i in range(epss.MIN_ROWS)]
NAMED = [("CVE-2021-41773", 0.94358, 0.99954), ("CVE-2023-99999", 0.12, 0.93), ("CVE-2019-0001", 0.004, 0.41)]


def sample_bytes(score_date: str = "2026-12-14T12:00:20Z", rows=None, compress=True, header="cve,epss,percentile") -> bytes:
    lines = [f"#model_version:v2026.06.15,score_date:{score_date}", header]
    lines += [f"{c},{e},{p}" for c, e, p in (rows if rows is not None else NAMED + FILLER)]
    raw = ("\n".join(lines) + "\n").encode("utf-8")
    return gzip.compress(raw) if compress else raw


@pytest.fixture(autouse=True)
def clean_epss():
    yield
    epss.path().unlink(missing_ok=True)


def _wait_idle():
    for _ in range(200):
        if not intel.is_running("first_epss"):
            return
        time.sleep(0.05)


# ── parsing / validation ───────────────────────────────────────────────

def test_parse_reads_metadata_and_rows_gzipped_or_plain():
    for compress in (True, False):
        data = epss.parse(sample_bytes(compress=compress))
        assert data["model_version"] == "v2026.06.15"
        assert data["score_date"] == "2026-12-14T12:00:20Z"
        assert ("CVE-2021-41773", 0.94358, 0.99954) in data["rows"]


@pytest.mark.parametrize("payload", [
    b"not gzip, not csv",
    gzip.compress(b"\x00\xff\xfe broken"),
    b"\x1f\x8b truncated gzip",
])
def test_parse_rejects_garbage(payload):
    with pytest.raises(ValueError):
        epss.parse(payload)


def test_parse_rejects_wrong_columns_bad_values_and_too_few_rows():
    with pytest.raises(ValueError, match="columns"):
        epss.parse(sample_bytes(header="id,score,pct"))
    with pytest.raises(ValueError, match="out of range"):
        epss.parse(sample_bytes(rows=[("CVE-2021-1234", 1.5, 0.2)] + FILLER))
    with pytest.raises(ValueError, match="non-numeric"):
        epss.parse(sample_bytes(rows=[("CVE-2021-1234", "high", 0.2)] + FILLER))
    with pytest.raises(ValueError, match="CVE identifier"):
        epss.parse(sample_bytes(rows=[("'; DROP TABLE x;--", 0.1, 0.2)] + FILLER))
    with pytest.raises(ValueError, match="too few"):
        epss.parse(sample_bytes(rows=NAMED))


# ── storage and lookups ──────────────────────────────────────────────

def test_status_before_and_after_download_and_when_stale():
    assert epss.status()["available"] is False
    info = epss.write(sample_bytes())
    assert info["count"] == len(NAMED) + len(FILLER)
    s = epss.status()
    assert s["available"] is True and s["count"] == info["count"] and s["model_version"] == "v2026.06.15"
    epss.write(sample_bytes(score_date="2020-01-01T00:00:00Z"))
    assert epss.status()["stale"] is True


def test_lookups_are_case_insensitive_deduped_and_highest_first():
    epss.write(sample_bytes())
    hits = epss.scores(["cve-2019-0001", "CVE-2021-41773", "CVE-2021-41773", "CVE-2099-0001", None, 42, "junk"])
    assert [h["cve_id"] for h in hits] == ["CVE-2021-41773", "CVE-2019-0001"]
    assert epss.best(["CVE-2023-99999", "CVE-2019-0001"]) == {"cve_id": "CVE-2023-99999", "epss": 0.12, "percentile": 0.93}
    assert epss.best([]) is None and epss.scores(None) == []


def test_nothing_matches_when_scores_are_not_downloaded():
    assert epss.scores(["CVE-2021-41773"]) == [] and epss.best(["CVE-2021-41773"]) is None


def test_a_bad_payload_leaves_the_stored_scores_untouched():
    epss.write(sample_bytes())
    with pytest.raises(ValueError):
        epss.write(b"nope")
    assert epss.best(["CVE-2021-41773"])["epss"] == 0.94358
    assert not (epss.home() / "epss_scores.sqlite3.tmp").exists()


# ── update workflow ──────────────────────────────────────────────────

def test_start_epss_update_records_success_and_failure(app, monkeypatch):
    monkeypatch.setattr(epss, "fetch", lambda: sample_bytes())
    rid = intel.start_epss_update(app, "analyst")
    assert rid is not None
    _wait_idle()
    db.session.expire_all()
    row = intel.history("first_epss")[0]
    assert row["id"] == rid and row["state"] == "succeeded"
    assert "2026-12-14" in row["message"] and f"{len(NAMED) + len(FILLER):,} CVEs" in row["message"]
    assert epss.status()["available"] is True

    def boom():
        raise epss.FetchError("could not reach the EPSS server: timed out")
    monkeypatch.setattr(epss, "fetch", boom)
    intel.start_epss_update(app, "analyst")
    _wait_idle()
    db.session.expire_all()
    latest = intel.history("first_epss")[0]
    assert latest["state"] == "failed" and "timed out" in latest["message"]


def test_start_epss_update_refuses_a_second_run_while_one_is_in_flight(app, monkeypatch):
    gate = threading.Event()
    monkeypatch.setattr(epss, "fetch", lambda: (gate.wait(5), sample_bytes())[1])
    assert intel.start_epss_update(app, "op") is not None
    try:
        assert intel.start_epss_update(app, "op") is None
    finally:
        gate.set()
    _wait_idle()


# ── API ────────────────────────────────────────────────────────────────

def test_api_epss_status_update_and_history(client, fake_detect, monkeypatch):
    status = client.get("/api/ops/intel/epss").get_json()
    assert status["available"] is False and status["update_running"] is False

    monkeypatch.setattr(epss, "fetch", lambda: sample_bytes())
    r = client.post("/api/ops/intel/epss/update")
    assert r.status_code == 202 and r.get_json()["started"] is True
    _wait_idle()

    status = client.get("/api/ops/intel/epss").get_json()
    assert status["available"] is True and status["count"] == len(NAMED) + len(FILLER)
    hist = client.get("/api/ops/intel/history?source=first_epss").get_json()
    assert hist and hist[0]["state"] == "succeeded" and hist[0]["source"] == "first_epss"
    overall = client.get("/api/ops/status").get_json()
    assert overall["epss"]["available"] is True


def test_api_epss_update_conflicts_while_running(client, monkeypatch):
    gate = threading.Event()
    monkeypatch.setattr(epss, "fetch", lambda: (gate.wait(5), sample_bytes())[1])
    assert client.post("/api/ops/intel/epss/update").status_code == 202
    assert client.post("/api/ops/intel/epss/update").status_code == 409
    gate.set()
    _wait_idle()


# ── finding and report enrichment ───────────────────────────────────────

def _nuclei_cve_line(template_id: str, cve: str) -> str:
    return json.dumps({"template-id": template_id,
                       "info": {"name": "Apache Path Traversal", "severity": "high",
                                "classification": {"cve-id": [cve]}},
                       "matched-at": "http://127.0.0.1/"})


def test_findings_carry_their_best_epss_score(client, authorized_asset, fake_scanners):
    epss.write(sample_bytes())
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + _nuclei_cve_line("cve-2021-41773", "CVE-2021-41773")
    scan = wait_for_scan(client, start_scan(client).json["id"])

    findings = client.get(f"/api/scans/{scan['id']}/findings").get_json()
    hit = next(f for f in findings if "CVE-2021-41773" in f["cve_ids"])
    assert hit["epss"] == {"cve_id": "CVE-2021-41773", "epss": 0.94358, "percentile": 0.99954}
    assert next(f for f in findings if f["scanner"] == "nmap")["epss"] is None
    assert client.get(f"/api/findings/{hit['id']}").get_json()["epss"]["epss"] == 0.94358
    assert any(f["epss"] for f in client.get("/api/findings?limit=50").get_json()["items"])


def test_report_includes_epss_in_json_csv_html_and_summary(client, authorized_asset, fake_scanners):
    epss.write(sample_bytes())
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + _nuclei_cve_line("cve-2021-41773", "CVE-2021-41773")
    scan = wait_for_scan(client, start_scan(client).json["id"])

    data = json.loads(client.get(client.post(f"/api/scans/{scan['id']}/report?format=json").json["download"]).data)
    assert data["epss_summary"]["findings_high"] == 1
    hit = next(f for f in data["findings"] if f["epss"])
    assert hit["epss"]["cve_id"] == "CVE-2021-41773" and hit["epss"]["source"] == "FIRST EPSS"
    assert "EPSS" in data["executive_summary"]["text"]

    csv_text = client.get(client.post(f"/api/scans/{scan['id']}/report?format=csv").json["download"]).data.decode()
    rows = list(csv.DictReader(io.StringIO(csv_text)))
    assert [r["epss"] for r in rows if r["id"] == hit["id"]] == ["0.94358"] and all(r["epss_percentile"] for r in rows if r["epss"])

    html = client.get(client.post(f"/api/scans/{scan['id']}/report?format=html").json["download"]).data.decode()
    assert "94.4% chance of exploitation" in html


def test_report_without_scores_has_no_epss(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + _nuclei_cve_line("cve-2021-41773", "CVE-2021-41773")
    scan = wait_for_scan(client, start_scan(client).json["id"])
    data = json.loads(client.get(client.post(f"/api/scans/{scan['id']}/report?format=json").json["download"]).data)
    assert data["epss_summary"]["findings_high"] == 0 and all(f["epss"] is None for f in data["findings"])
    assert "EPSS" not in data["executive_summary"]["text"]
