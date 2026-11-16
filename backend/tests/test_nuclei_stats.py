"""Nuclei's own statistics: real progress, and failed requests surfaced as a
completeness warning (found live: 187 of 587 requests failed against a weak
server and the scan read as a clean '0 findings')."""
from conftest import start_scan, wait_for_scan
from app.models import db, Finding, Scan
from app.scanning import nuclei

STATS = ('{"duration":"0:00:12","errors":"187","hosts":"1","matched":"1","percent":"100","requests":"587",'
         '"rps":"49","startedAt":"2026-09-30T10:44:43+05:30","templates":"213","total":"587"}')
CLEAN = STATS.replace('"errors":"187"', '"errors":"0"')


def test_stats_lines_are_parsed():
    assert nuclei.parse_stats(STATS) == {"percent": 100, "requests": 587, "total": 587, "errors": 187, "matched": 1,
                                         "templates": 213, "hosts": 1}
    for other in ("[INF] Templates loaded for current scan: 683", '{"template-id": "x"}', "{broken", ""):
        assert nuclei.parse_stats(other) is None
    assert nuclei.last_stats("[INF] start\n" + CLEAN + "\n" + STATS + "\n[INF] done")["errors"] == 187


def test_error_warning_wording():
    assert nuclei.error_warning(nuclei.parse_stats(STATS)).startswith("187 of 587 requests failed (32%)")
    assert nuclei.error_warning(nuclei.parse_stats(CLEAN)) is None
    assert nuclei.error_warning(None) is None


def test_command_asks_for_json_stats():
    args = nuclei.build_command("nuclei", "http://h", nuclei.NucleiOptions(), None)
    assert "-stats" in args and "-stats-json" in args


def test_job_records_progress_and_warns_about_failed_requests(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["stderr"] = "[INF] Templates loaded for current scan: 683\n" + STATS + "\n"
    scan = wait_for_scan(client, start_scan(client, scanners=["nuclei"]).json["id"])
    job = scan["jobs"][0]
    assert job["status"] == "completed"
    assert job["progress"]["percent"] == 100 and job["progress"]["errors"] == 187
    assert "may be incomplete" in job["warning"]


def test_clean_run_has_no_warning(client, authorized_asset, fake_scanners):
    fake_scanners.outputs["nuclei"]["stderr"] = CLEAN + "\n"
    job = wait_for_scan(client, start_scan(client, scanners=["nuclei"]).json["id"])["jobs"][0]
    assert job["warning"] is None and job["progress"]["errors"] == 0


def test_retest_with_failed_requests_is_not_fixed(app, client, authorized_asset, fake_scanners):
    scan = Scan(asset_id=authorized_asset.id, target="127.0.0.1", status="completed")
    db.session.add(scan)
    db.session.flush()
    f = Finding(scan_id=scan.id, identity_key="nuclei:git-config:", template_id="git-config", scanner="nuclei",
                sources="nuclei", title="Git config", severity="medium")
    db.session.add(f)
    db.session.commit()
    fake_scanners.outputs["nuclei"].update(stdout="", stderr=STATS.replace('"requests":"587"', '"requests":"2"')
                                           .replace('"errors":"187"', '"errors":"1"') + "\n")
    from app.api import findings as findings_api
    findings_api._run_verification(app, f.id)
    db.session.expire_all()
    assert db.session.get(Finding, f.id).verify_status == "VERIFY_FAILED"
