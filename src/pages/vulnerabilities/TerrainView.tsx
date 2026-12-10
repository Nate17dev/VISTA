import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DemoNote } from '@/components/DemoNote';
import { RingGauge } from '@/components/RingGauge';
import { exposureScore, EXPOSURE_EXPLANATION } from '@/lib/exposure';
import { cn, SCANNER_LABEL, SEVERITY_HEX, SEVERITY_LABEL, tint } from '@/lib/format';
import type { Ranked } from '@/lib/priority';
import type { Finding, Remediation, ScannerName, Severity } from '@/lib/types';
import { EmptyState, SkeletonRows } from '@/ui';
import { isExposed, vectorMetrics } from './shared';
import { findingStatus } from './status';

/* The Terrain view (design/references 04): every open finding plotted by
 * reachability signal (x) against CVSS (y). Bubble size is VISTA's own
 * priority score - the backend has no "asset value". Top-right is fix-first. */

const SEVS: Severity[] = ['critical', 'high', 'medium', 'low', 'info'];
const W = 959; // the plot panel's width at 1600 px; the SVG scales with its panel
const H = 432;
const PLOT = { x0: 58, x1: 943, y0: 31, y1: 391 };
const ZONE = { x: 6, y: 7 };

const px = (x: number): number => PLOT.x0 + (x / 10) * (PLOT.x1 - PLOT.x0);
const py = (y: number): number => PLOT.y1 - (y / 10) * (PLOT.y1 - PLOT.y0);

/** A stable ±0.35 offset so findings with equal signals don't sit on top of each other. */
function jitter(id: string): number {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((Math.abs(h) % 1000) / 1000 - 0.5) * 0.7;
}

export function TerrainView({
  findings,
  ranked,
  plans,
  loading,
  selectedId,
  onSelect,
  onDetails,
}: {
  findings: Finding[];
  ranked: Ranked[];
  plans: Map<string, Remediation>;
  loading: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDetails: (id: string) => void;
}): JSX.Element {
  const [params, setParams] = useSearchParams();
  const sevs = new Set((params.get('tsev') ?? '').split(',').filter(Boolean) as Severity[]);
  const cvss7 = params.get('cvss7') === '1';
  const exposedOnly = params.get('exposed') === '1';
  const exploited = params.get('kev') === '1';
  const flip = (key: string, value: string | null): void => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };
  const toggleSev = (s: Severity): void => {
    const next = new Set(sevs);
    if (next.has(s)) next.delete(s);
    else next.add(s);
    flip('tsev', next.size ? [...next].join(',') : null);
  };

  const counts = useMemo(() => {
    const c: Partial<Record<Severity, number>> = {};
    for (const f of findings) c[f.severity] = (c[f.severity] ?? 0) + 1;
    return c;
  }, [findings]);

  const rows = useMemo(
    () =>
      ranked.filter(({ finding: f }) => {
        const cvss = f.cvss_score ?? f.ai_cvss_score;
        if (sevs.size && !sevs.has(f.severity)) return false;
        if (cvss7 && !(cvss !== null && cvss >= 7)) return false;
        if (exposedOnly && !isExposed(f)) return false;
        if (exploited && f.kev_matches.length === 0) return false;
        return true;
      }),
    // the filters are all derived from the search params
    [ranked, params.toString()],
  );
  const selected = rows.find((r) => r.finding.id === selectedId) ?? rows[0];

  return (
    <>
      <div className="-mt-[2px] mb-[12px] flex flex-wrap items-center gap-[6px]" role="group" aria-label="Filters">
        {SEVS.filter((s) => counts[s]).map((s) => (
          <button
            key={s}
            onClick={() => toggleSev(s)}
            aria-pressed={sevs.has(s)}
            className={cn('inline-flex h-[22px] items-center rounded-[4px] border px-[10px] text-[10.5px] transition-opacity', sevs.size > 0 && !sevs.has(s) && 'opacity-45')}
            style={{ color: s === 'info' ? 'rgb(var(--c-ink))' : SEVERITY_HEX[s], borderColor: `${tint(SEVERITY_HEX[s], 0.40)}`, background: `${tint(SEVERITY_HEX[s], 0.14)}` }}
          >
            {SEVERITY_LABEL[s]} {counts[s]}
          </button>
        ))}
        <span className="w-[22px]" aria-hidden />
        <FilterChip active={cvss7} onClick={() => flip('cvss7', cvss7 ? null : '1')}>
          CVSS ≥ 7
        </FilterChip>
        <FilterChip active={exposedOnly} onClick={() => flip('exposed', exposedOnly ? null : '1')} title={EXPOSURE_EXPLANATION}>
          Exposed only
        </FilterChip>
        <FilterChip active={exploited} onClick={() => flip('kev', exploited ? null : '1')} title="On CISA's Known Exploited Vulnerabilities catalog">
          Has exploit
        </FilterChip>
      </div>

      <div className="grid gap-[13px] xl:grid-cols-[minmax(0,1fr)_391px]">
        <div className="min-w-0 space-y-[13px]">
          <section className="card relative overflow-hidden" aria-label="Vulnerability terrain">
            {loading ? <SkeletonRows rows={8} /> : rows.length === 0 ? <EmptyState title="No findings match these filters" /> : <Terrain rows={rows} selectedId={selected?.finding.id ?? null} onSelect={onSelect} total={findings.length} />}
          </section>
          <TerrainTable rows={rows} plans={plans} selectedId={selected?.finding.id ?? null} onSelect={onSelect} />
        </div>
        {selected ? <TerrainDetail r={selected} onDetails={onDetails} /> : <aside className="card p-4 text-[11px] text-ink-faint">{loading ? <SkeletonRows rows={6} /> : 'No finding selected.'}</aside>}
      </div>
    </>
  );
}

function FilterChip({ active, onClick, title, children }: { active: boolean; onClick: () => void; title?: string; children: React.ReactNode }): JSX.Element {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      title={title}
      className={cn(
        'inline-flex h-[22px] items-center rounded-[4px] border px-[9px] text-[10.5px] transition-colors',
        active ? 'border-accent/60 bg-accent/[0.08] text-accent' : 'border-line-strong bg-panel/60 text-ink-muted hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

function Terrain({ rows, selectedId, onSelect, total }: { rows: Ranked[]; selectedId: string | null; onSelect: (id: string) => void; total: number }): JSX.Element {
  const [hover, setHover] = useState<string | null>(null);
  const points = rows.map((r) => {
    const f = r.finding;
    const x = Math.max(0.2, Math.min(9.8, exposureScore(f) + jitter(f.id)));
    const y = f.cvss_score ?? f.ai_cvss_score ?? r.priority.base;
    return { r, x, y, rad: 3.5 + (r.priority.score / 10) * 6.5 };
  });
  // The densest band of low-CVSS findings, outlined as the reference outlines its cluster.
  const low = points.filter((p) => p.y < 4);
  const cluster = low.length >= 3 ? { cx: low.reduce((n, p) => n + px(p.x), 0) / low.length, cy: low.reduce((n, p) => n + py(p.y), 0) / low.length } : null;
  // Label the P1/P2 bubbles, nudging labels down so they never overprint each other.
  const labels = new Map<string, { x: number; y: number }>();
  const placed: { x: number; y: number }[] = [];
  for (const p of points.filter((q) => q.r.priority.tier === 'P1' || q.r.priority.tier === 'P2').slice(0, 7)) {
    const lx = px(p.x) - p.rad - 6;
    let ly = py(p.y) + 3;
    while (placed.some((q) => Math.abs(q.y - ly) < 12 && Math.abs(q.x - lx) < 170)) ly += 12;
    placed.push({ x: lx, y: ly });
    labels.set(p.r.finding.id, { x: lx, y: ly });
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Findings by reachability signal and CVSS; top-right is fix first">
      <defs>
        <radialGradient id="tz-glow" cx="88%" cy="6%" r="45%">
          <stop offset="0%" stopColor="rgb(var(--sev-critical))" stopOpacity={0.42} />
          <stop offset="45%" stopColor="#8b2a55" stopOpacity={0.18} />
          <stop offset="100%" stopColor="rgb(var(--c-panel))" stopOpacity={0} />
        </radialGradient>
        <filter id="tz-blur" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <rect x={px(ZONE.x) - 120} y={0} width={W} height={py(ZONE.y) + 60} fill="url(#tz-glow)" />
      {/* grid */}
      {[2, 4, 6, 8].map((v) => (
        <line key={`v${v}`} x1={px(v)} x2={px(v)} y1={PLOT.y0} y2={PLOT.y1} stroke="rgb(var(--c-line) / 0.08)" />
      ))}
      {[2, 4, 6, 8].map((v) => (
        <line key={`h${v}`} x1={PLOT.x0} x2={PLOT.x1} y1={py(v)} y2={py(v)} stroke="rgb(var(--c-line) / 0.08)" />
      ))}
      <rect x={PLOT.x0} y={PLOT.y0} width={PLOT.x1 - PLOT.x0} height={PLOT.y1 - PLOT.y0} fill="none" stroke="rgb(var(--c-line) / 0.1)" />
      {[0, 2, 4, 6, 8, 10].map((v) => (
        <text key={v} x={PLOT.x0 - 17} y={py(v) + 3} textAnchor="middle" className="fill-ink-faint" fontSize={9}>
          {v}
        </text>
      ))}
      <text x={PLOT.x0} y={H - 18} className="fill-ink-muted" fontSize={9.5}>
        ← isolated · internal
      </text>
      <text x={PLOT.x1 - 12} y={H - 18} textAnchor="end" className="fill-ink-muted" fontSize={9.5}>
        internet-reachable →
      </text>
      <text x={PLOT.x1 - 2} y={PLOT.y0 - 14} textAnchor="end" className="fill-ink-faint" fontSize={9}>
        {rows.length === total ? `${total} findings plotted` : `${rows.length} of ${total} findings plotted`} · CVSS on y
      </text>

      {/* fix-first zone */}
      <rect x={px(ZONE.x)} y={PLOT.y0} width={px(10) - px(ZONE.x)} height={py(ZONE.y) - PLOT.y0} rx={4} fill="rgb(var(--sev-critical))" fillOpacity={0.05} stroke="rgb(var(--sev-critical))" strokeOpacity={0.55} strokeDasharray="3 3" />
      <text x={px(ZONE.x) + 14} y={PLOT.y0 + 20} fill="rgb(var(--sev-critical))" fontSize={10} fontWeight={600} letterSpacing="0.16em">
        FIX FIRST · P1 ZONE
      </text>

      {cluster &&
        [1, 0.66, 0.36].map((k) => (
          <ellipse key={k} cx={cluster.cx} cy={cluster.cy} rx={125 * k} ry={47 * k} fill="rgb(var(--sev-low))" fillOpacity={0.035} stroke="rgb(var(--sev-low))" strokeOpacity={0.22} />
        ))}

      {points.map(({ r, x, y, rad }) => {
        const f = r.finding;
        const color = SEVERITY_HEX[f.severity];
        const active = f.id === selectedId || f.id === hover;
        const cx = px(x);
        const cy = py(y);
        return (
          <g key={f.id} className="cursor-pointer" onClick={() => onSelect(f.id)} onMouseEnter={() => setHover(f.id)} onMouseLeave={() => setHover((h) => (h === f.id ? null : h))}>
            <circle cx={cx} cy={cy} r={rad * 1.9} fill={color} opacity={0.35} filter="url(#tz-blur)" />
            <circle cx={cx} cy={cy} r={rad} fill={color} fillOpacity={0.85} stroke={active ? 'rgb(var(--c-ink))' : color} strokeWidth={active ? 2 : 0.8} />
            {f.id === selectedId && <circle cx={cx} cy={cy} r={rad + 7} fill="none" stroke={color} strokeOpacity={0.8} strokeDasharray="2 2" />}
            {labels.has(f.id) && (
              <text x={labels.get(f.id)!.x} y={labels.get(f.id)!.y} textAnchor="end" className="fill-ink" fontSize={9.5} style={{ paintOrder: 'stroke', stroke: 'rgb(var(--c-panel))', strokeWidth: 3 }}>
                {r.priority.tier} · {f.title}
              </text>
            )}
            <title>
              {f.title} · CVSS {y.toFixed(1)} · priority {r.priority.score.toFixed(1)}
            </title>
          </g>
        );
      })}
      <foreignObject x={W / 2 - 195} y={H - 29} width={390} height={18}>
        <div className="flex justify-center">
          <DemoNote />
        </div>
      </foreignObject>
    </svg>
  );
}

const SEV_PILL = (s: Severity): React.CSSProperties => ({ color: SEVERITY_HEX[s], borderColor: `${tint(SEVERITY_HEX[s], 0.40)}`, background: `${tint(SEVERITY_HEX[s], 0.10)}` });

function TerrainTable({ rows, plans, selectedId, onSelect }: { rows: Ranked[]; plans: Map<string, Remediation>; selectedId: string | null; onSelect: (id: string) => void }): JSX.Element {
  const cols = 'grid-cols-[30px_minmax(0,1fr)_91px_86px_91px_100px_70px]';
  return (
    <section className="card overflow-hidden px-[15px]" aria-label="Findings">
      <div className={cn('grid items-center pb-[8px] pt-[11px]', cols)} aria-hidden>
        <span className="th">Rank</span>
        <span className="th">Finding</span>
        <span className="th">Asset</span>
        <span className="th">Scanner</span>
        <span className="th">CVSS</span>
        <span className="th">Severity</span>
        <span className="th">Status</span>
      </div>
      <ol className="max-h-[330px] overflow-y-auto">
        {rows.map((r) => {
          const f = r.finding;
          const cvss = f.cvss_score ?? f.ai_cvss_score;
          const status = findingStatus(f, plans);
          return (
            <li key={f.id}>
              <button
                onClick={() => onSelect(f.id)}
                className={cn('grid h-[32.5px] w-full items-center border-t border-line text-left text-[11px] hover:bg-raised/40', cols, f.id === selectedId && 'bg-raised/50')}
              >
                <span className="text-ink">{r.priority.tier}</span>
                <span className="flex min-w-0 items-baseline gap-[4px] pr-2">
                  <span className="truncate font-medium text-ink">{f.title}</span>
                  <span className="shrink-0 font-mono text-[8.5px] text-ink-faint">{f.cve_ids[0] ?? f.cwe_ids[0] ?? ''}</span>
                </span>
                <span className="truncate text-ink">{f.target ?? '—'}</span>
                <span className="truncate text-ink">{f.scanner ? SCANNER_LABEL[f.scanner as ScannerName] ?? f.scanner : '—'}</span>
                <span className="flex items-center gap-[7px]">
                  <span className="h-[4px] w-[43px] overflow-hidden rounded-full bg-elevated">
                    <span className="bar-grow block h-full rounded-full" style={{ width: `${(cvss ?? 0) * 10}%`, background: `linear-gradient(90deg, ${tint(SEVERITY_HEX[f.severity], 0.45)}, ${SEVERITY_HEX[f.severity]})` }} />
                  </span>
                  <span className="font-mono text-[10.5px] text-ink">{cvss === null ? '—' : cvss.toFixed(1)}</span>
                </span>
                <span>
                  <span className="inline-flex h-[15px] items-center rounded-[3px] border px-[5px] text-[8.5px] font-semibold uppercase" style={SEV_PILL(f.severity)}>
                    {SEVERITY_LABEL[f.severity]}
                  </span>
                </span>
                <span className="text-ink-muted">{status[0].toUpperCase() + status.slice(1)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function TerrainDetail({ r, onDetails }: { r: Ranked; onDetails: (id: string) => void }): JSX.Element {
  const { finding: f, priority: p } = r;
  const cvss = f.cvss_score ?? f.ai_cvss_score;
  const metrics = vectorMetrics(f.cvss_vector ?? f.ai_cvss_vector);
  const color = SEVERITY_HEX[f.severity];
  const scanner = f.scanner ? SCANNER_LABEL[f.scanner as ScannerName] ?? f.scanner : 'scanner';
  return (
    <aside className="card flex min-h-0 flex-col px-[17px] pb-[15px] pt-[14px]" aria-label="Selected finding">
      <div className="flex items-center justify-between">
        <span className="rounded-[3px] border px-[5px] text-[9px] font-medium uppercase leading-[15px]" style={{ color, borderColor: `${tint(color, 0.40)}`, background: `${tint(color, 0.12)}` }}>
          {p.tier} · {SEVERITY_LABEL[f.severity]}
        </span>
        <span className="font-mono text-[9.5px] text-ink-muted">{f.id}</span>
      </div>
      <button onClick={() => onDetails(f.id)} className="mt-[12px] text-left text-[15px] font-semibold leading-[20px] text-ink hover:text-accent" title="Show the full finding">
        {f.title}
      </button>
      <p className="mt-[4px] truncate font-mono text-[9.5px] text-ink-muted">
        {[f.cve_ids[0], f.target, f.port ? `${f.protocol ?? 'tcp'}/${f.port}` : null].filter(Boolean).join(' · ')}
      </p>

      <div className="mt-[10px] grid grid-cols-3 gap-[10px]">
        <Gauge label="CVSS" value={cvss === null ? '—' : cvss.toFixed(1)} fraction={cvss === null ? null : cvss / 10} color={color} />
        <Gauge label="EPSS" value="—" fraction={null} color="rgb(var(--sev-high))" title="EPSS is not available: VISTA has no EPSS source configured, so none is shown." />
        <Gauge label="Priority" value={p.tier} fraction={p.score / 10} color={p.tier === 'P1' ? 'rgb(var(--sev-critical))' : p.tier === 'P2' ? 'rgb(var(--sev-high))' : p.tier === 'P3' ? 'rgb(var(--sev-medium))' : 'rgb(var(--sev-low))'} />
      </div>

      <p className="panel-title mt-[18px]">CVSS vector breakdown</p>
      {metrics ? (
        <div className="mt-[8px] grid grid-cols-4 gap-[6px]">
          {metrics.map((m) => (
            <div key={m.label} className="h-[38px] rounded-[4px] border border-line-strong bg-canvas/30 px-[9px] pt-[5px]">
              <p className="text-[8px] uppercase leading-[10px] text-ink-faint">{m.label}</p>
              <p className={cn('text-[10.5px] leading-[16px]', m.severe ? 'text-ink' : 'text-ink')}>{m.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-[8px] text-[11px] text-ink-faint">No CVSS v3 vector was reported.</p>
      )}

      <p className="panel-title mt-[16px]">Scanner evidence · {scanner}</p>
      <pre className="mt-[8px] max-h-[96px] overflow-auto whitespace-pre-wrap rounded-[5px] border border-line-strong bg-canvas/50 px-[10px] py-[9px] font-mono text-[9.5px] leading-[16px] text-ink-muted">
        {f.evidence ?? f.url ?? 'Open the finding to load the scanner output.'}
      </pre>

      <div className="mt-[12px] rounded-[6px] border border-line-strong bg-canvas/30 px-[11px] py-[10px]">
        {f.has_ai_analysis ? (
          <>
            <span className="inline-flex rounded-[3px] border border-ai/40 bg-ai/15 px-[6px] text-[9px] leading-[15px] text-ai-soft">✦ AI analysis available</span>
            <p className="mt-[8px] text-[10.5px] text-ink">Generated only from the scanner evidence above.</p>
          </>
        ) : (
          <>
            <span className="inline-flex rounded-[3px] border border-line-strong px-[6px] text-[9px] leading-[15px] text-ink-muted">✦ No AI analysis yet</span>
            <p className="mt-[8px] text-[10.5px] text-ink-muted">An analysis is generated only from the scanner evidence above.</p>
          </>
        )}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-[8px] pt-4">
        <Link to={`/analyst/${f.id}`} className="flex h-[30px] items-center justify-center rounded-[5px] border border-line-strong bg-panel/60 text-[11.5px] text-ink hover:border-ai/50">
          <span className="mr-1.5 text-ai-soft">✦</span> AI analysis
        </Link>
        <Link to={`/remediation/${f.id}`} className="flex h-[30px] items-center justify-center rounded-[5px] bg-primary text-[11.5px] text-white shadow-glow-primary hover:bg-primary-soft">
          Plan fix
        </Link>
      </div>
    </aside>
  );
}

function Gauge({ label, value, fraction, color, title }: { label: string; value: string; fraction: number | null; color: string; title?: string }): JSX.Element {
  return (
    <div className="flex h-[95px] flex-col items-center justify-center rounded-[6px] border border-line-strong bg-canvas/30" title={title}>
      <RingGauge fraction={fraction} value={value} color={color} size={62} />
      <span className="mt-[3px] text-[8.5px] uppercase tracking-[0.14em] text-ink-muted">{label}</span>
    </div>
  );
}
