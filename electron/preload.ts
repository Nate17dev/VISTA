import { contextBridge, ipcRenderer } from 'electron';

/**
 * The only bridge between the VISTA renderer and the desktop shell.
 * Nothing from Node is exposed; the surface is explicit and minimal.
 */
const api = {
  window: {
    minimize: () => ipcRenderer.send('vista:window', 'minimize'),
    maximize: () => ipcRenderer.send('vista:window', 'maximize'),
    close: () => ipcRenderer.send('vista:window', 'close'),
    isMaximized: (): Promise<boolean> => ipcRenderer.invoke('vista:is-maximized'),
    onStateChange: (cb: (state: { maximized: boolean; fullscreen: boolean }) => void) => {
      const listener = (_e: unknown, state: { maximized: boolean; fullscreen: boolean }) => cb(state);
      ipcRenderer.on('vista:window-state', listener);
      return () => ipcRenderer.removeListener('vista:window-state', listener);
    },
  },
  prefs: {
    get: () => ipcRenderer.invoke('vista:prefs:get'),
    set: (patch: Record<string, unknown>) => ipcRenderer.invoke('vista:prefs:set', patch),
  },
  app: {
    info: () => ipcRenderer.invoke('vista:app-info'),
  },
  /** The local VISTA backend, reached only through the main process. */
  backend: {
    request: (method: string, path: string, body?: unknown) => ipcRenderer.invoke('vista:api', method, path, body),
    status: () => ipcRenderer.invoke('vista:backend:status'),
    onStatus: (cb: (status: { state: string; detail: string | null }) => void) => {
      const listener = (_e: unknown, status: { state: string; detail: string | null }) => cb(status);
      ipcRenderer.on('vista:backend:status', listener);
      return () => ipcRenderer.removeListener('vista:backend:status', listener);
    },
    saveReport: (scanId: string, format: 'pdf' | 'json' | 'csv' | 'html' | 'sarif' = 'pdf') => ipcRenderer.invoke('vista:report:save', scanId, format),
    saveScheduledReport: (scheduleId: string) => ipcRenderer.invoke('vista:report:save-scheduled', scheduleId),
    exportRemediation: (id: string, format: 'md' | 'patch' = 'md') => ipcRenderer.invoke('vista:remediation:export', id, format),
    /** PDF security scanner: the bytes of a picked or dropped file, never a path. */
    analyzePdf: (bytes: Uint8Array, filename: string, force = false) => ipcRenderer.invoke('vista:pdf:analyze', bytes, filename, force),
    exportPdfAnalysis: (id: string, format: 'json' | 'csv') => ipcRenderer.invoke('vista:pdf:export', id, format),
  },
  /** Backups: folders and files are picked in the system's own dialog, never named by the page. */
  backup: {
    chooseFolder: (standard = false) => ipcRenderer.invoke('vista:backup:folder', standard),
    openFile: (password?: string) => ipcRenderer.invoke('vista:backup:open', password),
    restore: (id: string) => ipcRenderer.invoke('vista:backup:restore', id),
  },
  /** First-run / self-heal local-AI setup progress (install, model download, selection). */
  ai: {
    onSetup: (cb: (p: { phase: string; detail: string; percent?: number }) => void) => {
      const listener = (_e: unknown, p: { phase: string; detail: string; percent?: number }) => cb(p);
      ipcRenderer.on('vista:ai-setup', listener);
      return () => ipcRenderer.removeListener('vista:ai-setup', listener);
    },
  },
};

contextBridge.exposeInMainWorld('vista', api);

export type VistaBridge = typeof api;
