import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Environment, Session } from '@/types';
import { usePersistedPrefs } from './useDesktop';
import { restore as restoreSession, logout as clearSession } from '@/services/auth.service';
import { MOCK_FINDINGS } from '@/services/mock/findings';
import { MOCK_SCANS } from '@/services/mock/scans';
import { MOCK_REMEDIATIONS, MOCK_VERIFICATIONS } from '@/services/mock/remediation';

export interface NavCounts {
  criticals: number;
  activeScans: number;
  pendingApprovals: number;
  verificationsDue: number;
}

interface AppState {
  session: Session | null;
  setSession: (session: Session | null) => void;
  signOut: () => void;
  environment: Environment;
  setEnvironment: (env: Environment) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  motion: 'full' | 'reduced';
  setMotion: (motion: 'full' | 'reduced') => void;
  cursorEnabled: boolean;
  setCursorEnabled: (on: boolean) => void;
  /** The VISTA AI flying assistant. */
  assistantEnabled: boolean;
  setAssistantEnabled: (on: boolean) => void;
  /** Quietens every non-essential surface so one task can dominate. */
  focusMode: boolean;
  setFocusMode: (on: boolean) => void;
  counts: NavCounts;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }): JSX.Element {
  const [prefs, setPrefs] = usePersistedPrefs();
  const [session, setSession] = useState<Session | null>(() => restoreSession());
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Theme and motion are applied on <html> so CSS drives everything below.
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.classList.toggle('dark', prefs.theme === 'dark');
    document.documentElement.dataset.motion = prefs.motion;
  }, [prefs.theme, prefs.motion]);

  // Focus mode is a document-level flag so CSS can quieten chrome without
  // every component needing to know about it.
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.focusMode) root.dataset.focus = 'on';
    else delete root.dataset.focus;
  }, [prefs.focusMode]);

  const counts = useMemo<NavCounts>(
    () => ({
      criticals: MOCK_FINDINGS.filter((f) => f.severity === 'critical' && !['resolved', 'false-positive'].includes(f.status))
        .length,
      activeScans: MOCK_SCANS.filter((s) => s.status === 'running' || s.status === 'queued').length,
      pendingApprovals: MOCK_REMEDIATIONS.filter((r) => r.status === 'pending-approval').length,
      verificationsDue: MOCK_VERIFICATIONS.filter((v) => v.result === 'pending').length,
    }),
    [],
  );

  const signOut = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      session,
      setSession,
      signOut,
      environment: prefs.environment,
      setEnvironment: (environment) => setPrefs({ environment }),
      sidebarCollapsed: prefs.sidebarCollapsed,
      toggleSidebar: () => setPrefs({ sidebarCollapsed: !prefs.sidebarCollapsed }),
      theme: prefs.theme,
      setTheme: (theme) => setPrefs({ theme }),
      motion: prefs.motion,
      setMotion: (motion) => setPrefs({ motion }),
      cursorEnabled: prefs.cursor,
      setCursorEnabled: (cursor) => setPrefs({ cursor }),
      assistantEnabled: prefs.assistant,
      setAssistantEnabled: (assistant) => setPrefs({ assistant }),
      focusMode: prefs.focusMode,
      setFocusMode: (focusMode) => setPrefs({ focusMode }),
      counts,
      paletteOpen,
      setPaletteOpen,
    }),
    [session, signOut, prefs, setPrefs, counts, paletteOpen],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const value = useContext(Ctx);
  if (!value) throw new Error('useAppState must be used inside AppStateProvider');
  return value;
}
