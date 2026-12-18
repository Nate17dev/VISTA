# Local AI runtime (Ollama)

By default VISTA **downloads the Ollama runtime once on first launch** — you do
**not** need to place anything here. The installer stays small and works
normally.

## Why not bundle it in the installer?

The official Ollama installer is ~2 GB. NSIS (the Windows installer format
`electron-builder` uses) **cannot embed a payload larger than ~2 GB** — it fails
with `failed creating mmap of ...nsis.7z`. So the runtime is fetched at first
run instead of being baked into `VISTA Setup.exe`.

On first launch, VISTA (`electron/localAi.ts` → `ensureLocalAi`) checks whether a
local AI is already usable. If not, it:

1. downloads + installs Ollama silently (per-user, no admin prompt) — or uses a
   bundled copy if one is present here (see below),
2. starts the Ollama service,
3. downloads the model VISTA ships with (`llama3.1:8b`, ~4.7 GB), and
4. selects the local provider.

After that the AI runs fully offline on the user's machine. The one-time
first-run downloads (~6–7 GB total) need the internet; nothing after does. On a
weak (CPU-only) machine a smaller model such as `llama3.2:3b` can be selected in
Settings → AI instead.

## Optional: bundle a runtime here

If you want to ship a runtime in the installer (for fully offline first-run),
place it here as `OllamaSetup.exe`. **Only do this if the whole packaged app
stays under ~2 GB**, or the NSIS build will fail. The official 2 GB installer is
too large to bundle — this is why download-on-first-run is the default.

> This folder is kept in git (via `.gitkeep`) so the build always finds it.
> `OllamaSetup.exe` is **not** committed and is gitignored.
