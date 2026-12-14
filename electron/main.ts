import { app, BrowserWindow, ipcMain, shell, nativeTheme, Menu, dialog, session, IpcMainInvokeEvent } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readPrefs, writePrefs, sanitizePrefs } from './store';
import {
  backendStatus,
  callBackend,
  downloadRemediation,
  downloadReport,
  downloadPdfExport,
  uploadPdf,
  isAllowedCall,
  REPORT_FORMATS,
  type ReportFormat,
  onBackendStatus,
  startBackend,
  stopBackend,
} from './backend';

const DEV_SERVER = process.env.VISTA_DEV_SERVER;
const isDev = Boolean(DEV_SERVER);

// A separate profile (preferences, remembered operator, single-instance lock)
// for isolated runs such as the end-to-end tests. Must precede any use of it.
if (process.env.VISTA_USER_DATA) app.setPath('userData', process.env.VISTA_USER_DATA);

let mainWindow: BrowserWindow | null = null;

/** The bundled renderer; the only file: location the window may show. */
const APP_URL = pathToFileURL(path.join(__dirname, '../dist/')).href;

/** Single-instance: focus the existing VISTA window instead of opening a second one. */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
}

function createWindow(): void {
  const prefs = readPrefs();

  mainWindow = new BrowserWindow({
    width: prefs.window.width,
    height: prefs.window.height,
    x: prefs.window.x,
    y: prefs.window.y,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#05070d',
    autoHideMenuBar: true,
    title: 'VISTA',
    icon: path.join(__dirname, '../build/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  Menu.setApplicationMenu(null);

  if (prefs.window.maximized) mainWindow.maximize();

  mainWindow.once('ready-to-show', () => mainWindow?.show());

  const emitMaximizeState = () => {
    mainWindow?.webContents.send('vista:window-state', {
      maximized: mainWindow.isMaximized(),
      fullscreen: mainWindow.isFullScreen(),
    });
  };
  mainWindow.on('maximize', emitMaximizeState);
  mainWindow.on('unmaximize', emitMaximizeState);
  mainWindow.on('enter-full-screen', emitMaximizeState);
  mainWindow.on('leave-full-screen', emitMaximizeState);

  const persistBounds = () => {
    if (!mainWindow) return;
    const maximized = mainWindow.isMaximized();
    const bounds = maximized ? readPrefs().window : mainWindow.getBounds();
    writePrefs({
      window: {
        width: bounds.width,
        height: bounds.height,
        x: 'x' in bounds ? bounds.x : undefined,
        y: 'y' in bounds ? bounds.y : undefined,
        maximized,
      },
    });
  };
  let boundsTimer: NodeJS.Timeout | null = null;
  const scheduleBoundsSave = () => {
    if (boundsTimer) clearTimeout(boundsTimer);
    boundsTimer = setTimeout(persistBounds, 350);
  };
  mainWindow.on('resize', scheduleBoundsSave);
  mainWindow.on('move', scheduleBoundsSave);
  mainWindow.on('close', persistBounds);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // External links never hijack the app window; VISTA is not a browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    // Only the bundled app itself (or the dev server) - not any file: URL.
    const isDevServer = isDev && DEV_SERVER && url.startsWith(DEV_SERVER);
    if (!url.startsWith(APP_URL) && !isDevServer) event.preventDefault();
  });

  if (isDev && DEV_SERVER) {
    void mainWindow.loadURL(DEV_SERVER);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  nativeTheme.themeSource = 'dark';
  // Deny every permission except the microphone, which dictation uses - and
  // only for VISTA's own window.
  const allow = (contents: Electron.WebContents | null, permission: string): boolean =>
    permission === 'media' && contents === mainWindow?.webContents;
  session.defaultSession.setPermissionRequestHandler((contents, permission, callback) => callback(allow(contents, permission)));
  session.defaultSession.setPermissionCheckHandler((contents, permission) => allow(contents, permission));
  startBackend();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', stopBackend);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

/* ── IPC: window chrome ───────────────────────────────────────────── */
ipcMain.on('vista:window', (_event, action: 'minimize' | 'maximize' | 'close') => {
  if (!mainWindow) return;
  if (action === 'minimize') mainWindow.minimize();
  else if (action === 'close') mainWindow.close();
  else mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
});

ipcMain.handle('vista:is-maximized', () => mainWindow?.isMaximized() ?? false);

/* ── IPC: preferences ─────────────────────────────────────────────── */
ipcMain.handle('vista:prefs:get', () => readPrefs());
ipcMain.handle('vista:prefs:set', (_event, patch: unknown) => writePrefs(sanitizePrefs(patch)));

/* ── IPC: app metadata shown in the title bar / about panel ───────── */
ipcMain.handle('vista:app-info', () => ({
  name: 'VISTA',
  version: app.getVersion(),
  electron: process.versions.electron,
  chrome: process.versions.chrome,
  node: process.versions.node,
  platform: process.platform,
  arch: process.arch,
  packaged: app.isPackaged,
}));

/* ── IPC: backend ─────────────────────────────────────────────────── */

/** Only VISTA's own page may drive the backend - never an iframe or a stray window. */
function fromApp(event: IpcMainInvokeEvent): boolean {
  const url = event.senderFrame?.url ?? '';
  if (event.sender !== mainWindow?.webContents) return false;
  return isDev && DEV_SERVER ? url.startsWith(DEV_SERVER) : url.startsWith(APP_URL);
}

onBackendStatus((next) => mainWindow?.webContents.send('vista:backend:status', next));

ipcMain.handle('vista:backend:status', (event) => (fromApp(event) ? backendStatus() : null));

ipcMain.handle('vista:api', async (event, method: unknown, apiPath: unknown, body: unknown) => {
  if (!fromApp(event)) return { ok: false, status: 403, data: null, error: 'Untrusted sender' };
  if (!isAllowedCall(method, apiPath)) {
    return { ok: false, status: 400, data: null, error: `Call not permitted: ${String(method)} ${String(apiPath)}` };
  }
  return callBackend(method, apiPath as string, body);
});

/** Saving a report is a person's decision: it always goes through the OS save dialog. */
const REPORT_FILTERS: Record<ReportFormat, Electron.FileFilter> = {
  pdf: { name: 'PDF', extensions: ['pdf'] },
  json: { name: 'JSON', extensions: ['json'] },
  csv: { name: 'CSV', extensions: ['csv'] },
  html: { name: 'HTML', extensions: ['html'] },
  sarif: { name: 'SARIF', extensions: ['sarif', 'json'] },
};

ipcMain.handle('vista:report:save', async (event, scanId: unknown, format: unknown = 'pdf') => {
  if (!fromApp(event) || typeof scanId !== 'string' || !mainWindow || !REPORT_FORMATS.includes(format as ReportFormat)) {
    return { saved: false, error: 'Not permitted' };
  }
  const fmt = format as ReportFormat;
  const bytes = await downloadReport(scanId, fmt);
  if (!bytes) return { saved: false, error: 'Report is not available - generate it first' };
  const choice = await dialog.showSaveDialog(mainWindow, {
    title: 'Save VISTA report',
    defaultPath: `vista-report-${scanId}.${fmt}`,
    filters: [REPORT_FILTERS[fmt]],
  });
  if (choice.canceled || !choice.filePath) return { saved: false, error: null };
  await fs.promises.writeFile(choice.filePath, bytes);
  // Recorded by the main process itself, so the renderer cannot skip it.
  await callBackend('POST', `/api/scans/${scanId}/report/exported`, { format: fmt, actor: readPrefs().operator ?? null });
  return { saved: true, error: null };
});

/** PDF scanner: the renderer passes bytes it read from a picked or dropped file. */
ipcMain.handle('vista:pdf:analyze', async (event, bytes: unknown, filename: unknown, force: unknown) => {
  if (!fromApp(event)) return { ok: false, status: 403, data: null, error: 'Untrusted sender' };
  return uploadPdf(bytes, filename, readPrefs().operator ?? null, force === true);
});

ipcMain.handle('vista:pdf:export', async (event, id: unknown, format: unknown) => {
  if (!fromApp(event) || !mainWindow || (format !== 'json' && format !== 'csv')) return { saved: false, error: 'Not permitted' };
  const bytes = await downloadPdfExport(id, format);
  if (!bytes) return { saved: false, error: 'Analysis not found' };
  const choice = await dialog.showSaveDialog(mainWindow, {
    title: 'Export PDF analysis',
    defaultPath: `vista-pdf-analysis-${String(id).slice(0, 8)}.${format}`,
    filters: [format === 'json' ? { name: 'JSON', extensions: ['json'] } : { name: 'CSV', extensions: ['csv'] }],
  });
  if (choice.canceled || !choice.filePath) return { saved: false, error: null };
  await fs.promises.writeFile(choice.filePath, bytes);
  return { saved: true, error: null };
});

/** Exporting an approved remediation plan (Markdown instructions or a patch) - also via the save dialog. */
ipcMain.handle('vista:remediation:export', async (event, id: unknown, format: unknown = 'md') => {
  if (!fromApp(event) || typeof id !== 'string' || !mainWindow || (format !== 'md' && format !== 'patch')) {
    return { saved: false, error: 'Not permitted' };
  }
  const bytes = await downloadRemediation(id, format, readPrefs().operator ?? null);
  if (!bytes) return { saved: false, error: format === 'patch' ? 'This plan has no patch' : 'Only an approved plan can be exported' };
  const choice = await dialog.showSaveDialog(mainWindow, {
    title: 'Export remediation plan',
    defaultPath: `vista-remediation-${id.slice(0, 8)}.${format}`,
    filters: [format === 'md' ? { name: 'Markdown', extensions: ['md'] } : { name: 'Patch', extensions: ['patch', 'diff'] }],
  });
  if (choice.canceled || !choice.filePath) return { saved: false, error: null };
  await fs.promises.writeFile(choice.filePath, bytes);
  return { saved: true, error: null };
});
