"""The process manager, exercised with real child processes - the Python
interpreter running small scripts, never a scanner."""
import os
import subprocess
import sys
import threading
import time

import pytest

from app.scanning import process

PY = sys.executable


def run_py(code: str, **kwargs) -> process.ProcessResult:
    return process.run([PY, "-c", code], **kwargs)


def alive(pid: int) -> bool:
    if sys.platform == "win32":
        out = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/NH"], capture_output=True, text=True).stdout
        return str(pid) in out
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def test_output_is_streamed_line_by_line(real_processes):
    seen, stamps = [], []
    code = "import time\nfor i in range(3):\n    print(f'line {i}', flush=True)\n    time.sleep(0.3)"
    result = run_py(code, timeout=20, on_line=lambda line: (seen.append(line.strip()), stamps.append(time.monotonic())))
    assert seen == ["line 0", "line 1", "line 2"]
    assert stamps[-1] - stamps[0] > 0.4          # delivered as produced, not at the end
    assert result.exit_code == 0 and result.succeeded and result.lines == 3
    assert result.duration_seconds is not None


def test_callback_errors_do_not_stop_reading(real_processes):
    def bad(line):
        raise ValueError("bad line")
    result = run_py("print('a'); print('b')", timeout=20, on_line=bad)
    assert result.exit_code == 0 and result.lines == 2 and result.errors


def test_stdout_is_capped_but_drained(real_processes):
    result = run_py("import sys\nfor i in range(2000):\n    sys.stdout.write('x' * 99 + '\\n')", timeout=20, max_stdout_bytes=5000)
    assert result.stdout_truncated and result.exit_code == 0
    assert len(result.stdout) <= 5000 and result.stdout_bytes >= 200000


def test_stderr_keeps_only_its_tail(real_processes):
    code = "import sys\nsys.stderr.write('E' * 60000 + 'THE-END\\n')"
    result = run_py(code, timeout=20)
    assert len(result.stderr_tail) <= process.STDERR_TAIL_CHARS and result.stderr_tail.rstrip().endswith("THE-END")


def test_non_zero_exit_is_reported_not_raised(real_processes):
    result = run_py("import sys; sys.exit(3)", timeout=20)
    assert result.exit_code == 3 and not result.succeeded


def test_missing_executable_is_tool_failed(real_processes):
    with pytest.raises(process.ToolFailed, match="could not be started"):
        process.run([r"C:\definitely\not\here\nuclei.exe", "-version"], timeout=5)


def test_arguments_must_be_a_list_of_strings():
    with pytest.raises(TypeError):
        process.run("nuclei -u x", timeout=1)
    with pytest.raises(TypeError):
        process.run(["nuclei", 5], timeout=1)


def test_timeout_kills_the_whole_process_tree(real_processes, tmp_path):
    pid_file = tmp_path / "child.pid"
    parent = (
        "import subprocess, sys, time\n"
        f"child = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)'])\n"
        f"open(r'{pid_file}', 'w').write(str(child.pid))\n"
        "time.sleep(60)\n"
    )
    started = time.monotonic()
    result = run_py(parent, timeout=3)
    assert result.timed_out and not result.succeeded
    assert time.monotonic() - started < 30
    child_pid = int(pid_file.read_text())
    deadline = time.time() + 10
    while alive(child_pid) and time.time() < deadline:
        time.sleep(0.2)
    assert not alive(child_pid), "the scanner's child process outlived the timeout"


def test_cancel_from_another_thread(real_processes):
    key = "job-cancel-test"
    threading.Timer(1.0, process.cancel, args=(key,)).start()
    started = time.monotonic()
    try:
        result = run_py("import time; time.sleep(60)", key=key, timeout=60)
    finally:
        process.forget(key)
    assert result.cancelled and time.monotonic() - started < 20
    assert key not in process.active_keys()


def test_a_job_cancelled_before_it_starts_never_runs(real_processes):
    key = "job-precancelled"
    process.cancel(key)
    try:
        result = run_py("print('should not run')", key=key, timeout=10)
    finally:
        process.forget(key)
    assert result.cancelled and result.started_at is None and result.stdout == ""


def test_concurrent_jobs_keep_separate_output(real_processes):
    results = {}

    def job(n):
        results[n] = run_py(f"print('job-{n}')", key=f"k{n}", timeout=20)

    threads = [threading.Thread(target=job, args=(n,)) for n in range(4)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    assert {n: r.stdout.strip() for n, r in results.items()} == {n: f"job-{n}" for n in range(4)}
