"""Priority, fixes and attack paths: reports must say what the app shows."""
import json
from pathlib import Path

import pytest

from app.analysis import fixes, paths
from app.models import Asset, Diagnosis, Finding, Scan, ScanJob, db
from app.reporting import builder

SHARED = json.loads((Path(__file__).parents[2] / "tests/shared/analysis-cases.json").read_text(encoding="utf-8"))


def analyse(findings):
    groups = fixes.group(findings)
    urgent = [g for g in groups if g["available"] and g["tier"] in ("P1", "P2")]
    left = fixes.remaining(findings, urgent)
    any_open = any(map(fixes.is_open, findings))
    return {
        "fixes": [{**{k: g[k] for k in ("id", "title", "action", "tier", "priority", "severity", "exploited", "available", "points")},
                   "findings": [f["id"] for f in g["findings"]]} for g in groups],
        "paths": [{**{k: p[k] for k in ("id", "port", "priority", "exploited")},
                   "steps": [{"label": s["label"], "findings": [f["id"] for f in s["findings"]],
                              "fixes": None if s["fixes"] is None else [g["id"] for g in s["fixes"]]} for s in p["steps"]],
                   "break_with": None if p["break_with"] is None else [g["id"] for g in p["break_with"]]} for p in paths.find(findings)],
        "score": fixes.security_score(fixes.remaining(findings, [])) if any_open else None,
        "score_after_urgent": fixes.security_score(left) if any_open else None,
        "paths_after_urgent": len(paths.find(left)),
    }


@pytest.mark.parametrize("number", range(len(SHARED["cases"])))
def test_the_backend_gives_the_shared_answers(number):
    case = SHARED["cases"][number]
    assert analyse([{**SHARED["defaults"], **f} for f in case["findings"]]) == case["expected"]


def test_every_rule_uses_a_defined_signal():
    for rule in paths.RULES:
        assert rule["scope"] in ("host", "port") and len(rule["steps"]) > 1
        assert all(s["signal"] in paths.SIGNALS for s in rule["steps"])


# ── in reports ───────────────────────────────────────────────────────
def report(client, scan_id, fmt, **options):
    made = client.post(f"/api/scans/{scan_id}/report?format={fmt}", json=options)
    assert made.status_code == 200, made.json
    return client.get(made.json["download"]).data


@pytest.fixture()
def scan(app):
    asset = Asset(host="shop.test", name="Shop", environment="staging", authorized=True, authorization_ref="T")
    db.session.add(asset)
    db.session.flush()
    row = Scan(asset_id=asset.id, target="shop.test", status="completed", core_score=71.0)
    db.session.add(row)
    db.session.flush()
    good, broken = (ScanJob(scan_id=row.id, scanner=s, target="shop.test", status=st) for s, st in (("zap", "completed"), ("nikto", "failed")))
    db.session.add_all([good, broken])
    db.session.flush()

    def add(title, severity, cwe, job=good, advice=None, **extra):
        f = Finding(scan_id=row.id, job_id=job.id, identity_key=title, scanner=job.scanner, sources=job.scanner, title=title, severity=severity,
                    port=443, cwe_ids=json.dumps([cwe]), **extra)
        db.session.add(f)
        db.session.flush()
        if advice:
            db.session.add(Diagnosis(finding_id=f.id, text=title, remediation=advice))
    add("Script <b>flaw</b> on shop.test", "high", "CWE-79", advice="ENCODE-OUTPUT")
    add("Cookie readable", "low", "CWE-1004")
    add("From a scanner that failed", "low", "CWE-1")
    Finding.query.filter_by(title="From a scanner that failed").update({"job_id": broken.id})
    db.session.commit()
    return row


def test_reports_name_the_paths_and_the_first_fixes(client, scan):
    data = json.loads(report(client, scan.id, "json"))
    path = data["attack_paths"]["paths"][0]
    assert path["outcome"].startswith("Take over") and [s["findings"] for s in path["steps"]] == [["Script <b>flaw</b> on shop.test"], ["Cookie readable"]]
    top = data["top_fixes"]
    assert top["score_now"] == 71 and [(f["title"][:6], f["score_after"]) for f in top["fixes"]][:2] == [("Script", 96), ("Cookie", 100)]
    assert top["urgent"] == {"fixes": 1, "score": 96, "paths_left": 0}
    text = data["executive_summary"]["text"]
    assert "1 possible attack path combines" in text and "Making the most urgent fix would raise the score from 71 to 96, if it works" in text


def test_every_readable_format_shows_them_safely(client, scan):
    html = report(client, scan.id, "html").decode()
    assert "Attack paths" in html and "What to fix first" in html and "not proven" in html
    assert "<b>flaw</b>" not in html and "ENCODE-OUTPUT" in html
    assert html.index("What to fix first</h2>") < html.index("Findings (3)")    # not buried under a long list
    assert report(client, scan.id, "pdf").startswith(b"%PDF")


def test_options_apply(client, scan):
    executive = json.loads(report(client, scan.id, "json", audience="executive"))
    assert executive["attack_paths"]["paths"] and "ENCODE-OUTPUT" not in json.dumps(executive["top_fixes"])
    assert "shop.test" not in report(client, scan.id, "json", redact=True).decode()
    only = json.loads(report(client, scan.id, "json", sections=["top_fixes"]))
    assert "attack_paths" not in only and only["top_fixes"]


def test_nothing_known_is_not_called_safe(client, scan):
    Finding.query.filter_by(title="Cookie readable").delete()
    db.session.commit()
    assert "does not rule out an attack" in report(client, scan.id, "html").decode()
    assert report(client, scan.id, "pdf").startswith(b"%PDF")


def test_a_project_folder_has_fixes_but_no_attack_paths(client, scan):
    scan.asset.kind = "folder"
    db.session.commit()
    data = json.loads(report(client, scan.id, "json"))
    assert data["attack_paths"] is None and data["top_fixes"]["fixes"] and data["top_fixes"]["urgent"]["paths_left"] is None
    assert "Attack paths</h2>" not in report(client, scan.id, "html").decode()


def test_a_running_scan_is_not_judged(scan):
    scan.status = "running"
    data = builder.build(scan)
    assert data["attack_paths"] is None and data["top_fixes"] is None
