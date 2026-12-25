"""The one place a scanner process is started and stopped.

* Arguments are always a list (never a shell string, never shell=True).
* Output is streamed: stdout line by line to an optional callback (so
  findings can be stored as they arrive) and capped in size; stderr keeps
  only its tail.
* Every process is registered under a key (the scan job) so cancelling the
  job, a timeout, or the backend exiting kills the scanner's whole process
  tree - on Windows killing the parent alone would orphan its children.
* Only processes VISTA started are ever terminated.
"""
import atexit
import collections
import logging
import os
import signal
import subprocess
import sys
import threading
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone

from ..security import ensure_safe_argument
from . import logins

log = logging.getLogger(__name__)

MAX_STDOUT_BYTES = 50 * 1024 * 1024     # beyond this, output is drained but not kept
STDERR_TAIL_CHARS = 16 * 1024
_WINDOWS = sys.platform == "win32"

_lock = threading.Lock()
_running: dict[str, set[subprocess.Popen]] = {}
_cancelled: set[str] = set()


class ScanCancelled(Exception):
    pass


class ToolFailed(Exception):
    """The scanner could not run to completion (missing, timed out, killed).
    Its silence therefore means nothing."""


@dataclass
class ProcessResult:
    args: list[str]
    exit_code: int | None = None
    started_at: datetime | None = None
    ended_at: datetime | None = None
    timed_out: bool = False
    cancelled: bool = False
    stdout: str = ""
    stdout_bytes: int = 0
    stdout_truncated: bool = False
    stderr_tail: str = ""
    lines: int = 0
    errors: list[str] = field(default_factory=list)

    @property
    def duration_seconds(self) -> float | None:
        if not self.started_at or not self.ended_at:
            return None
        return round((self.ended_at - self.started_at).total_seconds(), 1)

    @property
    def succeeded(self) -> bool:
        return self.exit_code == 0 and not self.timed_out and not self.cancelled


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _popen_options() -> dict:
    if _WINDOWS:
        flags = getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0) | getattr(subprocess, "CREATE_NO_WINDOW", 0)
        return {"creationflags": flags}
    return {"start_new_session": True}


def kill_tree(proc: subprocess.Popen) -> None:
    """Terminates `proc` and everything it started - and nothing else."""
    if proc.poll() is not None:
        return
    try:
        if _WINDOWS:
            subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                           capture_output=True, timeout=15, **_popen_options())
        else:
            os.killpg(proc.pid, signal.SIGTERM)
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                os.killpg(proc.pid, signal.SIGKILL)
    except Exception:  # fall back to the direct child at least
        log.warning("process-tree kill failed for pid %s; killing the process only", proc.pid)
    if proc.poll() is None:
        try:
            proc.kill()
        except OSError:
            pass


def run(args: list[str], *, key: str | None = None, timeout: float, on_line=None, on_stderr=None, capture: bool = True,
        cwd: str | None = None, max_stdout_bytes: int = MAX_STDOUT_BYTES, env: dict | None = None) -> ProcessResult:
    """Runs `args` to completion, timeout or cancellation.

    `on_line` sees every stdout line, `on_stderr` every stderr line (even
    ones that fall out of the kept tail). Raises ToolFailed if the executable
    cannot be started. Never raises for a non-zero exit, timeout or
    cancellation - the result says what happened. `env` replaces the
    child's environment when given (default: inherit VISTA's). Site logins
    are removed from it either way.
    """
    if not isinstance(args, list) or not all(isinstance(a, str) for a in args):
        raise TypeError("args must be a list of strings")
    result = ProcessResult(args=list(args))
    if key and is_cancelled(key):
        result.cancelled = True
        return result
    env = logins.without_secrets(dict(os.environ) if env is None else env)

    try:
        proc = subprocess.Popen(
            args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, stdin=subprocess.DEVNULL,
            text=True, encoding="utf-8", errors="replace", bufsize=1, cwd=cwd, env=env, **_popen_options(),
        )
    except OSError as exc:
        raise ToolFailed(f"{os.path.basename(args[0])} could not be started: {exc.strerror or exc}") from None

    result.started_at = _now()
    if key:
        with _lock:
            _running.setdefault(key, set()).add(proc)
            already_cancelled = key in _cancelled
        if already_cancelled:
            kill_tree(proc)

    out_chunks: list[str] = []
    err_tail: collections.deque[str] = collections.deque()
    err_len = [0]

    def read_stdout():
        for line in proc.stdout:
            size = len(line.encode("utf-8", "replace"))
            result.stdout_bytes += size
            if result.stdout_bytes > max_stdout_bytes:
                result.stdout_truncated = True
                continue  # keep draining so the scanner never blocks on a full pipe
            result.lines += 1
            if capture:
                out_chunks.append(line)
            if on_line:
                try:
                    on_line(line)
                except Exception as exc:  # a bad line must not kill the reader
                    if len(result.errors) < 20:
                        result.errors.append(f"{type(exc).__name__}: {exc}"[:200])

    def read_stderr():
        for chunk in proc.stderr:
            if on_stderr:
                try:
                    on_stderr(chunk)
                except Exception:  # noqa: BLE001 - a bad callback must not stop draining stderr
                    pass
            err_tail.append(chunk)
            err_len[0] += len(chunk)
            while err_len[0] > STDERR_TAIL_CHARS and len(err_tail) > 1:
                err_len[0] -= len(err_tail.popleft())

    readers = [threading.Thread(target=read_stdout, daemon=True), threading.Thread(target=read_stderr, daemon=True)]
    for t in readers:
        t.start()

    try:
        result.exit_code = proc.wait(timeout=timeout)
    except subprocess.TimeoutExpired:
        result.timed_out = True
        log.warning("%s timed out after %ss", os.path.basename(args[0]), timeout)
        kill_tree(proc)
        try:
            result.exit_code = proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            result.exit_code = None
    finally:
        for t in readers:
            t.join(timeout=10)
        if key:
            with _lock:
                _running.get(key, set()).discard(proc)
                result.cancelled = key in _cancelled

    result.ended_at = _now()
    result.stdout = "".join(out_chunks)
    result.stderr_tail = "".join(err_tail)[-STDERR_TAIL_CHARS:]
    return result


def run_tool(args: list[str], target: str, timeout: int, scan_id: str | None = None, strict: bool = False) -> str:
    """Compatibility wrapper used by the host-level runners (nmap) and by
    re-tests: returns stdout. For a scan, a missing or timed-out tool yields
    "" so the other stages still run; with strict=True it raises ToolFailed,
    because a re-test must never read "the tool did not run" as "the issue
    is gone". Raises ScanCancelled if the scan was cancelled meanwhile."""
    ensure_safe_argument(target)
    if scan_id and is_cancelled(scan_id):
        raise ScanCancelled(scan_id)
    try:
        result = run(args, key=scan_id, timeout=timeout)
    except ToolFailed as exc:
        log.warning("%s", exc)
        if strict:
            raise ToolFailed(f"{os.path.basename(args[0])} could not be started (is it installed?)") from None
        return ""
    if result.cancelled:
        raise ScanCancelled(scan_id)
    if result.timed_out:
        if strict:
            raise ToolFailed(f"{os.path.basename(args[0])} timed out after {timeout}s")
        return ""
    return result.stdout


def cancel(key: str) -> None:
    with _lock:
        _cancelled.add(key)
        procs = list(_running.get(key, ()))
    for proc in procs:
        kill_tree(proc)


def is_cancelled(key: str) -> bool:
    with _lock:
        return key in _cancelled


def forget(key: str) -> None:
    with _lock:
        _cancelled.discard(key)
        _running.pop(key, None)


def active_keys() -> list[str]:
    with _lock:
        return [k for k, procs in _running.items() if procs]


def kill_all() -> None:
    """Called when the backend exits: no scanner outlives VISTA."""
    with _lock:
        procs = [p for group in _running.values() for p in group]
        _cancelled.update(_running.keys())
    for proc in procs:
        kill_tree(proc)
    if procs:
        # Give taskkill a moment; the interpreter is shutting down.
        time.sleep(0.2)


atexit.register(kill_all)
