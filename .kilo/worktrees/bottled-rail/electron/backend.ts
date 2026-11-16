import { app } from 'electron';
import { spawn, ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Owns the local VISTA backend process.
 *
 * The backend is bound to 127.0.0.1 and requires a bearer token that is
 * generated here, per launch, and never leaves the main process: the
 * renderer reaches the API only through the `vista:api` IPC proxy.
 */
export type BackendState = 'starting' | 'ready' | 'unavailable' | 'stopped';

export interface BackendStatus {
  state: BackendState;
  /** Human-readable reason when not ready. */
  detail: string | null;
}

const READY_TIMEOUT_MS = 20_000;
const DEFAULT_NMAP = 'C:\\Program Files (x86)\\Nmap\\nmap.exe';

let child: ChildProcess | null = null;
let port: number | null = null;
const token = randomBytes(32).toString('base64url');
let status: BackendStatus = { state: 'stopped', detail: 'Backend has not been started' };
const listeners = new Set<(s: BackendStatus) => void>();

function setStatus(next: BackendStatus): void {
  status = next;
  listeners.forEach((fn) => fn(next));
}

export const backendStatus = (): BackendStatus => status;

export function onBackendStatus(fn: (s: BackendStatus) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Dev layout: the project's own venv. A packaged build does not bundle a backend yet. */
function resolvePython(): { python: string; script: string } | null {
  const root = app.getAppPath();
  const script = path.join(root, 'backend', 'run.py');
  const python = process.env.VISTA_PYTHON || path.join(root, 'backend', '.venv', 'Scripts', 'python.exe');
  if (app.isPackaged || !fs.existsSync(script) || !fs.existsSync(python)) return null;
  return { python, script };
}

export function startBackend(): void {
  if (child) return;
  const target = resolvePython();
  if (!target) {
    setStatus({
      state: 'unavailable',
      detail: app.isPackaged
        ? 'This build does not bundle the VISTA backend'
        : 'backend/.venv not found — create it and install backend/requirements.txt',
    });
    return;
  }

  const env: NodeJS.ProcessEnv = { ...process.env, VISTA_API_TOKEN: token, PYTHONUNBUFFERED: '1' };
  if (!env.VISTA_NMAP_PATH && fs.existsSync(DEFAULT_NMAP)) env.VISTA_NMAP_PATH = DEFAULT_NMAP;

  setStatus({ state: 'starting', detail: null });
  const proc = spawn(target.python, [target.script], { env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  child = proc;

  const timer = setTimeout(() => {
    if (status.state === 'starting') {
      setStatus({ state: 'unavailable', detail: 'Backend did not report ready within 20s' });
      stopBackend();
    }
  }, READY_TIMEOUT_MS);

  let stderrTail = '';
  proc.stdout?.setEncoding('utf-8').on('data', (chunk: string) => {
    const match = /VISTA_READY port=(\d+)/.exec(chunk);
    if (match && status.state === 'starting') {
      port = Number(match[1]);
      clearTimeout(timer);
      setStatus({ state: 'ready', detail: null });
    }
  });
  proc.stderr?.setEncoding('utf-8').on('data', (chunk: string) => {
    stderrTail = (stderrTail + chunk).slice(-600);
  });
  proc.on('error', (err) => {
    clearTimeout(timer);
    child = null;
    setStatus({ state: 'unavailable', detail: `Could not start Python: ${err.message}` });
  });
  proc.on('exit', (code) => {
    clearTimeout(timer);
    child = null;
    port = null;
    if (status.state !== 'unavailable') {
      const last = stderrTail.trim().split('\n').pop() ?? '';
      setStatus({ state: 'stopped', detail: `Backend exited (code ${code ?? 'n/a'})${last ? `: ${last}` : ''}` });
    }
  });
}

export function stopBackend(): void {
  child?.kill();
  child = null;
  port = null;
}

/* ── the request path used by the IPC proxy ─────────────────────────── */

export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const ID = '[A-Za-z0-9-]{1,64}';
/** Every call the renderer may make. Anything else never leaves the main process. */
const ALLOWED: Array<[ApiMethod, RegExp]> = [
  ['GET', new RegExp(`^/api/assets(/${ID})?$`)],
  ['POST', /^\/api\/assets$/],
  ['PUT', new RegExp(`^/api/assets/${ID}/authorization$`)],
  ['GET', new RegExp(`^/api/scans(/${ID}(/findings)?)?$`)],
  ['POST', /^\/api\/scans$/],
  ['DELETE', new RegExp(`^/api/scans/${ID}$`)],
  ['POST', new RegExp(`^/api/scans/${ID}/report$`)],
  ['GET', /^\/api\/findings(\?severity=[a-z,]{1,64})?$/],
  ['GET', new RegExp(`^/api/findings/${ID}$`)],
  ['POST', new RegExp(`^/api/findings/${ID}/verify$`)],
  ['GET', /^\/api\/tools\/health$/],
  ['GET', /^\/api\/dashboard\/summary$/],
];

export function isAllowedCall(method: unknown, apiPath: unknown): method is ApiMethod {
  return (
    typeof method === 'string' &&
    typeof apiPath === 'string' &&
    ALLOWED.some(([m, re]) => m === method && re.test(apiPath))
  );
}

export interface ApiResult {
  ok: boolean;
  status: number;
  data: unknown;
  error: string | null;
}

const MAX_BODY_BYTES = 16_384;
const REQUEST_TIMEOUT_MS = 15_000;

export async function callBackend(method: ApiMethod, apiPath: string, body?: unknown): Promise<ApiResult> {
  if (status.state !== 'ready' || !port) {
    return { ok: false, status: 503, data: null, error: status.detail ?? 'Backend is not running' };
  }
  const payload = body === undefined ? undefined : JSON.stringify(body);
  if (payload && payload.length > MAX_BODY_BYTES) {
    return { ok: false, status: 413, data: null, error: 'Request body too large' };
  }

  // The backend prints READY just before it binds, so allow a short retry.
  for (let attempt = 0; ; attempt += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}${apiPath}`, {
        method,
        body: payload,
        headers: { Authorization: `Bearer ${token}`, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const data: unknown = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
      const error = res.ok ? null : ((data as { error?: string } | null)?.error ?? `HTTP ${res.status}`);
      return { ok: res.ok, status: res.status, data, error };
    } catch (err) {
      const refused = (err as { cause?: { code?: string } }).cause?.code === 'ECONNREFUSED';
      if (refused && attempt < 4) {
        await new Promise((r) => setTimeout(r, 250));
        continue;
      }
      const timedOut = (err as Error).name === 'TimeoutError';
      return { ok: false, status: 0, data: null, error: timedOut ? 'Backend request timed out' : 'Backend unreachable' };
    }
  }
}

/** Fetches a generated report's PDF bytes (binary, so not through callBackend). */
export async function downloadReport(scanId: string): Promise<Buffer | null> {
  if (status.state !== 'ready' || !port || !new RegExp(`^${ID}$`).test(scanId)) return null;
  const res = await fetch(`http://127.0.0.1:${port}/api/scans/${scanId}/report/download`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
}
