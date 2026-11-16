"""The one place a scanner process is started.

Arguments are always a list (never a shell string), the target is re-checked
before launch, and every process is registered against its scan so that
cancelling a scan actually stops the work instead of only relabelling it.
"""
import logging
import subprocess
import threading

from ..security import ensure_safe_argument

log = logging.getLogger(__name__)

_lock = threading.Lock()
_running: dict[str, set[subprocess.Popen]] = {}
_cancelled: set[str] = set()


class ScanCancelled(Exception):
    pass


def run_tool(args: list[str], target: str, timeout: int, scan_id: str | None = None) -> str:
    """Run a scanner and return its stdout. Returns "" if the tool is missing
    or fails; raises ScanCancelled if the scan was cancelled meanwhile."""
    ensure_safe_argument(target)
    if scan_id and is_cancelled(scan_id):
        raise ScanCancelled(scan_id)

    try:
        proc = subprocess.Popen(
            args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
            stdin=subprocess.DEVNULL,
        )
    except OSError as exc:
        log.warning("scanner %s unavailable: %s", args[0], exc)
        return ""

    if scan_id:
        with _lock:
            _running.setdefault(scan_id, set()).add(proc)
    try:
        stdout, _stderr = proc.communicate(timeout=timeout)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.communicate()
        log.warning("scanner %s timed out after %ss", args[0], timeout)
        stdout = ""
    finally:
        if scan_id:
            with _lock:
                _running.get(scan_id, set()).discard(proc)

    if scan_id and is_cancelled(scan_id):
        raise ScanCancelled(scan_id)
    return stdout or ""


def cancel(scan_id: str) -> None:
    with _lock:
        _cancelled.add(scan_id)
        procs = list(_running.get(scan_id, ()))
    for proc in procs:
        try:
            proc.terminate()
        except OSError:
            pass


def is_cancelled(scan_id: str) -> bool:
    with _lock:
        return scan_id in _cancelled


def forget(scan_id: str) -> None:
    with _lock:
        _cancelled.discard(scan_id)
        _running.pop(scan_id, None)
