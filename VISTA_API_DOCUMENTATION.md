# VISTA — Backend API

The Flask backend listens on `127.0.0.1` only (first free port in 5000–5010) and every
`/api/*` request must carry `Authorization: Bearer <token>`. The desktop shell generates
that token per launch and holds it in the main process; the renderer reaches the API only
through the `vista:api` IPC proxy, which also allowlists every method, path and query
parameter (`electron/backend.ts`). Report and plan downloads are fetched by the main process
itself and saved through the OS dialog.

Errors are JSON: `{"error": "…"}`, plus `"ai_unavailable": true` and a `code` when the AI
provider is not configured, disabled or failing. Timestamps are ISO-8601 UTC.

## Assets (authorization gate)

| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/assets` | All registered hosts |
| GET | `/api/assets/:id` | |
| POST | `/api/assets` | `{host, name?, environment: lab\|staging\|production, authorized, authorization_ref?, authorized_by?, actor?}` — `host` is a bare hostname or IP; URLs, ranges and option-like values are rejected. `authorized: true` requires `authorization_ref` and `authorized_by`. 409 if already registered. |
| PUT | `/api/assets/:id/authorization` | `{authorized, authorization_ref?, authorized_by?, actor?}` — revoke with `authorized: false` |

## Scans

| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/scans` | Every session, newest first, each with its `jobs` |
| GET | `/api/scans/:id` | |
| POST | `/api/scans` | `{asset_id \| target, target?, scanners?, options?, confirm_authorized: true, actor?}` — see below |
| DELETE | `/api/scans/:id` | Cancel every active job (process-tree kill) |
| DELETE | `/api/scans/jobs/:id` | Cancel one job |
| GET | `/api/scans/:id/findings` | The session's findings |

`POST /api/scans` rules, all enforced server-side:

- the asset must be registered **and authorized**; `target` (an http(s) URL) must be on the asset's host;
- `confirm_authorized` must be literally `true` — the operator's per-scan statement;
- the destination is resolved and every address checked: loopback/private/link-local refused unless
  listed in `security.lab_targets`; cloud metadata endpoints refused always. Checked again just
  before each scanner starts;
- `scanners`: subset of `nuclei, nikto, nmap, zap`; omitted = every available scanner **except ZAP**;
- `options` keyed by scanner:
  - `nuclei`: `severities[]`, `categories[]`, `rate_limit` 1–150, `concurrency`, `request_timeout`, `timeout_seconds`. DoS, intrusive, fuzz and brute-force templates are never run.
  - `nikto`: `port`, `ssl: auto|force|disable`, `request_timeout`, `timeout_seconds`, `format`
  - `zap`: `mode: baseline|active`, `spider_minutes` 1–60, `active_minutes` 1–120, `timeout_seconds` 300–21600
  - `nmap`: no options

Scan `status`: `pending, running, completed, partial` (some scanners failed), `failed, cancelled`.
Job `status`: `queued, initializing, running, completed, failed, cancelled, timed_out`. A job's
`progress` is the scanner's own statistics (Nuclei `-stats`; ZAP automation job phase), never an
estimate.

## Findings and verification

| Method | Path | Notes |
|---|---|---|
| GET | `/api/findings` | Filters: `severity, scanner, status` (comma lists), `min_cvss, cvss=unavailable, cve, target, q, scan_id`; `sort=detected_at\|severity\|cvss\|title\|scanner\|target`, `order`; with `limit`/`offset` returns `{items, total, limit, offset}` |
| GET | `/api/findings/:id` | Includes `evidence` (raw scanner record, capped) and `extracted` |
| POST | `/api/findings/:id/verify` | `{actor?}` → 202. Re-runs the reporting scanner in the background. `FIXED` only if that scanner completed and no longer reports it; anything else is `STILL_DETECTED` or `VERIFY_FAILED`. ZAP re-tests use the original job's mode. |

Severity: `critical, high, medium, low, info, unclassified` (Nikto reports none). CVSS:
`cvss_*` from the scanner (3.x recomputed from the vector), `ai_cvss_*` proposed by AI and kept
apart — never overwriting the scanner's.

## AI (NVIDIA NIM)

| Method | Path | Notes |
|---|---|---|
| GET | `/api/ai/config` | Settings plus key *status* (configured, variable name, source). The key itself is never returned. |
| PUT | `/api/ai/config` | `{enabled, base_url, model, timeout_seconds, temperature, max_tokens, actor?}` — any attempt to set a key is rejected |
| POST | `/api/ai/test` | One tiny completion |
| GET / POST | `/api/findings/:id/analysis` | POST `{refresh?, actor?}`. Schema-validated: summary, impact, root cause (`technical_detail`), likelihood, confidence, CVSS proposal, evidence facts kept apart from interpretation, verification steps, limitations |
| POST | `/api/ai/chat` | `{messages[≤12], route?}` — answers grounded in a backend-built workspace summary |

## Remediation (human in the loop)

| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/remediations` | All plans with `outcome` (the verification result once applied) |
| GET | `/api/remediations/:id` | |
| GET / POST | `/api/findings/:id/remediation` | POST `{refresh?, actor?}` drafts an AI recommendation; plan validated for dangerous commands (`validation.warnings`) |
| PUT | `/api/remediations/:id` | **Modify**: `{plan: {changed fields}, modified_by}`. Proposed plans only; re-validated against the same schema and checks; the AI original is kept in `original_plan` |
| POST | `/api/remediations/:id/approve` | `{confirm: true, approved_by, acknowledge_warnings?}` — warnings must be acknowledged |
| POST | `/api/remediations/:id/reject` | `{actor, reason?}` |
| POST | `/api/remediations/:id/applied` | `{confirm: true, applied_by}` — the operator states the fix was applied; VISTA starts the verification re-test |
| GET | `/api/remediations/:id/export?format=md\|patch` | Approved/applied plans only (main process) |

There is **no route that executes a plan**, and the IPC allowlist would refuse one.

## Reports

| Method | Path | Notes |
|---|---|---|
| POST | `/api/scans/:id/report?format=pdf\|json\|csv` | Executive summary (rule-composed, labelled not-AI), scan + authorization, scanner results, severity and CVSS statistics, every finding with evidence, AI analysis (labelled), remediation, verification summary, audit timeline. CSV cells are formula-neutralized. |
| GET | `/api/scans/:id/report/download?format=…` | Main process only |
| POST | `/api/scans/:id/report/exported` | Recorded by the main process after the save dialog |

## Scanners, settings, system

| Method | Path | Notes |
|---|---|---|
| GET | `/api/scanners[?refresh=1]` | Registry: availability, health (`ready, degraded, missing, error, blocked`), version, path, message, options, last diagnostics; Nuclei templates; Nikto's Perl; ZAP's Java |
| GET | `/api/scanners/:name` | `nuclei, nikto, nmap, zap` |
| POST | `/api/scanners/:name/diagnostics` | Offline self-checks (no network traffic) |
| POST | `/api/scanners/nuclei/templates/update` | Operator-initiated only |
| GET / PUT | `/api/settings/scanners` | Paths (each verified by running the tool's version probe before saving; `null` = auto-detect) and limits |
| GET / PUT | `/api/settings/security` | `{lab_targets: [host \| IP \| CIDR]}` (≤ 50, nothing broader than /8) |
| GET | `/api/tools/health` | Legacy summary incl. ClamAV / YARA detection (not used for scanning) |
| GET | `/api/dashboard/summary` | Engines online, average score, scan count |
| GET | `/api/system/database` | Engine, schema version, size, record counts |
| GET | `/api/system/logs?lines=N` | Backend log tail with credentials redacted |
| GET | `/api/activity?limit=&kind=` | Audit log, newest first. Kinds: `asset, scan, verification, ai, remediation, settings, report` |
