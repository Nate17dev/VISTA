import type { DashboardSnapshot, FeedEvent, Severity } from '@/types';
import { MOCK_ASSETS } from './mock/assets';
import { MOCK_FINDINGS } from './mock/findings';
import { MOCK_SCANS } from './mock/scans';
import { dayRange, minutesAgo, hoursAgo } from './mock/time';
import { resolve } from './http';
import { meanTimeToRemediate } from './insights.service';

const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low', 'info'];

function counts(): Record<Severity, number> {
  const open = MOCK_FINDINGS.filter((f) => !['resolved', 'false-positive'].includes(f.status));
  return SEVERITIES.reduce(
    (acc, s) => ({ ...acc, [s]: open.filter((f) => f.severity === s).length }),
    {} as Record<Severity, number>,
  );
}

const TREND_SEED: [number, number, number, number][] = [
  [2, 5, 7, 5],
  [2, 5, 8, 5],
  [3, 6, 8, 6],
  [3, 6, 7, 6],
  [2, 7, 9, 6],
  [2, 7, 9, 7],
  [3, 7, 8, 7],
  [4, 8, 9, 7],
  [4, 8, 10, 8],
  [3, 8, 9, 8],
  [4, 9, 9, 7],
  [4, 8, 8, 7],
  [3, 8, 9, 6],
  [4, 8, 9, 6],
];

const SCAN_ACTIVITY_SEED: [number, number][] = [
  [3, 4],
  [2, 1],
  [5, 9],
  [4, 6],
  [2, 3],
  [6, 11],
  [3, 5],
  [4, 7],
  [5, 8],
  [2, 2],
  [3, 6],
  [7, 12],
  [4, 5],
  [5, 9],
];

export const snapshot = () =>
  resolve('/api/dashboard', (): DashboardSnapshot => {
    const dates = dayRange(14);
    const severityCounts = counts();
    const open = MOCK_FINDINGS.filter((f) => !['resolved', 'false-positive'].includes(f.status));

    const feed: FeedEvent[] = [
      {
        id: 'fe-1',
        ts: minutesAgo(2),
        kind: 'scan',
        title: 'Scan started',
        detail: 'Deep scan VS-000124 · Customer Identity Service',
        href: '#/scans/scn-000124',
      },
      {
        id: 'fe-2',
        ts: minutesAgo(12),
        kind: 'ai',
        title: 'AI analysis completed',
        detail: 'Correlated 11 signals into 6 findings · draft requires validation',
        href: '#/ai',
      },
      {
        id: 'fe-3',
        ts: minutesAgo(38),
        kind: 'finding',
        title: 'New critical finding',
        detail: 'VF-1002 · Identity admin console exposed on 8080/tcp',
        severity: 'critical',
        href: '#/vulnerabilities/fnd-1002',
      },
      {
        id: 'fe-4',
        ts: hoursAgo(2),
        kind: 'finding',
        title: 'Finding triaged',
        detail: 'VF-1001 moved to in-remediation · assigned to Priya N.',
        severity: 'critical',
        href: '#/vulnerabilities/fnd-1001',
      },
      {
        id: 'fe-5',
        ts: hoursAgo(5),
        kind: 'scan',
        title: 'Scan completed',
        detail: 'VS-000122 · Payments Web Portal · 12 findings',
        href: '#/scans/scn-000122',
      },
      {
        id: 'fe-6',
        ts: hoursAgo(6),
        kind: 'report',
        title: 'Report generated',
        detail: 'Q3 Executive Security Summary · PDF',
        href: '#/reports',
      },
      {
        id: 'fe-7',
        ts: hoursAgo(9),
        kind: 'remediation',
        title: 'Remediation applied',
        detail: 'REM-2003 · Object storage list permissions',
        href: '#/remediation/rem-2003',
      },
      {
        id: 'fe-8',
        ts: hoursAgo(16),
        kind: 'verification',
        title: 'Remediation verified',
        detail: 'VER-3003 · partially resolved · one legacy MAC remains',
        href: '#/verification',
      },
      {
        id: 'fe-9',
        ts: hoursAgo(19),
        kind: 'scan',
        title: 'Scan completed',
        detail: 'VS-000119 · Core Banking API · 8 findings',
        href: '#/scans/scn-000119',
      },
      {
        id: 'fe-10',
        ts: hoursAgo(21),
        kind: 'system',
        title: 'Verification failed',
        detail: 'VER-3004 · staging returned 503 during the verification window',
        href: '#/verification',
      },
    ];

    return {
      greetingName: 'Security Engineer',
      posture: {
        score: 82,
        delta: 3,
        grade: 'B+',
        generatedAt: new Date().toISOString(),
        breakdown: [
          { label: 'Exposure surface', score: 74, weight: 0.3 },
          { label: 'Patch currency', score: 81, weight: 0.25 },
          { label: 'Remediation velocity', score: 92, weight: 0.2 },
          { label: 'Verification coverage', score: 68, weight: 0.15 },
          { label: 'Configuration hygiene', score: 88, weight: 0.1 },
        ],
      },
      severityCounts,
      severityDelta: { critical: 1, high: -2, medium: 0, low: -1, info: 0 },
      activeScans: MOCK_SCANS.filter((s) => s.status === 'running' || s.status === 'queued').length,
      assets: MOCK_ASSETS.length,
      openFindings: open.length,
      meanTimeToRemediateHours: meanTimeToRemediate()?.hours ?? 0,
      trend: TREND_SEED.map(([critical, high, medium, low], i) => ({ date: dates[i], critical, high, medium, low })),
      riskDistribution: SEVERITIES.filter((s) => s !== 'info').map((s) => ({
        name: s.charAt(0).toUpperCase() + s.slice(1),
        value: severityCounts[s],
        severity: s,
      })),
      scanActivity: SCAN_ACTIVITY_SEED.map(([scans, findings], i) => ({ date: dates[i], scans, findings })),
      recentFindings: [...MOCK_FINDINGS]
        .sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime())
        .slice(0, 7),
      feed,
    };
  });
