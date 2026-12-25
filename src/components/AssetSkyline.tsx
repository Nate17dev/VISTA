import { useMemo } from 'react';
import { exposureScore } from '@/lib/exposure';
import { prioritize } from '@/lib/priority';
import { SEVERITIES } from '@/lib/format';
import type { Asset, Environment, Finding, Scan, Severity } from '@/lib/types';

/* ────────────────────────────────────────────────────────────────────
 * The asset model behind the city and galaxy views. Everything here is
 * computed from records VISTA stores (assets, their current findings, their
 * scans). Fields VISTA does not store - an owner, an OS, a business tier -
 * are not invented: role is inferred from the host name and the ports
 * findings were reported on, and "criticality" is the declared environment.
 * ──────────────────────────────────────────────────────────────────── */

export type Role = 'web' | 'database' | 'file' | 'network' | 'mail' | 'endpoint' | 'unknown';

export const ROLE_LABEL: Record<Role, string> = {
  web: 'Web tier',
  database: 'Databases',
  file: 'File servers',
  network: 'Network',
  mail: 'Mail',
  endpoint: 'Endpoints',
  unknown: 'Unknown',
};

/** Risk bands mirror the reference legend: a tower's color is a direct read of its risk score. */
export function band(score: number): { color: string; label: string } {
  if (score >= 75) return { color: 'rgb(var(--sev-critical))', label: '≥ 75' };
  if (score >= 60) return { color: 'rgb(var(--sev-high))', label: '60–74' };
  if (score >= 40) return { color: 'rgb(var(--sev-medium))', label: '40–59' };
  return { color: 'rgb(var(--sev-low))', label: '< 40' };
}

export const NO_FINDINGS_HEX = 'rgb(var(--c-ok))';
export const SEV_HEX: Record<Severity, string> = {
  critical: 'rgb(var(--sev-critical))',
  high: 'rgb(var(--sev-high))',
  medium: 'rgb(var(--sev-medium))',
  low: 'rgb(var(--sev-low))',
  info: 'rgb(var(--sev-info))',
  unclassified: 'rgb(var(--sev-unclassified))',
};

const ENV_WEIGHT: Record<Environment, number> = { production: 1, staging: 0.6, lab: 0.25 };
export const STALE_DAYS = 14;

export interface Service {
  port: number;
  protocol: string | null;
  service: string | null;
  exposed: boolean;
}

export interface AssetModel {
  asset: Asset;
  findings: Finding[];
  counts: Record<Severity, number>;
  worst: Severity | null;
  /** 0-100: the highest VISTA priority among its open findings (lib/priority.ts), x10. */
  risk: number;
  /** Any open finding carries the exposure signal (lib/exposure.ts) - not a literal internet flag. */
  exposed: boolean;
  subnet: string;
  role: Role;
  address: string | null;
  services: Service[];
  scans: Scan[]; // this asset's scans, oldest first
  lastScan: Scan | null;
  /** Never scanned, or last scanned more than STALE_DAYS ago. */
  stale: boolean;
  factors: { label: string; value: number; color: string }[];
}

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

export function subnetOf(host: string): string {
  if (IPV4.test(host)) return `${host.split('.').slice(0, 3).join('.')}.0/24`;
  // A hostname's parent domain is the closest real "which zone is it in" signal VISTA has.
  const labels = host.split('.');
  return labels.length > 1 ? labels.slice(1).join('.') : 'unknown';
}

export function roleOf(asset: Asset, findings: Finding[]): Role {
  if (asset.kind === 'folder') return 'unknown';
  const name = `${asset.host} ${asset.name}`.toLowerCase();
  const ports = new Set(findings.map((f) => f.port).filter((p): p is number => p !== null));
  const has = (...list: number[]): boolean => list.some((p) => ports.has(p));
  // The host name is the operator's own label, so it wins; open ports are the fallback.
  if (/\b(db|sql|mysql|postgres|mongo|redis|cache|mq|queue|kafka|search|elastic)|db-/.test(name)) return 'database';
  if (/files?|nas|smb|share|backup|git|ci-|build/.test(name)) return 'file';
  if (/mail|smtp|imap/.test(name)) return 'mail';
  if (/web|api|www|portal|app|cdn/.test(name)) return 'web';
  if (/switch|router|rtr|sw-|fw-|firewall|gw|gateway|jump|bastion|vpn|edge|core/.test(name)) return 'network';
  if (/\b(ws|pc|desk|laptop|wks)-?\d/.test(name)) return 'endpoint';
  if (/print|cam|iot|tv|phone/.test(name)) return 'unknown';
  if (has(3306, 5432, 1433, 1521, 27017, 6379)) return 'database';
  if (has(139, 445, 2049, 21)) return 'file';
  if (has(25, 143, 587, 993)) return 'mail';
  if (has(80, 443, 8080, 8443)) return 'web';
  if (has(23, 161)) return 'network';
  if (findings.length === 0 && ports.size === 0) return 'unknown';
  return 'endpoint';
}

const daysSince = (iso: string | null): number | null => (iso ? (Date.now() - new Date(iso).getTime()) / 86_400_000 : null);

export function useAssetModels(assets: Asset[] | undefined, findings: Finding[] | undefined, scans: Scan[] | undefined): AssetModel[] {
  return useMemo(
    () =>
      (assets ?? []).map((asset) => {
        const theirs = (findings ?? []).filter((f) => f.target === asset.host && f.verify_status !== 'FIXED');
        const counts = Object.fromEntries(SEVERITIES.map((s) => [s, 0])) as Record<Severity, number>;
        for (const f of theirs) counts[f.severity] += 1;
        const worst = SEVERITIES.find((s) => counts[s] > 0) ?? null;
        const risk = theirs.length ? Math.round(Math.max(...theirs.map((f) => prioritize(f).score)) * 10) : 0;
        const exposure = theirs.length ? Math.max(...theirs.map(exposureScore)) : 0;
        const own = (scans ?? []).filter((s) => s.asset_id === asset.id).sort((a, b) => (a.started_at ?? '').localeCompare(b.started_at ?? ''));
        const lastScan = own[own.length - 1] ?? null;
        const age = daysSince(lastScan?.started_at ?? null);
        const services = new Map<string, Service>();
        for (const f of theirs) {
          if (f.port === null) continue;
          const key = `${f.port}/${f.protocol ?? 'tcp'}`;
          const prev = services.get(key);
          services.set(key, {
            port: f.port,
            protocol: f.protocol,
            service: prev?.service ?? f.service,
            exposed: Boolean(prev?.exposed) || exposureScore(f) >= 6,
          });
        }
        const address = IPV4.test(asset.host) ? asset.host : (theirs.find((f) => f.ip)?.ip ?? null);
        const cvss = theirs.reduce((m, f) => Math.max(m, f.cvss_score ?? f.ai_cvss_score ?? 0), 0);
        const oldest = theirs.reduce((m, f) => Math.max(m, daysSince(f.detected_at) ?? 0), 0);
        return {
          asset,
          findings: theirs,
          counts,
          worst,
          risk,
          exposed: exposure >= 6,
          // A host name has no subnet of its own: use the address scanners reported, when there is one.
          subnet: asset.kind === 'folder' ? 'project folders' : IPV4.test(asset.host) ? subnetOf(asset.host) : address ? subnetOf(address) : subnetOf(asset.host),
          role: roleOf(asset, theirs),
          address,
          services: [...services.values()].sort((a, b) => a.port - b.port),
          scans: own,
          lastScan,
          stale: age === null || age > STALE_DAYS,
          factors: [
            { label: 'Exposure signal', value: exposure / 10, color: 'rgb(var(--sev-high))' },
            { label: `Worst finding · CVSS ${cvss ? cvss.toFixed(1) : '—'}`, value: cvss / 10, color: 'rgb(var(--sev-critical))' },
            { label: `Environment · ${asset.environment}`, value: ENV_WEIGHT[asset.environment] ?? 0.25, color: 'rgb(var(--sev-low))' },
            { label: `Open finding age · ${Math.round(oldest)} d`, value: Math.min(1, oldest / 30), color: 'rgb(var(--sev-medium))' },
          ],
        };
      }),
    [assets, findings, scans],
  );
}

/** Criticality for sphere size: the environment the operator declared, nothing more. */
export const criticality = (a: Asset): number => ENV_WEIGHT[a.environment] ?? 0.25;
