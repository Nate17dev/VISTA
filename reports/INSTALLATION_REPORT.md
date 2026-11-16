# VISTA — Installation Report

Generated: 2026-11-13
Resumed session: continuing a previously started install/build of VISTA at
`D:\VISTA_Core_Model_Final`.

## Starting state (what was already done before this session)

- `npm install` had already completed: 416 packages under `node_modules/`, matching
  `package-lock.json`.
- `backend/.venv` already existed, built against Python 3.15.2, with all of
  `requirements.txt` installed (except it had resolved SQLAlchemy to the newest 2.1.8 —
  see Phase 9 below).
- A `backend/.venv.broken-py314` directory was left over from an earlier, abandoned attempt
  with Python 3.14. Left in place untouched (not referenced by anything, safe to delete later
  if the user wants to).
- A production build had already been run once (`build-vista.log`): renderer + Electron main
  process built cleanly; `electron-builder` initially failed trying to extract macOS signing
  binaries (`winCodeSign`, irrelevant to a Windows-only target) due to a symlink privilege
  error, then succeeded on retry, producing both the NSIS installer and the portable exe in
  `release-build/`.
- `nuclei.exe` was already present at `C:\Tools\nuclei\nuclei.exe` from earlier setup work,
  but not wired into VISTA's configuration and not on `PATH`, so it went undetected until
  this session looked for it explicitly.
- No `reports/` directory existed yet.

## Phases completed this session

| # | Phase | Status |
|---|---|---|
| 1 | Project discovery | Done — inspected structure, docs, scripts |
| 2 | Environment verification | Done — Node 26.13.0, npm 11.20.0, Python 3.15.2 (venv), Java 17, git 2.56.0 all confirmed working |
| 3 | Node.js dependencies | Already complete; re-verified, no changes needed |
| 4 | Electron dependencies | Already complete; re-verified via rebuild |
| 5 | React/frontend dependencies | Already complete; re-verified via `npm run build` |
| 6 | Python backend dependencies | **Fixed** — SQLAlchemy 2.1.8 was blocked by Windows Application Control; pinned to 2.0.57 (see `DEPENDENCY_AUDIT_REPORT.md`). Everything else was already correct. |
| 7 | Security toolchain dependencies | **Advanced** — installed OWASP ZAP 2.17.0 via `winget`; wired up the already-present Nuclei 3.11.1 binary. nmap and Java were already present. Nikto/Perl/ClamAV/YARA remain not installed (optional by VISTA's own design — see below) |
| 8 | Environment configuration | **Done** — created `%LOCALAPPDATA%\VISTA\config\.env` with `VISTA_ZAP_PATH` and `VISTA_NUCLEI_PATH` |
| 9 | Dependency conflict resolution | **Done** — the SQLAlchemy/Application-Control conflict (see Phase 6) |
| 10 | Backend and frontend tests | **Done** — see Test Results below |
| 11 | Electron validation / E2E | **Done** — see Test Results below |
| 12 | Production build | **Done** — rebuilt renderer, Electron main process, and the PyInstaller-frozen backend after the SQLAlchemy fix; smoke-tested the frozen backend exe (started cleanly, ran its migrations, printed `VISTA_READY`) |
| 13 | Installation documentation | This set of reports |

## Test results (actual, this session)

### `npm run typecheck`
Passes, no errors.

### `npm test` (renderer + shell: API contracts, IPC allowlist, priority, pipeline states, etc.)
**154/154 tests passed**, 15 suites, 0 failures.

### `npm run test:backend` (pytest: scanners/parsers, SSRF policy, jobs, verification, AI schemas, remediation, reports, security)
Initially **failed to even collect** — `ImportError: DLL load failed while importing
_immutabledict_cy: An Application Control policy has blocked this file` (SQLAlchemy 2.1.8).
After pinning SQLAlchemy to 2.0.57: **401/401 tests passed.**

### `npm run build` (typecheck + renderer + electron main)
Passes. Ran twice (once before, once after the SQLAlchemy fix, to confirm the backend change
didn't affect the frontend build, which it doesn't — they're independent).

### `backend` PyInstaller freeze (`npm run build:backend`)
Rebuilt cleanly against SQLAlchemy 2.0.57. Smoke-tested the frozen
`backend/dist/vista-backend/vista-backend.exe` directly: it started, ran all 5 pending schema
migrations, and printed `VISTA_READY port=5000` — confirming the pure-Python SQLAlchemy wheel
also works correctly once frozen (i.e. the Application Control block would have broken the
*shipped* installer too, not just local dev — this fix matters for end users on
similarly-locked-down machines, not just this dev box).

### `npm run test:e2e` (full Electron app driven end-to-end against a disposable local server)

**First run** (before installing ZAP/wiring Nuclei): **17/26 steps passed.** Every failure
traced to one root cause: the test launches a scan with nmap + Nuclei + ZAP, but neither
Nuclei nor ZAP was detectable on this machine at the time, so that scan job never reached a
terminal state within the test's 20-minute timeout. Every subsequent step that depended on
scan results (vulnerabilities list, re-test/verification, remediation workflow, reports
export, ZAP diagnostics) failed as a direct cascade of that one missing precondition — not
application bugs. Steps unrelated to scan data (dashboard empty-state, routing, settings,
responsiveness, keyboard nav, security checks) all passed.

**Second run** (after installing ZAP via winget and wiring up the pre-existing Nuclei
binary): **25/26 steps passed.** nmap and ZAP both completed; Nuclei reported `failed` (it has
no templates yet, so it exits immediately with nothing to run — expected, matches the
*Degraded* state VISTA_SETUP.md documents). Every step that previously failed because the scan
never finished now passes: live progress, the vulnerabilities list, re-test/verification
(`STILL_DETECTED` then `verified` after the remediation workflow), the AI analyst/CVSS/briefing
steps, the full draft→approve→applied→verified-fixed remediation flow, and ZAP diagnostics.

The one remaining failure — **`reports: generate PDF, JSON and CSV`** — fails a content check
that explicitly requires `nuclei`, `nmap` and `zap` to each show `status: completed` in the
generated report. Since Nuclei had no templates to run, that single assertion fails; this is
the same templates-not-downloaded root cause as the first run, now isolated to just this one
check.

**Attempted fix — found a likely app-level bug, didn't force it further:** tried to clear this
by calling VISTA's own `POST /api/scanners/nuclei/templates/update` endpoint (the same action
**Tools → Update templates** triggers in the UI) against a locally-started dev backend. The
update reported `state: "running"` and never moved past it — polled for over 17 minutes
(past the endpoint's own internal 900-second subprocess timeout, which should have forced a
`failed` state via `scanning/process.py`'s timeout handling) with **no `nuclei.exe` process
ever appearing** in the process list. That means the worker thread stalled *before* actually
launching the subprocess — most likely inside `scanning/registry.start_template_update`'s
worker or the detection call it makes to re-resolve the Nuclei path, not inside Nuclei itself.
This looks like a real, reproducible bug in the template-update feature independent of
anything installed this session, worth a look: `backend/app/scanning/registry.py`, function
`start_template_update`, around line 577-607. Did not keep debugging it further — it's outside
this task's scope (dependency installation), and the dev backend used to test it was stopped
cleanly afterward.

## Remaining / optional work

- **Nikto** is not installed. It needs a non-Git-bundled Perl (e.g. Strawberry Perl) plus the
  Nikto script itself. VISTA treats this as fully optional ("any subset of scanners works");
  not installed this session since it requires choosing and installing a separate Perl
  distribution — a reasonable thing to defer to the user's preference rather than pick for
  them.
- **ClamAV / YARA** are intentionally detection-only in VISTA's design and were not installed
  — doing so would add no scanning capability.
- **Nuclei templates** have not been downloaded yet. Until then Nuclei reports *Degraded*
  rather than fully healthy, and the e2e report-generation check (above) will keep failing.
  **Tools → Update templates** in the running desktop app appears to hang indefinitely rather
  than completing or failing cleanly — see the e2e section above for what was found. Worth
  fixing in `backend/app/scanning/registry.py` before relying on that feature; running
  `nuclei -update-templates -duc -nc` directly from a terminal (outside VISTA) may still work
  as a manual workaround in the meantime.
- **`backend/.venv.broken-py314`** — safe to delete; left alone per the no-destructive-cleanup
  instruction.
- **`react-router-dom` / `electron-builder` audit findings** — intentionally not auto-fixed
  (would require major version upgrades); see `DEPENDENCY_SECURITY_REPORT.md` for the
  decision this leaves to the user.
- The packaged installer (`release-build/VISTA Setup 1.0.0.exe`, built earlier) does **not**
  yet bundle the rebuilt backend — `npm run dist`/`npm run dist:portable` would need to be
  re-run to produce an installer that includes the SQLAlchemy fix and both scanner paths
  baked in via `backend/dist/vista-backend`. This wasn't done automatically this session since
  it's a packaging/release action rather than a dev-environment fix; say the word and it's a
  two-command rebuild (`npm run build:backend` already done, then `npm run dist`).
