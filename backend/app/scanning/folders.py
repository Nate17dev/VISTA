"""Local project folders as scan targets, for dependency scanning only.

A folder is registered and authorized like a host. Its asset's `host` holds
the real absolute path with forward slashes, which `targets.parse_target`
always refuses, so a network scanner can never be pointed at one by mistake.

The folder is checked when it is registered and again before every scan and
re-test: a path that now resolves somewhere else (a swapped link) is refused.
"""
import os
from dataclasses import dataclass

from .. import config as app_config
from ..security import InvalidTarget

KIND = "folder"
MAX_LENGTH = 253   # assets.host


class FolderRefused(InvalidTarget):
    """VISTA will not scan this folder."""


class FolderMissing(InvalidTarget):
    """The folder is not there now (moved, or on a disconnected drive)."""


@dataclass(frozen=True)
class FolderTarget:
    host: str

    def for_scanner(self) -> str:
        return self.host


def _key(path: str) -> str:
    return os.path.normcase(os.path.normpath(path))


def same(a: str, b: str) -> bool:
    return _key(a) == _key(b)


def _within(path: str, parent: str) -> bool:
    try:
        return os.path.commonpath([_key(path), _key(parent)]) == _key(parent)
    except ValueError:   # different drives
        return False


def _protected(path: str) -> str:
    """Windows can name one folder several ways (a shortened name such as
    RUNNER~1, or a link), so both sides are compared by their real path."""
    return os.path.realpath(path)


def _network(path: str) -> bool:
    return path.replace("\\", "/").startswith("//")


def canonical(raw) -> str:
    """The path as VISTA stores it. Raises FolderRefused or FolderMissing."""
    if not isinstance(raw, str) or not raw.strip():
        raise FolderRefused("a folder path is required")
    value = raw.strip().strip('"')
    if any(ord(c) < 32 for c in value):
        raise FolderRefused("the path contains characters that are not allowed")
    # Checked before the path is touched: opening a network path would send
    # this user's Windows credentials to that server.
    if _network(value):
        raise FolderRefused("network and device paths are not accepted; use a folder on this computer")
    if not os.path.isabs(value) or (os.name == "nt" and not os.path.splitdrive(value)[0]):
        raise FolderRefused("use the full path of the folder")
    real = os.path.realpath(value)
    if _network(real):
        raise FolderRefused("that folder is on a network drive; use a folder on this computer")
    if not os.path.isdir(real):
        raise FolderMissing("no folder exists at that path")
    if _key(os.path.dirname(real)) == _key(real):
        raise FolderRefused("a whole drive cannot be scanned; choose a project folder")
    if _within(_protected(os.path.expanduser("~")), real):
        raise FolderRefused("that folder contains a whole user profile; choose a project folder")
    system = os.environ.get("SystemRoot") if os.name == "nt" else None
    if system and _within(real, _protected(system)):
        raise FolderRefused("the Windows folder cannot be scanned")
    home = _protected(str(app_config.VISTA_HOME))
    if _within(real, home) or _within(home, real):
        raise FolderRefused("VISTA's own data folder cannot be scanned")
    stored = real.replace("\\", "/")
    if len(stored) > MAX_LENGTH:
        raise FolderRefused(f"the path is longer than {MAX_LENGTH} characters")
    return stored


def check(stored: str) -> str:
    """Re-checks a registered folder; returns its native path."""
    if _key(canonical(stored)) != _key(stored):
        raise FolderRefused("the folder now points somewhere else; register it again")
    return os.path.normpath(stored)
