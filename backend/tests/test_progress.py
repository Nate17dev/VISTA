"""Progress over time: what counts as fixed, new, returned and overdue."""
import json
from datetime import datetime, timedelta

import pytest
from app import decisions
from app.analysis import progress
from app.models import Asset, Event, Finding, Scan, ScanJob, db
from app.reporting import builder, formats, options

NOW = datetime(2026, 12, 28, 12)
NUCLEI = {"severities": ["critical", "high"], "rate_limit": 50}


def scan(days_ago, found=(), scanner="nuclei", config=None, target="a.test", score=50, status="completed", notes=None, more_jobs=(), job_target=None):
    when = NOW - timedelta(days=days_ago)
    s = Scan(target=target, status=status, started_at=when, finished_at=when, core_score=score)
    db.session.add(s)
    db.session.flush()
    jobs = [(scanner, NUCLEI if config is None else config, notes), *more_jobs]
    ids = []
    for name, cfg, n in jobs:
        j = ScanJob(scan_id=s.id, scanner=name, status="completed", target=job_target or target, config=json.dumps(cfg), parse_notes=json.dumps(n) if n else None)
        db.session.add(j)
        db.session.flush()
        ids.append(j.id)
    for key in found:
        title, severity = key if isinstance(key, tuple) else (key, "high")
        db.session.add(Finding(scan_id=s.id, job_id=ids[0], identity_key=title, fingerprint=title, scanner=scanner, sources=scanner,
                               title=title, severity=severity))
    db.session.commit()
    return s


def run(weeks=12, **kw):
    return progress.compute(weeks, now=NOW, **kw)


@pytest.fixture(autouse=True)
def _context(app):
    with app.app_context():
        yield


def test_a_finding_an_equal_scan_no_longer_reports_is_fixed():
    scan(20, ["x", "y"], score=40)
    scan(10, ["y"], score=70)
    d = run()
    assert (d["totals"]["fixed"], d["totals"]["found"], d["totals"]["first_seen"], d["totals"]["open"]) == (1, 0, 2, 1)
    high = d["fix_times"][1]
    assert (high["fixed"], high["days"]) == (1, 10.0)
    assert d["change"] == {"then": 40.0, "now": 70.0, "targets": 1} and progress.sentence(d).startswith("Safer: the score went from 40 to 70")
    assert sum(p["fixed"] for p in d["points"]) == 1 and d["points"][-1]["score"] == 70 and d["points"][0]["score"] is None


@pytest.mark.parametrize("later", [
    {"scanner": "nmap", "config": {}},                                     # another scanner
    {"config": {"severities": ["critical"]}},                              # fewer severities
    {"config": {**NUCLEI, "exclude_ids": ["x"]}},                          # the check was switched off
    {"config": {**NUCLEI, "tags": ["cve"]}},                               # only some checks
    {"job_target": "https://a.test:8443/"},                                # another address
    {"more_jobs": [("nmap", {}, {"open_ports": []})]},                     # the host was down
])
def test_a_scan_that_did_not_look_proves_nothing(later):
    scan(20, ["x"])
    scan(10, [], **later)
    assert run()["totals"]["fixed"] == 0


def test_a_wider_or_faster_scan_does_prove_it():
    scan(20, ["x"])
    scan(10, [], config={"severities": ["critical", "high", "medium"], "rate_limit": 5, "timeout_seconds": 9})
    d = run()
    assert d["totals"]["fixed"] == 1 and d["targets"][0]["looked_at"] == "more" and d["change"] is None
    assert "cannot say" in progress.sentence(d)


@pytest.mark.parametrize("key, new, old, ok", [("mode", "active", "baseline", True), ("mode", "baseline", "active", False), ("ajax_spider", True, False, True),
                                               ("include_dev", False, True, False), ("login", None, "admin", False), ("use_ssl", True, False, False),
                                               ("secrets", True, None, True), ("tags", ["a"], [], False), ("port", 443, 80, False)])
def test_as_wide(key, new, old, ok):
    assert progress._as_wide(key, new, old) is ok


def test_new_means_an_earlier_scan_already_looked():
    scan(20, [])
    scan(10, ["x"])
    scan(5, ["x", "port 22"], scanner="nmap", config={})      # nmap looks for the first time
    assert (run()["totals"]["found"], run()["totals"]["first_seen"]) == (1, 1)


def test_a_retest_closes_it_and_a_later_find_is_a_return():
    first = scan(30, ["x"])
    db.session.add(Event(kind="verification", action="fixed", message="m", ref_type="finding", ref_id=first.findings[0].id, ts=NOW - timedelta(days=25)))
    db.session.commit()
    d = run()
    assert d["totals"]["fixed"] == 1 and d["fix_times"][1]["days"] == 5.0
    scan(10, ["x"])
    d = run()
    r, = d["returned"]
    assert (r["times"], r["open"]) == (1, True) and d["totals"]["open"] == 1 and d["totals"]["found"] == 1


def test_overdue_uses_the_limits_and_leaves_decisions_out(app):
    scan(40, [("old high", "high"), ("old low", "low"), ("fine", "medium"), ("accepted", "high"), ("wrong", "high"), ("note", "info")])
    s = scan(1, [("old high", "high"), ("old low", "low"), ("fine", "medium"), ("accepted", "high"), ("wrong", "high"), ("note", "info")])
    for title, kind in (("accepted", decisions.ACCEPTED), ("wrong", decisions.FALSE_ALARM)):
        from app.models import FindingDecision
        db.session.add(FindingDecision(target="a.test", finding_key=title, kind=kind, reason="r", decided_by="p", severity="high", title=title,
                                       expires_at=NOW + timedelta(days=9) if kind == decisions.ACCEPTED else None))
    db.session.commit()
    d = run()
    assert [(o["title"], o["open_days"], o["late_days"]) for o in d["overdue"]] == [("old high", 40, 10)]
    assert d["overdue"][0]["finding_id"] in {f.id for f in s.findings}
    assert (d["totals"]["open"], d["totals"]["accepted"], d["totals"]["overdue"]) == (3, 1, 1)
    progress.set_limits({"critical": 1, "high": 60, "medium": 20, "low": 30})
    assert [o["title"] for o in run()["overdue"]] == ["fine", "old low"]


def test_only_what_the_newest_scan_shows_is_open():
    scan(90, ["x"], config={"severities": ["high"], "tags": ["cve"]})
    scan(2, [], config={"severities": ["critical"]})
    d = run()
    assert d["totals"]["open"] == 0 and d["overdue"] == [] and d["totals"]["fixed"] == 0      # neither open nor claimed as fixed


def test_scores_average_the_targets_of_that_week():
    scan(20, target="a.test", score=20)
    scan(3, target="b.test", score=80)
    scan(1, target="a.test", score=10, status="partial")       # counts only where nothing completed
    points = run()["points"]
    assert (points[-2]["score"], points[-2]["targets"], points[-1]["score"], points[-1]["targets"]) == (20, 1, 50, 2)


def test_the_api(client):
    assert client.get("/api/progress?weeks=3").status_code == 400
    empty = client.get("/api/progress").json
    assert empty["targets"] == [] and "cannot say" in empty["summary"] and len(empty["points"]) == 13
    good = {"critical": 3, "high": 10, "medium": 30, "low": 90}
    assert client.put("/api/progress/limits", json=good).json == good and client.get("/api/progress?weeks=4").json["limits"] == good
    for bad in ({}, {**good, "low": 0}, {**good, "low": True}, {**good, "x": 1}, [], {**good, "high": "9"}):
        assert client.put("/api/progress/limits", json=bad).status_code == 400
    progress._file().write_text("{broken")
    assert progress.limits() == progress.DEFAULT_LIMITS


def test_the_report_section(app, tmp_path):
    from app.reporting.pdf_report import build_pdf_report
    now = datetime.utcnow()
    shift = (now - NOW).days
    db.session.add(Asset(name="A", host="a.test"))
    old = scan(60 - shift, ["=x <b>", "gone"], score=40)
    new = scan(1 - shift, ["=x <b>"], score=70)
    data = builder.build(new)
    assert data["progress"]["sentence"].startswith("Safer") and data["progress"]["sentence"] in data["executive_summary"]["text"]
    assert [o["title"] for o in data["progress"]["overdue"]] == ["=x <b>"] and "open longer than the time allowed" in data["executive_summary"]["text"]
    html = formats.to_html(data)
    assert "Progress over time" in html and "=x &lt;b&gt;" in html and "Overdue (1)" in html
    assert build_pdf_report(data, tmp_path / "r.pdf").stat().st_size > 1000
    assert builder.build(old)["progress"]["totals"]["fixed"] == 0           # an older report does not know the future
    assert "progress" not in options.apply(data, options.parse({"sections": "findings"}))
    assert "progress" in options.apply(data, options.parse({"audience": "executive"}))
