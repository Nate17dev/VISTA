import type { ApiEnvelope } from '@/types';

/* ────────────────────────────────────────────────────────────────────
 * Transport boundary.
 *
 * Everything the UI knows about the network lives in this file. Today
 * `VISTA_MODE` is 'demo' and every service resolves from the bundled
 * dataset. Point `API_BASE` at a real VISTA backend and flip the mode to
 * 'live' and the same service functions issue REST calls instead — no
 * component changes.
 * ──────────────────────────────────────────────────────────────────── */

export type TransportMode = 'demo' | 'live';

export const VISTA_MODE: TransportMode = 'demo';

/** Base URL of the VISTA API. In the packaged desktop app this would point
 *  at the customer's own VISTA server, supplied through Settings → API. */
export const API_BASE = 'https://vista.local/api';

/** Every endpoint the frontend expects the backend to expose. */
export const ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    logout: '/api/auth/logout',
    session: '/api/auth/session',
    sso: '/api/auth/sso',
  },
  assets: {
    list: '/api/assets',
    detail: (id: string) => `/api/assets/${id}`,
    create: '/api/assets',
    update: (id: string) => `/api/assets/${id}`,
    authorize: (id: string) => `/api/assets/${id}/authorization`,
    import: '/api/assets/import',
  },
  scans: {
    list: '/api/scans',
    detail: (id: string) => `/api/scans/${id}`,
    start: '/api/scans',
    cancel: (id: string) => `/api/scans/${id}/cancel`,
    stream: (id: string) => `/api/scans/${id}/stream`,
    scanners: '/api/scans/scanners',
  },
  vulnerabilities: {
    list: '/api/vulnerabilities',
    detail: (id: string) => `/api/vulnerabilities/${id}`,
    status: (id: string) => `/api/vulnerabilities/${id}/status`,
    evidence: (id: string) => `/api/vulnerabilities/${id}/evidence`,
  },
  ai: {
    analysis: (findingId: string) => `/api/ai/analysis/${findingId}`,
    summary: '/api/ai/summary',
    chat: '/api/ai/chat',
  },
  remediation: {
    list: '/api/remediation',
    detail: (id: string) => `/api/remediation/${id}`,
    approve: (id: string) => `/api/remediation/${id}/approve`,
    reject: (id: string) => `/api/remediation/${id}/reject`,
    apply: (id: string) => `/api/remediation/${id}/apply`,
    rollback: (id: string) => `/api/remediation/${id}/rollback`,
  },
  verification: {
    list: '/api/verification',
    detail: (id: string) => `/api/verification/${id}`,
    request: '/api/verification',
  },
  reports: {
    list: '/api/reports',
    detail: (id: string) => `/api/reports/${id}`,
    generate: '/api/reports',
    download: (id: string, format: string) => `/api/reports/${id}/download?format=${format}`,
  },
  activity: {
    list: '/api/activity',
    export: '/api/activity/export',
  },
  settings: {
    general: '/api/settings/general',
    users: '/api/settings/users',
    scanners: '/api/settings/scanners',
    ai: '/api/settings/ai',
    notifications: '/api/settings/notifications',
    apiKeys: '/api/settings/api-keys',
    security: '/api/settings/security',
  },
} as const;

/** Simulated network latency so loading states are exercised honestly. */
const LATENCY_RANGE: [number, number] = [90, 260];

const jitter = (): number => Math.round(LATENCY_RANGE[0] + Math.random() * (LATENCY_RANGE[1] - LATENCY_RANGE[0]));

export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Resolve a value the way the future REST layer will: asynchronously, with
 * an envelope that records where the payload came from. The `demo` flag is
 * what the UI reads to decide whether to show the demo-data marker.
 */
export async function resolve<T>(endpoint: string, value: T | (() => T), signal?: AbortSignal): Promise<ApiEnvelope<T>> {
  const started = Date.now();
  const latency = jitter();
  await sleep(latency);
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');

  if (VISTA_MODE === 'live') {
    // Live transport (not exercised in the demo build):
    //   const res = await fetch(`${API_BASE}${endpoint}`, { signal, headers: authHeaders() });
    //   if (!res.ok) throw new VistaApiError(res.status, await res.text());
    //   return { data: await res.json(), meta: { demo: false, source: 'live', ... } };
    throw new Error(`Live transport is not configured for ${endpoint}`);
  }

  const data = typeof value === 'function' ? (value as () => T)() : value;
  return {
    data,
    meta: { demo: true, source: 'mock', requestedAt: new Date(started).toISOString(), latencyMs: Date.now() - started },
  };
}

/**
 * Live transport: a call to the local VISTA backend, made by the desktop
 * shell on the renderer's behalf. The renderer never holds the API token and
 * cannot reach any path the shell does not allow.
 */
export async function backendCall<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  body?: unknown,
): Promise<ApiEnvelope<T>> {
  const api = typeof window !== 'undefined' ? window.vista : undefined;
  if (!api) throw new VistaApiError(503, 'The local backend is only available inside the VISTA desktop app');
  const started = Date.now();
  const res = await api.backend.request(method, endpoint, body);
  if (!res.ok) throw new VistaApiError(res.status, res.error ?? `Request failed (${res.status})`);
  return {
    data: res.data as T,
    meta: { demo: false, source: 'live', requestedAt: new Date(started).toISOString(), latencyMs: Date.now() - started },
  };
}

export class VistaApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'VistaApiError';
  }
}
