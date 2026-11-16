"""VISTA configuration.

Loads defaults, then overlays a user-writable .env living under
%LOCALAPPDATA%\\VISTA\\config\\.env (Windows) or ~/.local/share/VISTA/config/.env
(other platforms) so a packaged EXE can be configured without touching source.
"""
import os
import secrets
import sys
from pathlib import Path

from dotenv import load_dotenv


def _vista_home() -> Path:
    env_home = os.environ.get("VISTA_HOME")
    if env_home:
        return Path(env_home)
    if sys.platform == "win32":
        base = os.environ.get("LOCALAPPDATA", str(Path.home() / "AppData" / "Local"))
    else:
        base = os.environ.get("XDG_DATA_HOME", str(Path.home() / ".local" / "share"))
    return Path(base) / "VISTA"


VISTA_HOME = _vista_home()
CONFIG_DIR = VISTA_HOME / "config"
DATABASE_DIR = VISTA_HOME / "database"
LOGS_DIR = VISTA_HOME / "logs"
REPORTS_DIR = VISTA_HOME / "reports"

for _d in (CONFIG_DIR, DATABASE_DIR, LOGS_DIR, REPORTS_DIR):
    _d.mkdir(parents=True, exist_ok=True)

# Load user-writable overrides on top of process env, without clobbering
# anything already explicitly set (e.g. by the launcher). The user config
# wins over backend/.env, which exists only for development (gitignored).
USER_ENV_FILE = CONFIG_DIR / ".env"
# A packaged (frozen) backend reads only the user config: a .env next to the
# installed files must never be picked up.
FROZEN = bool(getattr(sys, "frozen", False))
DEV_ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
# Names set by the launching process, so Settings can say where a value came from.
PROCESS_ENV_NAMES = frozenset(os.environ)
for _env_file in (USER_ENV_FILE,) if FROZEN else (USER_ENV_FILE, DEV_ENV_FILE):
    if _env_file.exists():
        load_dotenv(_env_file, override=False)

# Non-secret AI provider settings edited from the console. The API key is
# never stored here - it only ever comes from the environment or a .env file.
AI_SETTINGS_FILE = CONFIG_DIR / "ai.json"


class Config:
    # Random per process unless explicitly configured - never a shared default.
    SECRET_KEY = os.environ.get("VISTA_SECRET_KEY") or secrets.token_hex(32)
    # Bearer token every /api call must carry. The desktop shell generates one
    # per launch; without it the API is unreachable rather than open.
    API_TOKEN = os.environ.get("VISTA_API_TOKEN") or secrets.token_urlsafe(32)
    API_TOKEN_FROM_ENV = bool(os.environ.get("VISTA_API_TOKEN"))
    # vista-core.db, not vista.db: the vista.db left by the original VISTA build
    # has an incompatible schema and holds user data, so it is never opened.
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "VISTA_DATABASE_URL", f"sqlite:///{(DATABASE_DIR / 'vista-core.db').as_posix()}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    HOST = os.environ.get("VISTA_HOST", "127.0.0.1")
    PORT_RANGE_START = int(os.environ.get("VISTA_PORT_START", "5000"))
    PORT_RANGE_END = int(os.environ.get("VISTA_PORT_END", "5010"))

    # Every local port VISTA might bind to, so same-origin WebSocket
    # connections are never blocked regardless of which port run.py picked.
    CORS_ORIGINS = [
        f"http://127.0.0.1:{p}" for p in range(PORT_RANGE_START, PORT_RANGE_END + 1)
    ] + [
        f"http://localhost:{p}" for p in range(PORT_RANGE_START, PORT_RANGE_END + 1)
    ]

    NVD_CACHE_SECONDS = int(os.environ.get("VISTA_NVD_CACHE_SECONDS", "120"))

    NMAP_PATH = os.environ.get("VISTA_NMAP_PATH", "nmap")
    NUCLEI_PATH = os.environ.get("VISTA_NUCLEI_PATH", "nuclei")
    NIKTO_PATH = os.environ.get("VISTA_NIKTO_PATH", "nikto")
    CLAMSCAN_PATH = os.environ.get("VISTA_CLAMSCAN_PATH", "clamscan")
    YARA_PATH = os.environ.get("VISTA_YARA_PATH", "yara64")
    PERL_PATH = os.environ.get("VISTA_PERL_PATH", "perl")
