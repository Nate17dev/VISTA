import { MOCK_FINDINGS } from './mock/findings';
import { MOCK_ASSETS } from './mock/assets';
import { MOCK_SCANS } from './mock/scans';
import { MOCK_REMEDIATIONS, MOCK_VERIFICATIONS } from './mock/remediation';
import { MOCK_AI_ANALYSES } from './mock/ai';
import { ENDPOINTS, resolve } from './http';
import type { Severity } from '@/types';

/* ────────────────────────────────────────────────────────────────────
 * Derived insights.
 *
 * Every card below is computed from the records actually in the
 * workspace — counts, concentration, correlation, throughput. Nothing
 * here is a written-in headline: if the data changes, the insight changes
 * or disappears. That matters, because an insight panel that cannot be
 * wrong is decoration rather than analysis.
 * ──────────────────────────────────────────────────────────────────── */

export type InsightTone = 'critical' | 'warning' | 'positive' | 'neutral';

export interface Insight {
  id: string;
  tone: InsightTone;
  /** The headline figure, when the insight has one. */
  metric?: string;
  title: string;
  body: string;
  action?: { label: string; to: string };
  /** What the number was derived from, so it can be checked. */
  basis: string;
}

const OPEN = (): typeof MOCK_FINDINGS => MOCK_FINDINGS.filter((f) => !['resolved', 'false-positive'].includes(f.status));

const WEIGHT: Record<Severity, number> = { critical: 100, high: 20, medium: 5, low: 1, info: 0 };

/** Remediation target for critical findings, in hours. */
export const MTTR_TARGET_HOURS = 72;

/**
 * Mean time to remediate, measured: detection timestamp to the moment the fix
 * went live, across every remediation that records both. The dashboard KPI and
 * the throughput insight both read this, so they cannot disagree.
 */
export function meanTimeToRemediate(): { hours: number; samples: number } | null {
  const spans: number[] = [];
  for (const rem of MOCK_REMEDIATIONS) {
    if (!rem.appliedAt) continue;
    const finding = MOCK_FINDINGS.find((f) => f.id === rem.findingId);
    if (!finding) continue;
    const hours = (new Date(rem.appliedAt).getTime() - new Date(finding.detectedAt).getTime()) / 3_600_000;
    if (hours > 0) spans.push(hours);
  }
  if (!spans.length) return null;
  return { hours: Math.round(spans.reduce((a, b) => a + b, 0) / spans.length), samples: spans.length };
}

export function buildInsights(): Insight[] {
  const open = OPEN();
  const insights: Insight[] = [];

  /* ── Where the risk actually sits ─────────────────────────────────── */
  const byAsset = new Map<string, { name: string; score: number; critical: number; count: number }>();
  for (const f of open) {
    const row = byAsset.get(f.assetId) ?? { name: f.assetName, score: 0, critical: 0, count: 0 };
    row.score += WEIGHT[f.severity];
    row.count += 1;
    if (f.severity === 'critical') row.critical += 1;
    byAsset.set(f.assetId, row);
  }
  const ranked = [...byAsset.entries()].sort((a, b) => b[1].score - a[1].score);
  const totalScore = ranked.reduce((sum, [, r]) => sum + r.score, 0) || 1;

  if (ranked.length >= 2) {
    const [topId, top] = ranked[0];
    const share = Math.round((top.score / totalScore) * 100);
    const topTwoShare = Math.round(((top.score + ranked[1][1].score) / totalScore) * 100);
    insights.push({
      id: 'concentration',
      tone: share >= 35 ? 'warning' : 'neutral',
      metric: `${topTwoShare}%`,
      title: 'Risk is concentrated, not spread',
      body: `${topTwoShare}% of weighted open risk sits on two assets — ${top.name} and ${ranked[1][1].name}. That is two owning teams to talk to, not ${byAsset.size}.`,
      action: { label: `Open ${top.name}`, to: `/assets/${topId}` },
      basis: `Severity-weighted across ${open.length} open findings on ${byAsset.size} assets`,
    });
  }

  /* ── Findings that are really one chain ───────────────────────────── */
  const chains = new Map<string, Set<string>>();
  for (const analysis of MOCK_AI_ANALYSES) {
    const self = MOCK_FINDINGS.find((f) => f.id === analysis.findingId);
    if (!self || analysis.relatedFindingIds.length === 0) continue;
    const group = new Set<string>([analysis.findingId, ...analysis.relatedFindingIds]);
    const assets = new Set(
      [...group].map((id) => MOCK_FINDINGS.find((f) => f.id === id)?.assetId).filter((v): v is string => Boolean(v)),
    );
    // Only interesting when the whole group lands on one asset.
    if (assets.size === 1 && group.size >= 3) chains.set([...assets][0], group);
  }
  // Rank by the severity weight of the chain, so the one worth acting on wins
  // rather than whichever the engine happened to draft first.
  const chain = [...chains.entries()]
    .map(([assetId, group]) => ({
      assetId,
      group,
      weight: [...group].reduce((sum, id) => {
        const f = MOCK_FINDINGS.find((x) => x.id === id);
        return sum + (f ? WEIGHT[f.severity] : 0);
      }, 0),
    }))
    .sort((a, b) => b.weight - a.weight)[0];

  if (chain) {
    const asset = MOCK_ASSETS.find((a) => a.id === chain.assetId);
    const worst = [...chain.group]
      .map((id) => MOCK_FINDINGS.find((f) => f.id === id))
      .filter((f): f is (typeof MOCK_FINDINGS)[number] => Boolean(f))
      .sort((a, b) => b.cvss - a.cvss)[0];
    insights.push({
      id: 'chain',
      tone: 'critical',
      metric: String(chain.group.size),
      title: `${chain.group.size} findings describing one path`,
      body: `${asset?.name ?? 'One asset'} carries ${chain.group.size} correlated findings, led by ${worst?.reference ?? 'the highest-severity one'}. Fixed individually each drops a severity band; fixed together they close the path.`,
      action: { label: 'Review the correlation', to: '/ai' },
      basis: 'Correlation drafted during the AI phase — validate before acting',
    });
  }

  /* ── Verification debt ────────────────────────────────────────────── */
  const applied = MOCK_REMEDIATIONS.filter((r) => r.status === 'verification-required' || r.status === 'applied').length;
  const pendingVerification = MOCK_VERIFICATIONS.filter((v) => v.result === 'pending').length;
  if (applied > 0) {
    insights.push({
      id: 'verification-debt',
      tone: applied >= 3 ? 'warning' : 'neutral',
      metric: String(applied),
      title: 'Fixes applied but not yet proven',
      body: `${applied} remediation${applied === 1 ? ' is' : 's are'} live with ${pendingVerification} re-scan${pendingVerification === 1 ? '' : 's'} still queued. Until verification runs, the posture score cannot reflect work that has probably already landed.`,
      action: { label: 'Open verification', to: '/verification' },
      basis: 'Remediation status against verification records',
    });
  }

  /* ── A fix that did not fully hold ────────────────────────────────── */
  const partial = MOCK_VERIFICATIONS.find((v) => v.result === 'partially-resolved' || v.result === 'verification-failed');
  if (partial) {
    insights.push({
      id: 'partial',
      tone: 'warning',
      title: partial.result === 'partially-resolved' ? 'One fix only went half way' : 'A verification could not complete',
      body:
        partial.result === 'partially-resolved'
          ? `${partial.findingTitle} came back partially resolved on ${partial.assetName}. The finding is still open at a lower severity.`
          : `Verification for ${partial.findingTitle} aborted before it could conclude. That is a process failure, not evidence the fix works.`,
      action: { label: 'See the evidence', to: '/verification' },
      basis: `Re-scan result recorded against ${partial.assetName}`,
    });
  }

  /* ── Coverage gaps ────────────────────────────────────────────────── */
  const unauthorized = MOCK_ASSETS.filter((a) => !a.authorized);
  const never = MOCK_ASSETS.filter((a) => a.authorized && !a.lastScanAt);
  const stale = MOCK_ASSETS.filter(
    (a) => a.authorized && a.lastScanAt && Date.now() - new Date(a.lastScanAt).getTime() > 5 * 86_400_000,
  );
  if (unauthorized.length || never.length || stale.length) {
    const parts: string[] = [];
    if (unauthorized.length) parts.push(`${unauthorized.length} awaiting authorization`);
    if (never.length) parts.push(`${never.length} never scanned`);
    if (stale.length) parts.push(`${stale.length} not scanned in five days`);
    insights.push({
      id: 'coverage',
      tone: unauthorized.length ? 'warning' : 'neutral',
      metric: String(unauthorized.length + never.length + stale.length),
      title: 'Coverage gaps in the inventory',
      body: `${parts.join(', ')}. An asset with no recent scan is not evidence of a clean asset.`,
      action: { label: 'Open the inventory', to: '/targets' },
      basis: `Across ${MOCK_ASSETS.length} registered assets`,
    });
  }

  /* ── Throughput, measured rather than asserted ────────────────────── */
  const resolved = MOCK_FINDINGS.filter((f) => f.status === 'resolved').length;
  const measured = meanTimeToRemediate();
  if (measured) {
    const { hours: mttr, samples } = measured;
    const target = MTTR_TARGET_HOURS;
    insights.push({
      id: 'throughput',
      tone: mttr <= target ? 'positive' : 'warning',
      metric: `${mttr}h`,
      title: mttr <= target ? 'Remediation is keeping up with intake' : 'Remediation is running behind the target',
      body: `Mean time to remediate is ${mttr} hours across ${samples} applied fix${samples === 1 ? '' : 'es'}, against a ${target}-hour target for critical findings${resolved ? `, with ${resolved} finding${resolved === 1 ? '' : 's'} closed out` : ''}.`,
      action: { label: 'Generate the summary', to: '/reports' },
      basis: `Detection timestamp to applied timestamp, over ${samples} remediation${samples === 1 ? '' : 's'}`,
    });
  }

  /* ── Scan reliability ─────────────────────────────────────────────── */
  const failed = MOCK_SCANS.filter((s) => s.status === 'failed').length;
  if (failed > 0) {
    insights.push({
      id: 'scan-reliability',
      tone: 'neutral',
      metric: String(failed),
      title: 'A scheduled scan is failing',
      body: `${failed} scan${failed === 1 ? '' : 's'} ended in failure rather than completion. A failed scan leaves a coverage gap that looks identical to a clean result on the dashboard.`,
      action: { label: 'Open scan history', to: '/scans' },
      basis: `Across ${MOCK_SCANS.length} recorded scans`,
    });
  }

  return insights;
}

export const insights = () => resolve(ENDPOINTS.ai.summary, () => buildInsights());

/* ────────────────────────────────────────────────────────────────────
 * AI activity — what the analysis engine itself has been doing.
 * Drawn from scan phases, correlation records and verification results.
 * ──────────────────────────────────────────────────────────────────── */

export interface AiActivityEntry {
  id: string;
  ts: string;
  label: string;
  detail: string;
  tone: InsightTone;
  to?: string;
}

export function buildAiActivity(limit = 8): AiActivityEntry[] {
  const entries: AiActivityEntry[] = [];

  for (const analysis of MOCK_AI_ANALYSES) {
    const finding = MOCK_FINDINGS.find((f) => f.id === analysis.findingId);
    if (!finding) continue;
    entries.push({
      id: `ai-${analysis.findingId}`,
      ts: analysis.generatedAt,
      label: 'Analyzed finding',
      detail: `${finding.reference} · ${Math.round(analysis.confidence * 100)}% confidence`,
      tone: finding.severity === 'critical' ? 'critical' : 'neutral',
      to: `/vulnerabilities/${finding.id}`,
    });
  }

  for (const scan of MOCK_SCANS.filter((s) => s.status === 'completed')) {
    const found = Object.values(scan.findingCounts).reduce((a, b) => a + b, 0);
    entries.push({
      id: `scan-${scan.id}`,
      ts: scan.completedAt ?? scan.startedAt,
      label: 'Correlated scan output',
      detail: `${scan.reference} · ${found} findings normalised`,
      tone: scan.findingCounts.critical > 0 ? 'warning' : 'neutral',
      to: `/scans/${scan.id}`,
    });
  }

  for (const rem of MOCK_REMEDIATIONS.filter((r) => r.generatedByAI)) {
    entries.push({
      id: `rem-${rem.id}`,
      ts: rem.createdAt,
      label: 'Drafted remediation',
      detail: `${rem.id.toUpperCase()} · ${rem.impact} impact`,
      tone: rem.impact === 'high' ? 'warning' : 'neutral',
      to: `/remediation/${rem.id}`,
    });
  }

  for (const ver of MOCK_VERIFICATIONS.filter((v) => v.completedAt)) {
    entries.push({
      id: `ver-${ver.id}`,
      ts: ver.completedAt as string,
      label: 'Recorded verification',
      detail: ver.result.replace('-', ' '),
      tone: ver.result === 'fixed' ? 'positive' : ver.result === 'partially-resolved' ? 'warning' : 'critical',
      to: '/verification',
    });
  }

  return entries.sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime()).slice(0, limit);
}

export const aiActivity = () => resolve(ENDPOINTS.activity.list, () => buildAiActivity());
