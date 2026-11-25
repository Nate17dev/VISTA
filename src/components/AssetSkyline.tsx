import { useMemo, useState } from 'react';
import { exposureScore } from '@/lib/exposure';
import { prioritize } from '@/lib/priority';
import { Segmented } from '@/ui';
import type { Asset, Finding } from '@/lib/types';

const SIZE = { w: 640, h: 300 };

/** Group labels must fit the width allotted to their group, or adjacent
 * labels overlap into an unreadable smear - this estimates a monospace
 * 9px character's width (~5.4px) rather than rendering untruncated text. */
function truncateLabel(label: string, maxWidthPx: number): string {
  const charW = 5.4;
  const maxChars = Math.max(3, Math.floor(maxWidthPx / charW));
  return label.length > maxChars ? `${label.slice(0, maxChars - 1)}…` : label;
}

/** Risk band thresholds mirror the reference legend exactly: a tower's color
 * is a direct read of its risk score, never a separate invented category. */
function band(score: number): { color: string; label: string } {
  if (score >= 75) return { color: '#ff4d6a', label: 'critical' };
  if (score >= 60) return { color: '#f5a524', label: 'high' };
  if (score >= 40) return { color: '#e6cf4a', label: 'medium' };
  return { color: '#5ea2ff', label: 'low' };
}

interface AssetPoint {
  asset: Asset;
  findings: Finding[];
  risk: number; // 0-100, derived from the same priority engine used app-wide
  exposed: boolean; // any current finding was reached over a live signal (see lib/exposure.ts)
  subnet: string; // best-effort /24-style grouping from the host, else "unknown"
  role: 'web' | 'database' | 'network' | 'mail' | 'endpoint' | 'unknown';
}

function subnetOf(host: string): string {
  const parts = host.split('.');
  if (parts.length === 4 && parts.every((p) => /^\d{1,3}$/.test(p))) return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
  // Hostnames: group by the parent domain (everything after the first label), which is the
  // closest real "which zone is this in" signal VISTA has for a non-IP asset.
  const labels = host.split('.');
  return labels.length > 1 ? labels.slice(1).join('.') : 'unknown';
}

function roleOf(asset: Asset, findings: Finding[]): AssetPoint['role'] {
  const name = `${asset.host} ${asset.name}`.toLowerCase();
  const ports = new Set(findings.map((f) => f.port).filter((p): p is number => p !== null));
  if (name.includes('db') || name.includes('sql') || [3306, 5432, 1433, 1521, 27017, 6379].some((p) => ports.has(p))) return 'database';
  if (name.includes('mail') || name.includes('smtp') || [25, 143, 587, 993].some((p) => ports.has(p))) return 'mail';
  if (name.includes('web') || name.includes('api') || [80, 443, 8080, 8443].some((p) => ports.has(p))) return 'web';
  if (name.includes('switch') || name.includes('router') || name.includes('jump') || name.includes('bastion') || [22, 23].some((p) => ports.has(p) && ports.size === 1)) return 'network';
  if (findings.length === 0 && ports.size === 0) return 'unknown';
  return 'endpoint';
}

const ROLE_LABEL: Record<AssetPoint['role'], string> = {
  web: 'Web tier',
  database: 'Databases',
  network: 'Network',
  mail: 'Mail',
  endpoint: 'Endpoints',
  unknown: 'Unknown',
};

function useAssetPoints(assets: Asset[], findings: Finding[]): AssetPoint[] {
  return useMemo(
    () =>
      assets.map((asset) => {
        const theirs = findings.filter((f) => f.target === asset.host && f.verify_status !== 'FIXED');
        const risk = theirs.length ? Math.round(Math.max(...theirs.map((f) => prioritize(f).score)) * 10) : 0;
        const exposed = theirs.some((f) => exposureScore(f) >= 6);
        return { asset, findings: theirs, risk, exposed, subnet: subnetOf(asset.host), role: roleOf(asset, theirs) };
      }),
    [assets, findings],
  );
}

/**
 * Assets as a skyline: tower height and color are a direct read of the same
 * risk score shown everywhere else in VISTA (lib/priority.ts), grouped either
 * by subnet ("City") or by inferred role ("Galaxy") - two groupings of one
 * real dataset, not two different stories. No asset-to-asset dependency
 * edges are drawn: VISTA has no network-flow or config data to back them, so
 * drawing one here would be a fabrication the rest of this codebase avoids.
 */
export function AssetSkyline({
  assets,
  findings,
  selectedId,
  onSelect,
}: {
  assets: Asset[];
  findings: Finding[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}): JSX.Element {
  const [view, setView] = useState<'city' | 'galaxy'>('city');
  const points = useAssetPoints(assets, findings);

  const groups = useMemo(() => {
    const key = view === 'city' ? (p: AssetPoint) => p.subnet : (p: AssetPoint) => ROLE_LABEL[p.role];
    const map = new Map<string, AssetPoint[]>();
    for (const p of points) {
      const k = key(p);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(p);
    }
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [points, view]);

  const maxRisk = Math.max(1, ...points.map((p) => p.risk));
  const towerW = 26;
  const gap = 14;
  const groupGap = 36;
  const floorY = SIZE.h - 46;
  const maxTowerH = floorY - 30;

  let cursorX = 20;
  const layout: { group: string; x0: number; x1: number; towers: { p: AssetPoint; x: number; h: number }[] }[] = [];
  for (const [group, items] of groups) {
    const x0 = cursorX;
    const towers = items.map((p, i) => {
      const x = cursorX + i * (towerW + gap);
      const h = Math.max(10, (p.risk / maxRisk) * maxTowerH);
      return { p, x, h };
    });
    cursorX += items.length * (towerW + gap) - gap + groupGap;
    layout.push({ group, x0, x1: cursorX - groupGap, towers });
  }
  const contentW = Math.max(SIZE.w, cursorX + 20);

  const selected = points.find((p) => p.asset.id === selectedId) ?? null;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-2xs uppercase tracking-[0.12em] text-ink-faint">
          {view === 'city' ? 'Grouped by subnet · height + color = risk score' : 'Grouped by role · height + color = risk score'}
        </p>
        <Segmented label="Asset view" value={view} onChange={setView} options={[{ value: 'city', label: 'City' }, { value: 'galaxy', label: 'Galaxy' }]} />
      </div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${contentW} ${SIZE.h}`} width="100%" height={SIZE.h} role="img" aria-label="Assets by risk, grouped as a skyline" style={{ minWidth: contentW > SIZE.w ? contentW : undefined }}>
          <line x1={0} y1={floorY} x2={contentW} y2={floorY} stroke="currentColor" className="text-line" strokeWidth={1} />
          {layout.map(({ group, x0, x1, towers }) => (
            <g key={group}>
              <rect x={x0 - 8} y={floorY - 2} width={x1 - x0 + 16} height={4} fill="currentColor" className="text-line-strong" opacity={0.5} />
              <text x={(x0 + x1) / 2} y={floorY + 18} textAnchor="middle" className="fill-ink-faint font-mono text-[9px] uppercase tracking-[0.12em]">
                {truncateLabel(group, x1 - x0 + groupGap - 10)} · {towers.length}
                <title>{group}</title>
              </text>
              {towers.map(({ p, x, h }) => {
                const { color } = band(p.risk);
                const active = p.asset.id === selectedId;
                return (
                  <g key={p.asset.id} className="cursor-pointer" onClick={() => onSelect(p.asset.id)}>
                    <rect
                      x={x}
                      y={floorY - h}
                      width={towerW}
                      height={h}
                      fill={color}
                      fillOpacity={active ? 0.95 : 0.6}
                      stroke={active ? '#fff' : color}
                      strokeWidth={active ? 1.5 : 0.5}
                      rx={2}
                    >
                      <title>
                        {p.asset.host} · risk {p.risk}
                      </title>
                    </rect>
                    {p.exposed && <circle cx={x + towerW / 2} cy={floorY - h - 7} r={3} fill="#f0682a" className="animate-pulse2" />}
                    {active && (
                      <text x={x + towerW / 2} y={floorY - h - 12} textAnchor="middle" className="fill-ink font-mono text-[9px]">
                        {p.asset.host.length > 12 ? `${p.asset.host.slice(0, 11)}…` : p.asset.host}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs text-ink-faint">
        <Legend color="#ff4d6a" label="≥ 75" />
        <Legend color="#f5a524" label="60-74" />
        <Legend color="#e6cf4a" label="40-59" />
        <Legend color="#5ea2ff" label="< 40" />
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-accent" /> exposed signal
        </span>
      </div>
      {selected && (
        <button onClick={() => onSelect(selected.asset.id)} className="mt-3 block w-full max-w-sm rounded-lg border border-line bg-canvas/40 p-3 text-left hover:border-accent/40">
          <p className="truncate text-[13px] font-medium text-ink">{selected.asset.host}</p>
          <p className="mt-0.5 font-mono text-2xs text-ink-faint">
            risk {selected.risk} · {selected.findings.length} open finding{selected.findings.length === 1 ? '' : 's'} · {ROLE_LABEL[selected.role]}
          </p>
        </button>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }): JSX.Element {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: color }} /> {label}
    </span>
  );
}
