"""Detects external security tools at runtime. Nothing is bundled with VISTA;
tools are expected to already be installed on the host (nmap, nuclei, nikto,
clamscan, yara64, perl)."""
import shutil
import subprocess

TOOLS = {
    "nmap": ["-V"],
    "nuclei": ["-version"],
    "nikto": ["-Version"],
    "clamscan": ["-V"],
    "yara64": ["-v"],
    "perl": ["-v"],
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
        "nmap": config["NMAP_PATH"],
        "nuclei": config["NUCLEI_PATH"],
        "nikto": config["NIKTO_PATH"],
        "clamscan": config["CLAMSCAN_PATH"],
        "yara64": config["YARA_PATH"],
        "perl": config["PERL_PATH"],
    }
    return [detect_tool(name, path) for name, path in mapping.items()]
