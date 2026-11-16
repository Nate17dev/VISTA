import { MOCK_ASSETS } from './mock/assets';
import { MOCK_SCANS } from './mock/scans';
import { MOCK_REMEDIATIONS, MOCK_VERIFICATIONS } from './mock/remediation';
import { MOCK_AI_ANALYSES } from './mock/ai';
import { snapshot as findingSnapshot } from './vulnerabilities.service';
import { ENDPOINTS, resolve } from './http';

/* ────────────────────────────────────────────────────────────────────
 * Notifications.
 *
 * Every item below is derived from a record in the workspace and carries
 * that record's own timestamp, so the tray reflects what actually happened
 * rather than a written-in list of plausible events. Triage a finding or
 * approve a remediation and the corresponding notification disappears —
 * which is the only way a notification count can be trusted.
 * ──────────────────────────────────────────────────────────────────── */

export type NotificationTone = 'bad' | 'warn' | 'accent' | 'neutral';

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  /** ISO timestamp of the underlying record. */
  ts: string;
  to: string;
  tone: NotificationTone;
}

const isOpen = (status: string): boolean => !['resolved', 'false-positive'].includes(status);

export function buildNotifications(limit = 8): AppNotification[] {
  const items: AppNotification[] = [];

  /* ── Untriaged critical and high findings ───────────────────────── */
  for (const finding of findingSnapshot()) {
    if (finding.status !== 'open') continue;
    if (finding.severity !== 'critical' && finding.severity !== 'high') continue;
    items.push({
      id: `n-find-${finding.id}`,
      title: finding.severity === 'critical' ? 'Critical finding awaiting triage' : 'High finding awaiting triage',
      detail: `${finding.reference} · ${finding.title}`,
      ts: finding.detectedAt,
      to: `/vulnerabilities/${finding.id}`,
      tone: finding.severity === 'critical' ? 'bad' : 'warn',
    });
  }

  /* ── Remediations that cannot proceed without a person ──────────── */
  for (const rem of MOCK_REMEDIATIONS) {
    if (rem.status !== 'pending-approval') continue;
    items.push({
      id: `n-rem-${rem.id}`,
      title: 'Approval required',
      detail: `${rem.id.toUpperCase()} · ${rem.impact} impact on ${rem.assetName}`,
      ts: rem.createdAt,
      to: `/remediation/${rem.id}`,
      tone: rem.impact === 'high' ? 'warn' : 'neutral',
    });
  }

  /* ── Verification results worth knowing about ───────────────────── */
  for (const ver of MOCK_VERIFICATIONS) {
    if (ver.result === 'verification-failed' || ver.result === 'partially-resolved') {
      items.push({
        id: `n-ver-${ver.id}`,
        title: ver.result === 'verification-failed' ? 'Verification did not complete' : 'Fix only partially held',
        detail: `${ver.id.toUpperCase()} · ${ver.assetName}`,
        ts: ver.completedAt ?? ver.requestedAt,
        to: '/verification',
        tone: ver.result === 'verification-failed' ? 'bad' : 'warn',
      });
    } else if (ver.result === 'pending') {
      items.push({
        id: `n-ver-${ver.id}`,
        title: 'Verification queued',
        detail: `${ver.id.toUpperCase()} · re-scan for ${ver.assetName}`,
        ts: ver.requestedAt,
        to: '/verification',
        tone: 'neutral',
      });
    }
  }

  /* ── Scans that failed rather than finished ─────────────────────── */
  for (const scan of MOCK_SCANS) {
    if (scan.status !== 'failed') continue;
    items.push({
      id: `n-scan-${scan.id}`,
      title: 'Scan ended in failure',
      detail: `${scan.reference} · ${scan.assetName} — coverage gap`,
      ts: scan.completedAt ?? scan.startedAt,
      to: `/scans/${scan.id}`,
      tone: 'warn',
    });
  }

  /* ── Correlation drafted and waiting for review ─────────────────── */
  for (const analysis of MOCK_AI_ANALYSES) {
    if (analysis.relatedFindingIds.length < 2) continue;
    const finding = findingSnapshot().find((f) => f.id === analysis.findingId);
    if (!finding || !isOpen(finding.status)) continue;
    items.push({
      id: `n-ai-${analysis.findingId}`,
      title: 'AI analysis ready',
      detail: `${finding.reference} · ${analysis.relatedFindingIds.length} related findings correlated`,
      ts: analysis.generatedAt,
      to: `/vulnerabilities/${finding.id}`,
      tone: 'accent',
    });
  }

  /* ── Assets that cannot be scanned yet ──────────────────────────── */
  for (const asset of MOCK_ASSETS) {
    if (asset.authorized) continue;
    items.push({
      id: `n-auth-${asset.id}`,
      title: 'Authorization outstanding',
      detail: `${asset.name} cannot be scanned until it is authorized`,
      ts: asset.createdAt,
      to: `/assets/${asset.id}`,
      tone: 'neutral',
    });
  }

  const order: Record<NotificationTone, number> = { bad: 0, warn: 1, accent: 2, neutral: 3 };
  return items.sort((a, b) => order[a.tone] - order[b.tone] || new Date(b.ts).getTime() - new Date(a.ts).getTime()).slice(0, limit);
}

export const list = () => resolve(ENDPOINTS.settings.notifications, () => buildNotifications());
