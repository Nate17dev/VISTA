# PDF Security Scanner — Implementation & Test Report

Date: 2026-11-25

## Design decision: standard library only

pikepdf and PyMuPDF are compiled extensions; this machine's Windows Application Control already blocks compiled wheels
(why SQLAlchemy is pinned `<2.1`). The analyzer (`backend/app/files/pdf_analyzer.py`) is therefore a pdfid-style
byte-level parser using only `re`, `zlib`, `hashlib`. No dependency was added; the PyInstaller spec is unchanged.

## What it detects

JavaScript (literal and stream-referenced, incl. inside compressed `/ObjStm` object streams) with indicator patterns
(`eval`, `unescape`, `String.fromCharCode`, `app.launchURL`, `util.printf`, `exportDataObject`, `%u` payloads);
`/OpenAction`, `/AA`, `/Launch`, `/GoToR`, `/GoToE`, `/SubmitForm`, `/ImportData`, `/RichMedia`, `/XFA`, `/AcroForm`,
`/JBIG2Decode`; embedded files (name, size, SHA-256, magic-byte type, executable/risky-extension/name-content mismatch);
URLs with indicators (non-web scheme, plain http, raw-IP host, punycode, credentials in authority);
hex-escaped name obfuscation (`/J#61vaScript`); data before the header (polyglot), data after the last `%%EOF`,
incremental updates, missing `%%EOF`, encryption.

## Safety controls

| Control | Value |
|---|---|
| Max file | 50 MB (checked in renderer, main process, and backend) |
| Signature check | `%PDF-` within first 1024 bytes, else 415 |
| Inflate limits | 8 MB per stream, 64 MB per document (decompression-bomb finding + limitation) |
| Object cap / time budget | 200 000 objects / 30 s → partial result with stated limitation |
| Concurrency | 2 analyses at once (semaphore), others wait ≤60 s then 503 |
| Disk | **nothing written** — file and attachments are analysed in memory and discarded; only hashes + result stored |
| Execution | nothing executed, rendered, or fetched; URLs only parsed |
| Untrusted text | previews clipped and stripped of control characters; filenames sanitized (path components removed); CSV export neutralizes `= + - @` |
| Encrypted PDFs | detected and reported as a limitation; no decryption, no password cracking |
| Token | upload goes renderer → `vista:pdf:analyze` IPC → main process builds multipart; renderer never holds the token; generic proxy refuses `POST /api/pdf/analyses` |

## Risk score (transparent)

Highest finding sets the base (critical 85, high 60, medium 35, low 15, info 0); every further finding adds
(10/8/4/2/0); capped at 100. Levels: ≥85 critical, ≥60 high, ≥35 medium, ≥15 low, else clean.
Findings are labelled *verified from the file's structure*; no AI inference is involved.

## Surface added

* Backend: `app/files/pdf_analyzer.py`, `app/api/pdf.py`, model `PdfAnalysis` (new table `pdf_analyses`, created by
  `create_all`; no existing table altered), activity kind `pdf`, Socket.IO event `pdf_analysis_completed`.
* API: `POST /api/pdf/analyses` (dup detection by SHA-256, `?force=1`), `GET /api/pdf/analyses` (page, per_page ≤100,
  risk filter, name/hash search), `GET …/<id>`, `GET …/<id>/export?format=json|csv`, `DELETE …/<id>` (audited).
* Electron: allowlist entries (read/delete only), `vista:pdf:analyze`, `vista:pdf:export` (OS save dialog).
* Renderer: `/pdf-scanner` route + sidebar entry, drag-and-drop/multi-file queue with real per-file states, cancel queued,
  history with search, detail with evidence/object refs, scripts, attachments, links, limitations, JSON/CSV export,
  confirmed delete. Activity timeline icon/link + "PDF scans" filter. Demo mode returns an honest empty list.

## Tests (all executed 2026-11-25)

| Suite | Result |
|---|---|
| Backend pytest | **430 passed** (405 baseline + 25 new in `tests/test_pdf_scanner.py`) |
| Frontend/shell `npm test` | **163 passed** (154 + 9 new IPC allowlist guards) |
| `npm run build` (typecheck + renderer + electron) | succeeded |
| E2E in the real Electron app (`node tests/e2e/pdf-scanner.mjs`) | **12/12 passed, 0 renderer errors** — upload via picker, disguised-file rejection, suspicious vs clean, duplicate, search, activity log, proxy refusal, delete, 1366×768 no overflow |
| PyInstaller backend rebuilt and smoke-tested | upload → `high 64 [auto_action, javascript]`, list, 401 without token |
| Real-world PDFs on this machine (8, read-only, nothing stored) | all `clean`, 10–80 ms each, only informational notes (encrypted, AcroForm) — no false positives |

Bug found by E2E and fixed: `/api/activity?kind=pdf` was rejected by the backend's kind allowlist.

## Antivirus note

The first E2E draft contained exploit-shaped fixture strings and Windows Defender quarantined it (threat 2147645141).
It was rewritten with plainly benign fixtures (arithmetic `eval`, an `echo` batch attachment); no exclusion was added.

## Known limitations

* Filters other than FlateDecode (LZW, ASCIIHex, ASCII85, RunLength) are not decoded.
* No YARA/ClamAV pass over attachments yet (ClamAV absent; `yara64` present but not integrated).
* Not yet included in the PDF assessment report builder (`reporting/`); JSON/CSV export only.
* Packaged installer (`npm run dist`) not rebuilt/installed this session.
