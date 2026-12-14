import { app } from 'electron';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Tiny JSON-backed preferences store for the VISTA desktop shell.
 * Persists window geometry, theme and sidebar state between launches.
 */
export interface VistaPrefs {
  window: { width: number; height: number; x?: number; y?: number; maximized: boolean };
  theme: 'dark' | 'light';
  sidebarCollapsed: boolean;
  environment: 'production' | 'staging' | 'lab';
  motion: 'full' | 'reduced';
  cursor: boolean;
  assistant: boolean;
  focusMode: boolean;
  /** Closing the window keeps VISTA in the tray, so scheduled reports still run. */
  runInBackground: boolean;
  /** Name of the local operator, recorded on approvals and authorizations. */
  operator: string | null;
}

const DEFAULTS: VistaPrefs = {
  window: { width: 1560, height: 980, maximized: false },
  theme: 'dark',
  sidebarCollapsed: false,
  environment: 'lab',
  motion: 'full',
  cursor: true,
  assistant: true,
  focusMode: false,
  runInBackground: false,
  operator: null,
};

let cache: VistaPrefs | null = null;

function file(): string {
  return path.join(app.getPath('userData'), 'vista-preferences.json');
}

export function readPrefs(): VistaPrefs {
  if (cache) return cache;
  try {
    const raw = fs.readFileSync(file(), 'utf-8');
    const parsed = JSON.parse(raw) as Partial<VistaPrefs>;
    cache = { ...DEFAULTS, ...parsed, window: { ...DEFAULTS.window, ...(parsed.window ?? {}) } };
  } catch {
    cache = { ...DEFAULTS };
  }
  return cache;
}

export function writePrefs(patch: Partial<VistaPrefs>): VistaPrefs {
  const next: VistaPrefs = { ...readPrefs(), ...patch };
  cache = next;
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true });
    fs.writeFileSync(file(), JSON.stringify(next, null, 2), 'utf-8');
  } catch {
    /* preferences are best-effort; never block the app */
  }
  return next;
}

const ENUMS = {
  theme: ['dark', 'light'],
  environment: ['production', 'staging', 'lab'],
  motion: ['full', 'reduced'],
} as const;
const FLAGS = ['sidebarCollapsed', 'cursor', 'assistant', 'focusMode', 'runInBackground'] as const;
const OPERATOR = /^[\p{L}\p{N} .'_-]{1,60}$/u;

/**
 * Keeps only the preference fields the renderer is allowed to set, with the
 * right types. Window geometry is owned by the main process and never taken
 * from the renderer.
 */
export function sanitizePrefs(patch: unknown): Partial<VistaPrefs> {
  if (!patch || typeof patch !== 'object') return {};
  const input = patch as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [key, allowed] of Object.entries(ENUMS)) {
    if ((allowed as readonly unknown[]).includes(input[key])) out[key] = input[key];
  }
  for (const key of FLAGS) {
    if (typeof input[key] === 'boolean') out[key] = input[key];
  }
  if (input.operator === null) out.operator = null;
  else if (typeof input.operator === 'string' && OPERATOR.test(input.operator.trim())) out.operator = input.operator.trim();
  return out as Partial<VistaPrefs>;
}
