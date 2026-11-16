# VISTA — Dependency Security Report

Generated: 2026-11-13

## `npm audit`

Production surface (`npm audit --omit=dev`): **0 vulnerabilities.** This matches the
project's design — nothing is a runtime `dependency`, everything ships either bundled by
Vite (compiled/tree-shaken) or as Electron's own main-process code.

Full audit (including devDependencies / build tooling): **22 vulnerabilities (1 critical, 14
high, 7 moderate)**, all transitive, in two places:

| Advisory group | Severity | Where | Shipped to users? |
|---|---|---|---|
| `node-tar` (multiple path-traversal / symlink / DoS CVEs) | 1 critical, several high | `@electron/rebuild` → `node-gyp` → `make-fetch-happen` → `cacache` → `tar` | **No** — build-time only, used by `electron-builder`/`@electron/rebuild` while packaging, never runs in the shipped app |
| `minimatch` (ReDoS via glob amplification) | moderate | `@electron/universal` → `minimatch` (also a dedupe copy under `config-file-ts`) | **No** — same, build-time only |
| `react-router` (open-redirect in `<Link>`/`useNavigate`; constructor-injection in `deserializeErrors()` SSR hydration) | moderate | `react-router-dom` (direct, declared as a devDependency but **its compiled output ships inside `dist/assets/*.js`** and runs in the Electron renderer) | **Yes** — see assessment below |

### Assessment

- The `tar`/`minimatch` chain only matters if someone runs `electron-builder`/`node-gyp`
  against an untrusted, attacker-controlled package registry or archive during a build — not
  a risk to the shipped VISTA application or its users. No action taken.
- `react-router-dom` is listed under `devDependencies` (per this project's convention that
  nothing is a true npm runtime dependency), but it **is bundled into the renderer** and does
  run in the shipped desktop app. The two advisories are about client-side route handling
  (`open redirect via backslash`, `deserializeErrors()` in **SSR hydration** — VISTA's
  renderer is a pure client-side SPA with no SSR, so the second advisory's hydration path
  does not apply here). The open-redirect advisory is more relevant: it would require an
  attacker-controlled string reaching a `<Link to=...>`/`navigate()` call, which this app's
  routing (fixed internal hash routes, per `tests/electron-guards.test.ts`'s route allowlist)
  does not appear to do, but this wasn't independently re-verified line by line.
- **No fix was applied.** `npm audit fix --force` would upgrade `react-router-dom` from
  `^6.26.2` to `7.18.5` — a major version bump with breaking API changes (data routers,
  loader/action APIs) — and `electron-builder` to `26.18.0`. Per this task's explicit
  constraints ("do not use `npm audit fix --force`", "do not blindly upgrade major
  dependency versions"), this is left as a **decision for the user**: either accept the
  react-router v7 migration deliberately, or confirm the open-redirect advisory doesn't apply
  to VISTA's fixed-route navigation and accept the risk as-is.

## Python backend

- No known-vulnerable backend package versions identified in this pass.
- One package was changed for environment compatibility, not security: SQLAlchemy was pinned
  to `2.0.57` (`<2.1`) because 2.1.x's compiled extension is blocked by this machine's
  Application Control policy — see `DEPENDENCY_AUDIT_REPORT.md`. This is a downgrade from
  what `pip` would otherwise resolve (2.1.8), not an upgrade, and introduces no known CVE
  exposure; SQLAlchemy 2.0.x is still an actively maintained line.
- `backend/requirements.txt` and `backend/requirements-build.txt` use open-ended `>=` pins
  throughout (apart from the new SQLAlchemy upper bound). This is a general drift risk
  (a future `pip install` could silently resolve an incompatible major version of Flask,
  Pillow, etc.) but was not changed beyond the one package that actually broke, per the
  "smallest safe change" instruction.

## Secrets handling

- `backend/.env` and root `.env` are both gitignored (confirmed in `.gitignore`).
- `%LOCALAPPDATA%\VISTA\config\.env` did not exist before this session; it was created
  containing only the two scanner path variables (`VISTA_ZAP_PATH`, `VISTA_NUCLEI_PATH`) —
  no `NVIDIA_API_KEY` or other secret was set, read, or displayed at any point.
