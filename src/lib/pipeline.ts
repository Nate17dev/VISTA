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

export const SCANNER_ORDER: ScannerName[] = ['nmap', 'nuclei', 'nikto', 'zap'];

const SCANNER_ROLE: Record<ScannerName, string> = {
  nmap: 'Ports and services',
  nuclei: 'Known vulnerabilities',
  nikto: 'Web server checks',
  zap: 'Web application scan',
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

export function pipelineFor(
  scan: Scan,
  findings: Finding[] | undefined,
  remediations: Remediation[] | undefined,
  scanners?: ScannerInfo[],
): Stage[] {
  const finished = !['pending', 'running'].includes(scan.status);
  const stages: Stage[] = [{ id: 'target', label: 'Target', detail: scan.requested_target || scan.target, state: 'done' }];

  for (const name of SCANNER_ORDER) {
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
