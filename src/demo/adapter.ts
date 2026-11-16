import { ApiError } from '@/lib/api';
import type { HttpMethod } from '@/lib/bridge';
import type { ActivityEvent, Asset, Finding, Scan, ScannerName, ScanStatus, Summary, VerifyStatus } from '@/lib/types';
import { MOCK_ASSETS } from './mock/assets';
import { MOCK_FINDINGS } from './mock/findings';
import { MOCK_SCANS } from './mock/scans';
import type { Finding as DemoFinding, Scan as DemoScan } from './types';

/* ────────────────────────────────────────────────────────────────────
 * Demo transport: the bundled sample workspace, reshaped into exactly what
 * the backend returns so every screen runs the same code in both modes.
 *
 * It is only used when the operator explicitly opens the sample workspace
 * (never as an automatic fallback), and a banner stays visible while it is.
 * It is read-only. Scanning, verification, report generation and every AI
 * feature need the real backend, and say so - there is no simulated AI.
 * ──────────────────────────────────────────────────────────────────── */

const SCAN_STATUS: Record<DemoScan['status'], ScanStatus> = {
  queued: 'pending',
  running: 'running',
  completed: 'completed',
  failed: 'failed',
  cancelled: 'cancelled',
};

const VERIFY: Record<DemoFinding['status'], VerifyStatus> = {
  open: 'UNVERIFIED',
  triaged: 'UNVERIFIED',
  'in-remediation': 'UNVERIFIED',
  'awaiting-verification': 'UNVERIFIED',
  resolved: 'FIXED',
  'accepted-risk': 'UNVERIFIED',
  'false-positive': 'UNVERIFIED',
};

const WEIGHT = { critical: 40, high: 25, medium: 10, low: 4, info: 1 } as const;

function portOf(location: string): number | null {
  const match = /:(\d{2,5})\b/.exec(location);
  return match ? Number(match[1]) : null;
}

const assets: Asset[] = MOCK_ASSETS.map((a) => ({
  id: a.id,
  host: a.host,
  name: a.name,
  environment: a.environment,
  authorized: a.authorized,
  authorization_ref: a.authorized ? `DEMO-${a.id.toUpperCase()}` : null,
  authorized_by: a.authorizedBy ?? null,
  authorized_at: a.authorizedAt ?? null,
  created_at: a.createdAt,
}));

const SCANNER_OF = (source: string): ScannerName => (['nuclei', 'nikto', 'nmap', 'zap'].includes(source) ? (source as ScannerName) : 'nuclei');

const findings: Finding[] = MOCK_FINDINGS.map((f) => ({
  id: f.id,
  scan_id: f.scanId,
  job_id: null,
  target: f.assetHost,
  title: f.title,
  severity: f.severity,
  port: portOf(f.location),
  service: null,
  scanner: SCANNER_OF(f.source),
  sources: [f.source],
  description: f.description,
  verify_status: VERIFY[f.status],
  detected_at: f.detectedAt,
  diagnosis: f.riskAnalysis,
  remediation: null,
  fingerprint: null,
  host: f.assetHost,
  ip: null,
  protocol: null,
  url: null,
  method: null,
  template_id: null,
  matcher_name: null,
  scanner_ref: null,
  cve_ids: f.cve ? [f.cve] : [],
  cwe_ids: f.cwe ? [f.cwe] : [],
  references: [],
  tags: [],
  cvss_score: f.cvss,
  cvss_vector: f.cvssVector || null,
  cvss_source: 'scanner',
  cvss_version: f.cvssVector ? '3.1' : null,
  cvss_verified: false,
  cvss_note: null,
  ai_cvss_score: null,
  ai_cvss_vector: null,
  environment: f.environment,
  has_ai_analysis: false,
}));

const scans: Scan[] = MOCK_SCANS.map((s) => {
  const own = findings.filter((f) => f.scan_id === s.id);
  const asset = MOCK_ASSETS.find((a) => a.id === s.assetId);
  const penalty = own.reduce((sum, f) => sum + WEIGHT[f.severity as keyof typeof WEIGHT], 0);
  const status = SCAN_STATUS[s.status];
  const scanners = [...new Set(own.map((f) => f.scanner ?? 'nuclei'))] as ScannerName[];
  return {
    id: s.id,
    asset_id: s.assetId,
    target: s.assetHost,
    requested_target: s.assetHost,
    status,
    stage: null,
    error: status === 'failed' ? 'Sample data: scanner exited before completing' : null,
    started_at: s.startedAt,
    finished_at: s.completedAt,
    duration_seconds: null,
    open_ports: asset?.ports.length ?? 0,
    core_score: status === 'completed' ? Math.max(0, 100 - penalty) : null,
    finding_count: own.length,
    scanners: scanners.length ? scanners : ['nmap', 'nuclei'],
    confirmed_by: 'sample',
    environment: asset?.environment ?? null,
    jobs: [],
  };
});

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
  .sort((a, b) => (b.ts ?? '').localeCompare(a.ts ?? ''));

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
    if (/^\/api\/(scanners\/|settings\/|system\/)/.test(route)) {
      throw new ApiError(503, 'Scanner, settings and system details come from the VISTA backend. Sample data has none.', 'demo');
    }
    if (route === '/api/assets') return assets;
    if (route === '/api/scans') return scans;
    if ((m = /^\/api\/scans\/([^/]+)$/.exec(route))) return scans.find((s) => s.id === m![1]) ?? notFound();
    if ((m = /^\/api\/scans\/([^/]+)\/findings$/.exec(route))) return findings.filter((f) => f.scan_id === m![1]);
    if (route === '/api/findings') {
      const wanted = params.get('severity')?.split(',');
      return wanted ? findings.filter((f) => wanted.includes(f.severity)) : findings;
    }
    if ((m = /^\/api\/findings\/([^/]+)$/.exec(route))) return findings.find((f) => f.id === m![1]) ?? notFound();
    if (/^\/api\/findings\/[^/]+\/(analysis|remediation)$/.test(route)) return notFound();
    if (route === '/api/remediations') return [];
    if (route === '/api/activity') {
      const kind = params.get('kind');
      return activity.filter((e) => !kind || e.kind === kind).slice(0, Number(params.get('limit') ?? 200));
    }
    if (route === '/api/ai/config') return aiUnavailable();
  }

  if (/^\/api\/(ai\/|findings\/[^/]+\/(analysis|remediation))/.test(route)) return aiUnavailable();
  throw new ApiError(503, 'Demo data is read-only. Open VISTA with its backend running to make changes.', 'demo');
}

export const demoCounts = { assets: assets.length, scans: scans.length, findings: findings.length };
