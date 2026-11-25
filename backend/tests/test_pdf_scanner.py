"""PDF Security Scanner: analyzer + API, using synthetic PDFs built here.
No real malware: the "suspicious" documents only contain the structures a
malicious PDF would use (inert strings), never a working payload."""
import io
import json
import zlib

import pytest

from app.api.pdf import sanitize_filename
from app.files import pdf_analyzer as pa


def build_pdf(objects: list[bytes], version: str = "1.7", prefix: bytes = b"", suffix: bytes = b"") -> bytes:
    out = bytearray(prefix + f"%PDF-{version}\n%\xe2\xe3\xcf\xd3\n".encode("latin-1"))
    for i, body in enumerate(objects, start=1):
        out += f"{i} 0 obj\n".encode() + body + b"\nendobj\n"
    out += b"trailer\n<< /Root 1 0 R >>\n%%EOF\n" + suffix
    return bytes(out)


CLEAN = build_pdf([b"<< /Type /Catalog /Pages 2 0 R >>", b"<< /Type /Pages /Kids [] /Count 0 >>"])


def stream_obj(dictionary: bytes, payload: bytes, flate: bool = True) -> bytes:
    data = zlib.compress(payload) if flate else payload
    filt = b" /Filter /FlateDecode" if flate else b""
    return b"<< " + dictionary + filt + b" /Length " + str(len(data)).encode() + b" >>\nstream\n" + data + b"\nendstream"


def finding_ids(result):
    return {f["id"] for f in result["findings"]}


# ── analyzer ─────────────────────────────────────────────────────────

def test_clean_pdf_scores_clean():
    r = pa.analyze(CLEAN, "clean.pdf")
    assert r["pdf_version"] == "1.7"
    assert r["risk_level"] == "clean" and r["risk_score"] == 0
    assert r["findings"] == []
    assert len(r["sha256"]) == 64


def test_rejects_non_pdf():
    with pytest.raises(pa.NotAPdf):
        pa.analyze(b"MZ\x90\x00 definitely an exe", "x.pdf")


def test_openaction_javascript_is_high_risk_with_indicators():
    pdf = build_pdf([
        b"<< /Type /Catalog /OpenAction 2 0 R >>",
        b"<< /S /JavaScript /JS (var s = unescape\\('%u9090%u9090'\\); eval\\(s\\);) >>",
    ])
    r = pa.analyze(pdf)
    ids = finding_ids(r)
    assert {"pdf.javascript", "pdf.auto_action"} <= ids
    js = r["javascript"][0]
    assert js["object"] == 2
    assert "eval()" in js["indicators"] and "unescape()" in js["indicators"]
    assert r["risk_level"] in ("high", "critical")


def test_javascript_in_compressed_stream_is_decoded():
    pdf = build_pdf([
        b"<< /Type /Catalog /Names << /JavaScript 2 0 R >> >>",
        b"<< /S /JavaScript /JS 3 0 R >>",
        stream_obj(b"", b"app.launchURL('http://198.51.100.7/x', true);"),
    ])
    r = pa.analyze(pdf)
    assert any("app.launchURL" in i for s in r["javascript"] for i in s["indicators"])


def test_hex_escaped_names_are_flagged_as_obfuscation():
    pdf = build_pdf([b"<< /Type /Catalog /OpenAction 2 0 R >>", b"<< /S /J#61vaScript /J#53 (app.alert\\(1\\)) >>"])
    r = pa.analyze(pdf)
    assert "pdf.obfuscation" in finding_ids(r)
    assert r["keywords"]["JavaScript"] == 1 and r["keywords"]["JS"] == 1


def test_launch_action_is_critical():
    pdf = build_pdf([b"<< /Type /Catalog /OpenAction 2 0 R >>", b"<< /S /Launch /F (cmd.exe) >>"])
    r = pa.analyze(pdf)
    assert r["findings"][0]["id"] == "pdf.launch"
    assert r["risk_level"] == "critical"


def test_embedded_executable_is_detected_hashed_and_never_written(tmp_path, monkeypatch):
    fake_pe = b"MZ" + b"\x00" * 64 + b"This program cannot be run in DOS mode (inert test bytes)"
    pdf = build_pdf([
        b"<< /Type /Catalog /Names << /EmbeddedFiles << /Names [(invoice.pdf) 2 0 R] >> >> >>",
        b"<< /Type /Filespec /F (invoice.pdf) /UF (invoice.pdf) /EF << /F 3 0 R >> >>",
        stream_obj(b"/Type /EmbeddedFile", fake_pe),
    ])
    monkeypatch.chdir(tmp_path)
    r = pa.analyze(pdf)
    att = r["attachments"][0]
    assert att["name"] == "invoice.pdf" and att["executable"] and att["mismatch"]
    assert att["size"] == len(fake_pe) and len(att["sha256"]) == 64
    assert r["risk_level"] == "critical"
    assert list(tmp_path.iterdir()) == []  # nothing extracted to disk


def test_urls_are_extracted_and_classified_not_fetched():
    pdf = build_pdf([
        b"<< /Type /Catalog >>",
        b"<< /Type /Annot /Subtype /Link /A << /S /URI /URI (https://example.com/docs) >> >>",
        b"<< /Type /Annot /Subtype /Link /A << /S /URI /URI (http://user@192.0.2.10/login) >> >>",
        b"<< /Type /Annot /Subtype /Link /A << /S /URI /URI <66696c653a2f2f2f633a2f77696e646f7773> >> >>",
    ])
    r = pa.analyze(pdf)
    by_url = {u["url"]: u for u in r["urls"]}
    assert by_url["https://example.com/docs"]["suspicious"] == []
    assert by_url["https://example.com/docs"]["domain"] == "example.com"
    bad = by_url["http://user@192.0.2.10/login"]["suspicious"]
    assert any("IP" in s for s in bad) and any("credentials" in s for s in bad)
    assert any("non-web scheme 'file'" in s for s in by_url["file:///c:/windows"]["suspicious"])


def test_object_stream_contents_are_inspected():
    inner = b"<< /S /JavaScript /JS (eval\\('1'\\)) >>"
    header = b"5 0 "
    objstm = stream_obj(b"/Type /ObjStm /N 1 /First " + str(len(header)).encode(), header + inner)
    r = pa.analyze(build_pdf([b"<< /Type /Catalog >>", objstm]))
    assert r["compressed_object_count"] == 1
    assert "pdf.javascript" in finding_ids(r)


def test_decompression_bomb_is_bounded(monkeypatch):
    monkeypatch.setattr(pa, "MAX_STREAM_INFLATE", 1024 * 1024)
    bomb = stream_obj(b"", b"\x00" * (5 * 1024 * 1024))   # ~5 KB compressed -> 5 MB
    r = pa.analyze(build_pdf([b"<< /Type /Catalog >>", bomb]))
    assert "pdf.inflate_limit" in finding_ids(r)
    assert any("Decompression limits" in l for l in r["limitations"])


def test_polyglot_trailing_data_and_incremental_updates():
    pdf = build_pdf([b"<< /Type /Catalog >>"], prefix=b"GIF89a" + b"\x00" * 10,
                    suffix=b"1 0 obj << >> endobj\n%%EOF\n" + b"A" * 2000)
    ids = finding_ids(pa.analyze(pdf))
    assert {"pdf.header_offset", "pdf.trailing_data", "pdf.incremental"} <= ids


def test_encrypted_pdf_reports_limitation():
    pdf = build_pdf([b"<< /Type /Catalog >>", b"<< /Filter /Standard /V 2 /R 3 >>"]).replace(
        b"<< /Root 1 0 R >>", b"<< /Root 1 0 R /Encrypt 2 0 R >>")
    r = pa.analyze(pdf)
    assert r["encrypted"] is True
    assert any("encrypted" in l and "never cracked" in l for l in r["limitations"])


def test_oversized_input_rejected(monkeypatch):
    monkeypatch.setattr(pa, "MAX_FILE_BYTES", 100)
    with pytest.raises(ValueError):
        pa.analyze(CLEAN + b" " * 200)


def test_previews_strip_control_characters():
    pdf = build_pdf([b"<< /S /JavaScript /JS (alert\\(1\\)\x1b[31m\x00\x07) >>"])
    preview = pa.analyze(pdf)["javascript"][0]["preview"]
    assert "\x1b" not in preview and "\x00" not in preview


@pytest.mark.parametrize("raw,expected", [
    ("../../windows/system32/evil.pdf", "evil.pdf"),
    ("C:\\Users\\x\\report.pdf", "report.pdf"),
    ("<script>.pdf", "_script_.pdf"),
    ("", "document.pdf"),
    ("...", "document.pdf"),
])
def test_filename_sanitization(raw, expected):
    assert sanitize_filename(raw) == expected


def test_risk_score_is_transparent():
    assert pa.risk_score([]) == 0
    assert pa.risk_score([{"severity": "medium"}]) == 35
    assert pa.risk_score([{"severity": "high"}, {"severity": "medium"}, {"severity": "low"}]) == 66
    assert pa.risk_score([{"severity": "critical"}] * 5) == 100


# ── API ──────────────────────────────────────────────────────────────

def upload(client, data: bytes, name="sample.pdf", force=False):
    return client.post("/api/pdf/analyses" + ("?force=1" if force else ""),
                       data={"file": (io.BytesIO(data), name), "actor": "analyst"},
                       content_type="multipart/form-data")


def test_api_requires_token(app):
    raw = app.test_client()
    assert raw.get("/api/pdf/analyses").status_code == 401
    assert raw.post("/api/pdf/analyses").status_code == 401


def test_api_upload_persist_list_get_export_delete(client):
    malicious = build_pdf([b"<< /Type /Catalog /OpenAction 2 0 R >>", b"<< /S /Launch /F (calc.exe) >>"])
    r = upload(client, malicious, "../../evil.pdf")
    assert r.status_code == 201
    body = r.get_json()
    assert body["filename"] == "evil.pdf" and body["risk_level"] == "critical" and body["duplicate"] is False
    aid = body["id"]

    again = upload(client, malicious)
    assert again.status_code == 200 and again.get_json()["duplicate"] is True and again.get_json()["id"] == aid
    assert upload(client, malicious, force=True).status_code == 201

    upload(client, CLEAN, "clean.pdf")
    listing = client.get("/api/pdf/analyses?risk=critical").get_json()
    assert listing["total"] == 2 and all(i["risk_level"] == "critical" for i in listing["items"])
    assert "result" not in listing["items"][0]
    assert client.get("/api/pdf/analyses?q=clean").get_json()["total"] == 1
    assert client.get(f"/api/pdf/analyses?q={body['sha256'][:10]}").get_json()["total"] == 2

    full = client.get(f"/api/pdf/analyses/{aid}").get_json()
    assert full["result"]["findings"][0]["id"] == "pdf.launch"

    exp = client.get(f"/api/pdf/analyses/{aid}/export?format=json")
    assert exp.status_code == 200 and json.loads(exp.data)["id"] == aid
    csv_text = client.get(f"/api/pdf/analyses/{aid}/export?format=csv").data.decode()
    assert "Launch action" in csv_text
    assert client.get(f"/api/pdf/analyses/{aid}/export?format=xml").status_code == 400

    events = client.get("/api/activity?kind=pdf")
    assert events.status_code == 200
    assert any(e["level"] == "warning" and "critical" in e["message"] for e in events.get_json())

    assert client.delete(f"/api/pdf/analyses/{aid}").status_code == 200
    assert client.get(f"/api/pdf/analyses/{aid}").status_code == 404


def test_api_rejects_bad_uploads(client):
    assert client.post("/api/pdf/analyses", data={}, content_type="multipart/form-data").status_code == 400
    assert upload(client, b"").status_code == 400
    assert upload(client, b"PK\x03\x04 zip pretending", "x.pdf").status_code == 415


def test_api_csv_export_neutralizes_formulas(client):
    from app.models import db, PdfAnalysis
    finding = {"id": "x", "title": "@SUM(1)", "severity": "low", "confidence": "low", "category": "links",
               "evidence": "=HYPERLINK(\"http://evil\")", "object_refs": [], "recommendation": "-2+3"}
    row = PdfAnalysis(filename="f.pdf", sha256="0" * 64, size=1, result=json.dumps({"findings": [finding]}))
    db.session.add(row)
    db.session.commit()
    text = client.get(f"/api/pdf/analyses/{row.id}/export?format=csv").data.decode()
    assert "'=HYPERLINK" in text and "'@SUM" in text and "'-2+3" in text
    assert ",=" not in text and ",@" not in text


def test_unterminated_objects_parse_in_linear_time():
    """Regression: a lazy obj...endobj regex took 138 s on 450 KB of
    unterminated objects and could not be interrupted by the time budget."""
    import time
    data = b"%PDF-1.7\n" + b"1 0 obj << >>\n" * 50_000 + b"1 0 obj << >> stream\n" * 20_000
    started = time.monotonic()
    r = pa.analyze(data)
    assert time.monotonic() - started < 5
    assert r["object_count"] == 70_000


def test_stream_containing_endobj_bytes_is_kept_whole():
    payload = b"binary endobj 9 0 obj junk"
    pdf = build_pdf([b"<< /Type /Catalog >>", stream_obj(b"/Type /EmbeddedFile", payload, flate=False)])
    att = pa.analyze(pdf)["attachments"][0]
    assert att["size"] == len(payload)


def test_api_large_upload_never_touches_disk(client, monkeypatch):
    """Werkzeug spools uploads over 500 KB to a temp file by default; VISTA
    keeps them in memory so an untrusted file never lands on disk."""
    import tempfile

    def refuse(*a, **k):
        raise AssertionError("upload was spooled to disk")
    monkeypatch.setattr(tempfile, "SpooledTemporaryFile", refuse)
    monkeypatch.setattr(tempfile, "TemporaryFile", refuse)
    monkeypatch.setattr(tempfile, "NamedTemporaryFile", refuse)
    big = build_pdf([b"<< /Type /Catalog >>", stream_obj(b"", b"x" * (2 * 1024 * 1024), flate=False)])
    r = upload(client, big, "big.pdf")
    assert r.status_code == 201, r.get_json()


def test_api_oversized_body_is_a_json_413(app, client):
    app.config["MAX_CONTENT_LENGTH"] = 1024
    r = upload(client, CLEAN + b" " * 4096)
    assert r.status_code == 413 and "too large" in r.get_json()["error"]


def test_api_unknown_ids_are_404(client):
    missing = "3f2b8c1e-0000-4000-8000-000000000000"
    assert client.get(f"/api/pdf/analyses/{missing}").status_code == 404
    assert client.delete(f"/api/pdf/analyses/{missing}").status_code == 404
    assert client.get(f"/api/pdf/analyses/{missing}/export?format=csv").status_code == 404


def test_api_pagination_validation(client):
    assert client.get("/api/pdf/analyses?page=x").status_code == 400
    assert client.get("/api/pdf/analyses?per_page=1000").get_json()["per_page"] == 100
