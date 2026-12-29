import { useEffect, useMemo, useState } from 'react';
import { api, paths } from '@/lib/api';
import { currentFindings } from '@/lib/priority';
import { useQuery } from '@/lib/query';
import type { EventKind, Scan } from '@/lib/types';

/* Shared queries. Keys are API paths, so a mutation can invalidate('/api/scans')
 * and every screen showing scans refreshes. Polling speeds up only while
 * something is actually in progress. */

export const isActiveScan = (s: Scan): boolean => s.status === 'pending' || s.status === 'running';
export const isFinishedScan = (s: Scan): boolean => s.status === 'completed' || s.status === 'partial';

function useAdaptivePoll(active: boolean, fast: number, slow: number | false): number | false {
  const [poll, setPoll] = useState<number | false>(slow);
  useEffect(() => setPoll(active ? fast : slow), [active, fast, slow]);
  return poll;
}

export function useScans() {
  const [active, setActive] = useState(false);
  const poll = useAdaptivePoll(active, 2500, 20_000);
  const q = useQuery(paths.scans, api.scans, { poll });
  const nowActive = Boolean(q.data?.some(isActiveScan));
  useEffect(() => setActive(nowActive), [nowActive]);
  return q;
}

export function useFindings() {
  const [active, setActive] = useState(false);
  const poll = useAdaptivePoll(active, 3000, false);
  const q = useQuery(paths.findings, api.findings, { poll });
  const verifying = Boolean(q.data?.some((f) => f.verify_status === 'VERIFYING'));
  useEffect(() => setActive(verifying), [verifying]);
  return q;
}

export const useAssets = () => useQuery(paths.assets, api.assets);
export const useSummary = () => useQuery(paths.summary, api.summary);
export const useTools = () => useQuery(paths.tools, api.tools);
export const useAiConfig = () => useQuery(paths.aiConfig, api.aiConfig);
export const useReportSchedules = () => useQuery(paths.reportSchedules, api.reportSchedules);
export const useScanSchedules = () => useQuery(paths.scanSchedules, api.scanSchedules);
export const useScannerSettings = () => useQuery(paths.scannerSettings, api.scannerSettings);
export const useSecuritySettings = () => useQuery(paths.securitySettings, api.securitySettings);
export const useNotificationSettings = () => useQuery(paths.notificationSettings, api.notificationSettings);
export const useBackups = () => useQuery(paths.backups, api.backups);
export const useTicketSettings = () => useQuery(paths.ticketSettings, api.ticketSettings);
export const useSiteLogins = () => useQuery(paths.siteLogins, api.siteLogins);
export const useDatabase = () => useQuery(paths.database, api.database);
export const useLogs = (lines = 200) => useQuery(paths.logs(lines), () => api.logs(lines));
export const useFinding = (id: string | null) => useQuery(id ? paths.finding(id) : null, () => api.finding(id as string));

/** The scanner registry. Polls while a Nuclei template update runs. */
export function useScanners() {
  const [active, setActive] = useState(false);
  const poll = useAdaptivePoll(active, 3000, false);
  const q = useQuery(paths.scanners, () => api.scanners(), { poll });
  const updating = Boolean(q.data?.scanners.some((s) => s.templates?.update.state === 'running'));
  useEffect(() => setActive(updating), [updating]);
  return q;
}
export const useScanFindings = (scanId: string | null) =>
  useQuery(scanId ? paths.scanFindings(scanId) : null, () => api.scanFindings(scanId as string));

/** What changed versus the previous finished scan of the same asset. */
/** Known flaws that started being attacked, and how fresh the lists are. */
export const useThreats = () => useQuery(paths.threats, api.threats, { poll: 60_000 });

/** Whether things are getting safer over the last `weeks`. */
export const useProgress = (weeks: number) => useQuery(paths.progress(weeks), () => api.progress(weeks), { poll: 60_000 });

/** What has not been checked, per asset. Follows scans that finish elsewhere. */
export const useCoverage = () => useQuery(paths.coverage, api.coverage, { poll: 20_000 });
export const useScanCoverage = (scanId: string | null) =>
  useQuery(scanId ? paths.scanCoverage(scanId) : null, () => api.scanCoverage(scanId as string));

export const useScanDelta = (scanId: string | null) =>
  useQuery(scanId ? paths.scanDelta(scanId) : null, () => api.scanDelta(scanId as string));

export function useRemediations() {
  const [active, setActive] = useState(false);
  const poll = useAdaptivePoll(active, 3000, false);
  const q = useQuery(paths.remediations, api.remediations, { poll });
  const verifying = Boolean(q.data?.some((r) => r.outcome === 'verifying'));
  useEffect(() => setActive(verifying), [verifying]);
  return q;
}

export const useReconRanges = () => useQuery(paths.reconRanges, api.reconRanges);

/** A range's current picture and its sweeps. Polls fast while a sweep runs. */
export function useReconRange(id: string | null) {
  const [active, setActive] = useState(false);
  const poll = useAdaptivePoll(active, 2000, 30_000);
  const view = useQuery(id ? paths.reconRange(id) : null, () => api.reconRange(id as string), { poll });
  const sweeps = useQuery(id ? paths.reconSweeps(id) : null, () => api.reconSweeps(id as string), { poll });
  const running = Boolean(sweeps.data?.some((s) => s.status === 'queued' || s.status === 'running'));
  useEffect(() => setActive(running), [running]);
  return { view, sweeps };
}

export const ACTIVITY_POLL_MS = 15_000;

/** The audit log. `live: false` stops polling (Activity's "Pause live"). */
export const useActivity = (limit = 200, kind?: EventKind, live = true) =>
  useQuery(paths.activity(limit, kind), () => api.activity(limit, kind), { poll: live ? ACTIVITY_POLL_MS : false });

export const useAnalysis = (findingId: string | null) =>
  useQuery(findingId ? paths.analysis(findingId) : null, () => api.analysis(findingId as string));

export const useFindingRemediation = (findingId: string | null) =>
  useQuery(findingId ? paths.findingRemediation(findingId) : null, () => api.remediationFor(findingId as string));

/** Findings from each target's latest completed scan - the current open picture. */
export function useCurrentFindings() {
  const findings = useFindings();
  const scans = useScans();
  const data = useMemo(
    () => (findings.data && scans.data ? currentFindings(findings.data, scans.data) : undefined),
    [findings.data, scans.data],
  );
  return {
    data,
    loading: findings.loading || scans.loading,
    error: findings.error ?? scans.error,
    refresh: async () => {
      await Promise.all([findings.refresh(), scans.refresh()]);
    },
  };
}
