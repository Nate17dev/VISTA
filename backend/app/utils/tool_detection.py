"""Detects the auxiliary tools VISTA reports but does not scan with (ClamAV,
YARA). The scanners themselves - nmap, Nuclei, Nikto and its Perl - are
detected by app.scanning.registry."""
import shutil
import subprocess

TOOLS = {
    "clamscan": ["-V"],
    "yara64": ["-v"],
}


def detect_tool(name: str, path: str) -> dict:
    resolved = shutil.which(path) or (path if shutil.which(path) else None)
    if not resolved:
        return {"tool": name, "available": False, "version": ""}

    args = TOOLS.get(name, ["--version"])
    try:
        proc = subprocess.run(
            [resolved, *args], capture_output=True, text=True, timeout=10
        )
        available = proc.returncode == 0
        version_line = (proc.stdout or proc.stderr or "").strip().splitlines()
        version = version_line[0] if version_line else ""
        return {"tool": name, "available": available, "version": version}
    except Exception:
        return {"tool": name, "available": False, "version": ""}


def detect_all(config) -> list[dict]:
    """`config` is Flask's dict-like app.config, so use item access
    (works whether the caller passes the Flask config object or a plain
    dict of the same keys)."""
    mapping = {
        "clamscan": config["CLAMSCAN_PATH"],
        "yara64": config["YARA_PATH"],
    }
    return [detect_tool(name, path) for name, path in mapping.items()]
