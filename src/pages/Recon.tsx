import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CircleDashed, Grid3x3, Loader2, MinusCircle, Plus, Radar, ShieldCheck, Square, XCircle } from 'lucide-react';
import { AddressSpaceMap, type BlockScope } from '@/components/AddressSpaceMap';
import { useAssets, useReconRange, useReconRanges } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { cn, plural, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import { assetFor, isDbPort, isWebPort, layoutBlocks, serviceSummary, type Block } from '@/lib/recon';
import type { Asset, Environment, ReconHost, ReconRange, ReconSweep, SweepStage } from '@/lib/types';
import { Badge, Button, Card, EmptyState, ErrorState, Field, HeaderChip, Input, Modal, PageHeader, Segmented, Select, SkeletonRows, Toggle, useToast } from '@/ui';

const STAGE_LABEL: Record<SweepStage['name'], { title: string; flag: string }> = {
  discovery: { title: 'Host discovery', flag: 'nmap -sn' },
  ports: { title: 'Port scan', flag: 'nmap -sT' },
  services: { title: 'Service / version', flag: 'nmap -sV' },
  os: { title: 'OS fingerprint', flag: 'nmap -O' },
};

type HostFilter = 'all' | 'web' | 'database' | 'unverified';

const isAuthorized = (h: ReconHost, assets: Asset[] | undefined): boolean => Boolean(assetFor(h, assets)?.authorized);

function exportHosts(hosts: ReconHost[], assets: Asset[] | undefined, cidr: string): void {
  const esc = (v: unknown): string => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    ['address', 'hostname', 'os_guess', 'open_ports', 'services', 'status', 'seen_at'].join(','),
    ...hosts.map((h) =>
      [h.address, h.hostname, h.os_name, h.ports.map((p) => `${p.port}/${p.protocol}`).join(' '), serviceSummary(h), isAuthorized(h, assets) ? 'authorized' : 'unverified', h.seen_at]
        .map(esc)
        .join(','),
    ),
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `vista-hosts-${cidr.replace(/[/.]/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReconPage(): JSX.Element {
  const { mode } = useSession();
  const ranges = useReconRanges();
  const assets = useAssets();
  const [rangeId, setRangeId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [authorizing, setAuthorizing] = useState<ReconRange | null>(null);
  const [sweeping, setSweeping] = useState<{ range: ReconRange; cidr: string } | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [filter, setFilter] = useState<HostFilter>('all');

  useEffect(() => {
    if (!rangeId && ranges.data?.length) setRangeId(ranges.data[0].id);
  }, [rangeId, ranges.data]);

  const { view, sweeps } = useReconRange(rangeId);
  const range = view.data ?? ranges.data?.find((r) => r.id === rangeId) ?? null;
  const layout = useMemo(() => (view.data ? layoutBlocks(view.data) : null), [view.data]);
  // A /16 has 256 blocks: like the reference, the map zooms to one Hilbert quarter of 64
  // (the quarter holding the selected block, else the most hosts); the minimap shows the whole range.
  const zoom = useMemo(() => (layout ? zoomWindow(layout.blocks, layout.side, selectedBlock) : null), [layout, selectedBlock]);
  const latest = sweeps.data?.[0] ?? null;
  const active = latest && (latest.status === 'queued' || latest.status === 'running') ? latest : null;

  // Default to the busiest block once data arrives (or when the range changes).
  useEffect(() => {
    if (!layout) return;
    if (selectedBlock && layout.blocks.some((b) => b.cidr === selectedBlock)) return;
    const busiest = [...layout.blocks].sort((a, b) => b.openPorts - a.openPorts || b.hosts.length - a.hosts.length)[0];
    setSelectedBlock(busiest?.cidr ?? null);
  }, [layout, selectedBlock]);

  // A block is in scope when at least one of its hosts is an authorized asset; the hosts that are not are listed as unverified.
  const scopeOf = (b: Block): BlockScope | null => (b.hosts.length ? (b.hosts.some((h) => isAuthorized(h, assets.data)) ? 'authorized' : 'unverified') : null);
  const block = layout?.blocks.find((b) => b.cidr === selectedBlock) ?? null;
  const hosts = view.data?.hosts ?? [];
  const services = new Set(hosts.flatMap((h) => h.ports.map((p) => p.service).filter(Boolean))).size;
  const openPorts = hosts.reduce((n, h) => n + h.ports.length, 0);
  const unverified = hosts.filter((h) => !isAuthorized(h, assets.data));
  const shown = hosts.filter((h) =>
    filter === 'all' ? true : filter === 'web' ? h.ports.some(isWebPort) : filter === 'database' ? h.ports.some(isDbPort) : !isAuthorized(h, assets.data),
  );
  const sweepStart = layout && latest ? layout.blocks.find((b) => latest.cidr.startsWith(b.cidr.split('/')[0]))?.index ?? null : null;

  const startSweep = (cidr: string): void => {
    if (!range) return setAdding(true);
    if (range.authorized) setSweeping({ range, cidr });
    else setAuthorizing(range);
  };

  const subtitle = latest
    ? `Host & service discovery · ${latest.id.length <= 12 ? latest.id : latest.cidr} ${latest.status === 'running' || latest.status === 'queued' ? 'sweep running' : `${latest.status.replace('_', ' ')} ${timeAgo(latest.finished_at ?? latest.started_at)}`}${mode === 'demo' ? ' · illustrative demo workspace' : ''}`
    : 'Host & service discovery across an authorized address range · every block and host comes from a real nmap sweep';

  return (
    <>
      <PageHeader
        title="Reconnaissance"
        description={subtitle}
        actions={
          <>
            <Button disabled={!hosts.length} onClick={() => range && exportHosts(shown, assets.data, range.cidr)}>
              Export hosts
            </Button>
            <Button variant="primary" disabled={Boolean(active)} onClick={() => startSweep(range?.cidr ?? '')}>
              New reconnaissance
            </Button>
          </>
        }
        aside={
          ranges.data?.length ? (
            <div role="group" aria-label="Address ranges" className="flex flex-wrap items-center gap-[6px]">
              <RangePicker
                ranges={ranges.data}
                current={rangeId}
                onPick={(id) => {
                  setRangeId(id);
                  setSelectedBlock(null);
                }}
              />
              {range && (
                <HeaderChip title={range.label} onClick={() => setSelectedBlock(null)}>
                  {range.cidr}
                  {!range.authorized && <span className="h-1.5 w-1.5 rounded-full bg-warn" aria-label="not authorized" />}
                </HeaderChip>
              )}
              <HeaderChip onClick={() => setAdding(true)}>+ add range</HeaderChip>
            </div>
          ) : undefined
        }
      />

      {ranges.loading ? (
        <Card>
          <SkeletonRows rows={6} />
        </Card>
      ) : ranges.error && !ranges.data ? (
        <Card>
          <ErrorState error={ranges.error} onRetry={ranges.refresh} />
        </Card>
      ) : !ranges.data?.length ? (
        <Card>
          <EmptyState
            icon={<Grid3x3 className="h-5 w-5" />}
            title="No address ranges yet"
            body="Add a range you have written permission to test, such as 10.0.0.0/24. VISTA sweeps it with nmap to find live hosts and their services."
            action={
              <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setAdding(true)}>
                Add range
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          {range && !range.authorized && (
            <Notice>
              {range.cidr} is not authorized. Record the written permission to test it before it can be swept.{' '}
              <button className="underline underline-offset-2" onClick={() => setAuthorizing(range)}>
                Authorize
              </button>
            </Notice>
          )}
          {range && range.authorized && !range.policy.allowed && (
            <Notice>
              {range.policy.reason}{' '}
              <Link className="underline underline-offset-2" to="/settings/security">
                Settings → Security
              </Link>
            </Notice>
          )}

          <div className="grid gap-[13px] xl:grid-cols-[minmax(0,1fr)_310px]">
            <section className="card starfield relative flex h-[508px] min-w-0 flex-col overflow-hidden" aria-label="Address-space map">
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-3 px-[15px] pt-[11px]">
                <div className="min-w-0">
                  <h2 className="panel-title">Address-space map · {range?.cidr}</h2>
                  <p className="panel-sub mt-[3px]">
                    {layout && zoom
                      ? `${zoom.blocks.length < layout.blocks.length ? `zoom: blocks ${zoom.first}–${zoom.last} of ${layout.blocks.length} ` : layout.blocks.length > 1 ? `blocks 0–${layout.blocks.length - 1} of ${layout.blocks.length} ` : ''}${layout.blockPrefix === 32 ? 'addresses' : `/${layout.blockPrefix}s`} on a Hilbert curve · neighbours stay neighbours · height = open ports`
                      : '—'}
                  </p>
                </div>
                <div className="flex gap-[6px]">
                  <Tile value={hosts.length} label="hosts up" />
                  <Tile value={openPorts} label="open ports" />
                  <Tile value={services} label="services" />
                  <Tile value={unverified.length} label="need auth" tone="warn" />
                </div>
              </div>
              {view.loading && !view.data ? (
                <SkeletonRows rows={8} className="p-5" />
              ) : view.error && !view.data ? (
                <ErrorState error={view.error} onRetry={view.refresh} />
              ) : layout && zoom ? (
                <div className="min-h-0 flex-1">
                  <AddressSpaceMap blocks={zoom.blocks} side={zoom.side} selected={selectedBlock} onSelect={setSelectedBlock} scopeOf={scopeOf} sweepStart={sweepStart} fit />
                  {layout.blocks.length > 1 && <MiniMap blocks={layout.blocks} side={layout.side} cidr={range?.cidr ?? ''} selected={selectedBlock} window={zoom.blocks.length < layout.blocks.length ? zoom : null} scopeOf={scopeOf} onSelect={setSelectedBlock} />}
                </div>
              ) : null}
              <div className="relative z-10 flex flex-wrap items-center gap-x-[14px] gap-y-1 px-[15px] pb-[11px] text-[10px] text-ink-muted">
                <Legend className="bg-accent" label="Authorized range" />
                <Legend className="bg-sev-medium" label="Outside scope · needs authorization" />
                <Legend className="bg-ink-faint/60" label="Probed · no host answered" />
                {mode === 'demo' && <span className="ml-auto font-mono text-[9px] text-ink-faint">illustrative topology · not live data</span>}
              </div>
            </section>

            <BlockPanel block={block} range={range} assets={assets.data} scope={block ? scopeOf(block) : null} disabled={Boolean(active)} onSweep={startSweep} onAuthorize={() => setAdding(true)} />
          </div>

          <StageTracker sweep={latest} onCancel={active ? () => void cancelSweep(active) : undefined} />

          <section className="card mt-[13px] overflow-hidden" aria-label="Discovered hosts">
            <div className="flex flex-wrap items-center justify-between gap-3 px-[15px] pb-[4px] pt-[12px]">
              <h2 className="text-[11.5px] font-medium text-ink">Discovered hosts</h2>
              <Segmented
                label="Filter hosts"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: `All ${hosts.length}` },
                  { value: 'web', label: 'Web' },
                  { value: 'database', label: 'Database' },
                  { value: 'unverified', label: `Unverified ${unverified.length}` },
                ]}
              />
            </div>
            <HostTable hosts={shown} assets={assets.data} loading={view.loading && !view.data} onPick={(h) => setSelectedBlock(layout?.blocks.find((b) => b.hosts.includes(h))?.cidr ?? null)} />
          </section>
        </>
      )}

      <AddRangeDialog open={adding} onClose={() => setAdding(false)} onCreated={(r) => setRangeId(r.id)} />
      {authorizing && <AuthorizeRangeDialog range={authorizing} onClose={() => setAuthorizing(null)} />}
      {sweeping && <SweepDialog range={sweeping.range} cidr={sweeping.cidr} onClose={() => setSweeping(null)} />}
    </>
  );
}

async function cancelSweep(sweep: ReconSweep): Promise<void> {
  try {
    await api.cancelSweep(sweep.id);
  } finally {
    await invalidate(`/api/recon/ranges/${sweep.range_id}`, `/api/recon/ranges/${sweep.range_id}/sweeps`, '/api/recon/ranges', '/api/activity');
  }
}

/** The "N ranges" chip: opens the list of registered ranges. */
function RangePicker({ ranges, current, onPick }: { ranges: ReconRange[]; current: string | null; onPick: (id: string) => void }): JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <HeaderChip active onClick={() => setOpen((o) => !o)}>
        {plural(ranges.length, 'range')}
      </HeaderChip>
      {open && (
        <ul role="menu" className="absolute right-0 top-[25px] z-30 min-w-[230px] overflow-hidden rounded-[6px] border border-line-strong bg-panel py-1 shadow-pop">
          {ranges.map((r) => (
            <li key={r.id}>
              <button
                role="menuitem"
                onClick={() => (setOpen(false), onPick(r.id))}
                className={cn('flex w-full items-center justify-between gap-3 px-3 py-[6px] text-left text-[11px] hover:bg-raised', r.id === current ? 'text-accent' : 'text-ink')}
              >
                <span className="font-mono">{r.cidr}</span>
                <span className="truncate text-[10px] text-ink-faint">{r.authorized ? r.label : 'not authorized'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface Zoom {
  blocks: Block[];
  side: number;
  first: number;
  last: number;
  /** The window's place on the whole range's grid, for the minimap. */
  x0: number;
  y0: number;
}

const ZOOM = 64; // one Hilbert quarter of a 256-block range is a contiguous 8x8 square

function zoomWindow(blocks: Block[], side: number, selected: string | null): Zoom {
  if (blocks.length <= ZOOM) return { blocks, side, first: 0, last: blocks.length - 1, x0: 0, y0: 0 };
  const quarters = Math.ceil(blocks.length / ZOOM);
  const sel = blocks.find((b) => b.cidr === selected);
  const hostsIn = (q: number): number => blocks.slice(q * ZOOM, (q + 1) * ZOOM).reduce((n, b) => n + b.hosts.length, 0);
  const q = sel ? Math.floor(sel.index / ZOOM) : Array.from({ length: quarters }, (_, i) => i).sort((a, b) => hostsIn(b) - hostsIn(a))[0];
  const part = blocks.slice(q * ZOOM, (q + 1) * ZOOM);
  const x0 = Math.min(...part.map((b) => b.x));
  const y0 = Math.min(...part.map((b) => b.y));
  return { blocks: part.map((b) => ({ ...b, x: b.x - x0, y: b.y - y0 })), side: Math.sqrt(ZOOM), first: q * ZOOM, last: q * ZOOM + part.length - 1, x0, y0 };
}

function Notice({ children }: { children: React.ReactNode }): JSX.Element {
  return <p className="mb-4 rounded-lg border border-warn/30 bg-warn/[0.06] px-3.5 py-2.5 text-xs text-warn">{children}</p>;
}

function Tile({ value, label, tone }: { value: number; label: string; tone?: 'warn' }): JSX.Element {
  return (
    <div className={cn('min-w-[58px] rounded-[6px] border bg-canvas/60 px-[10px] py-[6px]', tone === 'warn' && value > 0 ? 'border-sev-medium/50' : 'border-line-strong')}>
      <p className={cn('font-display text-[17px] font-semibold leading-[20px] tabular', tone === 'warn' && value > 0 ? 'text-sev-medium' : 'text-ink')}>{value}</p>
      <p className="mt-[2px] text-[9px] leading-tight text-ink-faint">{label}</p>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }): JSX.Element {
  return (
    <span className="flex items-center gap-2">
      <span className={cn('h-1.5 w-1.5 rounded-full', className)} aria-hidden />
      {label}
    </span>
  );
}

/** The whole range at a glance: one cell per block, in the same Hilbert layout. */
function MiniMap({
  blocks,
  side,
  cidr,
  selected,
  window: win,
  scopeOf,
  onSelect,
}: {
  blocks: Block[];
  side: number;
  cidr: string;
  selected: string | null;
  window: Zoom | null;
  scopeOf: (b: Block) => BlockScope | null;
  onSelect: (cidr: string) => void;
}): JSX.Element {
  const cell = side > 8 ? 8 : 16;
  return (
    <div className="absolute bottom-[30px] right-[20px] hidden rounded-[6px] border border-line-strong bg-canvas/85 p-[8px] backdrop-blur md:block">
      <p className="mb-[8px] font-mono text-[8.5px] uppercase tracking-wider text-ink-faint">Whole {cidr}</p>
      <div className="relative grid gap-px" style={{ gridTemplateColumns: `repeat(${side}, ${cell}px)` }}>
        {win && (
          <span
            className="pointer-events-none absolute border border-dashed border-white/80"
            style={{ left: win.x0 * (cell + 1) - 2, top: win.y0 * (cell + 1) - 2, width: win.side * (cell + 1) + 3, height: win.side * (cell + 1) + 3 }}
            aria-hidden
          />
        )}
        {Array.from({ length: side * side }, (_, i) => {
          const x = i % side;
          const y = Math.floor(i / side);
          const b = blocks.find((bl) => bl.x === x && bl.y === y);
          const scope = b ? scopeOf(b) : null;
          return (
            <button
              key={i}
              type="button"
              disabled={!b}
              onClick={() => b && onSelect(b.cidr)}
              aria-label={b ? `${b.cidr}, ${b.hosts.length} hosts` : 'outside the range'}
              style={{ width: cell, height: cell }}
              className={cn(
                'rounded-[1px]',
                !b ? 'bg-transparent' : scope === 'authorized' ? 'bg-accent' : scope === 'unverified' ? 'bg-sev-medium' : b.probed ? 'bg-[#16243a]' : 'bg-[#0f1828]',
                b?.cidr === selected && 'outline outline-1 outline-offset-1 outline-white/90',
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

function BlockPanel({
  block,
  range,
  assets,
  scope,
  disabled,
  onSweep,
  onAuthorize,
}: {
  block: Block | null;
  range: ReconRange | null;
  assets: Asset[] | undefined;
  scope: BlockScope | null;
  disabled: boolean;
  onSweep: (cidr: string) => void;
  onAuthorize: () => void;
}): JSX.Element {
  return (
    <section className="card flex h-[508px] flex-col overflow-hidden border-accent/30" aria-label="Selected block">
      {!block ? (
        <p className="p-5 text-xs text-ink-faint">Select a block on the map.</p>
      ) : (
        <>
          <div className="px-[15px] pb-[8px] pt-[13px]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-accent">Selected block</p>
              {scope && <span className="rounded-[3px] bg-raised px-[6px] text-[9.5px] leading-[16px] text-ink-muted">{scope}</span>}
              {!scope && range && <span className="rounded-[3px] bg-raised px-[6px] text-[9.5px] leading-[16px] text-ink-muted">{range.authorized ? 'authorized' : 'not authorized'}</span>}
            </div>
            <h2 className="mt-[10px] font-mono text-[17px] font-semibold text-ink">{block.cidr}</h2>
            <p className="mt-[8px] text-[10.5px] leading-[14px] text-ink-muted">
              Block #{block.index} on the curve · {plural(block.hosts.length, 'host')} · {plural(block.openPorts, 'open port')}
              {range && range.label !== range.cidr ? ` · ${range.label}` : ''}
              {block.probed ? '' : ' · not swept yet'}
            </p>
          </div>
          <ul className="min-h-0 flex-1 space-y-[7px] overflow-y-auto px-[15px] pb-2">
            {block.hosts.length === 0 ? (
              <li className="px-2 py-3 text-[11px] text-ink-faint">{block.probed ? 'Swept: no host in this block answered.' : 'No sweep has covered this block yet.'}</li>
            ) : (
              block.hosts.map((h) => {
                const ok = isAuthorized(h, assets);
                return (
                  <li key={h.address} className={cn('rounded-[5px] border border-l-2 border-line-strong bg-canvas/40 py-[6px] pl-[10px] pr-[10px]', ok ? 'border-l-accent' : 'border-l-sev-medium')}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-mono text-[11px] font-semibold leading-[14px] text-ink">{h.address}</p>
                      <span className={cn('text-[9.5px]', ok ? 'text-ok' : 'text-sev-medium')}>{ok ? 'authorized' : 'unverified'}</span>
                    </div>
                    <p className="truncate text-[10.5px] leading-[14px] text-ink">{h.hostname ?? '—'}</p>
                    <p className="truncate font-mono text-[9px] leading-[13px] text-ink-faint">
                      {h.ports.length ? h.ports.map((p) => p.port).join(', ') : 'no open ports in the scanned set'}
                      {h.ports.length ? ` · ${serviceSummary(h)}` : ''}
                    </p>
                  </li>
                );
              })
            )}
          </ul>
          <div className="grid grid-cols-2 gap-[8px] px-[15px] pb-[13px] pt-[8px]">
            <Button variant="primary" className="justify-center" disabled={disabled || !range} onClick={() => onSweep(block.cidr)}>
              Scan block
            </Button>
            <Button className="justify-center" onClick={onAuthorize}>
              Authorize new
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

function StageIcon({ state }: { state: SweepStage['state'] }): JSX.Element {
  if (state === 'completed') return <CheckCircle2 className="h-[19px] w-[19px] text-ok" strokeWidth={1.5} />;
  if (state === 'running') return <Loader2 className="h-[19px] w-[19px] animate-spin text-accent" strokeWidth={1.5} />;
  if (state === 'failed') return <XCircle className="h-[19px] w-[19px] text-bad" strokeWidth={1.5} />;
  if (state === 'skipped' || state === 'cancelled') return <MinusCircle className="h-[19px] w-[19px] text-ink-faint" strokeWidth={1.5} />;
  return <CircleDashed className="h-[19px] w-[19px] text-ink-faint" strokeWidth={1.5} />;
}

function StageTracker({ sweep, onCancel }: { sweep: ReconSweep | null; onCancel?: () => void }): JSX.Element {
  if (!sweep) {
    return <Card className="mt-[13px] px-[15px] py-[14px] text-[11px] text-ink-faint">No sweep has run on this range yet. A sweep runs host discovery, a port scan, service detection and - if you ask for it - OS fingerprinting.</Card>;
  }
  return (
    <Card className="mt-[13px] px-[15px] py-[8px]">
      <div className="flex items-center gap-3">
        <ol className="flex min-w-0 flex-1 items-center">
          {sweep.stages.map((s, i) => (
            <li key={s.name} className={cn('flex min-w-0 items-center', i < sweep.stages.length - 1 && 'flex-1')}>
              <div className="flex shrink-0 items-center gap-2.5" title={s.detail ?? undefined}>
                <StageIcon state={s.state} />
                <div className="leading-tight">
                  <p className="whitespace-nowrap text-[11px] font-medium text-ink">
                    {STAGE_LABEL[s.name].title}
                    {s.state === 'running' && s.percent !== null && <span className="ml-1.5 font-mono text-[11px] text-accent">{s.percent}%</span>}
                  </p>
                  <p className="font-mono text-[9px] text-ink-faint">{STAGE_LABEL[s.name].flag}</p>
                </div>
              </div>
              {i < sweep.stages.length - 1 && <span className={cn('mx-[18px] h-px flex-1', s.state === 'completed' ? 'bg-ok/45' : 'bg-line-strong')} aria-hidden />}
            </li>
          ))}
        </ol>
        {sweep.duration_seconds !== null && <span className="shrink-0 font-mono text-[9.5px] text-ink-faint">{formatDuration(sweep.duration_seconds)}</span>}
        {onCancel && (
          <Button size="sm" icon={<Square className="h-3 w-3" />} onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
      {sweep.error && <p className="mt-3 rounded-lg border border-bad/25 bg-bad/[0.06] px-3 py-2 text-2xs text-bad">{sweep.error}</p>}
    </Card>
  );
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
}

function HostTable({ hosts, assets, loading, onPick }: { hosts: ReconHost[]; assets: Asset[] | undefined; loading: boolean; onPick: (h: ReconHost) => void }): JSX.Element {
  if (loading) return <SkeletonRows rows={6} />;
  if (!hosts.length) return <p className="px-5 py-6 text-xs text-ink-faint">No hosts to show. Hosts appear here once a sweep's host discovery finds them.</p>;
  return (
    <div className="max-h-[172px] overflow-auto">
      <table className="w-full min-w-[760px] text-left text-[11px]">
        <thead>
          <tr className="th">
            <th className="px-[15px] py-[8px] font-medium">Address</th>
            <th className="px-2 py-[8px] font-medium">Hostname</th>
            <th className="px-2 py-[8px] font-medium">OS guess</th>
            <th className="px-2 py-[8px] font-medium">Open ports</th>
            <th className="px-2 py-[8px] font-medium">Services</th>
            <th className="px-[15px] py-[8px] text-right font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {hosts.map((h) => {
            const ok = isAuthorized(h, assets);
            return (
              <tr key={h.address} onClick={() => onPick(h)} className="cursor-pointer border-t border-line transition-colors hover:bg-raised/50">
                <td className="h-[32.5px] px-[15px] font-mono text-ink">{h.address}</td>
                <td className="px-2 text-ink">{h.hostname ?? '—'}</td>
                <td className="px-2 text-ink">{h.os_name ? `${h.os_name}${h.os_accuracy ? ` (${h.os_accuracy}%)` : ''}` : '—'}</td>
                <td className="px-2 font-mono text-ink-muted">{h.ports.length ? h.ports.map((p) => p.port).join(', ') : '—'}</td>
                <td className="max-w-[300px] truncate px-2 text-ink">{serviceSummary(h)}</td>
                <td className="px-[15px] text-right">
                  <Badge tone={ok ? 'ok' : 'warn'}>{ok ? 'Authorized' : 'Unverified'}</Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ── dialogs ───────────────────────────────────────────────────── */

const CIDR = /^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/;

function ErrorLine({ error }: { error: string | null }): JSX.Element | null {
  if (!error) return null;
  return (
    <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
      {error}
    </p>
  );
}

function AddRangeDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (r: ReconRange) => void }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const [cidr, setCidr] = useState('');
  const [label, setLabel] = useState('');
  const [environment, setEnvironment] = useState<Environment>('lab');
  const [authorized, setAuthorized] = useState(true);
  const [reference, setReference] = useState('');
  const [approver, setApprover] = useState(operator ?? '');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCidr('');
    setLabel('');
    setEnvironment('lab');
    setAuthorized(true);
    setReference('');
    setApprover(operator ?? '');
    setError(null);
  }, [open, operator]);

  const cidrValid = CIDR.test(cidr.trim());
  const valid = cidrValid && (!authorized || (reference.trim() && approver.trim()));

  const submit = async (): Promise<void> => {
    setPending(true);
    setError(null);
    try {
      const created = await api.createReconRange({
        cidr: cidr.trim(),
        label: label.trim() || undefined,
        environment,
        authorized,
        authorization_ref: authorized ? reference.trim() : undefined,
        authorized_by: authorized ? approver.trim() : undefined,
        actor: operator ?? undefined,
      });
      toast.success(`${created.cidr} added`, authorized ? 'It can be swept now.' : 'Authorize it before sweeping.');
      await invalidate('/api/recon/ranges', '/api/activity');
      onCreated(created);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add an address range"
      description="An IPv4 range in CIDR form, no larger than a /16. Internal ranges must also be listed as lab targets in Settings → Security."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!valid} loading={pending} onClick={() => void submit()}>
            Add range
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Range" error={cidr && !cidrValid ? 'Enter an IPv4 range such as 10.0.0.0/24' : null}>
            {(id) => <Input id={id} value={cidr} onChange={(e) => setCidr(e.target.value)} placeholder="10.0.4.0/24" className="font-mono" spellCheck={false} />}
          </Field>
          <Field label="Label (optional)">{(id) => <Input id={id} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Lab web tier" />}</Field>
        </div>
        <Field label="Environment">
          {(id) => (
            <Select id={id} value={environment} onChange={(e) => setEnvironment(e.target.value as Environment)}>
              <option value="lab">Lab</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </Select>
          )}
        </Field>
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-line bg-canvas/40 p-3">
          <input type="checkbox" checked={authorized} onChange={(e) => setAuthorized(e.target.checked)} className="mt-0.5 accent-[#22d3ee]" />
          <span className="text-xs leading-relaxed text-ink-muted">
            <span className="font-medium text-ink">I have written authorization to test every address in this range.</span> A sweep sends traffic to all of them.
          </span>
        </label>
        {authorized && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Authorization reference" hint="Ticket, contract or change number">
              {(id) => <Input id={id} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="CHG-2041" />}
            </Field>
            <Field label="Authorized by">{(id) => <Input id={id} value={approver} onChange={(e) => setApprover(e.target.value)} />}</Field>
          </div>
        )}
        <ErrorLine error={error} />
      </div>
    </Modal>
  );
}

function AuthorizeRangeDialog({ range, onClose }: { range: ReconRange; onClose: () => void }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const [reference, setReference] = useState('');
  const [approver, setApprover] = useState(operator ?? '');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (): Promise<void> => {
    setPending(true);
    try {
      await api.setReconAuthorization(range.id, { authorized: true, authorization_ref: reference.trim(), authorized_by: approver.trim(), actor: operator ?? undefined });
      toast.success(`${range.cidr} authorized for sweeping`);
      await invalidate('/api/recon/ranges', `/api/recon/ranges/${range.id}`, '/api/activity');
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Authorize ${range.cidr}`}
      description="Record the written permission that allows every address in this range to be tested."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!reference.trim() || !approver.trim()} loading={pending} onClick={() => void submit()}>
            Authorize
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Authorization reference">{(id) => <Input id={id} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="CHG-2041" />}</Field>
          <Field label="Authorized by">{(id) => <Input id={id} value={approver} onChange={(e) => setApprover(e.target.value)} />}</Field>
        </div>
        <ErrorLine error={error} />
      </div>
    </Modal>
  );
}

function SweepDialog({ range, cidr, onClose }: { range: ReconRange; cidr: string; onClose: () => void }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const [topPorts, setTopPorts] = useState<'100' | '1000'>('100');
  const [osDetection, setOsDetection] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const whole = cidr === range.cidr;
  const size = 2 ** (32 - Number(cidr.split('/')[1] ?? 32));

  const submit = async (): Promise<void> => {
    setPending(true);
    setError(null);
    try {
      await api.startSweep(range.id, {
        ...(whole ? {} : { cidr }),
        options: { top_ports: Number(topPorts) as 100 | 1000, os_detection: osDetection },
        actor: operator ?? undefined,
      });
      toast.success(`Sweep of ${cidr} started`);
      await invalidate(`/api/recon/ranges/${range.id}`, `/api/recon/ranges/${range.id}/sweeps`, '/api/recon/ranges', '/api/activity');
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Sweep ${cidr}`}
      description={`${whole ? 'The whole range' : `A block of ${range.cidr}`} · ${size.toLocaleString()} addresses · authorization ${range.authorization_ref}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" icon={<Radar className="h-4 w-4" />} disabled={!confirmed} loading={pending} onClick={() => void submit()}>
            Start sweep
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Segmented
          label="Ports to scan"
          value={topPorts}
          onChange={setTopPorts}
          options={[
            { value: '100', label: 'Top 100 TCP ports' },
            { value: '1000', label: 'Top 1,000 TCP ports' },
          ]}
        />
        <Toggle
          checked={osDetection}
          onChange={setOsDetection}
          label="OS fingerprinting"
          description="nmap -O needs administrator rights and Npcap. Without them the stage is recorded as skipped, with nmap's reason."
        />
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-line bg-canvas/40 p-3">
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 accent-[#22d3ee]" />
          <span className="text-xs leading-relaxed text-ink-muted">
            <span className="font-medium text-ink">I have permission to send traffic to every address in {cidr}.</span> nmap runs host discovery, then a TCP connect port scan and
            version detection of the hosts that answer.
          </span>
        </label>
        <p className="flex items-start gap-2 text-2xs text-ink-faint">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          The backend checks the range's authorization and the lab-target policy again before nmap starts, and never probes cloud metadata addresses.
        </p>
        <ErrorLine error={error} />
      </div>
    </Modal>
  );
}
