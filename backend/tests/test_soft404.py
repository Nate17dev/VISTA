"""Catch-all ("soft 404") check: drop path findings that are only the site's
catch-all page, keep everything else."""
import json
from types import SimpleNamespace

import pytest
from conftest import start_scan, wait_for_scan

from app.scanning import discovery, soft404

O = "http://127.0.0.1:3000"
SPA = (200, "text/html", "<!doctype html><html><body><app-root></app-root><script src=main.js></script></body></html>")
FTP = (200, "text/html", "<html><body><h1>listing directory /ftp</h1><a href=acquisitions.md>acquisitions.md</a></body></html>")


class CatchAll:
    """A site that returns its home page for any unknown address, like
    OWASP Juice Shop. `real` maps paths that exist to their responses."""

    def __init__(self, real=None, fallback=SPA):
        self.real = real or {}
        self.fallback = fallback
        self.requested = []

    def get(self, url):
        self.requested.append(url)
        path = url[len(O):] or "/"
        return self.real.get(path, self.fallback)


def finding(url):
    return SimpleNamespace(url=url, title=f"finding at {url}")


@pytest.fixture
def site(monkeypatch):
    s = CatchAll(real={"/ftp/": FTP})
    monkeypatch.setattr(discovery, "_get", s.get)
    return s


def test_catch_all_hits_are_dropped_and_real_paths_kept(site):
    findings = [finding(u) for u in ("/", "/.htpasswd", "/users.json", "/ftp/", "/public/", "/JAMonAdmin.jsp", None)]
    result = soft404.check(findings, O)
    assert [f.url for f in result.kept] == ["/", "/ftp/", None]
    assert sorted(f.url for f, _ in result.dropped) == ["/.htpasswd", "/JAMonAdmin.jsp", "/public/", "/users.json"]
    assert result.summary()["dropped"] == 4 and result.unchecked == 0


def test_probe_has_the_same_folder_extension_and_slash():
    assert soft404._probe_path("/users.json").endswith(".json") and soft404._probe_path("/users.json").startswith("/vista-")
    assert soft404._probe_path("/public/").endswith("/")
    assert soft404._probe_path("/a/b/c.php").startswith("/a/b/vista-") and soft404._probe_path("/a/b/c.php").endswith(".php")
    assert soft404._probe_path("/x") != soft404._probe_path("/x")   # never guessable


def test_a_site_that_returns_404_for_unknown_paths_keeps_everything(monkeypatch):
    site = CatchAll(real={"/.htpasswd": (200, "text/plain", "admin:$apr1$x")}, fallback=(404, "", ""))
    monkeypatch.setattr(discovery, "_get", site.get)
    result = soft404.check([finding("/.htpasswd"), finding("/backup/")], O)
    assert len(result.kept) == 2 and not result.dropped


def test_a_catch_all_page_with_a_changing_nonce_still_matches():
    a = (200, "text/html", "<html>" + "x" * 4000 + "<meta name=csrf content=aaaaaaaa></html>")
    b = (200, "text/html", "<html>" + "x" * 4000 + "<meta name=csrf content=bbbbbbbb></html>")
    assert soft404.same_page(a, b)
    assert not soft404.same_page(a, FTP)
    assert not soft404.same_page((302, "", ""), (302, "", ""))   # redirects are never "the same page"
    assert not soft404.same_page(None, SPA) and not soft404.same_page(SPA, None)


def test_unreachable_target_keeps_every_finding(monkeypatch):
    monkeypatch.setattr(discovery, "_get", lambda url: None)
    result = soft404.check([finding("/.htpasswd")], O)
    assert len(result.kept) == 1 and not result.dropped


def test_only_the_targets_own_origin_is_fetched(site):
    soft404.check([finding("//evil.example/x"), finding("/a b"), finding("/users.json")], O)
    assert site.requested and all(u.startswith(O + "/") for u in site.requested)


def test_request_budget_keeps_the_rest_unchecked(site, monkeypatch):
    monkeypatch.setattr(soft404, "MAX_CHECKS", 2)
    result = soft404.check([finding(f"/f{i}.json") for i in range(5)], O)
    assert len(result.dropped) == 2 and result.unchecked == 3 and len(result.kept) == 3


def test_nikto_origin():
    assert soft404.nikto_origin("127.0.0.1", 3000, False) == O
    assert soft404.nikto_origin("app.lab.internal", 443, True) == "https://app.lab.internal"
    assert soft404.nikto_origin("::1", 8080, None) == "http://[::1]:8080"
    assert soft404.nikto_origin("", 80, None) is None


# ── through a Nikto job ──────────────────────────────────────────────
def test_nikto_job_drops_catch_all_findings_and_notes_it(client, authorized_asset, fake_scanners):
    fake_scanners.published = CatchAll(real={"/ftp/": FTP})
    fake_scanners.outputs["nikto"]["structured"] = json.dumps([{"host": "127.0.0.1", "port": "3000", "vulnerabilities": [
        {"id": "000287", "method": "GET", "url": "/", "msg": "Retrieved access-control-allow-origin header: *."},
        {"id": "001675", "method": "GET", "url": "/ftp/", "msg": "This might be interesting."},
        {"id": "002739", "method": "GET", "url": "/.htpasswd", "msg": "Contains authorization information."},
        {"id": "007211", "method": "GET", "url": "/users.json", "msg": "This might be interesting."}]}])
    scan = wait_for_scan(client, start_scan(client, target="http://127.0.0.1:3000/", scanners=["nikto"]).json["id"])
    job = scan["jobs"][0]
    assert job["status"] == "completed" and job["findings_count"] == 2
    assert job["parse_notes"]["soft_404"]["dropped"] == 2
    assert sorted(job["parse_notes"]["soft_404"]["examples"]) == ["/.htpasswd", "/users.json"]
    urls = sorted(f["url"] for f in client.get(f"/api/scans/{scan['id']}/findings").json)
    assert urls == ["/", "/ftp/"]
