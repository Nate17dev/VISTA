import { SCANNER_LABEL } from './format';
import { SCANNER_ORDER } from './pipeline';
import type { AssetCoverage, CoverageArea, CoverageCounts, CoverageState, ScannerInfo, ScannerName, SiteLogin } from './types';

/* Blind spots: the wording and the "fix it" links. Which areas are covered is
 * decided by the backend (scanning/coverage.py) from recorded scan facts. */

export const COVERAGE_STATE: Record<CoverageState, { label: string; tone: 'ok' | 'warn' | 'bad' | 'neutral' }> = {
  checked: { label: 'Checked', tone: 'ok' },
  partial: { label: 'Partly', tone: 'warn' },
  outdated: { label: 'Out of date', tone: 'warn' },
  not_checked: { label: 'Not checked', tone: 'bad' },
  unknown: { label: 'Unknown', tone: 'neutral' },
  not_applicable: { label: 'Not needed', tone: 'neutral' },
};

export const isBlindSpot = (a: CoverageArea): boolean => a.state === 'partial' || a.state === 'outdated' || a.state === 'not_checked';

export const coverageLine = (c: CoverageCounts): string => `${c.checked} of ${c.total} fully checked`;

/** What the launch form is pre-filled with. The operator still reviews it and
 * confirms permission; nothing starts from a link. */
export interface ScanPreset {
  scanners: ScannerName[];
  target: string;
  login: string;
  zapActive: boolean;
  includeDev: boolean;
  allSeverities: boolean;
}

export function presetFrom(params: URLSearchParams): ScanPreset | null {
  const wanted = (params.get('scanners') ?? '').split(',');
  const scanners = SCANNER_ORDER.filter((s) => wanted.includes(s));
  if (!scanners.length) return null;
  return {
    scanners,
    target: params.get('target') ?? '',
    login: params.get('login') ?? '',
    zapActive: params.get('zap') === 'active',
    includeDev: params.get('dev') === '1',
    allSeverities: params.get('severities') === 'all',
  };
}

export const PRESET_KEYS = ['scanners', 'target', 'login', 'zap', 'dev', 'severities'] as const;

function scanLink(assetId: string, scanners: ScannerName[], extra: Record<string, string | null | undefined> = {}): string {
  const q = new URLSearchParams({ new: '1', asset: assetId, scanners: scanners.join(',') });
  for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
  return `/scans?${q.toString()}`;
}

/** The scanners known to be unusable here. While detection is still loading,
 * none are: the launch form checks again anyway. */
const missing = (names: ScannerName[], registry: ScannerInfo[] | undefined): ScannerName[] =>
  registry?.length ? names.filter((n) => !registry.find((s) => s.name === n)?.available) : [];

export interface Fix {
  label: string;
  to: string;
}

/** The next step that closes a gap, or null when there is nothing to do. */
export function fixFor(asset: AssetCoverage['asset'], area: CoverageArea, registry: ScannerInfo[] | undefined, logins: SiteLogin[]): Fix | null {
  if (!area.fix || area.state === 'checked') return null;
  if (!asset.authorized) return { label: 'Authorize first', to: '/assets' };
  const { options, target } = area.fix;
  let { scanners } = area.fix;
  let site: SiteLogin | undefined;
  if (options.login) {
    site = logins.find((l) => l.host === asset.host && !l.problem);
    if (!site) return { label: 'Set up a login', to: '/settings/logins' };
    if (!scanners.length) scanners = ['nuclei', 'zap'];
  }
  const unusable = missing(scanners, registry);
  const usable = scanners.filter((s) => !unusable.includes(s));
  if (!usable.length) return { label: `Set up ${SCANNER_LABEL[unusable[0]]}`, to: '/settings/scanners' };
  const label = site ? 'Scan signed in' : options.zap_mode === 'active' ? 'Scan with attacks' : area.state === 'outdated' ? 'Scan again' : 'Scan this';
  return {
    label,
    to: scanLink(asset.id, usable, {
      target: site?.origin ? `${site.origin}/` : target,
      login: site?.name,
      zap: options.zap_mode,
      dev: options.include_dev ? '1' : null,
      severities: options.all_severities ? 'all' : null,
    }),
  };
}

/** One scan for everything on this asset that was never checked or has gone
 * out of date, with the scanners that work here. */
export function fixAll(asset: AssetCoverage['asset'], areas: CoverageArea[], registry: ScannerInfo[] | undefined): Fix | null {
  if (!asset.authorized) return null;
  const wanted = new Set(areas.filter((a) => a.scanner && (a.state === 'not_checked' || a.state === 'outdated')).map((a) => a.scanner as ScannerName));
  const names = SCANNER_ORDER.filter((s) => wanted.has(s));
  const unusable = missing(names, registry);
  const usable = names.filter((s) => !unusable.includes(s));
  return usable.length > 1 ? { label: `Scan ${usable.length} unchecked areas`, to: scanLink(asset.id, usable) } : null;
}

/** How an area looks on the Blind Spots building. */
export type RoomStatus = 'lit' | 'ready' | 'setup' | 'unknown' | 'none';

export function roomStatus(area: CoverageArea, fix: Fix | null): RoomStatus {
  if (area.state === 'checked') return 'lit';
  if (area.state === 'not_applicable') return 'none';
  if (area.state === 'unknown') return 'unknown';
  return fix?.to.startsWith('/scans') ? 'ready' : 'setup';
}

/** A room is as bright as its last scan is complete and recent. */
export const ROOM_LIGHT: Record<CoverageState, number> = { checked: 1, partial: 0.45, outdated: 0.25, not_checked: 0, unknown: 0, not_applicable: 0 };

/** The areas one scan started from here would look at. */
export const readyAreas = (areas: CoverageArea[], status: (a: CoverageArea) => RoomStatus): CoverageArea[] =>
  areas.filter((a) => (a.state === 'not_checked' || a.state === 'outdated') && status(a) === 'ready');

/** What kind of problem goes unseen while an area is dark. General, not a finding. */
export const COULD_HIDE: Record<string, string> = {
  services: 'Services open to the network that nobody meant to expose',
  vulnerabilities: 'Known flaws with published attacks',
  web_server: 'Risky files and default server settings',
  web_app: 'Weak pages, forms and headers',
  encryption: 'Old or weak encryption, and certificate problems',
  signed_in: 'Anything only signed-in users can reach',
  dependencies: 'Packages with known vulnerabilities',
  secrets: 'Passwords and keys anyone with the code can use',
  settings: 'Containers that run as administrator, and other unsafe setups',
};
