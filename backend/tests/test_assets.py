"""Asset owner and OS, and importing assets from CSV or an nmap report."""
from datetime import timedelta

from sqlalchemy import inspect, text

from app.migrations import LATEST, upgrade
from app.models import Asset, Event, ReconHost, ReconRange, ReconSweep, db, utcnow

NMAP_XML = """<?xml version="1.0"?>
<!DOCTYPE nmaprun>
<nmaprun scanner="nmap" args="nmap -sn 10.0.0.0/29">
  <host><status state="up"/><address addr="10.0.0.5" addrtype="ipv4"/><address addr="AA:BB:CC:DD:EE:FF" addrtype="mac"/>
    <hostnames><hostname name="web-01.lab.local" type="PTR"/></hostnames>
    <os><osmatch name="Linux 5.x" accuracy="96"/></os></host>
  <host><status state="down"/><address addr="10.0.0.6" addrtype="ipv4"/></host>
  <host><status state="up"/><address addr="10.0.0.7" addrtype="ipv4"/></host>
</nmaprun>"""


def _asset(client, **extra):
    resp = client.post("/api/assets", json={"host": "10.1.1.1", "environment": "lab", **extra})
    assert resp.status_code == 201, resp.json
    return resp.json


# ── owner and OS ──────────────────────────────────────────────────────
def test_owner_and_os_are_stored_and_edited(client):
    a = _asset(client, owner="Platform team", os="Ubuntu 22.04")
    assert a["owner"] == "Platform team" and a["os"] == {"name": "Ubuntu 22.04", "source": "operator", "accuracy": None, "seen_at": None}
    resp = client.put(f"/api/assets/{a['id']}/details", json={"owner": "  SecOps ", "actor": "sam"})
    assert resp.status_code == 200 and resp.json["owner"] == "SecOps"
    assert Event.query.filter(Event.message.like("%details updated (owner)%")).count() == 1
    cleared = client.put(f"/api/assets/{a['id']}/details", json={"owner": "", "os": None}).json
    assert cleared["owner"] is None and cleared["os"] is None


def test_details_reject_bad_input_and_never_touch_authorization(client):
    a = _asset(client)
    assert client.put(f"/api/assets/{a['id']}/details", json={"authorized": True}).status_code == 400
    assert client.put(f"/api/assets/{a['id']}/details", json={"name": ""}).status_code == 400
    assert client.put(f"/api/assets/{a['id']}/details", json={"owner": 5}).status_code == 400
    assert client.put(f"/api/assets/{a['id']}/details", json={"environment": "moon"}).status_code == 400
    assert client.put("/api/assets/nope/details", json={}).status_code == 404
    assert client.get(f"/api/assets/{a['id']}").json["authorized"] is False


def test_os_falls_back_to_nmaps_newest_guess_labelled_as_nmap(client):
    a = _asset(client)
    rng = ReconRange(cidr="10.1.1.0/24", label="lab", authorized=True, authorization_ref="X", authorized_by="y")
    db.session.add(rng)
    db.session.flush()
    old, new = (ReconSweep(range_id=rng.id, cidr=rng.cidr, status="completed") for _ in range(2))
    db.session.add_all([old, new])
    db.session.flush()
    db.session.add_all([
        ReconHost(sweep_id=old.id, address="10.1.1.1", os_name="Windows 10", os_accuracy=88, seen_at=utcnow() - timedelta(days=2)),
        ReconHost(sweep_id=new.id, address="10.1.1.1", os_name="Windows Server 2019", os_accuracy=93, seen_at=utcnow()),
        ReconHost(sweep_id=new.id, address="10.1.1.2", os_name="Linux"),
    ])
    db.session.commit()
    os_ = client.get(f"/api/assets/{a['id']}").json["os"]
    assert os_["name"] == "Windows Server 2019" and os_["source"] == "nmap" and os_["accuracy"] == 93
    # an operator entry wins over the guess
    client.put(f"/api/assets/{a['id']}/details", json={"os": "Windows Server 2022"})
    assert client.get(f"/api/assets/{a['id']}").json["os"]["source"] == "operator"


def test_upgrade_adds_owner_and_os_and_keeps_assets(app):
    with db.engine.begin() as conn:
        conn.execute(text("DROP TABLE assets"))
        conn.execute(text("CREATE TABLE assets (id VARCHAR(36) PRIMARY KEY, host VARCHAR(253) NOT NULL UNIQUE, "
                          "name VARCHAR(120) NOT NULL, environment VARCHAR(20) NOT NULL, authorized BOOLEAN NOT NULL, "
                          "authorization_ref VARCHAR(255), authorized_by VARCHAR(120), authorized_at DATETIME, created_at DATETIME)"))
        conn.execute(text("INSERT INTO assets (id, host, name, environment, authorized) VALUES ('a1', 'h.example', 'h', 'lab', 1)"))
        conn.execute(text("DELETE FROM schema_version WHERE version >= 6"))
    assert upgrade(db) == LATEST
    assert {"owner", "os", "kind"} <= {c["name"] for c in inspect(db.engine).get_columns("assets")}
    with db.engine.connect() as conn:
        assert conn.execute(text("SELECT kind FROM assets WHERE id='a1'")).scalar() == "host"
        assert conn.execute(text("SELECT authorized FROM assets WHERE id='a1'")).scalar() == 1


# ── import ────────────────────────────────────────────────────────────
CSV = "Host,Name,Environment,Owner,OS\n10.2.0.1,router,staging,NetOps,RouterOS\n\n10.2.0.2,,,,\nnot a host!,x,lab,,\n10.2.0.1,dup,lab,,\n10.2.0.3,y,moon,,\n"


def test_csv_preview_changes_nothing(client):
    body = client.post("/api/assets/import", json={"format": "csv", "content": CSV, "preview": True}).json
    assert [r["host"] for r in body["would_add"]] == ["10.2.0.1", "10.2.0.2"]
    assert body["would_add"][1]["name"] == "10.2.0.2" and body["would_add"][1]["environment"] == "lab"
    assert {p["line"] for p in body["problems"]} == {5, 7}
    assert body["skipped"] == [{"line": 6, "host": "10.2.0.1", "reason": "listed twice in the file"}]
    assert Asset.query.count() == 0


def test_csv_import_registers_hosts_unauthorized_and_skips_existing(client):
    _asset(client, host="10.2.0.2", authorized=True, authorization_ref="CHG-9", authorized_by="sam")
    resp = client.post("/api/assets/import", json={"format": "csv", "content": CSV, "actor": "sam"})
    assert resp.status_code == 201
    added = resp.json["added"]
    assert [a["host"] for a in added] == ["10.2.0.1"]
    assert added[0]["owner"] == "NetOps" and added[0]["environment"] == "staging" and added[0]["authorized"] is False
    assert any(s["reason"] == "already registered" for s in resp.json["skipped"])
    existing = Asset.query.filter_by(host="10.2.0.2").one()
    assert existing.authorized and existing.authorization_ref == "CHG-9"      # not overwritten
    assert Event.query.filter(Event.message.like("1 host imported from CSV (not authorized)")).count() == 1


def test_authorization_columns_in_a_file_are_ignored(client):
    content = "host,authorized,authorization_ref,authorized_by\n10.3.0.1,true,FAKE,mallory\n"
    added = client.post("/api/assets/import", json={"format": "csv", "content": content}).json["added"]
    assert added[0]["authorized"] is False and added[0]["authorization_ref"] is None


def test_nmap_import_takes_up_hosts_and_their_names(client):
    body = client.post("/api/assets/import", json={"format": "nmap", "content": NMAP_XML, "environment": "staging"}).json
    hosts = {a["host"]: a for a in body["added"]}
    assert set(hosts) == {"10.0.0.5", "10.0.0.7"}
    assert hosts["10.0.0.5"]["name"] == "web-01.lab.local" and hosts["10.0.0.5"]["environment"] == "staging"
    assert hosts["10.0.0.5"]["os"] is None           # nmap's guess is not copied in without its provenance


def test_bad_files_are_refused(client):
    cases = [
        {"format": "csv", "content": ""},
        {"format": "csv", "content": "name,owner\nx,y\n"},
        {"format": "xlsx", "content": "a"},
        {"format": "nmap", "content": "<foo/>"},
        {"format": "nmap", "content": "<nmaprun><host>"},
        {"format": "nmap", "content": '<?xml version="1.0"?><!DOCTYPE x [<!ENTITY a "b">]><nmaprun>&a;</nmaprun>'},
        {"format": "csv", "content": "host\n10.0.0.1\n", "environment": "moon"},
        {"format": "csv", "content": "host\n" + "10.0.0.1\n" * 300_000},
    ]
    for case in cases:
        resp = client.post("/api/assets/import", json=case)
        assert resp.status_code == 400, (case["format"], case["content"][:40], resp.json)
    assert Asset.query.count() == 0
