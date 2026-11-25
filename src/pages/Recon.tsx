import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CircleDashed, Grid3x3, Loader2, MinusCircle, Plus, Radar, ShieldCheck, Square, XCircle } from 'lucide-react';
import { AddressSpaceMap } from '@/components/AddressSpaceMap';
import { HudFrame } from '@/components/HudFrame';
import { useAssets, useReconRange, useReconRanges } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { cn, plural, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import { assetFor, isDbPort, isWebPort, layoutBlocks, serviceSummary, type Block } from '@/lib/recon';
import type { Asset, Environment, ReconHost, ReconRange, ReconSweep, SweepStage } from '@/lib/types';
import { Badge, Button, Card, CardHeader, EmptyState, ErrorState, Field, Input, Modal, PageHeader, Segmented, Select, SkeletonRows, Toggle, useToast } from '@/ui';

const STAGE_LABEL: Record<SweepStage['name'], { title: string; flag: string }> = {
  discovery: { title: 'Host discovery', flag: 'nmap -sn' },
  ports: { title: 'Port scan', flag: 'nmap -sT' },
  services: { title: 'Service / version', flag: 'nmap -sV' },
  os: { title: 'OS fingerprint', flag: 'nmap -O' },
};

type HostFilter = 'all' | 'web' | 'database' | 'unregistered';

export function ReconPage(): JSX.Element {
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
  const latest = sweeps.data?.[0] ?? null;
  const active = latest && (latest.status === 'queued' || latest.status === 'running') ? latest : null;

  // Default to the busiest block once data arrives (or when the range changes).
  useEffect(() => {
    if (!layout) return;
    if (selectedBlock && layout.blocks.some((b) => b.cidr === selectedBlock)) return;
    const busiest = [...layout.blocks].sort((a, b) => b.openPorts - a.openPorts || b.hosts.length - a.hosts.length)[0];
    setSelectedBlock(busiest?.cidr ?? null);
  }, [layout, selectedBlock]);

  const block = layout?.blocks.find((b) => b.cidr === selectedBlock) ?? null;
  const hosts = view.data?.hosts ?? [];
  const services = new Set(hosts.flatMap((h) => h.ports.map((p) => p.service).filter(Boolean))).size;
  const openPorts = hosts.reduce((n, h) => n + h.ports.length, 0);
  const unregistered = hosts.filter((h) => !assetFor(h, assets.data)?.authorized);
  const shown = hosts.filter((h) =>
    filter === 'all' ? true : filter === 'web' ? h.ports.some(isWebPort) : filter === 'database' ? h.ports.some(isDbPort) : !assetFor(h, assets.data)?.authorized,
  );

  return (
    <>
      <PageHeader
        eyebrow="01 · Discover · reconnaissance"
        title="Reconnaissance"
        description={
          latest
            ? `Host and service discovery · last sweep of ${latest.cidr} ${latest.status === 'running' || latest.status === 'queued' ? 'is running' : `${latest.status} ${timeAgo(latest.finished_at ?? latest.started_at)}`}`
            : 'Host and service discovery across an authorized address range. Every block and host shown comes from a real nmap sweep.'
        }
        icon={<Grid3x3 className="h-5 w-5" />}
        actions={
          <>
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setAdding(true)}>
              Add range
            </Button>
            {range && (
              <Button
                variant="primary"
                icon={<Radar className="h-4 w-4" />}
                disabled={Boolean(active)}
                onClick={() => (range.authorized ? setSweeping({ range, cidr: range.cidr }) : setAuthorizing(range))}
              >
                {range.authorized ? 'Sweep range' : 'Authorize range'}
              </Button>
            )}
          </>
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
          <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Address ranges">
            {ranges.data.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setRangeId(r.id);
                  setSelectedBlock(null);
                }}
                aria-pressed={r.id === rangeId}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors',
                  r.id === rangeId ? 'border-accent/50 bg-accent/10 text-ink' : 'border-line-strong text-ink-muted hover:text-ink',
                )}
              >
                {r.cidr}
                <span className={cn('h-1.5 w-1.5 rounded-full', r.authorized ? (r.policy.allowed ? 'bg-ok' : 'bg-warn') : 'bg-ink-faint')} aria-hidden />
                <span className="font-sans text-2xs text-ink-faint">{r.label !== r.cidr ? r.label : ''}</span>
              </button>
            ))}
          </div>

          {range && !range.authorized && (
            <Notice tone="warn">
              {range.cidr} is not authorized. Record the written permission to test it before it can be swept.{' '}
              <button className="underline underline-offset-2" onClick={() => setAuthorizing(range)}>
                Authorize
              </button>
            </Notice>
          )}
          {range && range.authorized && !range.policy.allowed && (
            <Notice tone="warn">
              {range.policy.reason}{' '}
              <Link className="underline underline-offset-2" to="/settings/security">
                Settings → Security
              </Link>
            </Notice>
          )}

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
            <HudFrame designation="Address-space map" className="min-w-0 overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
                <div>
                  <p className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-faint">Address space · {range?.cidr}</p>
                  <p className="mt-1 text-2xs text-ink-faint">
                    {layout
                      ? `${(layout.blockPrefix === 32 ? plural(layout.blocks.length, 'address', 'addresses') : plural(layout.blocks.length, `/${layout.blockPrefix} block`))} on a Hilbert curve · neighbours stay neighbours · height = open ports`
                      : '—'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Tile value={hosts.length} label="hosts up" />
                  <Tile value={openPorts} label="open ports" />
                  <Tile value={services} label="services" />
                  <Tile value={unregistered.length} label="not an authorized asset" tone={unregistered.length ? 'warn' : undefined} />
                </div>
              </div>
              {view.loading && !view.data ? (
                <SkeletonRows rows={8} />
              ) : view.error && !view.data ? (
                <ErrorState error={view.error} onRetry={view.refresh} />
              ) : layout ? (
                <div className="px-4 py-2">
                  <AddressSpaceMap blocks={layout.blocks} side={layout.side} selected={selectedBlock} onSelect={setSelectedBlock} />
                </div>
              ) : null}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line px-5 py-2.5 text-2xs text-ink-faint">
                <Legend className="bg-accent" label="Hosts answered" />
                <Legend className="bg-[#2a2a31]" label="Swept · no host answered" />
                <Legend className="bg-[#141418] ring-1 ring-line-strong" label="Not swept yet" />
                <span className="ml-auto">{view.data?.swept.length ? `${plural(view.data.swept.length, 'sweep')} with completed discovery` : 'no completed sweep yet'}</span>
              </div>
            </HudFrame>

            <BlockPanel
              block={block}
              range={range}
              assets={assets.data}
              disabled={Boolean(active)}
              onSweep={(cidr) => range && (range.authorized ? setSweeping({ range, cidr }) : setAuthorizing(range))}
            />
          </div>

          <StageTracker sweep={latest} onCancel={active ? () => void cancelSweep(active) : undefined} />

          <HudFrame className="mt-5 overflow-hidden">
            <CardHeader
              title="Discovered hosts"
              subtitle="Each address as the most recent sweep of its block saw it. Hosts are observations, not assets: register one on Assets to scan it for vulnerabilities."
              actions={
                <Segmented
                  label="Filter hosts"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: 'all', label: `All ${hosts.length}` },
                    { value: 'web', label: 'Web' },
                    { value: 'database', label: 'Database' },
                    { value: 'unregistered', label: `Not an asset ${unregistered.length}` },
                  ]}
                />
              }
            />
            <HostTable hosts={shown} assets={assets.data} loading={view.loading && !view.data} onPick={(h) => setSelectedBlock(layout?.blocks.find((b) => b.hosts.includes(h))?.cidr ?? null)} />
          </HudFrame>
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

function Notice({ tone, children }: { tone: 'warn'; children: React.ReactNode }): JSX.Element {
  return <p className={cn('mb-4 rounded-lg border px-3.5 py-2.5 text-xs', tone === 'warn' && 'border-warn/30 bg-warn/[0.06] text-warn')}>{children}</p>;
}

function Tile({ value, label, tone }: { value: number; label: string; tone?: 'warn' }): JSX.Element {
  return (
    <div className="min-w-[72px] rounded-lg border border-line-strong bg-canvas/50 px-3 py-1.5">
      <p className={cn('font-display text-lg font-semibold tabular', tone === 'warn' ? 'text-warn' : 'text-ink')}>{value}</p>
      <p className="text-[10px] leading-tight text-ink-faint">{label}</p>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }): JSX.Element {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn('h-2 w-2 rounded-sm', className)} aria-hidden />
      {label}
    </span>
  );
}

function AssetBadge({ host, assets }: { host: ReconHost; assets: Asset[] | undefined }): JSX.Element {
  const asset = assetFor(host, assets);
  if (asset?.authorized) return <Badge tone="ok">Authorized asset</Badge>;
  if (asset) return <Badge tone="warn">Asset · not authorized</Badge>;
  return <Badge tone="neutral">Not an asset</Badge>;
}

function BlockPanel({
  block,
  range,
  assets,
  disabled,
  onSweep,
}: {
  block: Block | null;
  range: ReconRange | null;
  assets: Asset[] | undefined;
  disabled: boolean;
  onSweep: (cidr: string) => void;
}): JSX.Element {
  return (
    <HudFrame designation="Selected block" className="flex min-h-[360px] flex-col overflow-hidden">
      {!block ? (
        <p className="p-5 text-xs text-ink-faint">Select a block on the map.</p>
      ) : (
        <>
          <div className="border-b border-line px-5 py-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-mono text-[17px] font-semibold text-ink">{block.cidr}</h2>
              {range && <Badge tone={range.authorized ? 'ok' : 'neutral'}>{range.authorized ? 'in authorized range' : 'range not authorized'}</Badge>}
            </div>
            <p className="mt-1 text-2xs text-ink-faint">
              Block #{block.index} on the curve · {plural(block.hosts.length, 'host')} · {plural(block.openPorts, 'open port')}
              {block.probed ? '' : ' · not swept yet'}
            </p>
          </div>
          <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
            {block.hosts.length === 0 ? (
              <li className="px-2 py-3 text-xs text-ink-faint">{block.probed ? 'Swept: no host in this block answered.' : 'No sweep has covered this block yet.'}</li>
            ) : (
              block.hosts.map((h) => {
                const authorized = assetFor(h, assets)?.authorized;
                return (
                  <li key={h.address} className={cn('rounded-lg border border-line bg-canvas/40 p-3', authorized ? 'border-l-2 border-l-ok/60' : 'border-l-2 border-l-warn/60')}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-semibold text-ink">{h.address}</p>
                        <p className="truncate text-2xs text-ink-muted">{h.hostname ?? '—'}</p>
                      </div>
                      <AssetBadge host={h} assets={assets} />
                    </div>
                    <p className="mt-1.5 truncate font-mono text-[10.5px] text-ink-faint">
                      {h.ports.length ? h.ports.map((p) => p.port).join(', ') : 'no open ports in the scanned set'}
                      {h.ports.length ? ` · ${serviceSummary(h)}` : ''}
                    </p>
                  </li>
                );
              })
            )}
          </ul>
          <div className="flex gap-2 border-t border-line p-3">
            <Button variant="primary" className="flex-1 justify-center" disabled={disabled || !range} onClick={() => onSweep(block.cidr)}>
              Sweep block
            </Button>
            <Link to="/assets" className="flex-1">
              <Button className="w-full justify-center">Register an asset</Button>
            </Link>
          </div>
        </>
      )}
    </HudFrame>
  );
}

function StageIcon({ state }: { state: SweepStage['state'] }): JSX.Element {
  if (state === 'completed') return <CheckCircle2 className="h-5 w-5 text-ok" />;
  if (state === 'running') return <Loader2 className="h-5 w-5 animate-spin text-accent" />;
  if (state === 'failed') return <XCircle className="h-5 w-5 text-bad" />;
  if (state === 'skipped' || state === 'cancelled') return <MinusCircle className="h-5 w-5 text-ink-faint" />;
  return <CircleDashed className="h-5 w-5 text-ink-faint" />;
}

function StageTracker({ sweep, onCancel }: { sweep: ReconSweep | null; onCancel?: () => void }): JSX.Element {
  if (!sweep) {
    return (
      <Card className="mt-5 px-5 py-4 text-xs text-ink-faint">No sweep has run on this range yet. A sweep runs host discovery, a port scan, service detection and - if you ask for it - OS fingerprinting.</Card>
    );
  }
  return (
    <Card className="mt-5 px-5 py-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-2xs text-ink-faint">
        <span className="font-mono">
          sweep of {sweep.cidr} · {sweep.status.replace('_', ' ')} · top {sweep.options.top_ports} ports{sweep.requested_by ? ` · by ${sweep.requested_by}` : ''}
          {sweep.scanner_version ? ` · nmap ${sweep.scanner_version}` : ''}
        </span>
        <span className="flex items-center gap-3">
          {sweep.duration_seconds !== null && <span className="font-mono">{formatDuration(sweep.duration_seconds)}</span>}
          {onCancel && (
            <Button size="sm" icon={<Square className="h-3 w-3" />} onClick={onCancel}>
              Cancel sweep
            </Button>
          )}
        </span>
      </div>
      <ol className="grid gap-3 md:grid-cols-4">
        {sweep.stages.map((s, i) => (
          <li key={s.name} className="flex min-w-0 items-start gap-2.5">
            <StageIcon state={s.state} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-ink">
                {STAGE_LABEL[s.name].title}
                {s.state === 'running' && s.percent !== null && <span className="ml-1.5 font-mono text-2xs text-accent-soft">{s.percent}%</span>}
              </p>
              <p className="font-mono text-2xs text-ink-faint">{STAGE_LABEL[s.name].flag}</p>
              {s.detail && <p className={cn('mt-0.5 text-2xs leading-snug', s.state === 'failed' ? 'text-bad' : 'text-ink-muted')}>{s.detail}</p>}
            </div>
            {i < sweep.stages.length - 1 && <span className={cn('mt-2.5 hidden h-px w-6 shrink-0 md:block', s.state === 'completed' ? 'bg-ok/50' : 'bg-line-strong')} aria-hidden />}
          </li>
        ))}
      </ol>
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
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-xs">
        <thead>
          <tr className="border-b border-line text-2xs uppercase tracking-wider text-ink-faint">
            <th className="px-5 py-2 font-semibold">Address</th>
            <th className="px-3 py-2 font-semibold">Hostname</th>
            <th className="px-3 py-2 font-semibold">OS guess</th>
            <th className="px-3 py-2 font-semibold">Open ports</th>
            <th className="px-3 py-2 font-semibold">Services</th>
            <th className="px-5 py-2 text-right font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {hosts.map((h) => (
            <tr key={h.address} onClick={() => onPick(h)} className="cursor-pointer border-b border-line transition-colors hover:bg-raised/50">
              <td className="px-5 py-2.5 font-mono text-ink">{h.address}</td>
              <td className="px-3 py-2.5 text-ink-muted">{h.hostname ?? '—'}</td>
              <td className="px-3 py-2.5 text-ink-muted">{h.os_name ? `${h.os_name}${h.os_accuracy ? ` (${h.os_accuracy}%)` : ''}` : '—'}</td>
              <td className="px-3 py-2.5 font-mono text-ink-faint">{h.ports.length ? h.ports.map((p) => p.port).join(', ') : '—'}</td>
              <td className="max-w-[260px] truncate px-3 py-2.5 text-ink-muted">{serviceSummary(h)}</td>
              <td className="px-5 py-2.5 text-right">
                <AssetBadge host={h} assets={assets} />
              </td>
            </tr>
          ))}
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
          <input type="checkbox" checked={authorized} onChange={(e) => setAuthorized(e.target.checked)} className="mt-0.5 accent-[#f0682a]" />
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
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 accent-[#f0682a]" />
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
