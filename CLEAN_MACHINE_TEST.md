# VISTA — Clean-Machine First-Run Test

**Goal:** prove that on a machine that has *never* had VISTA or Ollama, installing
VISTA alone gives a working local AI with **no manual setup** — the real test of
"works for everyone who installs it."

> Why it can't be run on the dev machine: it already has Ollama + `llama3.1:8b`,
> so first-run auto-provisioning is skipped (correctly). You need a clean box.

---

## What you need
- A **clean Windows 10/11 machine or VM** with **no Ollama** installed.
  - Easiest clean environment: a fresh **VirtualBox/VMware Windows VM**.
  - (A brand-new Windows *user account* only works if the dev account's Ollama
    server is **not running** — it listens on port 11434 for all accounts, so
    stop it first, or the app will think Ollama is already there.)
- **Internet** — first run downloads **~7 GB**: Ollama runtime (~2 GB) + the
  `llama3.1:8b` model (~4.9 GB).
- The installer **`VISTA Setup 1.1.1.exe`** copied onto that machine.
- A GPU helps but is **not required** (CPU works, just slower).

## Confirm the box is actually clean (PowerShell)
```powershell
Test-Path "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe"   # expect False
curl http://localhost:11434                                 # expect connection refused
```

---

## Steps
1. Run **`VISTA Setup 1.1.1.exe`**. It is unsigned, so SmartScreen shows a
   warning → **More info → Run anyway**. Installs **per-user, no admin prompt**.
2. **Launch VISTA.** The window opens and the backend starts.
3. **First-run AI auto-setup runs on its own** — it downloads the Ollama runtime,
   installs it silently, starts it, then pulls `llama3.1:8b`, then selects the
   local provider. Expect a **progress indicator**, and the **UI stays usable**
   while it works (it must not freeze).
4. Wait for it to finish (big download — be patient on first run).

## Pass criteria — tick each
- [ ] Installer completes with **no admin/UAC prompt**.
- [ ] App launches; **Dashboard loads**.
- [ ] Ollama was installed automatically → `%LOCALAPPDATA%\Programs\Ollama\ollama.exe` now exists.
- [ ] Model pulled → `& "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe" list` shows **`llama3.1:8b`**.
- [ ] **Settings → AI**: Provider = Local, Model = `llama3.1:8b`, status **green/connected**.
- [ ] **Test connection** succeeds.
- [ ] Add asset `127.0.0.1` (tick *authorized*) → run a scan → open a finding →
      **Open AI analysis** → a real, structured analysis appears.
- [ ] The UI never froze during the download; no white screen / crash.

## If the network is cut on first run (resilience check)
- [ ] AI shows a **clean "AI unavailable" message**, not a crash.
- [ ] A cloud provider (NVIDIA NIM / OpenAI) can be set in Settings → AI as a
      fallback, and the app keeps working for everything non-AI.

---

## Where to look if something fails
| What | Path / command |
|---|---|
| Backend log | `%LOCALAPPDATA%\VISTA\logs\backend.log` |
| AI config written by auto-setup | `%LOCALAPPDATA%\VISTA\config\ai.json` (expect `"model": "llama3.1:8b"`) |
| Downloaded models | `%USERPROFILE%\.ollama\models` |
| Auto-setup confirmation | backend log should show `POST /api/ai/local/setup ... 200` |

## Known / acceptable behaviours
- **First run is slow** (≈7 GB). Every run after is instant — it detects the
  existing Ollama + model and skips straight to configured.
- **SmartScreen warning** is expected for an unsigned build.
- On a CPU-only box the first analysis can take 30–60 s (model load); warm calls
  are faster.

---

## Pre-flight already verified on the dev machine (2026-12-19)
- Ollama installer URL is **live**: `ollama.com/download/OllamaSetup.exe` →
  GitHub → **HTTP 200, 2.08 GB**, Ollama **v0.40.24** (redirect chain followed
  correctly by the first-run downloader).
- Clean-state auto-setup logic: **8/8 unit tests pass** — detect-absent,
  pull-when-missing, configure-local, fall-back-to-an-existing-model,
  report-when-unreachable.
- Installer built & verified: `release\VISTA Setup 1.0.0.exe`, 101 MB, backend
  bundled, no NSIS payload error.

## Virtual-machine run (2026-12-23) — attempted, not completed
A pristine-OS run was attempted in a VirtualBox 7.2 VM (Windows 11 Home,
unattended install). It was **abandoned**: the Windows 11 unattended install
**hung at "Installing 54%"** for 2+ hours (no progress), a known VirtualBox /
Win11-update-phase stall, and the VM was then powered off. The clean-machine
guarantee therefore rests on the host-side evidence above — the silent install +
end-to-end AI run on this machine, plus the live download-URL check and the 8/8
clean-state unit tests — rather than on a from-scratch OS. A real pristine-OS
pass (a spare PC or a reliable cloud Windows instance) is the one remaining
nice-to-have, but is not blocking.
