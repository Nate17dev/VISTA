"""A re-test reports FIXED only on positive evidence: a scanner that reported
the finding ran to completion and no longer reports it."""
import pytest

from app.api import findings as findings_api
from app.models import db, Event, Finding, Scan
from app.scanning import process, settings as scan_settings
from app.scanning.process import ToolFailed


@pytest.fixture()
def make_finding(app, authorized_asset):
    def make(scanner: str | None, identity_key: str, sources: str | None = None, **extra) -> Finding:
        scan = Scan(asset_id=authorized_asset.id, target=authorized_asset.host, status="completed")
        db.session.add(scan)
        db.session.flush()
        f = Finding(scan_id=scan.id, identity_key=identity_key, title="Finding under test", severity="medium",
                    port=3389, scanner=scanner, sources=sources or scanner or "", **extra)
        db.session.add(f)
        db.session.commit()
        return f
    return make


def verify(app, finding: Finding) -> str:
    findings_api._run_verification(app, finding.id)
    db.session.expire_all()
    return db.session.get(Finding, finding.id).verify_status


def reason(finding: Finding) -> str:
    return Event.query.filter_by(kind="verification", ref_id=finding.id).one().message


RDP = "exposure:ms-wbt-server:3389"


def test_nmap_finding_still_open_is_still_detected(app, make_finding, fake_scanners):
    assert verify(app, make_finding("nmap", RDP)) == "STILL_DETECTED"


def test_nmap_finding_gone_is_fixed(app, make_finding, fake_scanners):
    fake_scanners.outputs["nmap"]["stdout"] = "443/tcp open  https\n"
    assert verify(app, make_finding("nmap", RDP)) == "FIXED"


def test_nuclei_retest_runs_only_the_findings_template(app, make_finding, fake_scanners):
    f = make_finding("nuclei", "nuclei:tls-weak-cipher:", template_id="tls-weak-cipher")
    assert verify(app, f) == "STILL_DETECTED"
    args = fake_scanners.calls[-1]
    assert args[args.index("-id") + 1] == "tls-weak-cipher"
    assert "-severity" not in args and "-no-interactsh" in args


def test_missing_scanner_is_never_reported_as_fixed(app, make_finding, fake_scanners):
    fake_scanners.available["nuclei"] = False
    f = make_finding("nuclei", "nuclei:git-config:", template_id="git-config")
    assert verify(app, f) == "VERIFY_FAILED"
    assert "not available" in reason(f)
    assert Event.query.filter_by(ref_id=f.id).one().level == "error"


def test_scanner_error_exit_is_verify_failed_not_fixed(app, make_finding, fake_scanners):
    fake_scanners.outputs["nmap"].update(stdout="", exit=1)
    f = make_finding("nmap", RDP)
    assert verify(app, f) == "VERIFY_FAILED"
    assert "exited with code 1" in reason(f)


def test_refused_destination_is_verify_failed(app, make_finding, fake_scanners):
    scan_settings.update({"security": {"lab_targets": []}})   # 127.0.0.1 is no longer an allowed lab target
    f = make_finding("nmap", RDP)
    assert verify(app, f) == "VERIFY_FAILED"
    assert "destination refused" in reason(f)


def test_finding_no_scanner_can_retest_is_not_fixed(app, make_finding, fake_scanners):
    f = make_finding("openvas", "openvas:thing")
    assert verify(app, f) == "VERIFY_FAILED"
    assert "no re-testable scanner" in reason(f)


def test_zap_finding_without_its_job_is_not_fixed(app, make_finding, fake_scanners):
    """Without the original job VISTA cannot repeat the run faithfully."""
    f = make_finding("zap", "zap:10038-1")
    assert verify(app, f) == "VERIFY_FAILED"
    assert "original ZAP job is not recorded" in reason(f)
    assert fake_scanners.calls == []


def test_any_reporting_scanner_still_seeing_it_wins(app, make_finding, fake_scanners):
    # a finding from before scan jobs, reported by two scanners
    f = make_finding(None, "nuclei:tls-weak-cipher:", sources="nikto,nuclei")
    assert verify(app, f) == "STILL_DETECTED"


def test_strict_mode_raises_where_a_scan_would_carry_on(monkeypatch):
    def unavailable(*args, **kwargs):
        raise OSError("not found")
    monkeypatch.setattr(process.subprocess, "Popen", unavailable)
    assert process.run_tool(["nuclei"], "127.0.0.1", timeout=1) == ""
    with pytest.raises(ToolFailed):
        process.run_tool(["nuclei"], "127.0.0.1", timeout=1, strict=True)


def test_nuclei_retest_uses_the_original_target_not_the_matched_url(app, make_finding, fake_scanners, authorized_asset):
    # Found live: templates append their own path to the target, so re-testing
    # against the matched URL requested .../.git/config/.git/config and
    # reported an exposure that was still present as FIXED.
    from app.models import ScanJob
    f = make_finding("nuclei", "nuclei:git-config:", template_id="git-config", url="http://127.0.0.1:8931/.git/config")
    job = ScanJob(scan_id=f.scan_id, scanner="nuclei", target="http://127.0.0.1:8931/", status="completed")
    db.session.add(job)
    db.session.flush()
    f.job_id = job.id
    db.session.commit()
    verify(app, f)
    args = fake_scanners.calls[-1]
    assert args[args.index("-target") + 1] == "http://127.0.0.1:8931/"


def test_nuclei_retest_without_a_job_uses_the_urls_origin(app, make_finding, fake_scanners):
    f = make_finding("nuclei", "nuclei:git-config:", template_id="git-config", url="https://127.0.0.1:8443/app/.git/config")
    verify(app, f)
    args = fake_scanners.calls[-1]
    assert args[args.index("-target") + 1] == "https://127.0.0.1:8443"


def test_unresponsive_target_during_retest_is_not_fixed(app, make_finding, fake_scanners):
    fake_scanners.outputs["nuclei"].update(stdout="", stderr="[INF] Skipped 127.0.0.1:443 from target list as found unresponsive 30 times\n")
    f = make_finding("nuclei", "nuclei:tls-weak-cipher:", template_id="tls-weak-cipher")
    assert verify(app, f) == "VERIFY_FAILED"
    assert "stopped responding" in reason(f)
