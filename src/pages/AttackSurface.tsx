import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { GitBranch, Globe, Layers, Minus, Network, Plus, Route, Scan, Server } from 'lucide-react';
import { HudFrame } from '@/components/HudFrame';
import { StatusIndicator } from '@/components/StatusIndicator';
import { SurfaceStack } from '@/components/SurfaceStack';
import { useAssets, useCurrentFindings, useScans } from '@/app/data';
import { cn, plural, SEVERITY_HEX, SEVERITY_LABEL } from '@/lib/format';
import { buildSurface, LAYER_LABEL, type SurfaceNode } from '@/lib/surface';
import type { Finding } from '@/lib/types';
import { Badge, Button, Card, CardHeader, EmptyState, ErrorState, PageHeader, SeverityBadge, SkeletonRows, Stat } from '@/ui';
import { SeverityMark } from '@/ui/SeverityMark';
import { isOpen } from '@/lib/priority';

const NODE_W = 172;
const NODE_H = 28;

const KIND_FILL: Record<SurfaceNode['kind'], string> = {
  internet: 'rgb(var(--c-viz))',
  domain: 'rgb(var(--c-ink-muted))',
  host: 'rgb(var(--c-ink))',
  port: 'rgb(var(--c-ink-faint))',
  tech: 'rgb(var(--sev-low))',
  vuln: 'rgb(var(--sev-critical))',
  more: 'rgb(var(--c-ink-faint))',
};

export function AttackSurfacePage(): JSX.Element {
  const assets = useAssets();
  const scans = useScans();
  const findings = useCurrentFindings();
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [pathsOnly, setPathsOnly] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [view, setView] = useState<'layers' | 'map'>('layers');

  const surface = useMemo(
    () => (assets.data && findings.data && scans.data ? buildSurface(assets.data, findings.data, scans.data) : null),
    [assets.data, findings.data, scans.data],
  );

  // A node's chain: every ancestor up to the Internet and every descendant.
  const related = useMemo(() => {
    const focus = hovered ?? selected;
    if (!surface || !focus) return null;
    const up = new Map(surface.edges.map((e) => [e.to, e.from]));
    const down = new Map<string, string[]>();
    for (const e of surface.edges) down.set(e.from, [...(down.get(e.from) ?? []), e.to]);
    const set = new Set<string>([focus]);
    for (let id = up.get(focus); id; id = up.get(id)) set.add(id);
    const stack = [focus];
    while (stack.length) for (const c of down.get(stack.pop()!) ?? []) if (!set.has(c)) (set.add(c), stack.push(c));
    return set;
  }, [surface, hovered, selected]);

  const byId = useMemo(() => new Map((surface?.nodes ?? []).map((n) => [n.id, n])), [surface]);
  const loading = assets.loading || findings.loading || scans.loading;
  const error = assets.error ?? findings.error ?? scans.error;
  const node = (selected && byId.get(selected)) || null;
  const visible = (n: SurfaceNode): boolean => !pathsOnly || n.onPath;

  const hosts = surface?.nodes.filter((n) => n.kind === 'host') ?? [];
  const ports = surface?.nodes.filter((n) => n.kind === 'port') ?? [];
  const tech = surface?.nodes.filter((n) => n.kind === 'tech') ?? [];

  return (
    <>
      <PageHeader
        eyebrow="Recon · exposure"
        title="Attack Surface"
        description="Internet → domain → host → port and service → technology and vulnerability, built only from VISTA's own scans."
        icon={<Network className="h-5 w-5" />}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat index={0} label="Hosts" value={hosts.length} loading={loading} />
        <Stat index={1} label="Ports with findings" value={ports.filter((p) => p.label !== 'Unspecified port').length} loading={loading} />
        <Stat index={2} label="Technologies" value={tech.length} loading={loading} sub="from Nuclei detections" />
        <Stat index={3} label="Exposure paths" value={surface?.paths ?? 0} tone={surface?.paths ? 'critical' : 'default'} loading={loading} sub="to open critical/high findings" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <HudFrame designation="Live map" className="min-w-0">
          <CardHeader
            title="Surface map"
            subtitle={view === 'layers' ? 'Each layer floats on its own plane · hover to trace a chain, click to inspect' : 'Hover to trace a chain, click to inspect'}
            actions={
              <div className="flex items-center gap-1">
                <div className="mr-1 flex rounded-full bg-ink/[0.05] p-0.5" role="tablist" aria-label="Surface view">
                  {(
                    [
                      ['layers', 'Layers', <Layers key="l" className="h-3.5 w-3.5" />],
                      ['map', 'Map', <GitBranch key="m" className="h-3.5 w-3.5" />],
                    ] as const
                  ).map(([v, label, icon]) => (
                    <button
                      key={v}
                      role="tab"
                      aria-selected={view === v}
                      onClick={() => setView(v)}
                      className={cn(
                        'relative flex h-[26px] items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-colors',
                        view === v ? 'text-canvas' : 'text-ink-muted hover:text-ink',
                      )}
                    >
                      {view === v && <motion.span layoutId="surface-view" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
                      <span className="relative flex items-center gap-1.5">
                        {icon}
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
                <Button size="sm" variant={pathsOnly ? 'primary' : 'ghost'} icon={<Route className="h-3.5 w-3.5" />} onClick={() => setPathsOnly((p) => !p)} aria-pressed={pathsOnly}>
                  Exposure paths
                </Button>
                {view === 'map' && (<>
                <Button size="sm" variant="ghost" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}>
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="w-10 text-center font-mono text-2xs text-ink-faint">{Math.round(zoom * 100)}%</span>
                <Button size="sm" variant="ghost" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}>
                  <Plus className="h-3.5 w-3.5" />
                </Button>
                </>)}
              </div>
            }
          />
          {loading ? (
            <SkeletonRows rows={8} />
          ) : error && !surface ? (
            <ErrorState error={error} />
          ) : !surface || hosts.length === 0 ? (
            <EmptyState icon={<Network className="h-5 w-5" />} title="Awaiting scan" body="Register an asset and scan it; its hosts, ports and findings are mapped here." />
          ) : view === 'layers' ? (
            <div className="relative overflow-hidden px-3 pb-2 pt-1" style={{ backgroundImage: 'radial-gradient(ellipse at 60% 40%, rgb(var(--c-viz) / 0.06), transparent 65%)' }}>
              <SurfaceStack
                surface={surface}
                visible={visible}
                related={related}
                selected={selected}
                onSelect={(id) => setSelected(id === selected ? null : id)}
                onHover={setHovered}
              />
            </div>
          ) : (
            <div
              className="relative overflow-auto p-3"
              style={{
                maxHeight: 'calc(100vh - 340px)',
                minHeight: 260,
                backgroundImage: 'radial-gradient(rgb(var(--c-ink) / 0.07) 1px, transparent 1.2px)',
                backgroundSize: '18px 18px',
              }}
            >
              {/* 100% fits the card's width; zoom scales from there. */}
              <svg
                width={`${zoom * 100}%`}
                style={{ minWidth: 640 * zoom }}
                viewBox={`0 -30 ${surface.width} ${surface.height + 30}`}
                preserveAspectRatio="xMinYMin meet"
                role="group"
                aria-label={`Attack surface: ${plural(hosts.length, 'host')}, ${plural(surface.paths, 'exposure path')}`}
              >
                <defs>
                  <filter id="as-shadow" x="-20%" y="-40%" width="140%" height="200%">
                    <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="rgb(var(--shadow))" floodOpacity="0.25" />
                  </filter>
                </defs>
                {/* one soft lane per layer */}
                {LAYER_LABEL.map((l, i) => (
                  <g key={l}>
                    <rect x={40 + i * 210 - 10} y={-30} width={NODE_W + 20} height={surface.height + 30} rx={14} fill="rgb(var(--c-ink) / 0.025)" stroke="rgb(var(--c-line) / 0.08)" />
                    <text x={40 + i * 210} y={-11} className="fill-ink-muted" fontSize={10} fontWeight={600} letterSpacing={1.2}>
                      {l.toUpperCase()}
                    </text>
                  </g>
                ))}
                {surface.edges.map((e) => {
                  const a = byId.get(e.from)!;
                  const b = byId.get(e.to)!;
                  if (!visible(a) || !visible(b)) return null;
                  const x1 = a.x + NODE_W;
                  const x2 = b.x;
                  const mx = (x1 + x2) / 2;
                  const d = `M${x1},${a.y} C${mx},${a.y} ${mx},${b.y} ${x2},${b.y}`;
                  const dim = related && !(related.has(e.from) && related.has(e.to));
                  return (
                    <g key={`${e.from}-${e.to}`} opacity={dim ? 0.15 : 1}>
                      {/* quiet hairlines for structure; exposure paths glow and flow */}
                      <path d={d} fill="none" stroke={e.onPath ? 'rgb(var(--c-viz) / 0.7)' : 'rgb(var(--c-line) / 0.16)'} strokeWidth={e.onPath ? 1.4 : 1} strokeLinecap="round" className="svg-draw" pathLength={1} />
                      {e.onPath && !reduced && <path d={d} fill="none" stroke="rgb(var(--c-viz))" strokeWidth={2.2} strokeLinecap="round" strokeDasharray="1 26" className="animate-flow" />}
                    </g>
                  );
                })}
                {surface.nodes.filter(visible).map((n) => (
                  <GraphNode
                    key={n.id}
                    node={n}
                    selected={n.id === selected}
                    dim={Boolean(related && !related.has(n.id))}
                    onSelect={() => setSelected(n.id === selected ? null : n.id)}
                    onHover={(on) => setHovered(on ? n.id : null)}
                  />
                ))}
              </svg>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line px-5 py-2.5 text-2xs text-ink-faint">
            <Legend color={KIND_FILL.internet} label="Internet" />
            <Legend color={KIND_FILL.host} label="Host" />
            <Legend color={KIND_FILL.port} label="Port / service" />
            <Legend color={KIND_FILL.tech} label="Technology" />
            <Legend color={SEVERITY_HEX.critical} label="Vulnerability (by severity)" />
            <span className="flex items-center gap-1.5">
              <span className="h-px w-5 bg-accent" /> Potential exposure path - reachable and severe, not a demonstrated exploit
            </span>
          </div>
        </HudFrame>

        <Inspector node={node} findings={findings.data ?? []} />
      </div>
    </>
  );
}

function Legend({ color, label }: { color: string; label: string }): JSX.Element {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function GraphNode({ node: n, selected, dim, onSelect, onHover }: { node: SurfaceNode; selected: boolean; dim: boolean; onSelect: () => void; onHover: (on: boolean) => void }): JSX.Element {
  const color = n.kind === 'vuln' || n.kind === 'more' ? (n.severity ? SEVERITY_HEX[n.severity] : KIND_FILL.vuln) : KIND_FILL[n.kind];
  const label = n.label.length > 24 ? `${n.label.slice(0, 23)}…` : n.label;
  return (
    <motion.g
      transform={`translate(${n.x},${n.y - NODE_H / 2})`}
      opacity={dim ? 0.25 : 1}
      initial={{ opacity: 0 }}
      animate={{ opacity: dim ? 0.25 : 1 }}
      // columns appear left to right
      transition={{ delay: Math.min(0.7, n.x / 1400), duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      tabIndex={0}
      role="button"
      aria-label={`${n.kind}: ${n.label}${n.sub ? `, ${n.sub}` : ''}${n.onPath ? ', on an exposure path' : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect())}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-accent"
    >
      <rect
        width={NODE_W}
        height={NODE_H}
        rx={NODE_H / 2.4}
        fill={selected ? 'rgb(var(--c-viz) / 0.16)' : 'rgb(var(--c-panel))'}
        stroke={selected ? 'rgb(var(--c-viz))' : n.onPath ? 'rgb(var(--c-viz) / 0.3)' : 'rgb(var(--c-line) / 0.16)'}
        strokeWidth={selected ? 1.6 : 1}
        filter="url(#as-shadow)"
      />
      {/* a tinted tile for the kind/severity dot, and a coloured edge for findings */}
      <rect x={4} y={4} width={NODE_H - 8} height={NODE_H - 8} rx={(NODE_H - 8) / 2.6} fill={color} fillOpacity={0.16} />
      <circle cx={NODE_H / 2} cy={NODE_H / 2} r={3.5} fill={color} />
      {n.kind === 'vuln' && <rect x={NODE_W - 3} y={6} width={3} height={NODE_H - 12} rx={1.5} fill={color} />}
      {n.kind === 'vuln' && n.onPath && <circle cx={NODE_H / 2} cy={NODE_H / 2} r={9} fill="none" stroke={color} strokeOpacity={0.5} />}
      <text x={NODE_H + 2} y={NODE_H / 2 + (n.sub ? -1 : 4)} fontSize={11} className={cn('fill-ink', (n.kind === 'host' || n.kind === 'internet') && 'font-semibold')}>
        {label}
      </text>
      {n.sub && (
        <text x={NODE_H + 2} y={NODE_H / 2 + 10} fontSize={8.5} className="fill-ink-faint font-mono">
          {n.sub.length > 30 ? `${n.sub.slice(0, 29)}…` : n.sub}
        </text>
      )}
    </motion.g>
  );
}

function Inspector({ node, findings }: { node: SurfaceNode | null; findings: Finding[] }): JSX.Element {
  if (!node) {
    return (
      <Card className="h-fit p-5">
        <h2 className="text-[13.5px] font-semibold text-ink">Inspector</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">Select a node to see what VISTA recorded about it. Use Tab to move between nodes and Enter to select.</p>
        <ul className="mt-4 space-y-2 text-xs text-ink-faint">
          <li className="flex gap-2"><Globe className="h-3.5 w-3.5 shrink-0" /> Domains are grouped from asset host names.</li>
          <li className="flex gap-2"><Server className="h-3.5 w-3.5 shrink-0" /> Hosts show the open-port count of their latest scan.</li>
          <li className="flex gap-2"><Scan className="h-3.5 w-3.5 shrink-0" /> Ports appear when a finding was reported on them.</li>
        </ul>
      </Card>
    );
  }
  const own = (ids: string[]): Finding[] => findings.filter((f) => ids.includes(f.id));
  const hostFindings = node.host ? findings.filter((f) => f.target === node.host && isOpen(f)) : [];
  return (
    <Card className="h-fit overflow-hidden">
      <div className="border-b border-line px-5 py-4">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-faint">{node.kind === 'more' ? 'grouped findings' : node.kind}</p>
        <h2 className="mt-1 break-words text-[15px] font-semibold text-ink">{node.label}</h2>
        {node.sub && <p className="mt-0.5 font-mono text-xs text-ink-faint">{node.sub}</p>}
        {node.onPath && (
          <p className="mt-2 inline-flex">
            <Badge tone="accent">On an exposure path</Badge>
          </p>
        )}
      </div>
      <div className="space-y-3 px-5 py-4 text-xs">
        {node.kind === 'host' && (
          <>
            <StatusIndicator tone={node.authorized ? 'ok' : node.assetId ? 'warn' : 'idle'} label={node.authorized ? 'Authorized' : node.assetId ? 'Not authorized' : 'Not a registered asset'} />
            <p className="text-ink-muted">
              {node.scanned ? `${node.openPorts ?? 0} open port${node.openPorts === 1 ? '' : 's'} in the latest scan · ` : 'Not scanned yet · '}
              {plural(hostFindings.length, 'open finding')}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to={`/vulnerabilities?target=${encodeURIComponent(node.host ?? '')}`}>
                <Button size="sm">Findings</Button>
              </Link>
              {node.assetId && node.authorized && (
                <Link to={`/scans?new=1&asset=${node.assetId}`}>
                  <Button size="sm" variant="primary">
                    Scan
                  </Button>
                </Link>
              )}
            </div>
          </>
        )}
        {(node.kind === 'vuln' || node.kind === 'tech') && node.findingId && (
          <>
            {own([node.findingId]).map((f) => (
              <div key={f.id} className="space-y-2">
                <SeverityBadge severity={f.severity} />
                <p className="line-clamp-6 leading-relaxed text-ink-muted">{f.description}</p>
                <Link to={`/vulnerabilities/${f.id}`}>
                  <Button size="sm">Open finding</Button>
                </Link>
              </div>
            ))}
          </>
        )}
        {node.kind === 'more' && node.findingIds && (
          <ul className="space-y-1.5">
            {own(node.findingIds).map((f) => (
              <li key={f.id}>
                <Link to={`/vulnerabilities/${f.id}`} className="flex items-center gap-2 hover:text-accent-soft">
                  <SeverityMark severity={f.severity} size={9} />
                  <span className="truncate text-ink-muted">{f.title}</span>
                  <span className="ml-auto text-2xs text-ink-faint">{SEVERITY_LABEL[f.severity]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {node.kind === 'port' && <p className="text-ink-muted">{node.sub ? `Service ${node.sub}. ` : ''}Findings on this port are shown to its right.</p>}
        {node.kind === 'domain' && <p className="text-ink-muted">Hosts registered under {node.label}.</p>}
        {node.kind === 'internet' && <p className="text-ink-muted">Where every exposure path starts. VISTA does not test reachability from the internet itself; it marks what is reachable from where it scanned.</p>}
      </div>
    </Card>
  );
}
