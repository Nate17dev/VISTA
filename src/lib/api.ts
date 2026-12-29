import { bridge, type BackendResult, type Bridge, type HttpMethod, type SaveResult } from './bridge';
import type {
  ActivityEvent,
  AIConfig,
  AIEngineId,
  Analysis,
  Asset,
  AssetImportFormat,
  AssetImportResult,
  ReportSchedule,
  ReportScheduleInput,
  ScanSchedule,
  ScanScheduleInput,
  ScanScheduleList,
  ChatReply,
  DatabaseInfo,
  Diagnostics,
  Environment,
  Decision,
  EventKind,
  Finding,
  ScanDelta,
  ScanCoverage,
  CoverageReport,
  IntelUpdate,
  EpssStatus,
  KevStatus,
  OpsEnvironment,
  OpsHealthCheck,
  OpsStatus,
  OpsTool,
  ReconRange,
  ReconRangeView,
  ReconSweep,
  RepairResult,
  PdfAnalysis,
  PdfAnalysisSummary,
  Remediation,
  RemediationPlan,
  ReportFormat,
  ReportOptions,
  Scan,
  ScanJob,
  ScannerInfo,
  ScannerName,
  NotificationSettings,
  SiteLogins,
  ScannerSettings,
  ScanOptions,
  SecuritySettings,
  Summary,
  FixSeverity,
  Progress,
  PullChange,
  PullSuggestion,
  Ticket,
  TicketService,
  TicketSettings,
  ThreatWatch,
  TemplateUpdate,
  Tool,
  Backup,
  BackupState,
  RestorePreview,
} from './types';

/* ────────────────────────────────────────────────────────────────────
 * Transport.
 *
 * 'live'    every call goes to the local VISTA backend through the desktop
 *           shell's IPC proxy. The renderer never holds the API token.
 * 'offline' the backend is not reachable. Every call fails with the reason;
 *           screens show that state, never figures.
 * 'demo'    only when the operator explicitly opens the bundled sample
 *           workspace. Reads come from it; writes and every AI call fail -
 *           nothing is simulated.
 * ──────────────────────────────────────────────────────────────────── */

export type DataMode = 'live' | 'offline' | 'demo';

let mode: DataMode = bridge() ? 'live' : 'offline';
let offlineReason = 'The VISTA backend is only reachable inside the desktop app';
const modeListeners = new Set<() => void>();

export const getMode = (): DataMode => mode;

export function setMode(next: DataMode, reason?: string): void {
  if (reason) offlineReason = reason;
  if (next === mode) return;
  mode = next;
  modeListeners.forEach((fn) => fn());
}

export function onModeChange(fn: () => void): () => void {
  modeListeners.add(fn);
  return () => modeListeners.delete(fn);
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string | null = null,
    /** The AI provider is not configured, disabled or failing. */
    readonly aiUnavailable = false,
    /** Extra fields the backend returned with the error (e.g. plan warnings). */
    readonly data: Record<string, unknown> | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  if (mode === 'demo') {
    const { demoRequest } = await import('@/demo/adapter');
    return demoRequest(method, path, body) as T;
  }
  const api = bridge();
  if (mode === 'offline' || !api) throw new ApiError(503, offlineReason, 'offline');
  const res = await api.backend.request(method, path, body);
  if (!res.ok) {
    const data = (res.data ?? null) as ({ error?: string; code?: string; ai_unavailable?: boolean } & Record<string, unknown>) | null;
    throw new ApiError(res.status, res.error ?? data?.error ?? `Request failed (${res.status})`, data?.code ?? null, Boolean(data?.ai_unavailable), data);
  }
  return res.data as T;
}

/** GET that resolves to null on 404 - for "not generated yet" resources. */
async function optional<T>(path: string): Promise<T | null> {
  try {
    return await request<T>('GET', path);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export const paths = {
  summary: '/api/dashboard/summary',
  tools: '/api/tools/health',
  scanners: '/api/scanners',
  scannerSettings: '/api/settings/scanners',
  securitySettings: '/api/settings/security',
  notificationSettings: '/api/settings/notifications',
  siteLogins: '/api/settings/logins',
  database: '/api/system/database',
  logs: (lines: number) => `/api/system/logs?lines=${lines}`,
  assets: '/api/assets',
  scans: '/api/scans',
  scan: (id: string) => `/api/scans/${id}`,
  scanFindings: (id: string) => `/api/scans/${id}/findings`,
  scanDelta: (id: string) => `/api/scans/${id}/delta`,
  scanCoverage: (id: string) => `/api/scans/${id}/coverage`,
  coverage: '/api/coverage',
  findings: '/api/findings',
  finding: (id: string) => `/api/findings/${id}`,
  analysis: (id: string) => `/api/findings/${id}/analysis`,
  findingRemediation: (id: string) => `/api/findings/${id}/remediation`,
  remediations: '/api/remediations',
  remediation: (id: string) => `/api/remediations/${id}`,
  aiConfig: '/api/ai/config',
  reportSchedules: '/api/reports/schedules',
  scanSchedules: '/api/scans/schedules',
  activity: (limit = 200, kind?: EventKind) => `/api/activity?limit=${limit}${kind ? `&kind=${kind}` : ''}`,
  pdfAnalyses: (q = '') => `/api/pdf/analyses?per_page=100${q ? `&q=${encodeURIComponent(q)}` : ''}`,
  pdfAnalysis: (id: string) => `/api/pdf/analyses/${id}`,
  opsStatus: '/api/ops/status',
  opsEnvironment: '/api/ops/environment',
  opsHistory: (tool: OpsTool) => `/api/ops/tools/${tool}/history?limit=10`,
  intelHistory: '/api/ops/intel/history?limit=10',
  kevStatus: '/api/ops/intel/kev',
  threats: '/api/threats',
  ticketSettings: '/api/settings/tickets',
  backups: '/api/backups',
  progress: (weeks: number) => `/api/progress?weeks=${weeks}`,
  epssStatus: '/api/ops/intel/epss',
  reconRanges: '/api/recon/ranges',
  reconRange: (id: string) => `/api/recon/ranges/${id}`,
  reconSweeps: (rangeId: string) => `/api/recon/ranges/${rangeId}/sweeps`,
} as const;

/**
 * Sends one file to the PDF analyzer. Bytes are read here and handed to the
 * main process, which builds the upload - the renderer never holds the token.
 */
export async function analyzePdf(file: File, force = false): Promise<PdfAnalysis> {
  if (mode === 'demo') throw new ApiError(503, 'Demo data is read-only. Open VISTA with its backend running to analyse files.', 'demo');
  const b = bridge();
  if (mode === 'offline' || !b) throw new ApiError(503, offlineReason, 'offline');
  const res = await b.backend.analyzePdf(new Uint8Array(await file.arrayBuffer()), file.name || 'document.pdf', force);
  if (!res.ok) throw new ApiError(res.status, res.error ?? `Request failed (${res.status})`);
  return res.data as PdfAnalysis;
}

export interface StartScanInput {
  assetId: string;
  /** An http(s) URL on the asset's host, or omitted to scan the host itself. */
  target?: string;
  scanners: ScannerName[];
  options?: ScanOptions;
  actor?: string;
}

async function desktopBackup<T>(act: (b: Bridge['backup']) => Promise<BackendResult>): Promise<T | null> {
  const b = bridge();
  if (!b || mode !== 'live') throw new ApiError(503, 'This needs the VISTA desktop app');
  const res = await act(b.backup);
  if (res.ok) return res.data as T;
  if (!res.error) return null;
  throw new ApiError(res.status, res.error);
}

export const api = {
  opsStatus: () => request<OpsStatus>('GET', paths.opsStatus),
  opsEnvironment: () => request<OpsEnvironment>('GET', paths.opsEnvironment),
  opsHistory: (tool: OpsTool) => request<OpsHealthCheck[]>('GET', paths.opsHistory(tool)),
  opsVerify: (tool: OpsTool, actor?: string) => request<{ started: boolean }>('POST', `/api/ops/tools/${tool}/verify`, { actor }),
  updateClamavSignatures: (actor?: string) => request<{ started: boolean; id: string }>('POST', '/api/ops/intel/clamav/update', { actor }),
  updateKev: (actor?: string) => request<{ started: boolean; id: string }>('POST', '/api/ops/intel/kev/update', { actor }),
  threats: () => request<ThreatWatch>('GET', paths.threats),
  progress: (weeks: number) => request<Progress>('GET', paths.progress(weeks)),
  setFixLimits: (limits: Record<FixSeverity, number>) => request<Record<FixSeverity, number>>('PUT', '/api/progress/limits', limits),
  setThreatWatch: (auto_update: boolean) => request<ThreatWatch>('PUT', `${paths.threats}/settings`, { auto_update }),
  kevStatus: () => request<KevStatus>('GET', paths.kevStatus),
  updateEpss: (actor?: string) => request<{ started: boolean; id: string }>('POST', '/api/ops/intel/epss/update', { actor }),
  epssStatus: () => request<EpssStatus>('GET', paths.epssStatus),
  intelHistory: () => request<IntelUpdate[]>('GET', paths.intelHistory),
  opsRepair: (action: string, actor?: string) => request<RepairResult>('POST', `/api/ops/repairs/${action}`, { actor }),
  pdfAnalyses: (q = '') => request<{ items: PdfAnalysisSummary[]; total: number }>('GET', paths.pdfAnalyses(q)),
  pdfAnalysis: (id: string) => request<PdfAnalysis>('GET', paths.pdfAnalysis(id)),
  deletePdfAnalysis: (id: string) => request<{ ok: true }>('DELETE', paths.pdfAnalysis(id)),
  summary: () => request<Summary>('GET', paths.summary),
  tools: () => request<Tool[]>('GET', paths.tools),

  // scanners and system
  scanners: (refresh = false) =>
    request<{ checked_at: string; scanners: ScannerInfo[] }>('GET', refresh ? `${paths.scanners}?refresh=1` : paths.scanners),
  diagnose: (name: ScannerName, actor?: string) => request<Diagnostics>('POST', `/api/scanners/${name}/diagnostics`, { actor }),
  updateTemplates: (actor?: string) => request<{ update: TemplateUpdate }>('POST', '/api/scanners/nuclei/templates/update', { actor }),
  scannerSettings: () => request<ScannerSettings>('GET', paths.scannerSettings),
  saveScannerSettings: (patch: Record<string, unknown>) => request<ScannerSettings>('PUT', paths.scannerSettings, patch),
  securitySettings: () => request<SecuritySettings>('GET', paths.securitySettings),
  saveSecuritySettings: (labTargets: string[], actor?: string) =>
    request<SecuritySettings>('PUT', paths.securitySettings, { lab_targets: labTargets, actor }),
  notificationSettings: () => request<NotificationSettings>('GET', paths.notificationSettings),
  saveNotificationSettings: (patch: Partial<NotificationSettings['settings']> & { actor?: string }) =>
    request<NotificationSettings>('PUT', paths.notificationSettings, patch),
  testNotification: (actor?: string) => request<{ ok: true }>('POST', `${paths.notificationSettings}/test`, { actor }),
  backups: () => request<BackupState>('GET', paths.backups),
  createBackup: (actor?: string) => request<Backup>('POST', paths.backups, { actor }),
  saveBackupSettings: (patch: { auto?: boolean; keep?: number; actor?: string }) => request<BackupState>('PUT', paths.backups, patch),
  setBackupPassword: (password: string, actor?: string) => request<BackupState>('PUT', `${paths.backups}/password`, { password, actor }),
  removeBackupPassword: (actor?: string) => request<BackupState>('DELETE', `${paths.backups}/password`, { actor }),
  /** Answers 423 when the backup is locked and this computer cannot open it by itself. */
  prepareRestore: (name: string, password?: string) => request<RestorePreview>('POST', `${paths.backups}/prepare`, { name, password }),
  // These three open a system dialog or restart the backend, so the main process does them. null: cancelled.
  chooseBackupFolder: (standard = false) => desktopBackup<BackupState>((b) => b.chooseFolder(standard)),
  openBackup: (password?: string) => desktopBackup<RestorePreview>((b) => b.openFile(password)),
  restoreBackup: async (id: string): Promise<{ safety: string }> => {
    const done = await desktopBackup<{ safety: string }>((b) => b.restore(id));
    if (!done) throw new ApiError(0, 'The backup was not restored');
    return done;
  },
  ticketSettings: () => request<TicketSettings>('GET', paths.ticketSettings),
  saveTicketSettings: (patch: Partial<TicketSettings['settings']> & { actor?: string }) => request<TicketSettings>('PUT', paths.ticketSettings, patch),
  testTickets: (provider: TicketService) => request<{ ok: true; message: string }>('POST', `${paths.ticketSettings}/check`, { provider }),
  draftTicket: (finding_ids: string[]) => request<{ title: string; body: string }>('POST', '/api/tickets/draft', { finding_ids }),
  createTicket: (input: { finding_ids: string[]; provider: TicketService; title: string; body: string; actor: string }) => request<Ticket>('POST', '/api/tickets', input),
  suggestPull: (finding_ids: string[]) => request<PullSuggestion>('POST', '/api/pulls/suggest', { finding_ids }),
  preparePull: (finding_ids: string[], repo: string) => request<PullChange>('POST', '/api/pulls/prepare', { finding_ids, repo }),
  createPull: (input: { id: string; title: string; body: string; actor: string }) => request<Ticket>('POST', '/api/pulls', input),
  checkTicket: (id: string) => request<Ticket>('POST', `/api/tickets/${id}/check`),
  siteLogins: () => request<SiteLogins>('GET', paths.siteLogins),
  checkSiteLogin: (name: string, actor?: string) => request<{ ok: true }>('POST', `${paths.siteLogins}/${name}/check`, { actor }),
  database: () => request<DatabaseInfo>('GET', paths.database),
  logs: (lines = 200) => request<{ path: string; lines: string[] }>('GET', paths.logs(lines)),

  // assets
  assets: () => request<Asset[]>('GET', paths.assets),
  createAsset: (input: {
    host?: string;
    /** a project folder is registered by its path instead of a host */
    kind?: 'folder';
    path?: string;
    name?: string;
    environment: Environment;
    owner?: string;
    os?: string;
    authorized: boolean;
    authorization_ref?: string;
    authorized_by?: string;
    actor?: string;
  }) => request<Asset>('POST', paths.assets, input),
  setAuthorization: (id: string, input: { authorized: boolean; authorization_ref?: string; authorized_by?: string; actor?: string }) =>
    request<Asset>('PUT', `/api/assets/${id}/authorization`, input),
  updateAssetDetails: (id: string, input: { name?: string; owner?: string | null; os?: string | null; environment?: Environment; actor?: string }) =>
    request<Asset>('PUT', `/api/assets/${id}/details`, input),
  importAssets: (input: { format: AssetImportFormat; content: string; environment: Environment; preview: boolean; actor?: string }) =>
    request<AssetImportResult>('POST', '/api/assets/import', input),

  // scans
  scans: () => request<Scan[]>('GET', paths.scans),
  scan: (id: string) => request<Scan>('GET', paths.scan(id)),
  /** The operator confirms permission for every scan; the backend refuses without it. */
  startScan: (input: StartScanInput) =>
    request<Scan>('POST', paths.scans, {
      asset_id: input.assetId,
      ...(input.target ? { target: input.target } : {}),
      scanners: input.scanners,
      ...(input.options ? { options: input.options } : {}),
      confirm_authorized: true,
      actor: input.actor,
    }),
  cancelScan: (id: string) => request<Scan>('DELETE', paths.scan(id)),
  scanSchedules: () => request<ScanScheduleList>('GET', paths.scanSchedules),
  /** Creating a schedule records the operator's standing permission to scan on it. */
  createScanSchedule: (input: ScanScheduleInput) => request<ScanSchedule>('POST', paths.scanSchedules, { ...input, confirm_authorized: true }),
  /** `confirm` is required to turn a schedule back on, or to change what it scans. */
  updateScanSchedule: (id: string, input: Partial<ScanScheduleInput> & { enabled?: boolean; actor?: string }, confirm = false) =>
    request<ScanSchedule>('PUT', `${paths.scanSchedules}/${id}`, confirm ? { ...input, confirm_authorized: true } : input),
  deleteScanSchedule: (id: string, actor?: string) => request<{ ok: true }>('DELETE', `${paths.scanSchedules}/${id}`, { actor }),
  runScanSchedule: (id: string, actor?: string) => request<ScanSchedule>('POST', `${paths.scanSchedules}/${id}/run`, { actor }),
  cancelJob: (id: string) => request<ScanJob>('DELETE', `/api/scans/jobs/${id}`),
  scanFindings: (id: string) => request<Finding[]>('GET', paths.scanFindings(id)),
  scanCoverage: (id: string) => request<ScanCoverage>('GET', paths.scanCoverage(id)),
  coverage: () => request<CoverageReport>('GET', paths.coverage),
  scanDelta: (id: string) => request<ScanDelta>('GET', paths.scanDelta(id)),

  // findings
  findings: () => request<Finding[]>('GET', paths.findings),
  finding: (id: string) => request<Finding>('GET', paths.finding(id)),
  decide: (input: { finding_ids: string[]; kind: Decision['kind']; reason: string; actor: string; until?: string }) => request<Finding[]>('POST', '/api/decisions', input),
  withdrawDecision: (finding_ids: string[], actor: string) => request<Finding[]>('POST', '/api/decisions/withdraw', { finding_ids, actor }),
  verify: (id: string, actor?: string) => request<Finding>('POST', `/api/findings/${id}/verify`, { actor }),

  // reports
  generateReport: (scanId: string, format: ReportFormat = 'pdf', options?: ReportOptions) =>
    request<{ report: string; format: ReportFormat; download: string; options: ReportOptions }>('POST', `/api/scans/${scanId}/report?format=${format}`, options),
  reportSchedules: () => request<{ schedules: ReportSchedule[]; scheduler: { running: boolean; last_pass: string | null; last_error: string | null } }>('GET', paths.reportSchedules),
  createReportSchedule: (input: ReportScheduleInput) => request<ReportSchedule>('POST', paths.reportSchedules, input),
  updateReportSchedule: (id: string, input: Partial<ReportScheduleInput> & { enabled?: boolean; actor?: string }) =>
    request<ReportSchedule>('PUT', `${paths.reportSchedules}/${id}`, input),
  deleteReportSchedule: (id: string, actor?: string) => request<{ ok: true }>('DELETE', `${paths.reportSchedules}/${id}`, { actor }),
  runReportSchedule: (id: string, actor?: string) => request<ReportSchedule>('POST', `${paths.reportSchedules}/${id}/run`, { actor }),
  saveScheduledReport: async (scheduleId: string): Promise<SaveResult> => {
    const b = bridge();
    if (!b || mode !== 'live') throw new ApiError(503, 'Saving reports needs the VISTA desktop app');
    return b.backend.saveScheduledReport(scheduleId);
  },
  saveReport: async (scanId: string, format: ReportFormat = 'pdf'): Promise<SaveResult> => {
    const b = bridge();
    if (!b || mode !== 'live') throw new ApiError(503, 'Saving reports needs the VISTA backend');
    return b.backend.saveReport(scanId, format);
  },

  // AI
  aiConfig: () => request<AIConfig>('GET', paths.aiConfig),
  saveAiConfig: (patch: Partial<AIConfig['settings']> & { actor?: string }) => request<AIConfig>('PUT', paths.aiConfig, patch),
  testAi: (engine?: AIEngineId) => request<{ ok: boolean; model: string; latency_ms: number }>('POST', '/api/ai/test', { engine }),
  analysis: (findingId: string) => optional<Analysis>(paths.analysis(findingId)),
  analyze: (findingId: string, refresh = false, actor?: string, engine?: AIEngineId) =>
    request<Analysis>('POST', paths.analysis(findingId), { refresh, actor, engine }),
  chat: (messages: { role: 'user' | 'assistant'; content: string }[], route?: string) =>
    request<ChatReply>('POST', '/api/ai/chat', { messages, route }),

  // remediation: recommendation → (edit) → approval → applied by a person → re-test
  remediations: () => request<Remediation[]>('GET', paths.remediations),
  remediationFor: (findingId: string) => optional<Remediation>(paths.findingRemediation(findingId)),
  proposeRemediation: (findingId: string, refresh = false, actor?: string) =>
    request<Remediation>('POST', paths.findingRemediation(findingId), { refresh, actor }),
  modifyRemediation: (id: string, plan: Partial<RemediationPlan>, modifiedBy: string) =>
    request<Remediation>('PUT', paths.remediation(id), { plan, modified_by: modifiedBy }),
  /** `acknowledgeWarnings` is required by the backend when the plan has validation warnings. */
  approve: (id: string, approvedBy: string, acknowledgeWarnings = false) =>
    request<Remediation>('POST', `/api/remediations/${id}/approve`, {
      confirm: true,
      approved_by: approvedBy,
      ...(acknowledgeWarnings ? { acknowledge_warnings: true } : {}),
    }),
  reject: (id: string, actor: string, reason?: string) =>
    request<Remediation>('POST', `/api/remediations/${id}/reject`, { actor, reason }),
  markApplied: (id: string, appliedBy: string) =>
    request<Remediation>('POST', `/api/remediations/${id}/applied`, { confirm: true, applied_by: appliedBy }),
  exportRemediation: async (id: string, format: 'md' | 'patch' = 'md'): Promise<SaveResult> => {
    const b = bridge();
    if (!b || mode !== 'live') throw new ApiError(503, 'Exporting a plan needs the VISTA backend');
    return b.backend.exportRemediation(id, format);
  },

  activity: (limit?: number, kind?: EventKind) => request<ActivityEvent[]>('GET', paths.activity(limit, kind)),

  // reconnaissance: authorized ranges and their sweeps
  reconRanges: () => request<ReconRange[]>('GET', paths.reconRanges),
  reconRange: (id: string) => request<ReconRangeView>('GET', paths.reconRange(id)),
  reconSweeps: (rangeId: string) => request<ReconSweep[]>('GET', paths.reconSweeps(rangeId)),
  createReconRange: (input: {
    cidr: string;
    label?: string;
    environment: Environment;
    authorized: boolean;
    authorization_ref?: string;
    authorized_by?: string;
    actor?: string;
  }) => request<ReconRange>('POST', paths.reconRanges, input),
  setReconAuthorization: (id: string, input: { authorized: boolean; authorization_ref?: string; authorized_by?: string; actor?: string }) =>
    request<ReconRange>('PUT', `/api/recon/ranges/${id}/authorization`, input),
  /** The operator confirms permission for every sweep; the backend refuses without it. */
  startSweep: (rangeId: string, input: { cidr?: string; options: ReconSweep['options']; actor?: string }) =>
    request<ReconSweep>('POST', paths.reconSweeps(rangeId), { ...input, confirm_authorized: true }),
  cancelSweep: (id: string) => request<ReconSweep>('POST', `/api/recon/sweeps/${id}/cancel`),
};

export function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Something went wrong';
}

export const isOffline = (err: unknown): boolean => err instanceof ApiError && err.code === 'offline';
