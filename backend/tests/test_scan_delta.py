"""Scan delta: new / fixed / still-present findings versus the previous scan."""
from datetime import datetime

import pytest

from app.models import db, Finding, Scan


def _scan(asset, started, status="completed", keys=()):
    scan = Scan(asset_id=asset.id, target=asset.host, status=status, started_at=started)
    db.session.add(scan)
    db.session.flush()
    for k in keys:
        db.session.add(Finding(scan_id=scan.id, identity_key=k, title=k.upper(),
                               severity="medium", scanner="zap"))
    db.session.commit()
    return scan


def test_delta_classifies_new_fixed_and_unchanged(client, authorized_asset):
    _scan(authorized_asset, datetime(2026, 1, 1, 10, 0), keys=("a", "b", "c"))
    cur = _scan(authorized_asset, datetime(2026, 1, 2, 10, 0), keys=("b", "c", "d"))

    r = client.get(f"/api/scans/{cur.id}/delta")
    assert r.status_code == 200
    body = r.json
    assert body["baseline"] is False
    assert body["counts"] == {"new": 1, "fixed": 1, "unchanged": 2}
    assert {f["identity_key"] for f in body["new"]} == {"d"}
    assert {f["identity_key"] for f in body["fixed"]} == {"a"}
    assert {f["identity_key"] for f in body["unchanged"]} == {"b", "c"}


def test_delta_is_baseline_when_no_previous_scan(client, authorized_asset):
    cur = _scan(authorized_asset, datetime(2026, 1, 1, 10, 0), keys=("x", "y"))

    body = client.get(f"/api/scans/{cur.id}/delta").json
    assert body["baseline"] is True
    assert body["previous_scan_id"] is None
    assert body["counts"] == {"new": 2, "fixed": 0, "unchanged": 0}


def test_delta_uses_the_most_recent_finished_scan_as_baseline(client, authorized_asset):
    _scan(authorized_asset, datetime(2026, 1, 1, 10, 0), keys=("old",))
    recent = _scan(authorized_asset, datetime(2026, 1, 2, 10, 0), keys=("a",))
    cur = _scan(authorized_asset, datetime(2026, 1, 3, 10, 0), keys=("a",))

    body = client.get(f"/api/scans/{cur.id}/delta").json
    assert body["previous_scan_id"] == recent.id
    assert body["counts"] == {"new": 0, "fixed": 0, "unchanged": 1}


def test_delta_ignores_unfinished_scans_as_baseline(client, authorized_asset):
    _scan(authorized_asset, datetime(2026, 1, 1, 10, 0), status="running", keys=("a",))
    cur = _scan(authorized_asset, datetime(2026, 1, 2, 10, 0), keys=("a", "b"))

    body = client.get(f"/api/scans/{cur.id}/delta").json
    assert body["baseline"] is True
    assert body["counts"]["new"] == 2


def test_delta_404_for_unknown_scan(client, authorized_asset):
    assert client.get("/api/scans/does-not-exist/delta").status_code == 404
