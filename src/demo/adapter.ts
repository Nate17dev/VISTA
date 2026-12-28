import { ApiError } from '@/lib/api';
import type { HttpMethod } from '@/lib/bridge';
import type { ActivityEvent, Asset, CoverageArea, CoverageCounts, CoverageReport, CoverageState, Finding, Progress, Remediation, Scan, ScannerName, ScanJob, ScanStatus, Summary } from '@/lib/types';
import { MOCK_RECON_RANGES, MOCK_RECON_SWEEPS, MOCK_RECON_VIEWS } from './mock/recon';
import { demoScanSchedules } from './mock/schedules';
import { DEMO_ASSETS, DEMO_FINDINGS, DEMO_REMEDIATIONS, DEMO_RUNNING_FINDINGS, DEMO_SCANS } from './reference';

/* ────────────────────────────────────────────────────────────────────
 * Demo transport: the bundled sample workspace, reshaped into exactly what
 * the backend returns so every screen runs the same code in both modes.
 *
 * It is only used when the operator explicitly opens the sample workspace
 * (never as an automatic fallback), and a banner stays visible while it is.
 * It is read-only. Scanning, verification, report generation and every AI
 * feature need the real backend, and say so - there is no simulated AI.
 * ──────────────────────────────────────────────────────────────────── */

// The demo workspace the approved UI references were drawn from (src/demo/reference.ts).
const assets: Asset[] = DEMO_ASSETS;
const findings: Finding[] = [...DEMO_FINDINGS, ...DEMO_RUNNING_FINDINGS];
const remediations: Remediation[] = DEMO_REMEDIATIONS;

/** A scan's jobs, synthesized only for the sample workspace: one per scanner
 * it actually used, with status/progress derived from the scan's own real
 * (sample) status - never fabricated independently of it. */
function jobsFor(scanId: string, status: ScanStatus, scanners: ScannerName[], own: Finding[]): ScanJob[] {
  return scanners.map((scanner, i): ScanJob => {
    const jobId = `${scanId}-${scanner}`;
    const findingsCount = own.filter((f) => f.job_id === jobId).length;
    // Only the first job is "in progress" for a running scan; the rest already finished.
    const jobStatus = status === 'running' && i === 0 ? 'running' : status === 'pending' ? 'queued' : status === 'failed' && i === 0 ? 'failed' : status === 'cancelled' ? 'cancelled' : 'completed';
    return {
      id: jobId,
      scan_id: scanId,
      scanner,
      status: jobStatus,
      target: '',
      config: {},
      created_at: null,
      started_at: null,
      finished_at: jobStatus === 'completed' ? null : null,
      duration_seconds: null,
      exit_code: jobStatus === 'failed' ? 1 : null,
      error: jobStatus === 'failed' ? 'Sample data: scanner exited before completing' : null,
      stderr_tail: null,
      scanner_version: null,
      findings_count: findingsCount,
      output_bytes: 0,
      output_truncated: false,
      parser: null,
      parse_notes: null,
      requested_by: 'sample',
      progress: jobStatus === 'running' ? { percent: 45 } : null,
      warning: null,
    };
  });
}

const scans: Scan[] = DEMO_SCANS.map((s) => (s.jobs?.length ? s : { ...s, jobs: jobsFor(s.id, s.status, s.scanners, findings.filter((f) => f.scan_id === s.id)) }));

const activity: ActivityEvent[] = scans
  .flatMap((s): ActivityEvent[] => {
    const started: ActivityEvent = {
      id: `${s.id}-start`,
      ts: s.started_at,
      kind: 'scan',
      action: 'started',
      level: 'info',
      message: `Scan of ${s.target} started`,
      ref_type: 'scan',
      ref_id: s.id,
      actor: 'demo',
    };
    if (!s.finished_at) return [started];
    const failed = s.status === 'failed';
    return [
      started,
      {
        id: `${s.id}-end`,
        ts: s.finished_at,
        kind: 'scan',
        action: s.status,
        level: failed ? 'error' : s.status === 'cancelled' ? 'warning' : 'info',
        message: failed
          ? `Scan of ${s.target} failed`
          : `Scan of ${s.target} ${s.status}${s.status === 'completed' ? `: ${s.finding_count} findings` : ''}`,
        ref_type: 'scan',
        ref_id: s.id,
        actor: null,
      },
    ];
  })
  .concat(demoWorkflowEvents())
  .sort((a, b) => (b.ts ?? '').localeCompare(a.ts ?? ''));

/** Remediation, verification and report events, shaped exactly as the backend's audit log records them. */
function demoWorkflowEvents(): ActivityEvent[] {
  const out: ActivityEvent[] = [];
  const ev = (id: string, ts: string | null, kind: ActivityEvent['kind'], action: string, message: string, ref_type: string, ref_id: string, actor: string | null, level: ActivityEvent['level'] = 'info'): void => {
    if (ts) out.push({ id, ts, kind, action, level, message, ref_type, ref_id, actor });
  };
  for (const r of remediations) {
    ev(`${r.id}-proposed`, r.created_at, 'remediation', 'proposed', `Remediation plan proposed for ${r.finding_title} (sample plan, not AI)`, 'remediation', r.id, 'Neo');
    ev(`${r.id}-approved`, r.approved_at, 'remediation', 'approved', `Remediation for ${r.finding_title} approved`, 'remediation', r.id, r.approved_by);
    ev(`${r.id}-applied`, r.applied_at, 'remediation', 'applied', `Remediation for ${r.finding_title} marked applied`, 'remediation', r.id, r.applied_by);
  }
  for (const f of findings.filter((x) => x.verify_status === 'VERIFY_FAILED')) {
    const plan = remediations.find((r) => r.finding_id === f.id);
    const after = plan?.applied_at ? new Date(new Date(plan.applied_at).getTime() + 20 * 60_000).toISOString() : null;
    ev(`${f.id}-verify-start`, after, 'verification', 'started', `Re-testing ${f.title} on ${f.target}`, 'finding', f.id, 'Neo');
    ev(`${f.id}-verify-failed`, after ? new Date(new Date(after).getTime() + 3 * 60_000).toISOString() : null, 'verification', 'verify_failed', `${f.title} on ${f.target}: re-test could not confirm the fix`, 'finding', f.id, null, 'error');
  }
  const reported = scans.find((s) => s.id === 'SC-0121');
  if (reported?.finished_at) {
    ev('report-SC-0121', new Date(new Date(reported.finished_at).getTime() + 40 * 60_000).toISOString(), 'report', 'generated', `PDF report generated for ${reported.target}`, 'scan', reported.id, null);
  }
  return out;
}

const DEMO_AREAS: [string, string, ScannerName][] = [
  ['services', 'Open ports and services', 'nmap'],
  ['vulnerabilities', 'Known vulnerabilities', 'nuclei'],
  ['web_server', 'Web server setup', 'nikto'],
  ['web_app', 'Web application', 'zap'],
  ['encryption', 'Encryption (TLS)', 'testssl'],
];

/** Which sample scans covered what. Simpler than the backend's rules, which
 * need options and warnings the sample scans do not have. */
function demoCoverage(list: Scan[]): { areas: CoverageArea[]; counts: CoverageCounts } {
  const areas = DEMO_AREAS.map(([id, label, scanner]): CoverageArea => {
    const scan = list.find((s) => s.jobs?.some((j) => j.scanner === scanner && j.status === 'completed'));
    return {
      id,
      label,
      scanner,
      state: scan ? 'checked' : 'not_checked',
      gaps: scan ? [] : [{ text: 'No sample scan has looked at this.', detail: null }],
      notes: [],
      checked_at: scan?.finished_at ?? null,
      scan_id: scan?.id ?? null,
      fix: null,
    };
  });
  const count = (state: CoverageState): number => areas.filter((a) => a.state === state).length;
  return {
    areas,
    counts: { checked: count('checked'), partial: 0, outdated: 0, not_checked: count('not_checked'), unknown: 0, not_applicable: 0, total: areas.length },
  };
}

const notFound = (): never => {
  throw new ApiError(404, 'not found');
};

const aiUnavailable = (): never => {
  throw new ApiError(503, 'AI analysis needs the VISTA backend with an NVIDIA API key. Demo data has no AI.', 'demo', true);
};

export function demoRequest(method: HttpMethod, path: string, _body?: unknown): unknown {
  const [route, query = ''] = path.split('?');
  const params = new URLSearchParams(query);
  let m: RegExpExecArray | null;

  if (method === 'GET') {
    if (route === '/api/dashboard/summary') {
      const scored = scans.filter((s) => s.core_score !== null);
      const summary: Summary = {
        engines_online: 0,
        engines_total: 0,
        average_core_score: scored.length ? Math.round(scored.reduce((n, s) => n + (s.core_score ?? 0), 0) / scored.length) : null,
        total_scans: scans.length,
      };
      return summary;
    }
    if (route === '/api/tools/health') return [];
    // There is no machine behind sample data: no scanners, settings or logs to report.
    if (route === '/api/scanners') return { checked_at: null, scanners: [] };
    if (/^\/api\/(scanners\/|settings\/|system\/|ops\/)/.test(route)) {
      throw new ApiError(503, 'Scanner, settings and system details come from the VISTA backend. Sample data has none.', 'demo');
    }
    if (route === '/api/progress') {
      const limits = { critical: 7, high: 30, medium: 90, low: 180 };
      const empty: Progress = { weeks: 12, summary: 'Progress is worked out from your own scans.', points: [], change: null, targets: [], fix_times: [], limits, totals: { open: 0, accepted: 0, overdue: 0, found: 0, fixed: 0, first_seen: 0 }, overdue: [], returned: [] };
      return empty;
    }
    if (route === '/api/threats') return { auto_update: false, lists: [], threats: [] };
    if (route === '/api/assets') return assets;
    if (route === '/api/scans') return scans;
    if (route === '/api/coverage') {
      const report: CoverageReport = {
        max_age_days: 30,
        assets: assets.map((a) => ({
          asset: { id: a.id, name: a.name, host: a.host, kind: a.kind ?? 'host', environment: a.environment, authorized: a.authorized },
          ...demoCoverage(scans.filter((s) => s.asset_id === a.id)),
        })),
      };
      return report;
    }
    if ((m = /^\/api\/scans\/([^/]+)\/coverage$/.exec(route))) return demoCoverage(scans.filter((s) => s.id === m![1]));
    if (route === '/api/scans/schedules') return demoScanSchedules(assets);
    if ((m = /^\/api\/scans\/([^/]+)$/.exec(route))) return scans.find((s) => s.id === m![1]) ?? notFound();
    if ((m = /^\/api\/scans\/([^/]+)\/findings$/.exec(route))) return findings.filter((f) => f.scan_id === m![1]);
    if (route === '/api/findings') {
      const wanted = params.get('severity')?.split(',');
      return wanted ? findings.filter((f) => wanted.includes(f.severity)) : findings;
    }
    if ((m = /^\/api\/findings\/([^/]+)$/.exec(route))) return findings.find((f) => f.id === m![1]) ?? notFound();
    if ((m = /^\/api\/findings\/([^/]+)\/remediation$/.exec(route))) return remediations.find((r) => r.finding_id === m![1]) ?? notFound();
    if (/^\/api\/findings\/[^/]+\/analysis$/.test(route)) return notFound();
    if (route === '/api/remediations') return remediations;
    if ((m = /^\/api\/remediations\/([^/]+)$/.exec(route))) return remediations.find((r) => r.id === m![1]) ?? notFound();
    if (route === '/api/activity') {
      const kind = params.get('kind');
      return activity.filter((e) => !kind || e.kind === kind).slice(0, Number(params.get('limit') ?? 200));
    }
    if (route === '/api/ai/config') return aiUnavailable();
    // Sample data contains no analysed PDFs.
    if (route === '/api/pdf/analyses') return { items: [], total: 0, page: 1, per_page: 100 };
    if (/^\/api\/pdf\/analyses\/[^/]+$/.test(route)) return notFound();
    if (route === '/api/recon/ranges') return MOCK_RECON_RANGES;
    // The demo workspace has no schedules (it writes no files).
    if (route === '/api/reports/schedules') return { schedules: [], scheduler: { running: false, last_pass: null, last_error: null } };
    if ((m = /^\/api\/recon\/ranges\/([^/]+)$/.exec(route))) return MOCK_RECON_VIEWS[m[1]] ?? notFound();
    if ((m = /^\/api\/recon\/ranges\/([^/]+)\/sweeps$/.exec(route))) return MOCK_RECON_SWEEPS[m[1]] ?? notFound();
  }

  if (/^\/api\/(ai\/|findings\/[^/]+\/(analysis|remediation))/.test(route)) return aiUnavailable();
  throw new ApiError(503, 'Demo data is read-only. Open VISTA with its backend running to make changes.', 'demo');
}

export const demoCounts = { assets: assets.length, scans: scans.length, findings: findings.length };
