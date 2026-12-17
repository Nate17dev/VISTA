# Bundling the local AI runtime (Ollama) with the VISTA installer

Place the Ollama Windows installer here as **`OllamaSetup.exe`** before building
the VISTA installer:

1. Download it from https://ollama.com/download/OllamaSetup.exe
2. Save it in this folder as `OllamaSetup.exe`.
3. Build VISTA normally (`npm run dist` / `electron-builder`).

`electron-builder` then ships it to `resources/ollama/OllamaSetup.exe` inside the
app (see `build.extraResources` in `package.json`).

## What happens on the user's machine

On first launch, VISTA (`electron/localAi.ts` → `ensureLocalAi`) checks whether a
local AI is already usable. If not, it:

1. installs this bundled Ollama runtime silently (per-user, no admin prompt),
2. starts the Ollama service,
3. downloads the model VISTA ships with (`llama3.2:3b`, ~2 GB — needs the
   internet once), and
4. selects the local provider.

From then on the AI runs fully offline on the user's own machine.

## If this file is absent

The build still succeeds — the folder is simply bundled empty. On a machine that
already has Ollama installed, first-run setup still works (it just skips the
install step). On a machine without Ollama and without this bundled installer,
VISTA reports that a provider must be chosen in **Settings → AI** instead of
failing. So shipping `OllamaSetup.exe` here is what makes AI automatic for
*everyone*; without it, users would install Ollama themselves.

> This folder is intentionally kept in git (via `.gitkeep`) so the build always
> finds it. `OllamaSetup.exe` itself is **not** committed (it is large and is a
> third-party binary) — it is added at build time.
