import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getMode, onModeChange, setMode, type DataMode } from '@/lib/api';
import { bridge, type BackendStatus, type DesktopPrefs } from '@/lib/bridge';
import { invalidate } from '@/lib/query';

/* ────────────────────────────────────────────────────────────────────
 * Operator session, preferences and backend status.
 *
 * The "sign in" is a local operator gate, not authentication: it records
 * who is at the console so approvals, authorizations and scans carry a
 * name in the activity log. Access control is the per-launch API token the
 * desktop shell holds.
 * ──────────────────────────────────────────────────────────────────── */

type Prefs = Pick<DesktopPrefs, 'theme' | 'sidebarCollapsed' | 'motion' | 'assistant' | 'operator' | 'runInBackground'>;

const DEFAULT_PREFS: Prefs = { theme: initialTheme(), sidebarCollapsed: false, motion: 'full', assistant: true, operator: null, runInBackground: false };
const LOCAL_KEY = 'vista:prefs';
/** A copy of the theme the renderer can read synchronously, so the first paint is already right. */
export const THEME_KEY = 'vista:theme';
/** Signing in under this name (any case) opens the demo workspace. */
export const SAMPLE_OPERATOR = 'neo';

export function initialTheme(): 'dark' | 'light' {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'dark' || t === 'light') return t;
  } catch {
    /* storage unavailable */
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
const SESSION_KEY = 'vista:operator';

function readLocal(): Prefs {
  try {
    return { ...DEFAULT_PREFS, ...(JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '{}') as Partial<Prefs>) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writeLocal(prefs: Prefs): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(prefs));
  } catch {
    /* preferences are best effort */
  }
}

function readSessionOperator(): string | null {
  try {
    return sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

interface SessionState {
  ready: boolean;
  operator: string | null;
  signIn: (name: string, remember: boolean) => void;
  signOut: () => void;
  prefs: Prefs;
  setPrefs: (patch: Partial<Prefs>) => void;
  backend: BackendStatus;
  mode: DataMode;
  desktop: boolean;
  /** Opens the bundled sample workspace - only ever by the operator's choice. */
  openDemo: () => void;
  closeDemo: () => void;
}

const Ctx = createContext<SessionState | null>(null);

const OUTSIDE_DESKTOP: BackendStatus = { state: 'unavailable', detail: 'Running outside the VISTA desktop app' };

export function SessionProvider({ children }: { children: ReactNode }): JSX.Element {
  const desktop = bridge() !== null;
  const [prefs, setPrefsState] = useState<Prefs>(() => (desktop ? DEFAULT_PREFS : readLocal()));
  const [ready, setReady] = useState(!desktop);
  const [operator, setOperator] = useState<string | null>(() => readSessionOperator() ?? (desktop ? null : readLocal().operator));
  const [backend, setBackend] = useState<BackendStatus>(desktop ? { state: 'starting', detail: null } : OUTSIDE_DESKTOP);
  const [mode, setModeState] = useState<DataMode>(getMode());
  const [demo, setDemo] = useState(false);
  const demoRef = useRef(demo);
  demoRef.current = demo;

  useEffect(() => {
    if (!desktop && !demo) setMode('offline', OUTSIDE_DESKTOP.detail ?? undefined);
    return onModeChange(() => setModeState(getMode()));
  }, [desktop, demo]);

  // Load desktop preferences once.
  useEffect(() => {
    const api = bridge();
    if (!api) return;
    void api.prefs
      .get()
      .then((p) => {
        const next: Prefs = { theme: p.theme === 'light' ? 'light' : 'dark', sidebarCollapsed: p.sidebarCollapsed, motion: p.motion, assistant: p.assistant, operator: p.operator ?? null, runInBackground: p.runInBackground === true };
        setPrefsState(next);
        setOperator((current) => current ?? next.operator);
      })
      .finally(() => setReady(true));
  }, []);

  // Track the backend. When it cannot run, VISTA is offline - it shows that,
  // not sample figures. Sample data is opened only by the operator.
  useEffect(() => {
    const api = bridge();
    if (!api) return;
    const apply = (status: BackendStatus | null): void => {
      if (!status) return;
      setBackend(status);
      const reachable = status.state === 'ready' || status.state === 'starting';
      if (reachable) setDemo(false);
      setMode(reachable ? 'live' : demoRef.current ? 'demo' : 'offline', status.detail ?? 'The VISTA backend is not running');
      if (status.state === 'ready') void invalidate('/api');
    };
    void api.backend.status().then(apply);
    return api.backend.onStatus(apply);
  }, []);

  const openDemo = useCallback(() => {
    setDemo(true);
    setMode('demo');
  }, []);

  const closeDemo = useCallback(() => {
    setDemo(false);
    setMode(bridge() && (backend.state === 'ready' || backend.state === 'starting') ? 'live' : 'offline');
  }, [backend.state]);

  useEffect(() => {
    document.documentElement.dataset.motion = prefs.motion;
  }, [prefs.motion]);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    try {
      localStorage.setItem(THEME_KEY, prefs.theme);
    } catch {
      /* best effort */
    }
  }, [prefs.theme]);

  const setPrefs = useCallback((patch: Partial<Prefs>) => {
    setPrefsState((current) => {
      const next = { ...current, ...patch };
      const api = bridge();
      if (api) void api.prefs.set(patch);
      else writeLocal(next);
      return next;
    });
  }, []);

  const signIn = useCallback(
    (name: string, remember: boolean) => {
      const clean = name.trim().slice(0, 60);
      setOperator(clean);
      try {
        sessionStorage.setItem(SESSION_KEY, clean);
      } catch {
        /* ignore */
      }
      setPrefs({ operator: remember ? clean : null });
      // The sample operator: "Neo" opens the illustrative demo workspace, so the console
      // has data to explore. It stays labelled as demo and never touches live data.
      if (clean.toLowerCase() === SAMPLE_OPERATOR) openDemo();
    },
    [setPrefs, openDemo],
  );

  const signOut = useCallback(() => {
    setOperator(null);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setPrefs({ operator: null });
  }, [setPrefs]);

  const value = useMemo<SessionState>(
    () => ({ ready, operator, signIn, signOut, prefs, setPrefs, backend, mode, desktop, openDemo, closeDemo }),
    [ready, operator, signIn, signOut, prefs, setPrefs, backend, mode, desktop, openDemo, closeDemo],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): SessionState {
  const value = useContext(Ctx);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}
