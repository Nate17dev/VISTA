"""Cross-scanner correlation: what counts as the same issue, and the score."""
import json

import pytest

from app.models import Asset, Finding, Scan, ScanJob, db
from app.scanning import correlate, jobs


def f(scanner, cves=("CVE-2014-0160",), port=443, severity="high"):
    return Finding(scanner=scanner, sources=scanner, port=port, severity=severity, title=scanner,
                   cve_ids=json.dumps(list(cves)) if cves else None)


def test_same_cve_and_port_is_confirmed_by_both_scanners():
    a, b = f("testssl"), f("nuclei")
    assert len(correlate.apply([a, b])) == 1
    assert a.sources == "testssl,nuclei" and b.sources == "nuclei,testssl"


@pytest.mark.parametrize("other", [
    f("nuclei", port=8443),                                 # another service
    f("nuclei", cves=("CVE-2014-0224",)),                   # another CVE
    f("nuclei", cves=("CVE-2014-0160", "CVE-2014-0224")),   # only overlaps
    f("nuclei", cves=()),                                   # nothing to match on
    f("nuclei", port=None),
    f("testssl"),                                           # the same scanner twice
])
def test_anything_less_certain_stays_separate(other):
    mine = f("testssl")
    assert len(correlate.apply([mine, other])) == 2
    assert mine.sources == "testssl" and other.sources == other.scanner


def test_applying_twice_changes_nothing():
    pair = [f("testssl"), f("nuclei")]
    correlate.apply(pair)
    before = [x.sources for x in pair]
    correlate.apply(pair)
    assert [x.sources for x in pair] == before


def _finished_scan(statuses):
    asset = Asset(host="10.0.0.5", name="a", authorized=True)
    db.session.add(asset)
    db.session.flush()
    scan = Scan(asset_id=asset.id, target=asset.host, status="running")
    db.session.add(scan)
    db.session.flush()
    for (scanner, severity), status in zip((("testssl", "critical"), ("nuclei", "high")), statuses):
        job = ScanJob(scan_id=scan.id, scanner=scanner, target=asset.host, status=status)
        db.session.add(job)
        db.session.flush()
        row = f(scanner, severity=severity)
        row.scan_id, row.job_id = scan.id, job.id
        row.identity_key = row.fingerprint = scanner
        db.session.add(row)
    db.session.commit()
    jobs.finalize_session(scan.id)
    return db.session.get(Scan, scan.id)


def test_confirmed_issue_is_scored_once_and_both_rows_are_kept(app):
    scan = _finished_scan(("completed", "completed"))
    assert scan.core_score == 60.0    # 100 - 40 (critical), not also - 25
    assert {x.sources for x in scan.findings} == {"testssl,nuclei", "nuclei,testssl"}


def test_a_failed_job_confirms_nothing(app):
    scan = _finished_scan(("completed", "failed"))
    assert scan.status == "partial" and {x.sources for x in scan.findings} == {"testssl", "nuclei"}
