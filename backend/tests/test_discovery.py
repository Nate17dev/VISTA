"""Seed discovery (robots.txt, sitemaps, OpenAPI) and how ZAP and Nuclei use it."""
import json
import os
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

from app.scanning import discovery, nuclei, zap
from conftest import start_scan, wait_for_scan

O = "http://127.0.0.1:3000"


# ── parsing ──────────────────────────────────────────────────────────
def test_robots_paths_and_sitemaps_stay_on_the_origin():
    text = """User-agent: *
Disallow: /ftp
Disallow: /admin/*.bak   # cut at the wildcard
Allow: /public$
Disallow: /
Disallow: http://evil.example/x
Sitemap: http://127.0.0.1:3000/site.xml
Sitemap: http://evil.example/sitemap.xml
"""
    paths, sitemaps = discovery.parse_robots(text, O)
    assert paths == [f"{O}/ftp", f"{O}/admin/", f"{O}/public"]
    assert sitemaps == [f"{O}/site.xml"]


def test_sitemap_keeps_same_origin_locations_and_expands_no_entities():
    text = """<?xml version="1.0"?>
<!DOCTYPE x [<!ENTITY e SYSTEM "file:///c:/windows/win.ini">]>
<urlset><url><loc>http://127.0.0.1:3000/a?x=1&amp;y=2</loc></url>
<url><loc>&e;</loc></url>
<url><loc>https://127.0.0.1:3000/other-scheme</loc></url>
<url><loc>http://127.0.0.1:3001/other-port</loc></url></urlset>"""
    assert discovery.parse_sitemap(text, O) == [f"{O}/a?x=1&y=2"]


@pytest.mark.parametrize("url", [
    "http://127.0.0.1:3000/a b", "http://127.0.0.1:3000/a\r\nHost: x", "http://127.0.0.1:3000\\@evil/",
    "javascript:alert(1)", "http://127.0.0.1@evil.example:3000/", "http://127.0.0.1:3000/" + "a" * 3000,
])
def test_unsafe_or_foreign_urls_are_refused(url):
    assert discovery.same_origin(url, O) is None


def test_default_ports_are_one_origin():
    assert discovery.origin_of("http://example.test:80/x") == discovery.origin_of("http://example.test/")
    assert discovery.origin_of("example.test") is None


def test_openapi_from_swagger_ui_express_script():
    script = 'window.onload = function() { var options = {\n  "swaggerDoc": {"openapi": "3.0.0", "servers": [{"url": "http://elsewhere.example/b2b/v2"}],' \
             ' "paths": {"/orders": {}, "/orders/{id}": {}}},\n  "customOptions": {}\n}; }'
    doc = discovery.openapi_from_swagger_ui_init(script)
    assert doc["openapi"] == "3.0.0"
    # The server's host is ignored, its path kept; templated paths are skipped.
    assert discovery.openapi_seeds(doc, O) == [f"{O}/b2b/v2/orders"]
    assert discovery.openapi_from_swagger_ui_init('{"swaggerDoc": {"not": "openapi"}}') is None
    assert discovery.openapi_from_swagger_ui_init("no document here") is None


def test_nuclei_bases_are_distinct_paths_with_the_target_first():
    urls = [f"{O}/ftp", f"{O}/ftp/legal.md", f"{O}/rest/products/search?q=a", f"{O}/main.js",
            f"{O}/assets/logo.png", "http://evil.example/x", f"{O}/api/Orders"]
    assert discovery.nuclei_bases(f"{O}/", urls) == [f"{O}/", f"{O}/ftp", f"{O}/rest/products/search", f"{O}/api/Orders"]
    assert len(discovery.nuclei_bases(f"{O}/", [f"{O}/d{i}/x" for i in range(100)], limit=5)) == 5


# ── against a real local server ──────────────────────────────────────
class _Site(BaseHTTPRequestHandler):
    pages: dict = {}
    seen: list = []

    def do_GET(self):  # noqa: N802
        type(self).seen.append(self.path)
        page = self.pages.get(self.path)
        if page is None:
            self.send_response(404)
            self.end_headers()
            return
        status, body = page
        self.send_response(status)
        if status in (301, 302):
            self.send_header("Location", body)
            body = ""
        self.end_headers()
        self.wfile.write(body.encode())

    def log_message(self, *args):
        pass


def _serve(pages):
    handler = type("Site", (_Site,), {"pages": pages, "seen": []})
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, handler, f"http://127.0.0.1:{server.server_address[1]}"


def test_discover_reads_robots_sitemap_and_swagger_ui_and_never_leaves_the_origin():
    other, other_handler, other_origin = _serve({"/openapi.json": (200, '{"openapi": "3.0.0", "paths": {"/stolen": {}}}')})
    pages = {}
    site, handler, origin = _serve(pages)
    try:
        pages.update({
            "/robots.txt": (200, f"Disallow: /ftp\nSitemap: {other_origin}/sitemap.xml\n"),
            "/sitemap.xml": (200, f"<urlset><url><loc>{origin}/about</loc></url><url><loc>{other_origin}/x</loc></url></urlset>"),
            "/openapi.json": (302, f"{other_origin}/openapi.json"),      # a redirect elsewhere is not followed
            "/api-docs/": (200, "<html><script src='./swagger-ui-init.js'></script>swagger-ui</html>"),
            "/swagger.json": (200, f"<html><script src='{other_origin}/swagger-ui-init.js'></script></html>"),
            "/api-docs/swagger-ui-init.js": (200, 'var options = {"swaggerDoc": {"openapi": "3.0.0", "paths": {"/api/Orders": {}}}};'),
        })
        found = discovery.discover(origin + "/")
        assert found.seeds == [f"{origin}/ftp", f"{origin}/about", f"{origin}/api/Orders"]
        assert found.openapi_url == f"{origin}/api-docs/swagger-ui-init.js"
        assert other_handler.seen == []                      # nothing was ever sent to the other server
        assert all(p.startswith("/") for p in handler.seen)
    finally:
        site.shutdown()
        other.shutdown()


def test_oversized_responses_are_skipped(monkeypatch):
    monkeypatch.setattr(discovery, "MAX_BYTES", 100)
    site, _, origin = _serve({"/robots.txt": (200, "Disallow: /big\n" + "#" * 500)})
    try:
        assert discovery.discover(origin).seeds == []
    finally:
        site.shutdown()


def test_unreachable_target_gives_an_empty_result():
    assert discovery.discover("http://127.0.0.1:9/").seeds == []


# ── how the scanners use it ─────────────────────────────────────────
def test_zap_plan_requests_seeds_imports_openapi_and_exports_urls():
    plan = zap.build_plan(f"{O}/", zap.ZapOptions(mode="active"), "C:/r", "report",
                          seeds=[f"{O}/ftp"], openapi_file="C:/r/openapi.json", urls_file="C:/r/urls.txt")
    types = [j["type"] for j in plan["jobs"]]
    assert types == ["requestor", "openapi", "spider", "passiveScan-wait", "activeScan", "export", "report"]
    jobs = {j["type"]: j for j in plan["jobs"]}
    assert jobs["requestor"]["requests"] == [{"url": f"{O}/ftp", "method": "GET"}]
    assert jobs["openapi"]["parameters"]["targetUrl"] == O         # never the document's own servers
    assert jobs["spider"]["parameters"]["parseRobotsTxt"] is True
    assert jobs["export"]["parameters"] == {"context": "vista", "type": "url", "source": "all", "fileName": "C:/r/urls.txt"}
    assert plan["env"]["contexts"][0]["includePaths"] == [f"\\Q{O}\\E(?:[:/?#].*)?"]


def test_zap_plan_without_discovery_is_unchanged():
    plan = zap.build_plan(f"{O}/", zap.ZapOptions(), "C:/r", "report")
    assert [j["type"] for j in plan["jobs"]] == ["spider", "passiveScan-wait", "report"]


def test_nuclei_takes_a_list_instead_of_one_target():
    args = nuclei.build_command("nuclei.exe", f"{O}/", nuclei.NucleiOptions(), None, target_list="C:/t/list.txt")
    assert args[1:3] == ["-list", "C:/t/list.txt"] and "-target" not in args
    assert nuclei.build_command("nuclei.exe", f"{O}/", nuclei.NucleiOptions(), None)[1:3] == ["-target", f"{O}/"]


def test_nuclei_waits_for_zap_and_tests_what_zap_and_discovery_found(client, authorized_asset, fake_scanners):
    fake_scanners.published = {f"{O}/robots.txt": (200, "text/plain", "Disallow: /ftp\n")}
    fake_scanners.outputs["zap"]["urls"] = f"{O}/\n{O}/rest/products/search?q=1\n{O}/main.js\nhttp://evil.example/x\n"
    scan = start_scan(client, target=f"{O}/", scanners=["nuclei", "zap"]).json
    done = wait_for_scan(client, scan["id"])
    assert done["status"] == "completed"

    order = ["zap" if "-autorun" in c else "nuclei" for c in fake_scanners.calls]
    assert order == ["zap", "nuclei", "nuclei"]
    assert fake_scanners.zap_plan["jobs"][0]["requests"] == [{"url": f"{O}/ftp", "method": "GET"}]
    full, paths = fake_scanners.calls[1], fake_scanners.calls[2]
    # Pass 1: the target alone, every selected template (no -t: all installed).
    assert full[1:3] == ["-target", f"{O}/"] and "-t" not in full
    # Pass 2: the discovered paths with the path-oriented templates only.
    assert paths[1] == "-list" and fake_scanners.nuclei_list == [f"{O}/ftp", f"{O}/rest/products/search"]
    templates = [paths[i + 1].replace("\\", "/").rsplit("/", 2)[-2:] for i, a in enumerate(paths) if a == "-t"]
    assert templates == [["http", "exposures"], ["http", "misconfiguration"]]
    # Canned output is identical in both passes: stored once.
    assert jobs_findings(client, scan["id"], "nuclei") == len({f["fingerprint"] for f in client.get(f"/api/scans/{scan['id']}/findings").json if f["scanner"] == "nuclei"})

    jobs = {j["scanner"]: j for j in client.get(f"/api/scans/{scan['id']}").json["jobs"]}
    from app.models import ScanJob, db
    notes = json.loads(db.session.get(ScanJob, jobs["nuclei"]["id"]).parse_notes)
    assert notes["discovery"]["zap_urls"] == 3 and notes["discovery"]["nuclei_targets"] == 3

    from app import config as app_config
    temp = app_config.VISTA_HOME / "temp"
    assert not [p for p in os.listdir(temp) if p.startswith(("scan-", "nuclei-targets-", "zap-"))]


def jobs_findings(client, scan_id, scanner):
    return next(j["findings_count"] for j in client.get(f"/api/scans/{scan_id}").json["jobs"] if j["scanner"] == scanner)


def test_nuclei_alone_still_scans_a_single_target_when_nothing_is_published(client, authorized_asset, fake_scanners):
    scan = start_scan(client, target=f"{O}/", scanners=["nuclei"]).json
    assert wait_for_scan(client, scan["id"])["status"] == "completed"
    assert len(fake_scanners.calls) == 1
    args = fake_scanners.calls[0]
    assert "-target" in args and "-list" not in args


def test_no_path_pass_when_the_operator_chose_other_categories(client, authorized_asset, fake_scanners):
    fake_scanners.published = {f"{O}/robots.txt": (200, "text/plain", "Disallow: /ftp\n")}
    scan = start_scan(client, target=f"{O}/", scanners=["nuclei"], options={"nuclei": {"categories": ["cve"]}}).json
    assert wait_for_scan(client, scan["id"])["status"] == "completed"
    assert len(fake_scanners.calls) == 1


def test_a_failed_first_pass_skips_the_path_pass(client, authorized_asset, fake_scanners):
    fake_scanners.published = {f"{O}/robots.txt": (200, "text/plain", "Disallow: /ftp\n")}
    fake_scanners.outputs["nuclei"]["exit"] = 2
    scan = start_scan(client, target=f"{O}/", scanners=["nuclei"]).json
    assert wait_for_scan(client, scan["id"])["status"] != "completed"
    assert len(fake_scanners.calls) == 1
