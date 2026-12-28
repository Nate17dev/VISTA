import type { Finding, JobStatus, Remediation, Scan, ScanJob, ScannerName, ScannerInfo } from './types';

/* ────────────────────────────────────────────────────────────────────
 * The VISTA pipeline for one scan, derived only from what the backend
 * reports: job states for the scanners, then what has actually happened to
 * the scan's findings. A stage nobody has started is 'waiting'; a scanner
 * that was not selected is 'skipped'; a scanner this machine lacks is
 * 'unavailable'. Nothing is inferred to be done.
 * ──────────────────────────────────────────────────────────────────── */

export type StageState = 'done' | 'active' | 'waiting' | 'failed' | 'cancelled' | 'skipped' | 'unavailable' | 'partial';

export interface Stage {
  id: string;
  label: string;
  detail: string;
  state: StageState;
  /** 0-100 when the stage reports real progress. */
  percent?: number | null;
  job?: ScanJob;
}

export const SCANNER_ORDER: ScannerName[] = ['nmap', 'nuclei', 'nikto', 'zap', 'testssl', 'trivy'];

/** Trivy checks project folders; every other scanner needs a network target. */
export const isFolderScanner = (name: ScannerName): boolean => name === 'trivy';

/** The engines that could take part in a scan: a folder scan and a host scan never share any. */
export const enginesFor = (jobs: ScanJob[] | undefined): ScannerName[] => {
  const folder = Boolean(jobs?.some((j) => j.scanner && isFolderScanner(j.scanner)));
  return SCANNER_ORDER.filter((name) => isFolderScanner(name) === folder);
};

const SCANNER_ROLE: Record<ScannerName, string> = {
  nmap: 'Ports and services',
  nuclei: 'Known vulnerabilities',
  nikto: 'Web server checks',
  zap: 'Web application scan',
  testssl: 'TLS/SSL analysis',
  trivy: 'Dependencies, leaked keys and unsafe settings',
};

export function jobState(status: JobStatus): StageState {
  switch (status) {
    case 'queued':
      return 'waiting';
    case 'initializing':
    case 'running':
      return 'active';
    case 'completed':
      return 'done';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'failed';
  }
}

/** Real progress if the scanner reported any, else null - never an estimate. */
export function jobPercent(job: ScanJob): number | null {
  if (job.status === 'completed') return 100;
  const p = job.progress;
  if (!p) return null;
  if (typeof p.percent === 'number') return Math.max(0, Math.min(100, p.percent));
  if (typeof p.requests === 'number' && typeof p.total === 'number' && p.total > 0) return Math.min(100, Math.round((100 * p.requests) / p.total));
  return null;
}

export function jobDetail(job: ScanJob): string {
  const p = job.progress;
  if (job.status === 'completed') return `${job.findings_count} finding${job.findings_count === 1 ? '' : 's'}`;
  if (job.status === 'failed' || job.status === 'timed_out') return job.error ?? job.status.replace('_', ' ');
  if (job.status === 'cancelled') return 'Cancelled';
  if (job.status === 'queued') return 'Queued for a free slot';
  if (p?.phase) return `${p.phase}${p.jobs_total ? ` · step ${Math.min((p.jobs_done ?? 0) + 1, p.jobs_total)} of ${p.jobs_total}` : ''}`;
  if (typeof p?.requests === 'number') return `${p.requests.toLocaleString()}${p.total ? ` / ${p.total.toLocaleString()}` : ''} requests`;
  return job.status === 'initializing' ? 'Starting' : 'Running';
}

/** What was scanned, short enough for a label: a project folder's own name instead of its whole path. */
export function targetName(scan: Pick<Scan, 'target' | 'requested_target'>): string {
  const full = scan.requested_target || scan.target;
  return /^([a-z]:)?\/[^/]/i.test(full) ? full.slice(full.lastIndexOf('/') + 1) : full;
}

export function pipelineFor(
  scan: Scan,
  findings: Finding[] | undefined,
  remediations: Remediation[] | undefined,
  scanners?: ScannerInfo[],
): Stage[] {
  const finished = !['pending', 'running'].includes(scan.status);
  const stages: Stage[] = [{ id: 'target', label: 'Target', detail: targetName(scan), state: 'done' }];

  for (const name of enginesFor(scan.jobs)) {
    const job = scan.jobs?.find((j) => j.scanner === name);
    if (job) {
      stages.push({ id: name, label: name === 'zap' ? 'ZAP' : name === 'nmap' ? 'Recon · nmap' : name[0].toUpperCase() + name.slice(1), detail: jobDetail(job), state: jobState(job.status), percent: jobPercent(job), job });
      continue;
    }
    const info = scanners?.find((s) => s.name === name);
    const missing = info && !info.available;
    stages.push({
      id: name,
      label: name === 'zap' ? 'ZAP' : name === 'nmap' ? 'Recon · nmap' : name[0].toUpperCase() + name.slice(1),
      detail: missing ? 'Not available on this machine' : `${SCANNER_ROLE[name]} · not selected`,
      state: missing ? 'unavailable' : 'skipped',
    });
  }

  const own = findings?.filter((f) => f.scan_id === scan.id);
  const total = own?.length ?? 0;
  const noFindings = finished && own !== undefined && total === 0;

  // AI analysis: how many of this scan's findings NIM has actually analysed.
  const analysed = own?.filter((f) => f.has_ai_analysis).length ?? 0;
  stages.push({
    id: 'analysis',
    label: 'AI analysis',
    detail: noFindings ? 'Nothing to analyse' : !finished ? 'After the scan' : `${analysed} of ${total} analysed`,
    state: noFindings ? 'skipped' : !finished || own === undefined ? 'waiting' : analysed === 0 ? 'waiting' : analysed === total ? 'done' : 'partial',
  });

  // Prioritization is computed for every finding as soon as it exists.
  stages.push({
    id: 'prioritization',
    label: 'Prioritization',
    detail: noFindings ? 'Nothing to rank' : !finished ? 'After the scan' : `${total} ranked`,
    state: noFindings ? 'skipped' : finished && own !== undefined ? 'done' : 'waiting',
  });

  const ids = new Set(own?.map((f) => f.id));
  const plans = (remediations ?? []).filter((r) => ids.has(r.finding_id) && r.status !== 'rejected');
  const approved = plans.filter((r) => r.status !== 'proposed').length;
  stages.push({
    id: 'remediation',
    label: 'Remediation',
    detail: noFindings ? 'Nothing to fix' : plans.length ? `${plans.length} plan${plans.length === 1 ? '' : 's'} · ${approved} approved` : 'No plans yet',
    state: noFindings ? 'skipped' : plans.length === 0 ? 'waiting' : approved === plans.length ? 'done' : 'partial',
  });

  const retested = own?.filter((f) => ['FIXED', 'STILL_DETECTED', 'VERIFY_FAILED'].includes(f.verify_status)) ?? [];
  const verifying = own?.some((f) => f.verify_status === 'VERIFYING');
  const fixed = retested.filter((f) => f.verify_status === 'FIXED').length;
  stages.push({
    id: 'verification',
    label: 'Verification',
    detail: noFindings ? 'Nothing to verify' : verifying ? 'Re-testing' : retested.length ? `${fixed} of ${retested.length} re-tests fixed` : 'No re-tests yet',
    state: noFindings ? 'skipped' : verifying ? 'active' : retested.length === 0 ? 'waiting' : fixed === retested.length ? 'done' : 'partial',
  });

  return stages;
}

/** Overall scan progress from real job states: finished jobs count fully, running ones by their own percent. */
export function scanPercent(scan: Scan): number | null {
  const jobs = scan.jobs ?? [];
  if (!jobs.length) return null;
  let sum = 0;
  for (const j of jobs) {
    const state = jobState(j.status);
    if (state === 'done' || state === 'failed' || state === 'cancelled') sum += 100;
    else sum += jobPercent(j) ?? 0;
  }
  return Math.round(sum / jobs.length);
}

/* ── the nine-step strip of the approved Scanning reference ───────────── */

export interface Step {
  id: 'recon' | 'scan' | 'normalize' | 'analysis' | 'cvss' | 'prioritize' | 'remediate' | 'verify' | 'report';
  label: string;
  detail: string;
  state: StageState;
}

/**
 * Recon → Scan → Normalize → AI analysis → CVSS → Prioritize → Remediate →
 * Verify → Report, for one or more scans of the same run. Each state comes
 * from job records and what has happened to the scans' findings; a step that
 * has no record yet is 'waiting'. Report stays waiting: reports are generated
 * on demand and are not tied to a scan record.
 */
export function pipelineSteps(scans: Scan[], findings: Finding[] | undefined, remediations: Remediation[] | undefined): Step[] {
  const jobs = scans.flatMap((s) => s.jobs ?? []);
  const nmap = jobs.filter((j) => j.scanner === 'nmap');
  const engines = jobs.filter((j) => j.scanner !== 'nmap');
  const finished = scans.length > 0 && scans.every((s) => !['pending', 'running'].includes(s.status));
  const ids = new Set(scans.map((s) => s.id));
  const own = (findings ?? []).filter((f) => ids.has(f.scan_id));
  const total = own.length;

  const combine = (list: ScanJob[]): StageState => {
    if (!list.length) return 'skipped';
    const states = list.map((j) => jobState(j.status));
    if (states.some((s) => s === 'active')) return 'active';
    if (states.every((s) => s === 'done')) return 'done';
    if (states.every((s) => s === 'waiting')) return 'waiting';
    if (states.some((s) => s === 'failed')) return 'failed';
    return 'partial';
  };
  const running = new Set(engines.filter((j) => jobState(j.status) === 'active').map((j) => j.scanner)).size;
  const engineCount = new Set(engines.map((j) => j.scanner)).size;

  const after = (state: StageState, detail: string): { state: StageState; detail: string } => (finished ? { state, detail } : { state: 'waiting', detail: 'After the scan' });
  const scored = own.filter((f) => f.cvss_score !== null || f.ai_cvss_score !== null).length;
  const analysed = own.filter((f) => f.has_ai_analysis).length;
  const fIds = new Set(own.map((f) => f.id));
  const plans = (remediations ?? []).filter((r) => fIds.has(r.finding_id) && r.status !== 'rejected');
  const retested = own.filter((f) => ['FIXED', 'STILL_DETECTED', 'VERIFY_FAILED'].includes(f.verify_status));

  return [
    { id: 'recon', label: 'Recon', detail: nmap.length ? jobDetail(nmap[0]) : 'nmap not selected', state: combine(nmap) },
    { id: 'scan', label: 'Scan', detail: engines.length ? `${running} of ${engineCount} engines running` : 'No engines selected', state: combine(engines) },
    { id: 'normalize', label: 'Normalize', ...after('done', `${total} findings`) },
    { id: 'analysis', label: 'AI analysis', ...after(total === 0 ? 'skipped' : analysed === total ? 'done' : analysed ? 'partial' : 'waiting', `${analysed} of ${total} analysed`) },
    { id: 'cvss', label: 'CVSS', ...after(total === 0 ? 'skipped' : scored === total ? 'done' : 'partial', `${scored} of ${total} scored`) },
    { id: 'prioritize', label: 'Prioritize', ...after(total === 0 ? 'skipped' : 'done', `${total} ranked`) },
    { id: 'remediate', label: 'Remediate', state: plans.length ? 'partial' : 'waiting', detail: plans.length ? `${plans.length} plans` : 'No plans yet' },
    { id: 'verify', label: 'Verify', state: retested.length ? 'partial' : 'waiting', detail: retested.length ? `${retested.length} re-tested` : 'No re-tests yet' },
    { id: 'report', label: 'Report', state: 'waiting', detail: 'Generated on demand' },
  ];
}

/** 1-based index of the first step that is not finished; the "Stage N of 9" readout. */
export function currentStep(steps: Step[]): number {
  const i = steps.findIndex((s) => s.state !== 'done' && s.state !== 'skipped');
  return i === -1 ? steps.length : i + 1;
}
