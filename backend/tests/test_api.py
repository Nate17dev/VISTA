from conftest import start_scan, wait_for_scan


def test_list_scans_empty(client):
    resp = client.get("/api/scans")
    assert resp.status_code == 200
    assert resp.json == []


def test_start_scan_requires_target(client):
    resp = client.post("/api/scans", json={})
    assert resp.status_code == 400


def test_start_scan_creates_a_session_with_one_job_per_scanner(client, authorized_asset, fake_scanners):
    resp = start_scan(client)
    assert resp.status_code == 201
    body = resp.json
    assert body["target"] == "127.0.0.1"
    assert body["status"] in ("pending", "running", "completed")
    assert sorted(j["scanner"] for j in body["jobs"]) == ["nikto", "nmap", "nuclei"]
    assert len({j["id"] for j in body["jobs"]}) == 3
    wait_for_scan(client, body["id"])


def test_start_scan_requires_permission_confirmation(client, authorized_asset, fake_scanners):
    resp = client.post("/api/scans", json={"target": "127.0.0.1"})
    assert resp.status_code == 400
    assert "permission" in resp.json["error"]


def test_get_missing_scan_404(client):
    resp = client.get("/api/scans/does-not-exist")
    assert resp.status_code == 404


def test_unknown_api_path_returns_json_404_not_html(client):
    resp = client.get("/api/totally/unknown/path")
    assert resp.status_code == 404
    assert resp.is_json
    assert resp.json == {"error": "not found"}


def test_dashboard_summary(client):
    resp = client.get("/api/dashboard/summary")
    assert resp.status_code == 200
    assert "engines_online" in resp.json
    assert "engines_total" in resp.json


def test_tools_health_returns_all_tools(client):
    resp = client.get("/api/tools/health")
    assert resp.status_code == 200
    names = {t["tool"] for t in resp.json}
    assert {"nmap", "nuclei", "nikto", "clamscan", "yara64", "perl"} <= names


def test_tools_health_survives_concurrent_polling(client):
    # Two rapid successive polls should both succeed (regression test for
    # the read-then-insert race that used to 500 under concurrent polling).
    r1 = client.get("/api/tools/health")
    r2 = client.get("/api/tools/health")
    assert r1.status_code == 200
    assert r2.status_code == 200
