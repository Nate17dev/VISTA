# VISTA — Dependency Audit Report

Generated: 2026-11-13

## Node / frontend / Electron (`npm`, root `package.json`)

All dependencies are declared as `devDependencies` by design — the renderer is bundled by
Vite into `dist/` and the Electron main process needs only Electron + Node builtins, so
nothing ships as a runtime `dependencies` entry (see the `"//"` note in `package.json`).

416 packages installed under `node_modules/`, resolved versions (`npm list --depth=0`):

| Package | Resolved | Declared |
|---|---|---|
| react | 18.3.1 | ^18.3.1 |
| react-dom | 18.3.1 | ^18.3.1 |
| react-router-dom | 6.30.6 | ^6.26.2 |
| framer-motion | 11.18.2 | ^11.18.2 |
| recharts | 2.15.4 | ^2.12.7 |
| lucide-react | 0.446.0 | ^0.446.0 |
| @fontsource-variable/geist(-mono) | 5.3.0 | ^5.3.0 |
| electron | 32.3.3 | ^32.1.2 |
| electron-builder | 25.1.8 | ^25.0.5 |
| vite | 5.4.21 | ^5.4.8 |
| typescript | 5.9.3 | ^5.6.2 |
| tailwindcss | 3.4.19 | ^3.4.13 |
| postcss | 8.5.28 | ^8.4.47 |
| autoprefixer | 10.6.1 | ^10.4.20 |
| tsx | 4.23.15 | ^4.23.15 |
| prettier | 3.9.8 | ^3.9.8 |
| cross-env | 7.0.3 | ^7.0.3 |
| concurrently | 9.2.5 | ^9.0.1 |
| playwright-core | 1.63.0 | ^1.63.0 |
| @vitejs/plugin-react | 4.7.0 | ^4.3.2 |
| @types/node, @types/react, @types/react-dom | 22.20.3 / 18.3.31 / 18.3.7 | matching `^` ranges |

No changes were made to the Node dependency tree this session — the existing `node_modules`
and `package-lock.json` were already consistent and correct. `npm run typecheck` and the full
`npm run build` both pass cleanly against this tree.

## Python / backend (`backend/requirements.txt`, `backend/.venv`)

| Package | Installed | Requirement |
|---|---|---|
| Flask | 3.1.3 | >=3.1.3 |
| Flask-SQLAlchemy | 3.1.1 | >=3.1.1 |
| Flask-SocketIO | 5.7.2 | >=5.4.1 |
| flask-cors | 6.0.5 | >=5.0.0 |
| **SQLAlchemy** | **2.0.57** | `>=2.0.52,<2.1` (changed this session — see below) |
| python-dotenv | 1.2.4 | >=1.0.1 |
| python-engineio | 4.15.1 | >=4.10.1 |
| python-socketio | 5.18.1 | >=5.11.4 |
| greenlet | 3.5.6 | >=3.5.5 |
| pydantic | 2.14.3 | >=2.13.5 |
| pydantic_core | 2.50.4 | >=2.35.0 |
| reportlab | 5.1.0 | >=4.2.5 |
| pillow | 13.0.0 | >=11.0.0 |
| pytest | 9.2.0 | >=8.3.3 |
| requests | 2.34.2 | >=2.32.3 |
| pyinstaller (build-only) | 6.22.3 | >=6.16 |

### Change made this session: SQLAlchemy pinned below 2.1

`requirements.txt`'s original `SQLAlchemy>=2.0.52` is an open-ended constraint, so `pip
install` resolved the newest release, **2.1.8**. That release ships a Cython-compiled native
extension (`sqlalchemy/util/_immutabledict_cy*.pyd`) that this machine's Windows Application
Control policy refuses to execute (`ImportError: DLL load failed ... An Application Control
policy has blocked this file`), which made the entire backend — and every test that imports
`app` — fail to start.

**Fix applied:** downgraded to `SQLAlchemy==2.0.57` (the latest 2.0.x release, confirmed to
ship as a pure-Python wheel with no compiled extension) and changed the requirement to
`SQLAlchemy>=2.0.52,<2.1` so a fresh `pip install -r requirements.txt` cannot regress back to
2.1.x on this or any similarly locked-down machine. This is a same-major-version
downgrade within the project's own original pin, not a version upgrade, and required no
code changes — `Flask-SQLAlchemy` 3.1.1 and the rest of the stack are fully compatible with
SQLAlchemy 2.0.

No other backend package needed changes. `pip list --outdated` shows only SQLAlchemy itself
as "outdated" relative to PyPI's latest (2.1.8) — intentional, see above.

## Scanner binaries (not Python/npm packages, but part of the dependency surface)

| Tool | Action taken |
|---|---|
| OWASP ZAP 2.17.0 | Installed via `winget install --id ZAP.ZAP` |
| Nuclei 3.11.1 | Already present at `C:\Tools\nuclei\nuclei.exe` from earlier setup work; wired into VISTA's config via `VISTA_NUCLEI_PATH` (also auto-detected by VISTA's own common-path search) |
| nmap, Java | Already present, no action needed |
| Nikto, ClamAV, YARA | Not installed — optional per VISTA's design (any subset of scanners works; ClamAV/YARA are detection-only and never used for scanning) |

`%LOCALAPPDATA%\VISTA\config\.env` was created (it did not exist) with:
```
VISTA_ZAP_PATH=C:\Program Files\ZAP\Zed Attack Proxy\zap-2.17.0.jar
VISTA_NUCLEI_PATH=C:\Tools\nuclei\nuclei.exe
```
No secrets (e.g. `NVIDIA_API_KEY`) were touched or are present in this file.
