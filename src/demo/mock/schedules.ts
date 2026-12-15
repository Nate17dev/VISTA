import type { Asset, ScanScheduleList } from '@/lib/types';
import { daysAgo, daysAhead, hoursAgo } from './time';

/* Demo-workspace scan schedules: two on the sample's authorized assets, one
 * of them paused by VISTA because its asset's authorization reference
 * changed. Illustrative data only; the live workspace shows the backend's. */
export function demoScanSchedules(assets: Asset[]): ScanScheduleList {
  const [first, second] = assets.filter((a) => a.authorized);
  const base = { options: {}, created_by: 'Priya Raman', created_at: daysAgo(30), confirmed_by: 'Priya Raman', confirmed_at: daysAgo(30) };
  const schedules: ScanScheduleList['schedules'] = [];
  if (first)
    schedules.push({
      ...base,
      id: 'demo-sched-1',
      name: `${first.name} weekly`,
      asset_id: first.id,
      asset: { host: first.host, name: first.name, environment: first.environment },
      target: first.host,
      scanners: ['nmap', 'nuclei'],
      cadence: 'weekly',
      weekday: 6,
      hour: 1,
      enabled: true,
      authorization_ref: first.authorization_ref,
      last_run_at: daysAgo(2),
      last_status: 'started',
      last_detail: `Scan of ${first.host} started with nmap, nuclei`,
      last_scan_id: null,
      next_run_at: daysAhead(5),
    });
  if (second)
    schedules.push({
      ...base,
      id: 'demo-sched-2',
      name: `${second.name} nightly`,
      asset_id: second.id,
      asset: { host: second.host, name: second.name, environment: second.environment },
      target: second.host,
      scanners: ['nuclei'],
      cadence: 'daily',
      weekday: null,
      hour: 2,
      enabled: false,
      authorization_ref: 'AUTH-OLD',
      last_run_at: hoursAgo(20),
      last_status: 'paused',
      last_detail: `Paused: the authorization for ${second.host} changed (confirmed under “AUTH-OLD”, now “${second.authorization_ref ?? 'none'}”). Confirm permission again to resume.`,
      last_scan_id: null,
      next_run_at: null,
    });
  return { schedules, scheduler: { running: false, last_pass: null, last_error: null }, catch_up_hours: 2 };
}
