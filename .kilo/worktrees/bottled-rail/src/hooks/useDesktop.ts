import { useEffect, useState } from 'react';

export interface AppInfo {
  name: string;
  version: string;
  electron: string;
  chrome: string;
  node: string;
  platform: string;
  arch: string;
  packaged: boolean;
}

export interface DesktopPrefs {
  theme: 'dark' | 'light';
  sidebarCollapsed: boolean;
  environment: 'production' | 'staging' | 'lab';
  motion: 'full' | 'reduced';
  cursor: boolean;
  assistant: boolean;
  focusMode: boolean;
}

export type BackendState = 'starting' | 'ready' | 'unavailable' | 'stopped';

export interface BackendStatus {
  state: BackendState;
  detail: string | null;
}

export interface BackendResult {
  ok: boolean;
  status: number;
  data: unknown;
  error: string | null;
}

interface Bridge {
  window: {
    minimize: () => void;
    maximize: () => void;
    close: () => void;
    isMaximized: () => Promise<boolean>;
    onStateChange: (cb: (state: { maximized: boolean; fullscreen: boolean }) => void) => () => void;
  };
  prefs: {
    get: () => Promise<DesktopPrefs>;
    set: (patch: Partial<DesktopPrefs>) => Promise<DesktopPrefs>;
  };
  app: { info: () => Promise<AppInfo> };
  backend: {
    request: (method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown) => Promise<BackendResult>;
    status: () => Promise<BackendStatus | null>;
    onStatus: (cb: (status: BackendStatus) => void) => () => void;
    saveReport: (scanId: string) => Promise<{ saved: boolean; error: string | null }>;
  };
}

declare global {
  interface Window {
    vista?: Bridge;
  }
}

/** The desktop shell bridge, or null when running outside the VISTA window. */
export const bridge = (): Bridge | null => (typeof window !== 'undefined' ? (window.vista ?? null) : null);

export function useWindowControls(): {
  maximized: boolean;
  minimize: () => void;
  toggleMaximize: () => void;
  close: () => void;
  available: boolean;
} {
  const [maximized, setMaximized] = useState(false);
  const api = bridge();

  useEffect(() => {
    if (!api) return;
    void api.window.isMaximized().then(setMaximized);
    return api.window.onStateChange((state) => setMaximized(state.maximized));
  }, [api]);

  return {
    maximized,
    available: Boolean(api),
    minimize: () => api?.window.minimize(),
    toggleMaximize: () => api?.window.maximize(),
    close: () => api?.window.close(),
  };
}

export function useAppInfo(): AppInfo | null {
  const [info, setInfo] = useState<AppInfo | null>(null);
  useEffect(() => {
    const api = bridge();
    if (!api) {
      setInfo({
        name: 'VISTA',
        version: '1.0.0',
        electron: '—',
        chrome: '—',
        node: '—',
        platform: 'unknown',
        arch: 'unknown',
        packaged: false,
      });
      return;
    }
    void api.app.info().then(setInfo);
  }, []);
  return info;
}

/**
 * Preferences persisted by the desktop shell (window state lives there too).
 * Falls back to localStorage when the bridge is unavailable, so the UI keeps
 * working during renderer-only development.
 */
export function usePersistedPrefs(): [DesktopPrefs, (patch: Partial<DesktopPrefs>) => void] {
  const DEFAULTS: DesktopPrefs = {
    theme: 'dark',
    sidebarCollapsed: false,
    environment: 'lab',
    motion: 'full',
    cursor: true,
    assistant: true,
    focusMode: false,
  };
  const [prefs, setPrefs] = useState<DesktopPrefs>(() => {
    try {
      const raw = window.localStorage.getItem('vista.prefs');
      return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<DesktopPrefs>) } : DEFAULTS;
    } catch {
      return DEFAULTS;
    }
  });

  useEffect(() => {
    const api = bridge();
    if (!api) return;
    void api.prefs.get().then((stored) => setPrefs((current) => ({ ...current, ...stored })));
  }, []);

  const update = (patch: Partial<DesktopPrefs>): void => {
    setPrefs((current) => {
      const next = { ...current, ...patch };
      try {
        window.localStorage.setItem('vista.prefs', JSON.stringify(next));
      } catch {
        /* best effort */
      }
      void bridge()?.prefs.set(patch);
      return next;
    });
  };

  return [prefs, update];
}

/**
 * State of the local VISTA backend as the desktop shell reports it. Outside
 * the desktop window there is no backend, and that is reported as such.
 */
export function useBackendStatus(): BackendStatus {
  const [status, setStatus] = useState<BackendStatus>(() =>
    bridge() ? { state: 'starting', detail: null } : { state: 'unavailable', detail: 'Not running inside the VISTA desktop shell' },
  );
  useEffect(() => {
    const api = bridge();
    if (!api) return;
    void api.backend.status().then((s) => s && setStatus(s));
    return api.backend.onStatus(setStatus);
  }, []);
  return status;
}
