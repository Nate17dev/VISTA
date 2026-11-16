# VISTA — Environment Report

Generated: 2026-11-13
Project path: `D:\VISTA_Core_Model_Final`

## Host

| | |
|---|---|
| OS | Windows 11 Home Single Language, build 10.0.26300 |
| Shell | PowerShell / Git Bash |
| Git | 2.56.0.windows.4 |

## Toolchain

| Tool | Version | Status |
|---|---|---|
| Node.js | v26.13.0 | OK (requirement: 20+) |
| npm | 11.20.0 | OK |
| Python (backend venv) | 3.15.2 (`C:\Python315`) | OK (requirement: 3.11+) |
| System Python (other) | 3.12 (`C:\Program Files\Python312`), 3.10 (user install), WindowsApps stub | Not used by the project; venv is self-contained |
| TypeScript | 5.9.3 (resolved; devDependency pin `^5.6.2`) | OK |
| Vite | 5.4.21 | OK |
| Electron | 32.3.3 | OK |
| electron-builder | 25.1.8 | OK |
| Java | 17.0.21.9 (Eclipse Adoptium Temurin) | OK (requirement: 17+, needed for ZAP) |

## Security scanners

| Scanner | Status | Path |
|---|---|---|
| nmap | Available (7.x) | `C:\Program Files (x86)\Nmap\nmap.exe` |
| Nuclei | Available (3.11.1) | `C:\Tools\nuclei\nuclei.exe` (auto-detected; also recorded in `VISTA_NUCLEI_PATH`) |
| OWASP ZAP | Available (2.17.0, installed this session via `winget install ZAP.ZAP`) | `C:\Program Files\ZAP\Zed Attack Proxy\zap-2.17.0.jar` (auto-detected; also recorded in `VISTA_ZAP_PATH`) |
| Nikto | **Not installed** | — |
| Perl (for Nikto) | Only Git's bundled Perl (`C:\Program Files\Git\usr\bin\perl.exe`) is present; VISTA's own setup notes explicitly skip Git's bundled Perl ("cannot run Nikto reliably") | — |
| ClamAV (`clamscan`) | Not installed | Detection-only per VISTA's design; no scan capability lost |
| YARA (`yara64`) | Not installed | Detection-only per VISTA's design; no scan capability lost |

Nuclei templates have not been updated yet (`nuclei -update-templates` not yet run in this
environment) — first real-world scan or **Tools → Update templates** in the app will need
network access to fetch them. Until then Nuclei reports **Degraded**, per VISTA_SETUP.md.

## Known environment constraint

This machine enforces a **Windows Application Control policy** that blocks execution of at
least one unsigned/unrecognized native code module encountered during this install: a
Cython-compiled extension shipped inside SQLAlchemy 2.1.x (`sqlalchemy/util/_immutabledict_cy`).
Confirmed not to affect `pydantic_core` (a different compiled extension, Rust-based) — the
block appears targeted at this specific file, not compiled extensions in general. See
`DEPENDENCY_AUDIT_REPORT.md` for the fix applied (pin SQLAlchemy to the pure-Python `2.0.x`
line). If other packages hit the same policy in the future, look for a pure-Python release
line first before assuming the package itself is broken.

## Leftover from a previous attempt

`backend\.venv.broken-py314\` exists alongside the working `backend\.venv\`. It appears to be
a venv built against Python 3.14 that was abandoned in favor of a working Python 3.15 venv.
It is inert (not referenced by any script) and was left in place rather than deleted, per the
no-destructive-cleanup instruction. Safe to delete once confirmed unneeded.
