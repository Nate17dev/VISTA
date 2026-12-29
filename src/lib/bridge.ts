/* The desktop shell bridge exposed by electron/preload.ts. Absent when the
 * renderer runs in a plain browser (vite dev without Electron). */

import type { ReportFormat } from './types';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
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

export interface SaveResult {
  saved: boolean;
  /** null when the operator cancelled the dialog. */
  error: string | null;
}

export interface DesktopPrefs {
  theme: 'dark' | 'light';
  sidebarCollapsed: boolean;
  environment: 'production' | 'staging' | 'lab';
  motion: 'full' | 'reduced';
  cursor: boolean;
  assistant: boolean;
  focusMode: boolean;
  runInBackground: boolean;
  operator: string | null;
}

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

export interface Bridge {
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
    request: (method: HttpMethod, path: string, body?: unknown) => Promise<BackendResult>;
    status: () => Promise<BackendStatus | null>;
    onStatus: (cb: (status: BackendStatus) => void) => () => void;
    /** Opens the OS save dialog; the main process records the export. */
    saveReport: (scanId: string, format?: ReportFormat) => Promise<SaveResult>;
    /** A scheduled report's last file, via the save dialog; the main process records the export. */
    saveScheduledReport: (scheduleId: string) => Promise<SaveResult>;
    /** An approved plan as Markdown instructions or its patch, via the save dialog. */
    exportRemediation: (id: string, format?: 'md' | 'patch') => Promise<SaveResult>;
    /** Static PDF analysis of file bytes read in the renderer (picked or dropped). */
    analyzePdf: (bytes: Uint8Array, filename: string, force?: boolean) => Promise<BackendResult>;
    exportPdfAnalysis: (id: string, format: 'json' | 'csv') => Promise<SaveResult>;
  };
  /** A cancelled dialog answers with ok false and no error. */
  backup: {
    chooseFolder: (standard?: boolean) => Promise<BackendResult>;
    /** With a password: tries it on the file picked last, without asking for a file again. */
    openFile: (password?: string) => Promise<BackendResult>;
    restore: (id: string) => Promise<BackendResult>;
  };
}

declare global {
  interface Window {
    vista?: Bridge;
  }
}

export const bridge = (): Bridge | null => (typeof window !== 'undefined' ? (window.vista ?? null) : null);
