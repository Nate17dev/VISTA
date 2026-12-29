import { app } from 'electron';
import { spawn, spawnSync, ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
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

const BACKEND_EXE = process.platform === 'win32' ? 'vista-backend.exe' : 'vista-backend';

/**
 * Where the backend is, resolved at runtime - never a machine-specific path.
 *  - packaged: the frozen backend shipped in the app's resources folder
 *    (<install>/resources/backend/vista-backend.exe), no Python needed;
 *  - development: the project's own venv running backend/run.py.
 */
export function resolveBackend(): { command: string; args: string[]; cwd: string } | { error: string } {
  if (app.isPackaged) {
    const dir = path.join(process.resourcesPath, 'backend');
    const exe = path.join(dir, BACKEND_EXE);
    return fs.existsSync(exe) ? { command: exe, args: [], cwd: dir } : { error: `The bundled backend is missing (${exe})` };
  }
  const root = app.getAppPath();
  const script = path.join(root, 'backend', 'run.py');
  const python = process.env.VISTA_PYTHON || path.join(root, 'backend', '.venv', 'Scripts', 'python.exe');
  if (!fs.existsSync(script) || !fs.existsSync(python)) return { error: 'backend/.venv not found — create it and install backend/requirements.txt' };
  return { command: python, args: [script], cwd: path.dirname(script) };
}

export function startBackend(): void {
  if (child) return;
  const target = resolveBackend();
  if ('error' in target) {
    setStatus({ state: 'unavailable', detail: target.error });
    return;
  }

  const env: NodeJS.ProcessEnv = { ...process.env, VISTA_API_TOKEN: token, PYTHONUNBUFFERED: '1', VISTA_APP_VERSION: app.getVersion() };
  if (!env.VISTA_NMAP_PATH && fs.existsSync(DEFAULT_NMAP)) env.VISTA_NMAP_PATH = DEFAULT_NMAP;

  setStatus({ state: 'starting', detail: null });
  const proc = spawn(target.command, target.args, { env, cwd: target.cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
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
    setStatus({ state: 'unavailable', detail: `Could not start the VISTA backend: ${err.message}` });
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

/**
 * Stops the backend and everything it started. On Windows, killing the
 * Python process alone would orphan any running scanner (nuclei, perl,
 * nmap), so the whole tree rooted at the backend's own pid is terminated.
 */
export function stopBackend(): void {
  const proc = child;
  child = null;
  port = null;
  if (!proc || proc.exitCode !== null) return;
  if (process.platform === 'win32' && proc.pid) {
    try {
      spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { windowsHide: true, timeout: 10_000 });
    } catch {
      /* fall through to a direct kill */
    }
  }
  if (proc.exitCode === null) proc.kill();
}

/** Stops the backend, waits until it has really gone, starts it and waits until it answers. */
export async function restartBackend(): Promise<BackendStatus> {
  const proc = child;
  if (proc && proc.exitCode === null) {
    const gone = new Promise<void>((resolve) => proc.once('exit', () => resolve()));
    stopBackend();
    await Promise.race([gone, new Promise<void>((resolve) => setTimeout(resolve, 10_000))]);
  }
  return new Promise((resolve) => {
    const off = onBackendStatus((next) => {
      if (next.state === 'starting') return;
      off();
      resolve(next);
    });
    startBackend();
  });
}

/* ── the request path used by the IPC proxy ─────────────────────────── */

export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const ID = '[A-Za-z0-9-]{1,64}';
const re = (source: string): RegExp => new RegExp(`^${source}$`);

type QuerySpec = Record<string, RegExp>;

const LIST = (item: string): RegExp => re(`(${item})(,(${item})){0,9}`);
const FINDINGS_QUERY: QuerySpec = {
  severity: LIST('critical|high|medium|low|info|unclassified'),
  scanner: LIST('nuclei|nikto|nmap|zap|testssl|trivy'),
  status: LIST('UNVERIFIED|VERIFYING|STILL_DETECTED|FIXED|VERIFY_FAILED'),
  min_cvss: /^(10(\.0)?|\d(\.\d)?)$/,
  cvss: /^unavailable$/,
  cve: /^[A-Za-z0-9-]{1,40}$/,
  target: /^([A-Za-z0-9.:\-[\]]{1,253}|([A-Za-z]:)?\/[^\u0000-\u001f]{1,250})$/, // a host, or a project folder's path
  q: /^[^\u0000-\u001f]{1,200}$/,
  scan_id: re(ID),
  sort: /^(detected_at|severity|cvss|title|scanner|target)$/,
  order: /^(asc|desc)$/,
  limit: /^\d{1,3}$/,
  offset: /^\d{1,6}$/,
};

/**
 * Every call the renderer may make: method, path, and - for routes that take
 * a query string - each allowed parameter with the pattern its value must
 * match. Anything else never leaves the main process.
 */
const ALLOWED: Array<[ApiMethod, RegExp, QuerySpec?]> = [
  ['GET', re(`/api/assets(/(?!import$)${ID})?`)], // "import" is a POST-only route, never an asset id
  ['POST', re('/api/assets')],
  ['PUT', re(`/api/assets/${ID}/(authorization|details)`)],
  ['POST', re('/api/assets/import')],
  ['GET', re(`/api/scans(/${ID}(/(findings|delta|coverage))?)?`)],
  ['GET', re('/api/coverage')],
  ['POST', re('/api/scans')],
  ['DELETE', re(`/api/scans/${ID}`)],
  ['DELETE', re(`/api/scans/jobs/${ID}`)],
  ['POST', re(`/api/scans/${ID}/report`), { format: /^(pdf|json|csv|html|sarif)$/ }],
  // scheduled reports (files are written by the backend into its reports folder)
  ['GET', re('/api/reports/schedules')],
  ['POST', re('/api/reports/schedules')],
  ['PUT', re(`/api/reports/schedules/${ID}`)],
  ['DELETE', re(`/api/reports/schedules/${ID}`)],
  ['POST', re(`/api/reports/schedules/${ID}/run`)],
  // scheduled scans (the backend re-checks authorization and permission on every run)
  ['POST', re('/api/scans/schedules')],
  ['PUT', re(`/api/scans/schedules/${ID}`)],
  ['DELETE', re(`/api/scans/schedules/${ID}`)],
  ['POST', re(`/api/scans/schedules/${ID}/run`)],
  ['GET', re('/api/findings'), FINDINGS_QUERY],
  ['GET', re(`/api/findings/${ID}`)],
  ['POST', re(`/api/findings/${ID}/verify`)],
  // accept a risk or mark a false alarm, and undo it
  ['POST', re('/api/decisions(/withdraw)?')],
  // threat watch: known flaws that started being attacked
  ['GET', re('/api/threats')],
  ['PUT', re('/api/threats/settings')],
  ['GET', re('/api/progress'), { weeks: re('(4|12|26|52)') }],
  ['PUT', re('/api/progress/limits')],
  // tickets: the access keys stay in .env and never cross this boundary
  ['POST', re('/api/tickets(/draft)?')],
  ['POST', re(`/api/tickets/${ID}/check`)],
  ['POST', re('/api/settings/tickets/check')],
  // backups: choosing a folder or a file, and starting a restore, go through the main process only
  ['GET', re('/api/backups')],
  ['POST', re('/api/backups(/prepare)?')],
  ['PUT', re('/api/backups(/password)?')],
  ['DELETE', re('/api/backups/password')],
  ['POST', re('/api/pulls(/suggest|/prepare)?')],
  ['GET', re('/api/tools/health')],
  ['GET', re('/api/dashboard/summary')],
  // scanners: detection, diagnostics and an operator-initiated template update
  ['GET', re('/api/scanners(/(nuclei|nikto|nmap|zap|testssl|trivy))?'), { refresh: /^1$/ }],
  ['POST', re('/api/scanners/(nuclei|nikto|nmap|zap|testssl|trivy)/diagnostics')],
  ['POST', re('/api/scanners/nuclei/templates/update')],
  ['GET', re('/api/settings/(scanners|security|notifications|logins|tickets)')],
  ['PUT', re('/api/settings/(scanners|security|notifications|tickets)')],
  ['POST', re('/api/settings/notifications/test')],
  // site logins: names and a check only - the login itself never crosses this boundary
  ['POST', re('/api/settings/logins/[a-z0-9][a-z0-9_]{0,39}/check')],
  ['GET', re('/api/system/database')],
  ['GET', re('/api/system/logs'), { lines: /^\d{1,4}$/ }],
  // AI provider (the key itself never crosses this boundary in either direction)
  ['GET', re('/api/ai/config')],
  ['PUT', re('/api/ai/config')],
  ['POST', re('/api/ai/(test|chat)')],
  // local, self-hosted AI (Ollama): status for the Settings picker, and setup/self-heal
  ['GET', re('/api/ai/local/status')],
  ['POST', re('/api/ai/local/setup')],
  ['GET', re(`/api/findings/${ID}/(analysis|remediation)`)],
  ['POST', re(`/api/findings/${ID}/(analysis|remediation)`)],
  // remediation review - there is deliberately no "execute"
  ['GET', re(`/api/remediations(/${ID})?`)],
  ['PUT', re(`/api/remediations/${ID}`)],
  ['POST', re(`/api/remediations/${ID}/(approve|reject|applied)`)],
  // activity log
  ['GET', re('/api/activity'), { limit: /^\d{1,4}$/, kind: /^[a-z]{1,20}$/ }],
  // PDF security scanner - uploads go through uploadPdf (main process), never this proxy
  ['GET', re('/api/pdf/analyses'), { page: /^\d{1,5}$/, per_page: /^\d{1,3}$/, risk: /^[a-z,]{1,60}$/, q: /^[^\x00-\x1f]{1,128}$/ }],
  ['GET', re(`/api/pdf/analyses/${ID}`)],
  ['DELETE', re(`/api/pdf/analyses/${ID}`)],
  // VAOC: verified tool readiness, intel updates, safe repairs (fixed names only)
  ['GET', re('/api/ops/(status|environment|repairs)')],
  ['POST', re('/api/ops/tools/(nmap|nuclei|zap|nikto|yara|clamav)/verify')],
  ['GET', re('/api/ops/tools/(nmap|nuclei|zap|nikto|yara|clamav)/history'), { limit: /^\d{1,3}$/ }],
  ['POST', re('/api/ops/intel/clamav/update')],
  ['GET', re('/api/ops/intel/kev')],
  ['POST', re('/api/ops/intel/kev/update')],
  ['GET', re('/api/ops/intel/epss')],
  ['POST', re('/api/ops/intel/epss/update')],
  ['GET', re('/api/ops/intel/history'), { limit: /^\d{1,3}$/, source: /^(clamav|nuclei|cisa_kev)$/ }],
  ['POST', re('/api/ops/repairs/(directories|detection-cache|selftest-temp)')],
  // reconnaissance: authorized ranges and their sweeps
  ['GET', re(`/api/recon/ranges(/${ID}(/sweeps)?)?`)],
  ['POST', re('/api/recon/ranges')],
  ['PUT', re(`/api/recon/ranges/${ID}/authorization`)],
  ['POST', re(`/api/recon/ranges/${ID}/sweeps`)],
  ['GET', re(`/api/recon/sweeps/${ID}`)],
  ['POST', re(`/api/recon/sweeps/${ID}/cancel`)],
];

function queryAllowed(query: string, spec: QuerySpec | undefined): boolean {
  if (query === '') return true;
  if (!spec || query.length > 1024) return false;
  const seen = new Set<string>();
  for (const part of query.split('&')) {
    const eq = part.indexOf('=');
    if (eq <= 0) return false;
    let key: string;
    let value: string;
    try {
      key = decodeURIComponent(part.slice(0, eq));
      value = decodeURIComponent(part.slice(eq + 1).replace(/\+/g, ' '));
    } catch {
      return false;
    }
    const pattern = spec[key];
    if (!Object.prototype.hasOwnProperty.call(spec, key) || seen.has(key) || !pattern.test(value)) return false;
    seen.add(key);
  }
  return true;
}

export function isAllowedCall(method: unknown, apiPath: unknown): method is ApiMethod {
  if (typeof method !== 'string' || typeof apiPath !== 'string' || apiPath.length > 2048) return false;
  const q = apiPath.indexOf('?');
  const path = q === -1 ? apiPath : apiPath.slice(0, q);
  const query = q === -1 ? '' : apiPath.slice(q + 1);
  if (q !== -1 && query === '') return false;
  return ALLOWED.some(([m, pattern, spec]) => m === method && pattern.test(path) && queryAllowed(query, spec));
}

export interface ApiResult {
  ok: boolean;
  status: number;
  data: unknown;
  error: string | null;
}

const MAX_BODY_BYTES = 16_384;
/** Asset import carries a whole CSV or nmap XML file (the backend accepts up to 2 MB of it). */
const IMPORT_BODY_BYTES = 2_600_000;
export const maxBodyFor = (method: ApiMethod, apiPath: string): number =>
  method === 'POST' && apiPath === '/api/assets/import' ? IMPORT_BODY_BYTES : MAX_BODY_BYTES;
const REQUEST_TIMEOUT_MS = 15_000;
/** AI generation waits on the model: a local one gets up to 240s, because loading it from disk alone can take over a minute. */
const AI_TIMEOUT_MS = 300_000;
const AI_GENERATION = new RegExp(`^/api/(ai/(test|chat|local/setup)|findings/${ID}/(analysis|remediation))$`);

/** Scanner detection and diagnostics start processes (version probes, template listing). */
const SCANNER_TIMEOUT_MS = 120_000;
const SCANNER_PROBE = /^\/api\/(scanners(\/\w+)?\?refresh=1|scanners\/\w+\/diagnostics|tools\/health|scans|settings\/scanners)$/;

/** Creating a ticket asks the service twice, up to 20 s each. */
const TICKET_TIMEOUT_MS = 60_000;
/** Preparing a pull request reads GitHub and may run npm twice, 60 s each. */
const PULL_TIMEOUT_MS = 180_000;
/** A backup copies and re-reads every report, possibly to a slow USB drive. */
const BACKUP_TIMEOUT_MS = 900_000;

export const timeoutFor = (method: ApiMethod, apiPath: string): number => {
  if (method === 'POST' && AI_GENERATION.test(apiPath)) return AI_TIMEOUT_MS;
  if (SCANNER_PROBE.test(apiPath) && (method !== 'GET' || apiPath.includes('refresh=1') || apiPath.endsWith('/health'))) {
    return SCANNER_TIMEOUT_MS;
  }
  if (method === 'POST' && /^\/api\/pulls(\/|$)/.test(apiPath)) return PULL_TIMEOUT_MS;
  if (method === 'POST' && /^\/api\/backups(\/|$)/.test(apiPath)) return BACKUP_TIMEOUT_MS;
  if (method === 'POST' && /^\/api\/(settings\/)?tickets(\/|$)/.test(apiPath)) return TICKET_TIMEOUT_MS;
  return REQUEST_TIMEOUT_MS;
};

/* ── the HTTP client for the local backend ───────────────────────────
 * While a scanner sweeps 127.0.0.1 (nmap on a lab target), Windows'
 * loopback stack now and then drops a new connection's handshake, to any
 * local port. A dropped handshake used to sit for 10 s or more and the
 * call failed, so the app showed the backend as unreachable mid-scan.
 * Dropping can go on for minutes after a scan, and a healthy handshake
 * takes a few milliseconds, so many short tries get through where a few
 * long ones do not: each try gets connectTimeout() and, if it has not
 * completed by then, is abandoned and retried on a fresh connection,
 * for up to CONNECT_BUDGET_MS.
 * That is safe for every method: nothing was sent. Once connected, a
 * failure is never retried, so a POST is never delivered twice.
 * ──────────────────────────────────────────────────────────────────── */

export const CONNECT_BUDGET_MS = 12_000;
/** A refusal is an answer (nothing is listening), so it is not asked for long. */
export const REFUSED_ATTEMPTS = 5;
/** 200 ms at first, longer each time in case the computer is just slow. */
export const connectTimeout = (attempt: number): number => Math.min(1_500, 100 + attempt * 100);

export interface RawResponse {
  status: number;
  contentType: string;
  body: Buffer;
}

export class LocalRequestError extends Error {
  constructor(
    readonly code: string,
    /** True when the connection never completed, so nothing reached the server. */
    readonly beforeConnect: boolean,
  ) {
    super(code);
  }
}

/** Only failures before the connection completed may be retried. */
export const retryable = (err: unknown): boolean => err instanceof LocalRequestError && err.beforeConnect;

function requestOnce(
  targetPort: number,
  method: string,
  apiPath: string,
  headers: Record<string, string>,
  body: Buffer | undefined,
  timeoutMs: number,
  connectTimeoutMs: number,
): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    let connected = false;
    let settled = false;
    const finish = (fn: () => void): void => {
      if (settled) return;
      settled = true;
      clearTimeout(connectTimer);
      clearTimeout(totalTimer);
      fn();
    };
    const fail = (code: string): void => finish(() => reject(new LocalRequestError(code, !connected)));

    // agent: false - a fresh connection per call, so a stale kept-alive socket is never reused
    const req = http.request({ host: '127.0.0.1', port: targetPort, path: apiPath, method, headers, agent: false });
    const connectTimer = setTimeout(() => {
      if (!connected) {
        fail('CONNECT_TIMEOUT');
        req.destroy();
      }
    }, connectTimeoutMs);
    const totalTimer = setTimeout(() => {
      fail('TIMEOUT');
      req.destroy();
    }, timeoutMs);

    req.on('socket', (socket) => {
      const done = (): void => {
        connected = true;
        clearTimeout(connectTimer);
      };
      if (socket.connecting) socket.once('connect', done);
      else done();
    });
    req.on('error', (err) => fail((err as NodeJS.ErrnoException).code ?? 'ERROR'));
    req.on('response', (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('error', () => fail('ECONNRESET'));
      res.on('close', () => {
        if (!res.complete) fail('ECONNRESET');
      });
      res.on('end', () =>
        finish(() => resolve({ status: res.statusCode ?? 0, contentType: String(res.headers['content-type'] ?? ''), body: Buffer.concat(chunks) })),
      );
    });
    req.end(body);
  });
}

/** One call to a server on 127.0.0.1, retrying only handshakes that never completed. */
export async function requestLocal(
  targetPort: number,
  method: string,
  apiPath: string,
  opts: { headers?: Record<string, string>; body?: string | Buffer; timeoutMs: number },
  once: typeof requestOnce = requestOnce,
): Promise<RawResponse> {
  const body = opts.body === undefined ? undefined : typeof opts.body === 'string' ? Buffer.from(opts.body, 'utf-8') : opts.body;
  const headers = { ...opts.headers, ...(body ? { 'Content-Length': String(body.length) } : {}) };
  const started = Date.now();
  let refused = 0;
  for (let attempt = 1; ; attempt += 1) {
    try {
      // the overall budget covers every attempt, not each one
      const left = Math.max(1, opts.timeoutMs - (Date.now() - started));
      return await once(targetPort, method, apiPath, headers, body, left, connectTimeout(attempt));
    } catch (err) {
      if (!retryable(err) || Date.now() - started >= Math.min(opts.timeoutMs, CONNECT_BUDGET_MS)) throw err;
      const wasRefused = (err as LocalRequestError).code === 'ECONNREFUSED';
      if (wasRefused && ++refused >= REFUSED_ATTEMPTS) throw err;
      // refused: the backend prints READY just before it binds, so give it a moment
      await new Promise((r) => setTimeout(r, wasRefused ? 250 : 20));
    }
  }
}

const parseJson = (res: RawResponse): unknown => {
  if (!res.contentType.includes('application/json')) return null;
  try {
    return JSON.parse(res.body.toString('utf-8'));
  } catch {
    return null;
  }
};

export async function callBackend(method: ApiMethod, apiPath: string, body?: unknown): Promise<ApiResult> {
  if (status.state !== 'ready' || !port) {
    return { ok: false, status: 503, data: null, error: status.detail ?? 'Backend is not running' };
  }
  const payload = body === undefined ? undefined : JSON.stringify(body);
  if (payload && Buffer.byteLength(payload, 'utf-8') > maxBodyFor(method, apiPath)) {
    return { ok: false, status: 413, data: null, error: 'Request body too large' };
  }
  try {
    const res = await requestLocal(port, method, apiPath, {
      body: payload,
      headers: { Authorization: `Bearer ${token}`, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
      timeoutMs: timeoutFor(method, apiPath),
    });
    const data = parseJson(res);
    const ok = res.status >= 200 && res.status < 300;
    const error = ok ? null : ((data as { error?: string } | null)?.error ?? `HTTP ${res.status}`);
    return { ok, status: res.status, data, error };
  } catch (err) {
    const code = err instanceof LocalRequestError ? err.code : 'ERROR';
    return { ok: false, status: 0, data: null, error: code === 'TIMEOUT' ? 'Backend request timed out' : `Backend unreachable (${code})` };
  }
}

export type ReportFormat = 'pdf' | 'json' | 'csv' | 'html' | 'sarif';
export const REPORT_FORMATS: readonly ReportFormat[] = ['pdf', 'json', 'csv', 'html', 'sarif'];
export type RemediationFormat = 'md' | 'patch';

const isId = (value: unknown): value is string => typeof value === 'string' && new RegExp(`^${ID}$`).test(value);

async function fetchBinary(apiPath: string): Promise<Buffer | null> {
  if (status.state !== 'ready' || !port) return null;
  const res = await requestLocal(port, 'GET', apiPath, { headers: { Authorization: `Bearer ${token}` }, timeoutMs: REQUEST_TIMEOUT_MS });
  return res.status >= 200 && res.status < 300 ? res.body : null;
}

/** A generated report's bytes (binary, so not through callBackend). */
export async function downloadReport(scanId: unknown, format: unknown): Promise<Buffer | null> {
  if (!isId(scanId) || !REPORT_FORMATS.includes(format as ReportFormat)) return null;
  return fetchBinary(`/api/scans/${scanId}/report/download?format=${format}`);
}

/** The schedule's last report file: its bytes, format, file name and source scan. */
export async function downloadScheduledReport(
  id: unknown,
): Promise<{ bytes: Buffer; format: ReportFormat; name: string; scanId: string | null } | null> {
  if (!isId(id)) return null;
  const list = await callBackend('GET', '/api/reports/schedules');
  const rows = (list.data as { schedules?: { id: string; format: string; last_report: string | null; last_scan_id: string | null }[] } | null)?.schedules ?? [];
  const row = rows.find((r) => r.id === id);
  if (!row || !row.last_report || !REPORT_FORMATS.includes(row.format as ReportFormat)) return null;
  // The backend names these files itself; anything else is not offered as a file name.
  const name = /^[a-z0-9-]{1,60}\.(pdf|json|csv|html|sarif)$/.test(row.last_report) ? row.last_report : `vista-scheduled-report.${row.format}`;
  const bytes = await fetchBinary(`/api/reports/schedules/${id}/download`);
  return bytes ? { bytes, format: row.format as ReportFormat, name, scanId: row.last_scan_id && isId(row.last_scan_id) ? row.last_scan_id : null } : null;
}

/** An approved remediation plan as Markdown or a patch. */
export async function downloadRemediation(id: unknown, format: unknown, actor: string | null): Promise<Buffer | null> {
  if (!isId(id) || (format !== 'md' && format !== 'patch')) return null;
  const who = actor ? `&actor=${encodeURIComponent(actor)}` : '';
  return fetchBinary(`/api/remediations/${id}/export?format=${format}${who}`);
}

/* ── PDF security scanner ─────────────────────────────────────────── */

export const PDF_MAX_BYTES = 50 * 1024 * 1024;
const PDF_TIMEOUT_MS = 120_000; // 30s analysis budget plus a wait for a free analyzer slot

/**
 * Sends a PDF's bytes to the analyzer as multipart. Called only by the main
 * process after it has checked the sender; the renderer supplies bytes and a
 * display name, never a path, and never sees the API token.
 */
export async function uploadPdf(bytes: unknown, filename: unknown, actor: string | null, force = false): Promise<ApiResult> {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) return { ok: false, status: 400, data: null, error: 'No file data' };
  if (bytes.byteLength > PDF_MAX_BYTES) return { ok: false, status: 413, data: null, error: 'File exceeds the 50 MB limit' };
  if (typeof filename !== 'string' || filename.length === 0 || filename.length > 255) {
    return { ok: false, status: 400, data: null, error: 'Invalid file name' };
  }
  if (status.state !== 'ready' || !port) return { ok: false, status: 503, data: null, error: status.detail ?? 'Backend is not running' };
  // Same loopback client as every other call: it retries a connection that never
  // opened (Windows drops loopback handshakes while nmap sweeps 127.0.0.1) and
  // never re-sends a file the backend has started to receive.
  const { body, contentType } = multipartPdf(bytes, filename, actor);
  try {
    const res = await requestLocal(port, 'POST', `/api/pdf/analyses${force ? '?force=1' : ''}`, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': contentType },
      body,
      timeoutMs: PDF_TIMEOUT_MS,
    });
    const data = parseJson(res);
    const ok = res.status >= 200 && res.status < 300;
    return { ok, status: res.status, data, error: ok ? null : ((data as { error?: string } | null)?.error ?? `HTTP ${res.status}`) };
  } catch (err) {
    const code = err instanceof LocalRequestError ? err.code : 'ERROR';
    return { ok: false, status: 0, data: null, error: code === 'TIMEOUT' ? 'PDF analysis timed out' : `Backend unreachable (${code})` };
  }
}

/** multipart/form-data for one PDF (and the operator's name), built by hand for the raw loopback client. */
export function multipartPdf(bytes: Uint8Array, filename: string, actor: string | null): { body: Buffer; contentType: string } {
  const boundary = `----vista${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
  const CRLF = '\r\n';
  // the names go in header values: quotes, backslashes and line breaks are not allowed there
  const safeName = filename.replace(/["\\\r\n]/g, '_');
  const safeActor = actor?.replace(/[\r\n]/g, ' ') ?? null;
  const parts: Buffer[] = [
    Buffer.from(`--${boundary}${CRLF}Content-Disposition: form-data; name="file"; filename="${safeName}"${CRLF}Content-Type: application/pdf${CRLF}${CRLF}`, 'utf-8'),
    Buffer.from(bytes),
    Buffer.from(CRLF, 'utf-8'),
  ];
  if (safeActor) parts.push(Buffer.from(`--${boundary}${CRLF}Content-Disposition: form-data; name="actor"${CRLF}${CRLF}${safeActor}${CRLF}`, 'utf-8'));
  parts.push(Buffer.from(`--${boundary}--${CRLF}`, 'utf-8'));
  return { body: Buffer.concat(parts), contentType: `multipart/form-data; boundary=${boundary}` };
}

export async function downloadPdfExport(id: unknown, format: unknown): Promise<Buffer | null> {
  if (!isId(id) || (format !== 'json' && format !== 'csv')) return null;
  return fetchBinary(`/api/pdf/analyses/${id}/export?format=${format}`);
}
