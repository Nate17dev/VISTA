"""Static PDF security analysis, standard library only.

Why no pikepdf / PyMuPDF: both are compiled extensions, and this machine's
Windows Application Control already blocks compiled wheels (the reason
SQLAlchemy is pinned below 2.1). A pdfid-style byte-level analyzer keeps
the frozen backend pure Python and still covers what matters for triage:
active content, actions, attachments, URLs, obfuscation and structure.

Safety rules, all enforced here:
* The file is analysed in memory. Nothing it contains is written to disk,
  executed, rendered, or fetched - extracted URLs are only parsed as text.
* Every expensive step is bounded: input size, per-stream and total
  decompressed bytes (decompression bombs), object count, and wall time.
  Hitting a bound produces a partial result plus a stated limitation,
  never a hang.
* Everything taken from the file is untrusted text: previews are clipped
  and stripped of control characters before they leave this module.
"""
from __future__ import annotations

import bisect
import hashlib
import re
import time
import zlib
from dataclasses import dataclass, field
from urllib.parse import urlsplit

MAX_FILE_BYTES = 50 * 1024 * 1024
MAX_STREAM_INFLATE = 8 * 1024 * 1024      # per stream
MAX_TOTAL_INFLATE = 64 * 1024 * 1024      # whole document
MAX_OBJECTS = 200_000
TIME_BUDGET_SECONDS = 30.0
HEADER_WINDOW = 1024                      # the spec lets %PDF- appear in the first 1 KiB
MAX_LIST_ITEMS = 200                      # cap on URLs / scripts / attachments reported

ANALYZER_VERSION = "1.0"


class NotAPdf(ValueError):
    pass


# pdfid's keyword set: names whose presence is security-relevant.
KEYWORDS = ("JS", "JavaScript", "AA", "OpenAction", "Launch", "EmbeddedFile", "EmbeddedFiles",
            "RichMedia", "AcroForm", "XFA", "URI", "GoToR", "GoToE", "SubmitForm", "ImportData",
            "JBIG2Decode", "ObjStm", "Encrypt")
_NAME = re.compile(rb"/([A-Za-z0-9#_.\-]+)")
_HEX_ESCAPE = re.compile(rb"#([0-9A-Fa-f]{2})")
# Object boundaries are found by position lists + bisect, never by a lazy
# `obj (.*?) endobj` regex: that backtracks quadratically on files full of
# unterminated objects (measured: 450 KB took 138 s) and cannot be
# interrupted by the time budget mid-match.
_OBJ_HEAD = re.compile(rb"(\d{1,10})[ \t\r\n\f\x00]+(\d{1,5})[ \t\r\n\f\x00]+obj\b")
_ENDOBJ = re.compile(rb"\bendobj\b")
_ENDSTREAM = re.compile(rb"endstream\b")
_STREAM_KW = re.compile(rb"\bstream\r?\n")
_HEADER = re.compile(rb"%PDF-(\d\.\d)")
_EOF = re.compile(rb"%%EOF")
_REF = re.compile(rb"(\d{1,10})\s+(\d{1,5})\s+R\b")

_JS_PATTERNS = [
    (re.compile(r"\beval\s*\(", re.I), "eval()"),
    (re.compile(r"\bunescape\s*\(", re.I), "unescape()"),
    (re.compile(r"String\.fromCharCode", re.I), "String.fromCharCode"),
    (re.compile(r"app\.launchURL", re.I), "app.launchURL"),
    (re.compile(r"util\.printf", re.I), "util.printf (historic overflow vector)"),
    (re.compile(r"\.getAnnots\s*\(", re.I), "getAnnots()"),
    (re.compile(r"exportDataObject", re.I), "exportDataObject (drops an attachment)"),
    (re.compile(r"submitForm|getURL|app\.openDoc", re.I), "network / document navigation"),
    (re.compile(r"%u[0-9a-f]{4}%u[0-9a-f]{4}", re.I), "%u-encoded shellcode-style payload"),
]

_MAGIC = [
    (b"MZ", "Windows executable (PE)", True),
    (b"\x7fELF", "ELF executable", True),
    (b"PK\x03\x04", "ZIP container (zip, docx, xlsx, jar, apk)", False),
    (b"%PDF-", "Nested PDF", False),
    (b"\xd0\xcf\x11\xe0", "OLE2 document (legacy Office, MSI)", False),
    (b"Rar!", "RAR archive", False),
    (b"7z\xbc\xaf\x27\x1c", "7-Zip archive", False),
    (b"{\\rtf", "RTF document", False),
]
_SCRIPT_EXT = {".exe", ".dll", ".scr", ".com", ".bat", ".cmd", ".ps1", ".vbs", ".vbe", ".js", ".jse",
               ".wsf", ".hta", ".lnk", ".msi", ".jar", ".sh", ".py", ".iso", ".img"}

SEVERITY_ORDER = {"critical": 4, "high": 3, "medium": 2, "low": 1, "info": 0}


def _printable(data: bytes | str, limit: int = 300) -> str:
    text = data.decode("latin-1", "replace") if isinstance(data, bytes) else data
    text = "".join(ch if ch.isprintable() or ch in " \t" else " " for ch in text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:limit] + ("…" if len(text) > limit else "")


def _decode_name(raw: bytes) -> tuple[str, bool]:
    """PDF names may hex-escape characters (/J#61vaScript). Returns the
    decoded name and whether escaping was used."""
    if b"#" not in raw:
        return raw.decode("latin-1"), False
    return _HEX_ESCAPE.sub(lambda m: bytes([int(m.group(1), 16)]), raw).decode("latin-1"), True


def _literal_string(buf: bytes, start: int) -> tuple[bytes, int]:
    """Parses a PDF literal string beginning just after '(' - handles
    nested parentheses and backslash escapes. Returns (value, end index)."""
    depth, i, out = 1, start, bytearray()
    escapes = {ord("n"): b"\n", ord("r"): b"\r", ord("t"): b"\t", ord("b"): b"\b", ord("f"): b"\f"}
    while i < len(buf) and len(out) < 65536:
        c = buf[i]
        if c == 0x5C and i + 1 < len(buf):  # backslash
            nxt = buf[i + 1]
            if nxt in escapes:
                out += escapes[nxt]; i += 2; continue
            if 0x30 <= nxt <= 0x37:
                m = re.match(rb"[0-7]{1,3}", buf[i + 1:i + 4])
                out.append(int(m.group(0), 8) & 0xFF); i += 1 + len(m.group(0)); continue
            if nxt in (0x0A, 0x0D):
                i += 2; continue
            out.append(nxt); i += 2; continue
        if c == 0x28:
            depth += 1
        elif c == 0x29:
            depth -= 1
            if depth == 0:
                return bytes(out), i + 1
        out.append(c); i += 1
    return bytes(out), i


def _string_after(buf: bytes, key: bytes) -> bytes | None:
    """The string value of /Key in a dictionary: literal (...) or hex <...>."""
    m = re.search(rb"/" + key + rb"\s*(\(|<(?!<))", buf)
    if not m:
        return None
    if m.group(1) == b"(":
        return _literal_string(buf, m.end())[0]
    end = buf.find(b">", m.end())
    hexdigits = re.sub(rb"[^0-9A-Fa-f]", b"", buf[m.end():end if end != -1 else m.end() + 4096])
    if len(hexdigits) % 2:
        hexdigits += b"0"
    try:
        return bytes.fromhex(hexdigits.decode())
    except ValueError:
        return None


def _text_value(raw: bytes | None) -> str | None:
    if raw is None:
        return None
    if raw.startswith(b"\xfe\xff"):
        return raw[2:].decode("utf-16-be", "replace")
    return raw.decode("latin-1", "replace")


@dataclass
class _Budget:
    deadline: float
    inflated: int = 0
    limits_hit: set = field(default_factory=set)

    def expired(self) -> bool:
        if time.monotonic() > self.deadline:
            self.limits_hit.add("time")
            return True
        return False


def _inflate(data: bytes, budget: _Budget) -> bytes | None:
    remaining = min(MAX_STREAM_INFLATE, MAX_TOTAL_INFLATE - budget.inflated)
    if remaining <= 0:
        budget.limits_hit.add("total_inflate")
        return None
    d = zlib.decompressobj()
    try:
        out = d.decompress(data, remaining)
    except zlib.error:
        return None
    if d.unconsumed_tail:
        budget.limits_hit.add("stream_inflate")
    budget.inflated += len(out)
    return out


@dataclass
class _Obj:
    num: int
    gen: int
    dict_bytes: bytes
    stream_raw: bytes | None
    stream: bytes | None = None   # decoded where we could


def _parse_objects(data: bytes, budget: _Budget) -> list[_Obj]:
    """Linear-time object scan. An object's body ends at the first
    `endobj` after its header (after its `endstream` if it has a stream),
    or at the next object header if it was never terminated."""
    heads = [(m.start(), m.end(), int(m.group(1)), int(m.group(2))) for m in _OBJ_HEAD.finditer(data)]
    endobjs = [m.start() for m in _ENDOBJ.finditer(data)]
    endstreams = [m.start() for m in _ENDSTREAM.finditer(data)]
    objs: list[_Obj] = []
    for idx, (_, body_start, num, gen) in enumerate(heads):
        if len(objs) >= MAX_OBJECTS:
            budget.limits_hit.add("objects")
            break
        if idx % 500 == 0 and budget.expired():
            break
        limit = heads[idx + 1][0] if idx + 1 < len(heads) else len(data)
        sm = _STREAM_KW.search(data, body_start, min(limit, body_start + 1024 * 1024))
        stream_raw = None
        dict_end = None
        search_from = body_start
        if sm:
            # The stream's binary may itself contain "obj"-like bytes, so its end
            # is the first endstream after it - even beyond the next "header".
            k = bisect.bisect_left(endstreams, sm.end())
            if k < len(endstreams):
                end = endstreams[k]
                raw = data[sm.end():end]
                if raw.endswith(b"\r\n"):
                    raw = raw[:-2]
                elif raw.endswith((b"\n", b"\r")):
                    raw = raw[:-1]
                stream_raw, dict_end, search_from = raw, sm.start(), end
                limit = max(limit, end)
        j = bisect.bisect_left(endobjs, search_from)
        body_end = endobjs[j] if j < len(endobjs) and endobjs[j] <= limit else limit
        dict_bytes = data[body_start:dict_end if dict_end is not None else body_end]
        o = _Obj(num, gen, dict_bytes, stream_raw)
        if o.stream_raw is not None:
            names = {_decode_name(n)[0] for n in _NAME.findall(dict_bytes)}
            if "FlateDecode" in names or "Fl" in names:
                o.stream = _inflate(o.stream_raw, budget)
            elif not ({"Filter"} & names):
                o.stream = o.stream_raw
        objs.append(o)
    return objs


def _objstm_children(o: _Obj) -> list[_Obj]:
    """Objects packed inside a compressed object stream (/Type /ObjStm) -
    where modern generators, and malware authors, hide dictionaries."""
    if not o.stream:
        return []
    n = re.search(rb"/N\s+(\d+)", o.dict_bytes)
    first = re.search(rb"/First\s+(\d+)", o.dict_bytes)
    if not n or not first:
        return []
    head = o.stream[:int(first.group(1))].split()
    pairs = [(int(head[i]), int(head[i + 1])) for i in range(0, min(len(head) - 1, 2 * int(n.group(1))), 2)
             if head[i].isdigit() and head[i + 1].isdigit()]
    base, children = int(first.group(1)), []
    for idx, (num, off) in enumerate(pairs):
        end = base + pairs[idx + 1][1] if idx + 1 < len(pairs) else len(o.stream)
        children.append(_Obj(num, 0, o.stream[base + off:end], None))
    return children


def _classify_url(url: str) -> list[str]:
    reasons = []
    try:
        parts = urlsplit(url)
    except ValueError:
        return ["unparseable URL"]
    scheme, host = (parts.scheme or "").lower(), (parts.hostname or "").lower()
    if scheme not in ("http", "https", "mailto"):
        reasons.append(f"non-web scheme '{scheme or 'none'}'")
    if scheme == "http":
        reasons.append("unencrypted http")
    if re.fullmatch(r"[\d.]+|\[?[0-9a-f:]+\]?", host or "-") and host:
        reasons.append("raw IP address host")
    if "xn--" in host:
        reasons.append("punycode (possible look-alike domain)")
    if parts.username or "@" in (parts.netloc or ""):
        reasons.append("credentials / @ in authority (masks the real host)")
    return reasons


def _finding(fid, title, severity, confidence, category, evidence, recommendation, refs=None):
    return {"id": fid, "title": title, "severity": severity, "confidence": confidence, "category": category,
            "evidence": evidence, "object_refs": sorted(set(refs or []))[:50], "recommendation": recommendation}


def analyze(data: bytes, filename: str = "document.pdf") -> dict:
    if len(data) > MAX_FILE_BYTES:
        raise ValueError(f"file exceeds the {MAX_FILE_BYTES // (1024 * 1024)} MB limit")
    header = _HEADER.search(data[:HEADER_WINDOW])
    if not header:
        raise NotAPdf("no %PDF- header in the first 1024 bytes - this is not a PDF")

    started = time.monotonic()
    budget = _Budget(deadline=started + TIME_BUDGET_SECONDS)
    findings: list[dict] = []
    limitations: list[str] = [
        "Static analysis only: the document was parsed, never opened, rendered or executed.",
        "Byte-level parser: content in streams using filters other than FlateDecode is not decoded.",
    ]

    # ── structure ─────────────────────────────────────────────────
    header_offset = header.start()
    eofs = [m.end() for m in _EOF.finditer(data)]
    trailing = len(data) - eofs[-1] if eofs else None
    trailing_bytes = data[eofs[-1]:].strip() if eofs else b""
    objs = _parse_objects(data, budget)
    packed = [c for o in objs if re.search(rb"/Type\s*/ObjStm", o.dict_bytes) for c in _objstm_children(o)]
    all_objs = objs + packed
    by_num = {o.num: o for o in all_objs}

    keyword_counts = {k: 0 for k in KEYWORDS}
    keyword_refs: dict[str, list[int]] = {k: [] for k in KEYWORDS}
    obfuscated: dict[str, list[int]] = {}
    for o in all_objs:
        for raw in _NAME.findall(o.dict_bytes):
            name, escaped = _decode_name(raw)
            if name in keyword_counts:
                keyword_counts[name] += 1
                keyword_refs[name].append(o.num)
                if escaped:
                    obfuscated.setdefault(name, []).append(o.num)

    encrypted = bool(re.search(rb"/Encrypt\s+(\d+\s+\d+\s+R|<<)", data))

    # ── JavaScript ────────────────────────────────────────────────
    scripts = []
    for o in all_objs:
        if not re.search(rb"/(JS|JavaScript)\b", o.dict_bytes) and not any(
                _decode_name(n)[0] in ("JS", "JavaScript") for n in _NAME.findall(o.dict_bytes)):
            continue
        code = None
        raw = _string_after(o.dict_bytes, rb"JS")
        if raw is not None:
            code = _text_value(raw)
        else:
            ref = re.search(rb"/JS\s+(\d+)\s+\d+\s+R", o.dict_bytes)
            target = by_num.get(int(ref.group(1))) if ref else None
            if target is not None and target.stream is not None:
                code = target.stream.decode("latin-1", "replace")
        if code is None:
            continue
        hits = [label for rx, label in _JS_PATTERNS if rx.search(code)]
        scripts.append({"object": o.num, "length": len(code), "indicators": hits, "preview": _printable(code)})
        if len(scripts) >= MAX_LIST_ITEMS:
            break

    # ── URLs ──────────────────────────────────────────────────────
    urls, seen = [], set()
    for o in all_objs:
        if b"/URI" not in o.dict_bytes and b"URI" not in o.dict_bytes:
            continue
        val = _string_after(o.dict_bytes, rb"URI")
        url = _text_value(val).strip() if val else None
        if not url or url in seen:
            continue
        seen.add(url)
        try:
            host = urlsplit(url).hostname
        except ValueError:
            host = None
        urls.append({"url": _printable(url, 500), "domain": host, "object": o.num, "suspicious": _classify_url(url)})
        if len(urls) >= MAX_LIST_ITEMS:
            break

    # ── embedded files ────────────────────────────────────────────
    attachments, linked = [], set()
    for o in all_objs:
        if not re.search(rb"/Type\s*/Filespec|/EF\s*<<", o.dict_bytes):
            continue
        name = _text_value(_string_after(o.dict_bytes, rb"UF") or _string_after(o.dict_bytes, rb"F"))
        ef = re.search(rb"/EF\s*<<[^>]*?/(?:UF|F)\s+(\d+)\s+\d+\s+R", o.dict_bytes)
        target = by_num.get(int(ef.group(1))) if ef else None
        if target is not None:
            linked.add(target.num)
        attachments.append(_describe_attachment(name, target, o.num))
    for o in all_objs:  # embedded streams with no Filespec pointing at them
        if o.num not in linked and re.search(rb"/Type\s*/EmbeddedFile", o.dict_bytes):
            attachments.append(_describe_attachment(None, o, o.num))
    attachments = attachments[:MAX_LIST_ITEMS]

    # ── findings ──────────────────────────────────────────────────
    kc = keyword_counts
    if scripts or kc["JS"] or kc["JavaScript"]:
        risky = sorted({i for s in scripts for i in s["indicators"]})
        findings.append(_finding(
            "pdf.javascript", "Embedded JavaScript", "high" if risky else "medium", "high", "active_content",
            f"{max(len(scripts), kc['JS'] + kc['JavaScript'])} JavaScript reference(s)"
            + (f"; indicators: {', '.join(risky)}" if risky else ""),
            "Open only in a viewer with JavaScript disabled. Legitimate business PDFs rarely need scripts.",
            [s["object"] for s in scripts] + keyword_refs["JS"] + keyword_refs["JavaScript"]))
    if kc["OpenAction"] or kc["AA"]:
        auto_js = bool(scripts)
        findings.append(_finding(
            "pdf.auto_action", "Automatic action on open / interaction",
            "high" if auto_js else "low", "high", "active_content",
            f"/OpenAction ×{kc['OpenAction']}, /AA ×{kc['AA']}" + (" combined with JavaScript" if auto_js else ""),
            "Automatic actions combined with scripts are a classic exploit trigger; disable JavaScript and review.",
            keyword_refs["OpenAction"] + keyword_refs["AA"]))
    if kc["Launch"]:
        findings.append(_finding(
            "pdf.launch", "Launch action (can start external programs)", "critical", "high", "active_content",
            f"/Launch ×{kc['Launch']}", "Do not open. Launch actions run programs or files outside the viewer.",
            keyword_refs["Launch"]))
    for a in attachments:
        sev = "critical" if a["executable"] else "high" if a["risky_name"] else "medium"
        findings.append(_finding(
            "pdf.attachment", f"Embedded file: {a['name'] or '(unnamed)'}", sev, "high", "embedded_file",
            f"{a['type']}, {a['size']} bytes" + (f", sha256 {a['sha256']}" if a["sha256"] else "")
            + ("; name/content mismatch" if a["mismatch"] else ""),
            "Do not open the attachment. Scan its hash with your malware tooling before any use.",
            [a["object"]]))
    if kc["EmbeddedFile"] and not attachments:
        findings.append(_finding("pdf.attachment_ref", "Embedded file reference", "medium", "medium", "embedded_file",
                                 f"/EmbeddedFile ×{kc['EmbeddedFile']} but the stream could not be located",
                                 "Treat as containing an attachment.", keyword_refs["EmbeddedFile"]))
    if kc["GoToR"] or kc["GoToE"] or kc["SubmitForm"] or kc["ImportData"]:
        findings.append(_finding(
            "pdf.remote_action", "Remote document / form submission actions", "medium", "high", "active_content",
            f"/GoToR ×{kc['GoToR']}, /GoToE ×{kc['GoToE']}, /SubmitForm ×{kc['SubmitForm']}, /ImportData ×{kc['ImportData']}",
            "These actions open other files or send form data to a server. Confirm the destinations are expected.",
            keyword_refs["GoToR"] + keyword_refs["GoToE"] + keyword_refs["SubmitForm"] + keyword_refs["ImportData"]))
    if kc["RichMedia"]:
        findings.append(_finding("pdf.richmedia", "RichMedia (embedded Flash / media)", "medium", "high",
                                 "active_content", f"/RichMedia ×{kc['RichMedia']}",
                                 "RichMedia was a frequent exploit vector; modern viewers ignore Flash.",
                                 keyword_refs["RichMedia"]))
    if kc["XFA"]:
        findings.append(_finding("pdf.xfa", "XFA form", "medium", "high", "active_content", f"/XFA ×{kc['XFA']}",
                                 "XFA forms can carry scripts and have a history of parser bugs.", keyword_refs["XFA"]))
    elif kc["AcroForm"]:
        findings.append(_finding("pdf.acroform", "Interactive form (AcroForm)", "info", "high", "active_content",
                                 f"/AcroForm ×{kc['AcroForm']}", "Common in legitimate forms; noted for context.",
                                 keyword_refs["AcroForm"]))
    if kc["JBIG2Decode"]:
        findings.append(_finding("pdf.jbig2", "JBIG2 image stream", "low", "medium", "structure",
                                 f"/JBIG2Decode ×{kc['JBIG2Decode']}",
                                 "JBIG2 decoders have had serious vulnerabilities; keep the viewer patched.",
                                 keyword_refs["JBIG2Decode"]))
    sus_urls = [u for u in urls if u["suspicious"]]
    if urls:
        findings.append(_finding(
            "pdf.urls", "Suspicious links" if sus_urls else "External links",
            "medium" if any("non-web" in r or "credentials" in r for u in sus_urls for r in u["suspicious"])
            else "low" if sus_urls else "info", "high", "links",
            f"{len(urls)} URL(s), {len(sus_urls)} with indicators",
            "Links were not visited. Check domains before clicking.", [u["object"] for u in urls]))
    if obfuscated:
        findings.append(_finding(
            "pdf.obfuscation", "Hex-escaped (obfuscated) security keywords", "high", "high", "obfuscation",
            ", ".join(f"/{k} ×{len(v)}" for k, v in obfuscated.items()),
            "Legitimate generators do not hex-escape these names; this is a strong evasion signal.",
            [n for v in obfuscated.values() for n in v]))
    if header_offset > 0:
        findings.append(_finding("pdf.header_offset", "Data before the %PDF header (possible polyglot)",
                                 "medium", "medium", "structure", f"header at byte offset {header_offset}",
                                 "The file may be valid as another format too; confirm its origin.", []))
    if trailing is not None and len(trailing_bytes) > 512:
        findings.append(_finding("pdf.trailing_data", "Data after the final %%EOF", "low", "medium", "structure",
                                 f"{len(trailing_bytes)} bytes after the last %%EOF",
                                 "Appended data can smuggle a second payload.", []))
    if len(eofs) > 1:
        findings.append(_finding("pdf.incremental", "Incremental updates", "info", "high", "structure",
                                 f"{len(eofs) - 1} update(s) appended after the original document",
                                 "Normal for edited or signed files; earlier revisions remain inside.", []))
    if not eofs:
        findings.append(_finding("pdf.no_eof", "Missing %%EOF marker (malformed or truncated)", "low", "high",
                                 "structure", "no %%EOF found", "Malformed files can trip viewer bugs.", []))
    if encrypted:
        findings.append(_finding("pdf.encrypted", "Encrypted document", "info", "high", "structure",
                                 "/Encrypt dictionary present",
                                 "Encrypted strings and streams could not be inspected; results are partial.", []))
        limitations.append("The document is encrypted: string and stream contents were not decrypted, so "
                           "scripts, links and attachments inside them may be missed. Passwords are never cracked.")

    if "time" in budget.limits_hit:
        limitations.append(f"Analysis stopped at the {int(TIME_BUDGET_SECONDS)}s time limit; results are partial.")
    if budget.limits_hit & {"stream_inflate", "total_inflate"}:
        limitations.append("Decompression limits were reached (possible decompression bomb); some streams were not fully decoded.")
        findings.append(_finding("pdf.inflate_limit", "Decompression limit reached", "low", "medium", "structure",
                                 "a stream expanded beyond the safety limit",
                                 "Very high compression ratios are used to exhaust scanners.", []))
    if "objects" in budget.limits_hit:
        limitations.append(f"Only the first {MAX_OBJECTS} objects were analysed.")

    findings.sort(key=lambda f: -SEVERITY_ORDER[f["severity"]])
    score = risk_score(findings)
    return {
        "analyzer_version": ANALYZER_VERSION,
        "filename": filename,
        "size": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "sha1": hashlib.sha1(data).hexdigest(),
        "pdf_version": header.group(1).decode(),
        "header_offset": header_offset,
        "encrypted": encrypted,
        "object_count": len(all_objs),
        "compressed_object_count": len(packed),
        "stream_count": sum(1 for o in objs if o.stream_raw is not None),
        "incremental_updates": max(len(eofs) - 1, 0),
        "keywords": {k: v for k, v in keyword_counts.items() if v},
        "javascript": scripts,
        "urls": urls,
        "attachments": attachments,
        "findings": findings,
        "risk_score": score,
        "risk_level": risk_level(score),
        "limitations": limitations,
        "duration_ms": int((time.monotonic() - started) * 1000),
    }


def _describe_attachment(name: str | None, obj: _Obj | None, ref: int) -> dict:
    payload = obj.stream if obj is not None else None
    kind, executable = "unknown", False
    if payload:
        for magic, label, exe in _MAGIC:
            if payload.startswith(magic):
                kind, executable = label, exe
                break
        else:
            kind = "text / data" if all(32 <= b < 127 or b in (9, 10, 13) for b in payload[:512]) else "binary data"
    ext = ("." + name.rsplit(".", 1)[-1].lower()) if name and "." in name else ""
    risky_name = ext in _SCRIPT_EXT
    mismatch = bool(payload) and ((executable and ext not in {".exe", ".dll", ".scr", ".com", ".msi"})
                                  or (ext == ".pdf" and kind != "Nested PDF"))
    return {
        "name": _printable(name, 200) if name else None,
        "object": obj.num if obj is not None else ref,
        "size": len(payload) if payload else 0,
        "sha256": hashlib.sha256(payload).hexdigest() if payload else None,
        "type": kind,
        "executable": executable,
        "risky_name": risky_name,
        "mismatch": mismatch,
        "decoded": payload is not None,
    }


# Transparent scoring: the highest finding sets the floor, further findings
# add a little each, capped at 100.
_BASE = {"critical": 85, "high": 60, "medium": 35, "low": 15, "info": 0}
_EXTRA = {"critical": 10, "high": 8, "medium": 4, "low": 2, "info": 0}


def risk_score(findings: list[dict]) -> int:
    if not findings:
        return 0
    ranked = sorted(findings, key=lambda f: -SEVERITY_ORDER[f["severity"]])
    score = _BASE[ranked[0]["severity"]] + sum(_EXTRA[f["severity"]] for f in ranked[1:])
    return min(score, 100)


def risk_level(score: int) -> str:
    return "critical" if score >= 85 else "high" if score >= 60 else "medium" if score >= 35 \
        else "low" if score >= 15 else "clean"
