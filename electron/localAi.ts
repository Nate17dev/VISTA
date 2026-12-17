import { app, net } from 'electron';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { callBackend } from './backend';

/**
 * First-run / self-heal setup for VISTA's local AI.
 *
 * So anyone who installs VISTA gets a working, offline AI with no manual
 * Settings: on startup, if the AI isn't already usable, make a local Ollama
 * available (installing the bundled runtime if needed), pull the model VISTA
 * ships with, and select the local provider. The model download runs once and
 * needs the internet that one time; everything after is offline.
 *
 * This never blocks the app and never throws: a failure leaves AI in its
 * previous state and is reported through `emit`, so the window still opens.
 */

const OLLAMA_HOST = 'http://127.0.0.1:11434';
const DEFAULT_MODEL = 'llama3.2:3b';
// The official Ollama runtime. It is ~2 GB - too large to embed in an NSIS
// installer (NSIS cannot mmap a >2 GB payload), so it is fetched once on first
// run instead of being bundled. A build may still bundle it (see bundledInstaller).
const OLLAMA_INSTALLER_URL = 'https://ollama.com/download/OllamaSetup.exe';
const INSTALL_WAIT_MS = 300_000;
const SERVE_WAIT_MS = 30_000;

export interface AiSetupProgress {
  phase: 'checking' | 'installing-ollama' | 'starting' | 'pulling-model' | 'configuring' | 'done' | 'skipped' | 'error';
  detail: string;
  /** 0–100 while a model downloads, else undefined. */
  percent?: number;
}

type Emit = (p: AiSetupProgress) => void;
const noop: Emit = () => {};

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** GET a small JSON document from the local Ollama; null if it is unreachable. */
function ollamaGet(apiPath: string, timeoutMs = 4000): Promise<unknown | null> {
  return new Promise((resolve) => {
    const req = http.request(`${OLLAMA_HOST}${apiPath}`, { method: 'GET', timeout: timeoutMs }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf-8')));
        } catch {
          resolve(null);
        }
      });
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.end();
  });
}

async function reachable(): Promise<boolean> {
  return (await ollamaGet('/api/tags')) !== null;
}

async function listModels(): Promise<string[]> {
  const data = (await ollamaGet('/api/tags')) as { models?: { name?: string }[] } | null;
  return data?.models?.map((m) => m.name).filter((n): n is string => typeof n === 'string') ?? [];
}

const sameFamily = (a: string, b: string): boolean => a === b || a.split(':')[0] === b.split(':')[0];

/** ollama.exe, if it is installed (PATH or the per-user install location). */
function findOllamaExe(): string | null {
  const local = path.join(app.getPath('home'), 'AppData', 'Local', 'Programs', 'Ollama', 'ollama.exe');
  if (fs.existsSync(local)) return local;
  const probe = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['ollama'], { encoding: 'utf-8' });
  const found = probe.stdout?.split(/\r?\n/).find((l) => l.trim());
  return found && fs.existsSync(found.trim()) ? found.trim() : null;
}

/** The Ollama installer bundled with VISTA, if the build included one. */
function bundledInstaller(): string | null {
  const candidates = app.isPackaged
    ? [path.join(process.resourcesPath, 'ollama', 'OllamaSetup.exe')]
    : [path.join(app.getAppPath(), 'build-resources', 'ollama', 'OllamaSetup.exe')];
  return candidates.find((p) => fs.existsSync(p)) ?? null;
}

/** Download the official Ollama runtime to a temp file (follows redirects). */
function downloadInstaller(emit: Emit): Promise<string | null> {
  return new Promise((resolve) => {
    emit({ phase: 'installing-ollama', detail: 'Downloading the local AI runtime…', percent: 0 });
    const dest = path.join(app.getPath('temp'), 'vista-OllamaSetup.exe');
    let file: fs.WriteStream;
    try {
      file = fs.createWriteStream(dest);
    } catch {
      resolve(null);
      return;
    }
    const fail = (): void => { file.close(() => fs.promises.rm(dest, { force: true }).catch(() => {})); resolve(null); };
    const request = net.request(OLLAMA_INSTALLER_URL); // electron net follows redirects
    request.on('response', (response) => {
      if (response.statusCode < 200 || response.statusCode >= 300) { fail(); return; }
      const total = Number(response.headers['content-length'] ?? 0);
      let received = 0;
      // Electron's IncomingMessage is a readable stream at runtime; its type omits pause/resume.
      const stream = response as unknown as NodeJS.ReadableStream;
      response.on('data', (chunk: Buffer) => {
        received += chunk.length;
        // Respect backpressure: if the file buffer is full, pause until it drains
        // so a ~2 GB download never piles up in memory.
        if (!file.write(chunk)) {
          stream.pause();
          file.once('drain', () => stream.resume());
        }
        if (total) emit({ phase: 'installing-ollama', detail: 'Downloading the local AI runtime…', percent: Math.round((received / total) * 100) });
      });
      response.on('end', () => file.end(() => resolve(fs.existsSync(dest) ? dest : null)));
      response.on('error', fail);
    });
    request.on('error', fail);
    request.end();
  });
}

/**
 * Install Ollama (per-user, no admin prompt). Prefers a runtime bundled with
 * the build; otherwise downloads the official one once. Returns true once
 * ollama.exe is present.
 */
function installOllama(emit: Emit): Promise<boolean> {
  return new Promise((resolve) => {
    void (async () => {
      const installer = bundledInstaller() ?? (await downloadInstaller(emit));
      if (!installer) { resolve(false); return; }
      emit({ phase: 'installing-ollama', detail: 'Installing the local AI runtime…' });
      // Async spawn (not spawnSync) so the installer never blocks the main
      // process / freezes the window while it runs.
      try {
        // Ollama's installer is Inno Setup: /VERYSILENT installs to %LOCALAPPDATA% without elevation.
        const proc = spawn(installer, ['/VERYSILENT', '/NORESTART'], { windowsHide: true });
        const timer = setTimeout(() => proc.kill(), INSTALL_WAIT_MS);
        proc.on('error', () => { clearTimeout(timer); resolve(false); });
        proc.on('exit', () => { clearTimeout(timer); resolve(findOllamaExe() !== null); });
      } catch {
        resolve(false);
      }
    })();
  });
}

/** Start `ollama serve` detached and wait until it answers. */
async function startServe(emit: Emit): Promise<boolean> {
  const exe = findOllamaExe();
  if (!exe) return false;
  emit({ phase: 'starting', detail: 'Starting the local AI service…' });
  try {
    const proc = spawn(exe, ['serve'], { detached: true, stdio: 'ignore', windowsHide: true });
    proc.unref();
  } catch {
    return false;
  }
  const deadline = Date.now() + SERVE_WAIT_MS;
  while (Date.now() < deadline) {
    if (await reachable()) return true;
    await sleep(750);
  }
  return reachable();
}

/** Pull a model via Ollama's streaming API, reporting download progress. */
function pullModel(model: string, emit: Emit): Promise<boolean> {
  return new Promise((resolve) => {
    emit({ phase: 'pulling-model', detail: `Downloading ${model}…`, percent: 0 });
    const body = JSON.stringify({ name: model, stream: true });
    const req = http.request(
      `${OLLAMA_HOST}/api/pull`,
      { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } },
      (res) => {
        let buf = '';
        res.on('data', (chunk: Buffer) => {
          buf += chunk.toString('utf-8');
          let nl: number;
          while ((nl = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!line) continue;
            try {
              const msg = JSON.parse(line) as { status?: string; total?: number; completed?: number; error?: string };
              if (msg.error) { emit({ phase: 'error', detail: msg.error }); resolve(false); return; }
              const percent = msg.total ? Math.round(((msg.completed ?? 0) / msg.total) * 100) : undefined;
              emit({ phase: 'pulling-model', detail: msg.status ?? `Downloading ${model}…`, percent });
            } catch {
              /* a partial line - wait for the rest */
            }
          }
        });
        res.on('end', () => resolve(true));
        res.on('error', () => resolve(false));
      },
    );
    req.on('error', () => resolve(false));
    req.end(body);
  });
}

/**
 * Whether AI is already usable, so first-run setup should stand aside:
 *  - the operator configured a cloud provider and supplied its key, or
 *  - the provider is already local with a model present.
 * A fresh install (cloud default, no key) returns false → we set up local AI.
 */
async function alreadyUsable(): Promise<boolean> {
  const cfg = await callBackend('GET', '/api/ai/config');
  const data = cfg.data as { settings?: { provider?: string }; key?: { configured?: boolean } } | null;
  if (!data) return false;
  const provider = data.settings?.provider;
  if (provider && provider !== 'local' && data.key?.configured) return true;
  return false;
}

/**
 * Ensure a working local AI and select it. Safe to call on every launch:
 * it stands aside when AI already works, and otherwise brings up Ollama +
 * the model and points VISTA at it. Reports progress through `emit`.
 */
export async function ensureLocalAi(emit: Emit = noop, model: string = DEFAULT_MODEL): Promise<void> {
  try {
    emit({ phase: 'checking', detail: 'Checking AI availability…' });
    if (await alreadyUsable()) { emit({ phase: 'skipped', detail: 'AI is already configured.' }); return; }

    if (!(await reachable())) {
      if (!(await startServe(emit))) {
        if (!(await installOllama(emit)) || !(await startServe(emit))) {
          emit({ phase: 'error', detail: 'A local AI runtime (Ollama) is not available. Install Ollama, or set a provider in Settings → AI.' });
          return;
        }
      }
    }

    if (!(await listModels()).some((m) => sameFamily(m, model))) {
      if (!(await pullModel(model, emit))) {
        if ((await listModels()).length === 0) { emit({ phase: 'error', detail: `Could not download the ${model} model.` }); return; }
        // a pull failed but another model is present - fall through and let the backend pick it
      }
    }

    emit({ phase: 'configuring', detail: 'Selecting the local model…' });
    const setup = await callBackend('POST', '/api/ai/local/setup', { model });
    const chosen = (setup.data as { ok?: boolean; model?: string } | null);
    if (setup.ok && chosen?.ok) emit({ phase: 'done', detail: `Local AI ready (${chosen.model}).` });
    else emit({ phase: 'error', detail: 'The local model is present but could not be selected. Set it in Settings → AI.' });
  } catch (err) {
    emit({ phase: 'error', detail: `AI setup could not complete: ${(err as Error).message}` });
  }
}
