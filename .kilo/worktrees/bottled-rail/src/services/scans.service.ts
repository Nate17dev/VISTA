import type { Scan } from '@/types';
import {
  MOCK_SCANS,
  SCANNER_CATALOG,
  DEFAULT_SCAN_OPTIONS,
  PHASE_SEQUENCE,
  SCAN_TYPE_PRESETS,
  LIVE_LOG_SCRIPT,
} from './mock/scans';
import { ENDPOINTS, resolve } from './http';

export { SCANNER_CATALOG, DEFAULT_SCAN_OPTIONS, PHASE_SEQUENCE, SCAN_TYPE_PRESETS, LIVE_LOG_SCRIPT };

let scans: Scan[] = [...MOCK_SCANS];

export const list = () => resolve(ENDPOINTS.scans.list, () => scans);

export const get = (id: string) => resolve(ENDPOINTS.scans.detail(id), () => scans.find((s) => s.id === id) ?? null);

export const active = () => scans.filter((s) => s.status === 'running' || s.status === 'queued');

export const scanners = () => resolve(ENDPOINTS.scans.scanners, SCANNER_CATALOG);

export const start = (input: {
  assetId: string;
  assetName: string;
  assetHost: string;
  environment: Scan['environment'];
  type: Scan['type'];
  options: Scan['options'];
  enabledScanners: string[];
}) =>
  resolve(ENDPOINTS.scans.start, () => {
    const seq = scans.length + 125;
    const scan: Scan = {
      id: `scn-${String(seq).padStart(6, '0')}`,
      reference: `VS-${String(seq).padStart(6, '0')}`,
      assetId: input.assetId,
      assetName: input.assetName,
      assetHost: input.assetHost,
      environment: input.environment,
      type: input.type,
      status: 'running',
      startedAt: new Date().toISOString(),
      completedAt: null,
      elapsedSec: 0,
      progress: 0,
      currentPhase: 'initializing',
      phases: PHASE_SEQUENCE.map((p, i) => ({
        id: p.id,
        label: p.label,
        status: i === 0 ? ('active' as const) : ('pending' as const),
        progress: 0,
      })),
      scanners: SCANNER_CATALOG.map((s) => ({
        id: s.id,
        label: s.label,
        state: input.enabledScanners.includes(s.id) ? ('idle' as const) : ('skipped' as const),
      })),
      options: input.options,
      triggeredBy: 'Nate A.',
      findingCounts: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
    };
    scans = [scan, ...scans];
    return scan;
  });

export const cancel = (id: string) =>
  resolve(ENDPOINTS.scans.cancel(id), () => {
    scans = scans.map((s) => (s.id === id ? { ...s, status: 'cancelled' as const, completedAt: new Date().toISOString() } : s));
    return scans.find((s) => s.id === id) ?? null;
  });
