# PyInstaller spec: the VISTA backend as a self-contained folder
# (dist/vista-backend/vista-backend.exe + _internal/). The installer ships it
# as a resource; the target machine needs no Python.
#
#   .venv\Scripts\python -m PyInstaller --noconfirm --clean vista-backend.spec
#
# Only what the backend imports is collected. Scanners are external tools and
# are never bundled; configuration and data stay in %LOCALAPPDATA%\VISTA.

from PyInstaller.utils.hooks import collect_submodules

hiddenimports = (
    # Flask-SocketIO picks its async driver at runtime by name.
    ["engineio.async_drivers.threading"]
    # Blueprints and modules imported inside functions (app factory, jobs, reports).
    + collect_submodules("app")
)

a = Analysis(
    ["run.py"],
    pathex=["."],
    binaries=[],
    datas=[("app/analysis/attack_rules.json", "app/analysis")],
    hiddenimports=hiddenimports,
    hookspath=[],
    runtime_hooks=[],
    # Test, build and GUI tooling never runs in the shipped backend.
    excludes=["pytest", "_pytest", "pluggy", "tkinter", "PyInstaller", "setuptools", "pip"],
    noarchive=False,
)
pyz = PYZ(a.pure)
exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="vista-backend",
    console=True,          # stdout carries the VISTA_READY line; the shell hides the window
    upx=False,
)
coll = COLLECT(exe, a.binaries, a.datas, name="vista-backend", upx=False)
