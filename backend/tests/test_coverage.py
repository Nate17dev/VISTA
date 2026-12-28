"""Blind spots: every state and gap comes from a recorded fact."""
import json
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest

from conftest import start_scan, wait_for_scan
from app.models import Asset, Scan, ScanJob, db
from app.scanning import coverage

NOW = datetime(2026, 12, 26, 12, 0, tzinfo=timezone.utc)
NUCLEI = {"severities": ["critical", "high", "medium", "low"]}


def job(scanner, status="completed", days=1, target="example.com", config=None, notes=None, **extra):
    when = NOW - timedelta(days=days)
    return SimpleNamespace(**{"scanner": scanner, "status": status, "target": target, "config": json.dumps(config or {}),
                              "parse_notes": json.dumps(notes) if notes else None, "finished_at": when, "started_at": when,
                              "created_at": when, "warning": None, "error": None, "output_truncated": False,
                              "scan_id": f"scan-{scanner}-{days}", **extra})


def area(key, *jobs, **kw):
    result = coverage.evaluate(kw.pop("kind", "host"), kw.pop("host", "example.com"), jobs, NOW, **kw)
    return next(a for a in result["areas"] if a["id"] == key)


def texts(a):
    return " ".join(g["text"] for g in a["gaps"])


def nmap(*ports, **kw):
    return job("nmap", notes={"open_ports": [{"port": p, "service": s} for p, s in ports]}, **kw)


# ── states ───────────────────────────────────────────────────────────
def test_an_asset_never_scanned_has_nothing_checked():
    result = coverage.evaluate("host", "example.com", [], NOW)
    assert result["counts"]["checked"] == 0 and result["counts"]["not_checked"] == result["counts"]["total"] == 5
    assert result["counts"]["unknown"] == 1            # sign-in pages: VISTA cannot know
    assert all(a["fix"]["scanners"] == [a["scanner"]] for a in result["areas"] if a["state"] == "not_checked")


def test_a_clean_recent_scan_is_checked():
    a = area("vulnerabilities", job("nuclei", config=NUCLEI))
    assert a["state"] == "checked" and a["gaps"] == [] and a["scan_id"] == "scan-nuclei-1" and a["checked_at"]


@pytest.mark.parametrize("days,state", [(29, "checked"), (30, "outdated"), (47, "outdated")])
def test_a_scan_goes_out_of_date(days, state):
    a = area("web_server", job("nikto", days=days))
    assert a["state"] == state
    if state == "outdated":
        assert f"{days} days ago" in texts(a)


@pytest.mark.parametrize("status", ["failed", "cancelled"])
def test_a_scan_that_did_not_finish_checked_nothing(status):
    a = area("web_server", job("nikto", status=status, error="refused"))
    assert a["state"] == "not_checked" and a["scan_id"] and a["gaps"][0]["detail"] == "refused"


def test_a_timed_out_scan_is_partial():
    a = area("vulnerabilities", job("nuclei", status="timed_out", config=NUCLEI))
    assert a["state"] == "partial" and "ran out of time" in texts(a)


def test_a_newer_failure_does_not_erase_an_older_result_but_is_said():
    a = area("web_server", job("nikto", days=5), job("nikto", status="failed", days=1))
    assert a["state"] == "checked" and a["scan_id"] == "scan-nikto-5" and any("newer scan failed" in n for n in a["notes"])


def test_a_narrower_rescan_does_not_hide_a_fuller_recent_one():
    a = area("vulnerabilities", job("nuclei", days=2, config=NUCLEI), job("nuclei", days=1, config={"severities": ["critical"]}))
    assert a["state"] == "checked" and a["scan_id"] == "scan-nuclei-2"


def test_a_stale_full_scan_does_not_beat_a_fresh_partial_one():
    a = area("vulnerabilities", job("nuclei", days=60, config=NUCLEI), job("nuclei", days=1, config={"severities": ["critical"]}))
    assert a["state"] == "partial" and a["scan_id"] == "scan-nuclei-1"


# ── gaps ─────────────────────────────────────────────────────────────
@pytest.mark.parametrize("the_job,key,word,options", [
    (job("nuclei", config=NUCLEI, warning="12 of 100 requests failed (12%)."), "vulnerabilities", "could not check everything", {}),
    (job("nuclei", config={"severities": ["critical", "high"]}), "vulnerabilities", "medium, low", {"all_severities": True}),
    (job("nuclei", config={**NUCLEI, "tags": ["wordpress"]}), "vulnerabilities", "some kinds of check", {}),
    (job("nikto", output_truncated=True), "web_server", "too large", {}),
    (job("nikto", notes={"callback_errors": 2}), "web_server", "could not be read", {}),
    (job("zap", config={"mode": "baseline"}), "web_app", "did not try attacks", {"zap_mode": "active"}),
    (job("zap", config={"mode": "active"}, notes={"failed_jobs": ["spider"]}), "web_app", "steps failed", {}),
])
def test_each_recorded_limit_is_a_gap(the_job, key, word, options):
    a = area(key, the_job)
    assert a["state"] == "partial" and word in texts(a) and a["fix"]["options"] == options


def test_dev_dependencies_left_out():
    a = area("dependencies", job("trivy", config={"include_dev": False}, warning="Development packages were left out."), kind="folder")
    assert a["state"] == "partial" and a["fix"]["options"] == {"include_dev": True}


def test_a_folder_scan_covers_the_areas_it_looked_at():
    def areas(the_job):
        return {a["id"]: a for a in coverage.evaluate("folder", "C:/x", [the_job], NOW)["areas"]}
    before = areas(job("trivy", config={"include_dev": False}))         # from before the other two checks existed
    assert [(k, a["state"]) for k, a in before.items()] == [("dependencies", "checked"), ("secrets", "not_checked"), ("settings", "not_checked")]
    on = {"include_dev": False, "secrets": True, "settings": True}
    clean = areas(job("trivy", config=on, notes={"warnings": {}, "setup_files": []}))
    assert {a["state"] for a in clean.values()} == {"checked"} and "No Docker" in clean["settings"]["notes"][0]
    gap = areas(job("trivy", config=on, warning="x", notes={"warnings": {"settings": "2 Terraform files were not checked."}}))
    assert [a["state"] for a in gap.values()] == ["checked", "checked", "partial"] and gap["settings"]["fix"] is None
    lock = areas(job("trivy", config=on, warning="x", notes={"warnings": {"dependencies": "Not checked: requirements.txt."}}))
    assert [a["state"] for a in lock.values()] == ["partial", "checked", "checked"] and lock["dependencies"]["fix"]
    assert areas(job("trivy", config={**on, "secrets": False}))["secrets"]["state"] == "not_checked"


# ── what nmap found against what was tested ──────────────────────────
ACTIVE = {"mode": "active", "ajax_spider": True}


def test_a_web_server_nobody_tested_is_a_gap():
    a = area("web_app", nmap((443, "ssl/http"), (8080, "http-proxy"), (22, "ssh")),
             job("zap", target="https://example.com/", config=ACTIVE))
    assert a["state"] == "partial" and "port 8080 that no web scan" in texts(a)
    assert a["fix"]["target"] == "http://example.com:8080/"


def test_any_web_scanner_counts_for_a_port():
    a = area("web_app", nmap((443, "ssl/http"), (8080, "http")), job("zap", target="https://example.com/", config=ACTIVE),
             job("nikto", config={"port": 8080}))
    assert a["state"] == "checked"


def test_a_failed_or_stale_scan_does_not_count_for_a_port():
    zap = job("zap", target="https://example.com/", config=ACTIVE)
    ports = nmap((443, "ssl/http"), (8080, "http"))
    for other in (job("nikto", status="failed", config={"port": 8080}), job("nikto", days=40, config={"port": 8080})):
        assert "8080" in texts(area("web_app", ports, zap, other))


def test_untested_tls_port():
    a = area("encryption", nmap((443, "https"), (8443, "ssl/http")), job("testssl", config={"port": 443}))
    assert a["state"] == "partial" and "8443" in texts(a) and a["fix"]["target"] == "https://example.com:8443/"


def test_nothing_to_check_needs_a_recorded_reason():
    database = nmap((5432, "postgresql"))
    for key in ("web_server", "web_app", "encryption"):
        a = area(key, database)
        assert a["state"] == "not_applicable" and a["fix"] is None and "nmap found no" in a["notes"][0]
    # an nmap run from before ports were kept, or a stale one, settles nothing
    assert area("web_app", job("nmap"))["state"] == "not_checked"
    assert area("web_app", nmap((5432, "postgresql"), days=40))["state"] == "not_checked"


def test_no_open_ports_is_not_good_news():
    nothing = nmap()
    assert "may have been off" in texts(area("services", nothing))
    assert area("web_app", nothing)["state"] == "not_checked"


def test_ipv6_targets_are_bracketed():
    assert area("web_app", nmap((8080, "http")), host="::1")["fix"]["target"] == "http://[::1]:8080/"


def test_a_thorough_scan_of_one_port_does_not_hide_a_light_scan_of_another():
    light = job("zap", days=2, target="https://example.com/", config={"mode": "baseline"})
    deep = job("zap", days=1, target="http://example.com:8080/", config=ACTIVE)
    a = area("web_app", light, deep)
    assert a["state"] == "partial" and "On port 443: ZAP only watched" in texts(a)
    assert a["fix"] == {"scanners": ["zap"], "target": "https://example.com/", "options": {"zap_mode": "active"}}
    assert area("web_app", light, deep, job("zap", target="https://example.com/", config=ACTIVE))["state"] == "checked"


def test_a_scan_of_a_bare_host_covers_its_usual_web_ports():
    a = area("vulnerabilities", job("nuclei", config=NUCLEI), job("nuclei", target="https://example.com/", config={"severities": ["critical"]}))
    assert a["state"] == "checked"


def test_a_port_whose_scan_has_expired_is_mentioned():
    a = area("web_app", job("zap", days=40, target="https://example.com/", config=ACTIVE), job("zap", target="http://example.com:8080/", config=ACTIVE))
    assert any("port 443 is out of date" in n for n in a["notes"])


# ── signed in ────────────────────────────────────────────────────────
def test_sign_in_pages():
    assert area("signed_in")["state"] == "unknown"
    waiting = area("signed_in", known_hosts={"example.com"})
    assert waiting["state"] == "not_checked" and waiting["fix"]["options"] == {"login": True}
    used = area("signed_in", job("zap", config={"mode": "baseline", "login": "staging"}))
    assert used["state"] == "checked" and "staging" not in json.dumps(used)
    lost = area("signed_in", job("zap", status="failed", config={"login": "staging"}, error="the login stopped working"))
    assert lost["state"] == "not_checked" and "failed" in texts(lost)


def test_damaged_records_do_not_break_the_page():
    bad = job("nmap")
    bad.parse_notes, bad.config = "{not json", "[]"
    odd = job("nmap", notes={"open_ports": ["x", {"port": "80"}]})
    assert area("services", bad)["state"] == "checked" and area("web_app", odd)["state"] == "not_checked"


# ── through the API and reports ──────────────────────────────────────
@pytest.fixture()
def scan(client, authorized_asset, fake_scanners):
    return wait_for_scan(client, start_scan(client, actor="sam").json["id"])


def test_api_lists_every_asset(client, scan):
    db.session.add(Asset(host="never.example", name="Never"))
    db.session.commit()
    body = client.get("/api/coverage").json
    assert body["max_age_days"] == 30 and [a["asset"]["host"] for a in body["assets"]][0] == "never.example"
    done = next(a for a in body["assets"] if a["asset"]["host"] == scan["target"])
    states = {a["id"]: a["state"] for a in done["areas"]}
    assert states["services"] == "checked" and done["asset"]["authorized"] is True


def test_nmap_ports_are_recorded(client, scan):
    ports = next(j for j in scan["jobs"] if j["scanner"] == "nmap")["parse_notes"]["open_ports"]
    assert ports and all(set(p) == {"port", "service"} for p in ports)


def test_one_scan_is_judged_by_itself(client, scan):
    body = client.get(f"/api/scans/{scan['id']}/coverage").json
    zap = next(a for a in body["areas"] if a["id"] == "web_app")
    assert zap["state"] in ("not_checked", "not_applicable")
    # an old scan is still judged by what it did, not by its age
    ScanJob.query.update({"finished_at": datetime(2020, 1, 1)})
    db.session.commit()
    again = client.get(f"/api/scans/{scan['id']}/coverage").json
    assert again["counts"] == body["counts"] and again["counts"]["outdated"] == 0
    assert client.get("/api/scans/nope/coverage").status_code == 404


def test_scans_without_jobs_are_not_guessed(client, app):
    old = Scan(target="old.example", status="completed")
    db.session.add(old)
    db.session.commit()
    assert client.get(f"/api/scans/{old.id}/coverage").json == {"areas": None, "counts": None}
    assert client.post(f"/api/scans/{old.id}/report?format=html").status_code == 200


def report(client, scan_id, fmt, **options):
    made = client.post(f"/api/scans/{scan_id}/report?format={fmt}", json=options)
    assert made.status_code == 200, made.json
    return client.get(made.json["download"]).data


def test_reports_say_what_was_not_checked(client, scan):
    ScanJob.query.filter_by(scanner="nikto").update({"warning": "SECRET-PATH /srv/x"})
    db.session.commit()
    data = json.loads(report(client, scan["id"], "json"))
    assert "areas" in data["executive_summary"]["text"] and "fix" not in data["coverage"]["areas"][0]
    assert "SECRET-PATH" in json.dumps(data["coverage"])
    assert "Blind spots" in report(client, scan["id"], "html").decode()
    assert report(client, scan["id"], "pdf").startswith(b"%PDF")
    executive = json.loads(report(client, scan["id"], "json", audience="executive"))
    assert executive["coverage"] and "SECRET-PATH" not in json.dumps(executive["coverage"])
    assert "coverage" not in json.loads(report(client, scan["id"], "json", sections=["findings"]))
