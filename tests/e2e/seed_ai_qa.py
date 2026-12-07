"""Seed a throwaway VISTA_HOME with one scan, one finding and one AI analysis,
for visual QA of the AI Analysis views (tests/e2e/ui-ai-shots.mjs).

The analysis payload is run through the backend's own schema parser first,
exactly as a provider response would be. Never point this at a real home:
it refuses unless VISTA_HOME is a temp directory created for QA.
"""
import json
import os
import sys
from datetime import datetime, timedelta, timezone

home = os.environ.get("VISTA_HOME", "")
if "vista-uiai-" not in home:
    sys.exit("refusing to seed: VISTA_HOME is not a QA temp directory")

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "backend"))
from app import create_app  # noqa: E402
from app.ai.schemas import Analysis as AnalysisSchema, parse  # noqa: E402
from app.models import AIAnalysis, Asset, Finding, Scan, db  # noqa: E402

payload = json.loads(sys.argv[1])
app, _ = create_app()
with app.app_context():
    db.create_all()
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    asset = Asset(host="web-01", name="web-01", environment="production", authorized=True, authorization_ref="UI-QA", authorized_by="Neo", authorized_at=now)
    db.session.add(asset)
    db.session.flush()
    scan = Scan(asset_id=asset.id, target="web-01", requested_target="http://web-01:8080/", status="completed", started_at=now - timedelta(minutes=9), finished_at=now - timedelta(minutes=2), confirmed_by="Neo")
    db.session.add(scan)
    db.session.flush()
    finding = Finding(
        scan_id=scan.id,
        identity_key="qa-log4shell",
        scanner="nuclei",
        title="Apache Log4j remote code execution",
        severity="critical",
        port=8080,
        service="http",
        sources="nuclei",
        description="JNDI lookup in a request header was resolved by the server (out-of-band DNS callback).",
        host="web-01",
        ip="10.0.4.21",
        protocol="tcp",
        url="http://web-01:8080/api/login",
        template_id="CVE-2021-44228",
        cve_ids=json.dumps(["CVE-2021-44228"]),
        cwe_ids=json.dumps(["CWE-917"]),
        cvss_score=10.0,
        cvss_vector="CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H",
        cvss_source="scanner",
        cvss_version="3.1",
    )
    db.session.add(finding)
    db.session.flush()
    validated = parse(AnalysisSchema, json.dumps(payload))
    body = validated.model_dump() if hasattr(validated, "model_dump") else validated
    db.session.add(AIAnalysis(finding_id=finding.id, model=sys.argv[2], payload=json.dumps(body), latency_ms=6200, created_at=now - timedelta(minutes=1)))
    db.session.commit()
    print("seeded", finding.id)
