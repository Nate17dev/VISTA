"""CISA KEV catalog: parsing/validation, matching, the update workflow, its
API, and enrichment of findings and reports. No real network call anywhere
here - `kev.fetch` is monkeypatched wherever a download would happen."""
import json
import threading
import time

import pytest

from app.models import db
from app.ops import intel, kev

from conftest import start_scan, wait_for_scan
from test_vaoc import fake_detect  # noqa: F401 - reused fixture: no real tool probing in /api/ops/status

SAMPLE = {
    "catalogVersion": "2026.01.01",
    "count": 2,
    "vulnerabilities": [
        {"cveID": "CVE-2021-41773", "vendorProject": "Apache", "product": "HTTP Server",
         "vulnerabilityName": "Apache HTTP Server Path Traversal", "dateAdded": "2021-11-03",
         "shortDescription": "A path traversal flaw.", "requiredAction": "Apply updates.",
         "dueDate": "2021-11-17", "knownRansomwareCampaignUse": "Known"},
        {"cveID": "CVE-2023-99999", "vendorProject": "Example", "product": "Widget",
         "vulnerabilityName": "Example Widget Vuln", "dateAdded": "2023-01-01",
         "shortDescription": "An example flaw.", "requiredAction": "Apply updates.",
         "dueDate": "2023-02-01", "knownRansomwareCampaignUse": "Unknown"},
    ],
}


def sample_bytes(released: str) -> bytes:
    return json.dumps({**SAMPLE, "dateReleased": released}).encode("utf-8")


@pytest.fixture(autouse=True)
def clean_kev():
    kev.invalidate()
    yield
    kev.path().unlink(missing_ok=True)
    kev.invalidate()


# ── parsing / validation ───────────────────────────────────────────────

def test_parse_rejects_payloads_that_do_not_look_like_the_kev_catalog():
    with pytest.raises(ValueError):
        kev.parse(b"not json at all")
    with pytest.raises(ValueError):
        kev.parse(json.dumps({"nope": []}).encode())
    with pytest.raises(ValueError):
        kev.parse(json.dumps({"vulnerabilities": [{"no": "cveID here"}]}).encode())
    with pytest.raises(ValueError):
        kev.parse(json.dumps({"vulnerabilities": []}).encode())


def test_parse_accepts_the_real_shape():
    data = kev.parse(sample_bytes("2026-11-20T00:00:00.000Z"))
    assert data["catalogVersion"] == "2026.01.01" and len(data["vulnerabilities"]) == 2


# ── write / lookup / matches ────────────────────────────────────────────

def test_write_then_lookup_is_case_insensitive_and_matches_dedupes_and_orders():
    kev.write(sample_bytes("2026-11-20T00:00:00.000Z"))
    hit = kev.lookup("cve-2021-41773")
    assert hit["cve_id"] == "CVE-2021-41773" and hit["known_ransomware_use"] == "Known"
    assert hit["due_date"] == "2021-11-17"
    assert kev.lookup("CVE-0000-0000") is None
    assert kev.lookup(None) is None

    hits = kev.matches(["CVE-2023-99999", "CVE-2021-41773", "CVE-2021-41773", None, "CVE-9999-9999", 123])
    assert [h["cve_id"] for h in hits] == ["CVE-2023-99999", "CVE-2021-41773"]
    assert kev.matches([]) == [] and kev.matches(None) == []


def test_write_rejects_bad_payload_and_leaves_nothing_stored():
    with pytest.raises(ValueError):
        kev.write(json.dumps({"vulnerabilities": []}).encode())
    assert kev.status()["available"] is False
    assert kev.matches(["CVE-2021-41773"]) == []


# ── status / staleness ──────────────────────────────────────────────────

def test_status_before_and_after_download_and_when_stale():
    before = kev.status()
    assert before == {"available": False, "count": 0, "catalog_version": None, "date_released": None,
                       "age_days": None, "stale": True, "path": str(kev.path())}

    kev.write(sample_bytes(time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime())))
    fresh = kev.status()
    assert fresh["available"] and fresh["count"] == 2 and fresh["catalog_version"] == "2026.01.01"
    assert fresh["age_days"] == 0 and fresh["stale"] is False

    kev.write(sample_bytes("2020-01-01T00:00:00.000Z"))
    stale = kev.status()
    assert stale["stale"] is True and stale["age_days"] > kev.STALE_AFTER_DAYS


# ── update workflow ──────────────────────────────────────────────────

def test_start_kev_update_records_success_and_failure(app, monkeypatch):
    monkeypatch.setattr(kev, "fetch", lambda: sample_bytes("2026-11-20T00:00:00.000Z"))
    rid = intel.start_kev_update(app, "analyst")
    assert rid is not None
    for _ in range(100):
        if not intel.is_running("cisa_kev"):
            break
        time.sleep(0.05)
    db.session.expire_all()
    rows = intel.history("cisa_kev")
    assert rows[0]["id"] == rid and rows[0]["state"] == "succeeded"
    assert rows[0]["version"] == "2026.01.01" and "2 known exploited" in rows[0]["message"]
    assert kev.status()["available"] is True

    def boom():
        raise kev.FetchError("could not reach CISA: timed out")
    monkeypatch.setattr(kev, "fetch", boom)
    intel.start_kev_update(app, "analyst")
    for _ in range(100):
        if not intel.is_running("cisa_kev"):
            break
        time.sleep(0.05)
    db.session.expire_all()
    latest = intel.history("cisa_kev")[0]
    assert latest["state"] == "failed" and "timed out" in latest["message"]


def test_start_kev_update_refuses_a_second_run_while_one_is_in_flight(app, monkeypatch):
    gate = threading.Event()

    def slow():
        gate.wait(5)
        return sample_bytes("2026-11-20T00:00:00.000Z")

    monkeypatch.setattr(kev, "fetch", slow)
    rid = intel.start_kev_update(app, "op")
    assert rid is not None
    try:
        assert intel.start_kev_update(app, "op") is None
    finally:
        gate.set()
    for _ in range(100):
        if not intel.is_running("cisa_kev"):
            break
        time.sleep(0.05)


# ── API ────────────────────────────────────────────────────────────────

def test_api_kev_status_update_and_history(client, fake_detect, monkeypatch):
    status = client.get("/api/ops/intel/kev").get_json()
    assert status["available"] is False and status["update_running"] is False

    monkeypatch.setattr(kev, "fetch", lambda: sample_bytes("2026-11-20T00:00:00.000Z"))
    r = client.post("/api/ops/intel/kev/update")
    assert r.status_code == 202 and r.get_json()["started"] is True
    for _ in range(100):
        if not intel.is_running("cisa_kev"):
            break
        time.sleep(0.05)

    status = client.get("/api/ops/intel/kev").get_json()
    assert status["available"] is True and status["count"] == 2

    hist = client.get("/api/ops/intel/history?source=cisa_kev").get_json()
    assert hist and hist[0]["state"] == "succeeded" and hist[0]["source"] == "cisa_kev"

    overall = client.get("/api/ops/status").get_json()
    assert overall["kev"]["available"] is True and overall["kev"]["count"] == 2


def test_api_kev_update_conflicts_while_running(client, monkeypatch):
    gate = threading.Event()
    monkeypatch.setattr(kev, "fetch", lambda: (gate.wait(5), sample_bytes("x"))[1])
    assert client.post("/api/ops/intel/kev/update").status_code == 202
    assert client.post("/api/ops/intel/kev/update").status_code == 409
    gate.set()
    for _ in range(100):
        if not intel.is_running("cisa_kev"):
            break
        time.sleep(0.05)


def test_api_intel_history_source_validation_includes_kev(client):
    assert client.get("/api/ops/intel/history?source=cisa_kev").status_code == 200
    assert client.get("/api/ops/intel/history?source=not-a-source").status_code == 400


# ── finding and report enrichment ───────────────────────────────────────

def _nuclei_cve_line(template_id: str, cve: str) -> str:
    return json.dumps({"template-id": template_id,
                       "info": {"name": "Apache Path Traversal", "severity": "high",
                                "classification": {"cve-id": [cve]}},
                       "matched-at": "http://127.0.0.1/"})


def test_findings_are_flagged_against_the_kev_catalog(client, authorized_asset, fake_scanners):
    kev.write(sample_bytes("2026-11-20T00:00:00.000Z"))
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + _nuclei_cve_line("cve-2021-41773", "CVE-2021-41773")
    scan = wait_for_scan(client, start_scan(client).json["id"])

    findings = client.get(f"/api/scans/{scan['id']}/findings").get_json()
    hit = next(f for f in findings if "CVE-2021-41773" in f["cve_ids"])
    assert hit["kev_matches"][0]["cve_id"] == "CVE-2021-41773"
    clean = next(f for f in findings if f["scanner"] == "nmap")
    assert clean["kev_matches"] == []

    detail = client.get(f"/api/findings/{hit['id']}").get_json()
    assert detail["kev_matches"][0]["known_ransomware_use"] == "Known"

    listing = client.get("/api/findings").get_json()
    assert any(f["kev_matches"] for f in listing)

    page = client.get("/api/findings?limit=50").get_json()
    assert any(f["kev_matches"] for f in page["items"])


def test_report_includes_kev_summary_and_mentions_it_in_the_executive_summary(client, authorized_asset, fake_scanners):
    kev.write(sample_bytes("2026-11-20T00:00:00.000Z"))
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + _nuclei_cve_line("cve-2021-41773", "CVE-2021-41773")
    scan = wait_for_scan(client, start_scan(client).json["id"])

    resp = client.post(f"/api/scans/{scan['id']}/report?format=json")
    assert resp.status_code == 200
    data = json.loads(client.get(resp.json["download"]).data)
    assert data["kev_summary"]["findings_matched"] == 1
    hit = next(f for f in data["findings"] if f["kev"])
    assert hit["kev"]["matches"][0]["cve_id"] == "CVE-2021-41773"
    assert "Known Exploited" in data["executive_summary"]["text"]

    csv_resp = client.get(client.post(f"/api/scans/{scan['id']}/report?format=csv").json["download"])
    assert "CVE-2021-41773" in csv_resp.data.decode()


def test_report_omits_kev_matches_when_catalog_not_downloaded(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["stdout"] += "\n" + _nuclei_cve_line("cve-2021-41773", "CVE-2021-41773")
    scan = wait_for_scan(client, start_scan(client).json["id"])
    resp = client.post(f"/api/scans/{scan['id']}/report?format=json")
    data = json.loads(client.get(resp.json["download"]).data)
    assert data["kev_summary"]["findings_matched"] == 0
    assert all(f["kev"] is None for f in data["findings"])
