import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Plus, Radar, Search, Server, ShieldCheck, ShieldOff } from 'lucide-react';
import { AssetCity } from '@/components/AssetCity';
import { useAssetModels } from '@/components/AssetSkyline';
import { HudFrame } from '@/components/HudFrame';
import { SeverityStrip } from '@/components/SeverityStrip';
import { StatusIndicator } from '@/components/StatusIndicator';
import { isActiveScan, useAssets, useCurrentFindings, useScans } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { cn, plural, severityCounts, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import type { Asset, Environment, Scan } from '@/lib/types';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Modal,
  PageHeader,
  ScanStatusBadge,
  Segmented,
  Select,
  SkeletonRows,
  Stat,
  useToast,
} from '@/ui';

export function AssetsPage(): JSX.Element {
  const assets = useAssets();
  const scans = useScans();
  const findings = useCurrentFindings();
  const [registering, setRegistering] = useState(false);
  const [query, setQuery] = useState('');
  const [env, setEnv] = useState<Environment | 'all'>('all');
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const models = useAssetModels(assets.data, findings.data, scans.data);

  const lastScan = useMemo(() => {
    const map = new Map<string, Scan>();
    for (const s of scans.data ?? []) if (s.asset_id && !map.has(s.asset_id)) map.set(s.asset_id, s);
    return map;
  }, [scans.data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (assets.data ?? []).filter((a) => (env === 'all' || a.environment === env) && (!q || [a.host, a.name, a.authorization_ref].some((v) => v?.toLowerCase().includes(q))));
  }, [assets.data, query, env]);

  const authorized = (assets.data ?? []).filter((a) => a.authorized).length;
  const production = (assets.data ?? []).filter((a) => a.environment === 'production').length;
  const never = (assets.data ?? []).filter((a) => !lastScan.has(a.id)).length;

  return (
    <>
      <PageHeader
        eyebrow="Recon · targets"
        title="Assets"
        description="Hosts VISTA may know about. Only an asset with a recorded authorization can be scanned or re-tested."
        icon={<Server className="h-5 w-5" />}
        actions={
          <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setRegistering(true)}>
            Register asset
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat index={0} label="Assets" value={assets.data?.length ?? '—'} loading={assets.loading} />
        <Stat index={1} label="Authorized" value={assets.data ? `${authorized}/${assets.data.length}` : '—'} tone="ok" loading={assets.loading} />
        <Stat index={2} label="Production" value={production} tone={production ? 'warn' : 'default'} loading={assets.loading} />
        <Stat index={3} label="Never scanned" value={never} loading={assets.loading || scans.loading} />
      </div>

      {!assets.loading && !assets.error && (assets.data?.length ?? 0) > 0 && (
        <HudFrame designation="Skyline" className="mt-5 overflow-hidden p-5">
          <AssetCity models={models} selectedId={selectedAssetId} onSelect={setSelectedAssetId} />
        </HudFrame>
      )}

      <HudFrame designation="Inventory" className="mt-5 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <h2 className="mr-auto text-[13.5px] font-semibold">Asset inventory</h2>
          <label className="flex h-8 w-full items-center gap-2 rounded-lg border border-line-strong bg-canvas/60 px-2.5 focus-within:border-accent/50 sm:w-56">
            <Search className="h-3.5 w-3.5 text-ink-faint" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Host, name or reference" aria-label="Filter assets" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-faint" />
          </label>
          <Segmented
            label="Environment"
            value={env}
            onChange={setEnv}
            options={[
              { value: 'all', label: 'All' },
              { value: 'production', label: 'Production' },
              { value: 'staging', label: 'Staging' },
              { value: 'lab', label: 'Lab' },
            ]}
          />
        </div>
        {assets.loading ? (
          <SkeletonRows rows={5} />
        ) : assets.error ? (
          <ErrorState error={assets.error} onRetry={assets.refresh} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<Server className="h-5 w-5" />}
            title={assets.data?.length ? 'No assets match' : 'No assets registered'}
            body={assets.data?.length ? undefined : 'Register a host and record who authorized testing it. Only authorized assets can be scanned.'}
            action={
              !assets.data?.length && (
                <Button variant="primary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setRegistering(true)}>
                  Register asset
                </Button>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((a) => (
              <AssetRow
                key={a.id}
                asset={a}
                lastScan={lastScan.get(a.id)}
                busy={(scans.data ?? []).some((s) => s.asset_id === a.id && isActiveScan(s))}
                findings={(findings.data ?? []).filter((f) => f.target === a.host && f.verify_status !== 'FIXED')}
              />
            ))}
          </ul>
        )}
      </HudFrame>

      <Card className="mt-5 p-5">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div className="text-xs leading-relaxed text-ink-muted">
            <p className="font-semibold text-ink">Authorized testing only</p>
            <p className="mt-1 max-w-3xl">
              Scanning sends real traffic to the target. Register only systems you own or have written permission to test, and record that permission&apos;s
              reference. The backend re-checks authorization before every scan and every re-test, and refuses private or loopback addresses unless they are listed as
              lab targets in <Link to="/settings/security" className="text-accent hover:underline">Settings → Security</Link>.
            </p>
          </div>
        </div>
      </Card>

      <RegisterAsset open={registering} onClose={() => setRegistering(false)} />
    </>
  );
}

function AssetRow({ asset, lastScan, busy, findings }: { asset: Asset; lastScan?: Scan; busy: boolean; findings: { severity: import('@/lib/types').Severity }[] }): JSX.Element {
  const navigate = useNavigate();
  const { operator } = useSession();
  const toast = useToast();
  const [authorizing, setAuthorizing] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [pending, setPending] = useState(false);
  const counts = severityCounts(findings);

  const revoke = async (): Promise<void> => {
    setPending(true);
    try {
      await api.setAuthorization(asset.id, { authorized: false, actor: operator ?? undefined });
      toast.info(`Authorization for ${asset.host} revoked`);
      setRevoking(false);
      await invalidate('/api/assets', '/api/activity');
    } catch (err) {
      toast.error('Could not revoke authorization', errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <li className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] md:items-center">
      <div className="flex min-w-0 items-start gap-3">
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border', asset.authorized ? 'border-ok/30 bg-ok/10 text-ok' : 'border-line-strong bg-raised text-ink-faint')}>
          {asset.authorized ? <ShieldCheck className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-mono text-[13px] font-medium text-ink">{asset.host}</p>
            <Badge tone={asset.environment === 'production' ? 'bad' : asset.environment === 'staging' ? 'warn' : 'neutral'}>{asset.environment}</Badge>
          </div>
          <p className="mt-0.5 truncate text-xs text-ink-faint">
            {asset.name !== asset.host ? `${asset.name} · ` : ''}
            {asset.authorized ? `${asset.authorization_ref} · ${asset.authorized_by}` : 'Not authorized for scanning'}
          </p>
        </div>
      </div>
      <div className="min-w-0">
        {findings.length ? (
          <>
            <SeverityStrip counts={counts} />
            <p className="mt-1.5 text-2xs text-ink-faint">
              {plural(findings.length, 'open finding')}
              {counts.critical ? ` · ${counts.critical} critical` : ''}
              {counts.high ? ` · ${counts.high} high` : ''}
            </p>
          </>
        ) : (
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-faint">{lastScan ? 'No open findings' : 'Awaiting scan'}</p>
        )}
      </div>
      <div className="min-w-0 text-xs">
        {busy ? (
          <StatusIndicator tone="accent" label="Scanning" live />
        ) : lastScan ? (
          <Link to={`/scans/${lastScan.id}`} className="flex items-center gap-2 text-ink-muted hover:text-accent-soft">
            <ScanStatusBadge status={lastScan.status} />
            <span>{timeAgo(lastScan.started_at)}</span>
          </Link>
        ) : (
          <span className="text-ink-faint">Never scanned</span>
        )}
      </div>
      <div className="flex items-center gap-2 md:justify-end">
        {asset.authorized ? (
          <>
            <Button size="sm" variant="ghost" onClick={() => setRevoking(true)}>
              Revoke
            </Button>
            <Button size="sm" variant="primary" icon={<Radar className="h-3.5 w-3.5" />} disabled={busy} onClick={() => navigate(`/scans?new=1&asset=${asset.id}`)}>
              Scan
            </Button>
          </>
        ) : (
          <Button size="sm" icon={<ShieldCheck className="h-3.5 w-3.5" />} onClick={() => setAuthorizing(true)}>
            Authorize
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={revoking}
        onClose={() => setRevoking(false)}
        onConfirm={() => void revoke()}
        loading={pending}
        tone="danger"
        title={`Revoke authorization for ${asset.host}?`}
        confirmLabel="Revoke"
        body="The host stays registered but can no longer be scanned or re-tested until it is authorized again."
      />
      <AuthorizeDialog asset={asset} open={authorizing} onClose={() => setAuthorizing(false)} />
    </li>
  );
}

const HOST = /^[a-z0-9.:-]{1,253}$/i;

function RegisterAsset({ open, onClose }: { open: boolean; onClose: () => void }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const [host, setHost] = useState('');
  const [name, setName] = useState('');
  const [environment, setEnvironment] = useState<Environment>('lab');
  const [authorized, setAuthorized] = useState(true);
  const [reference, setReference] = useState('');
  const [approver, setApprover] = useState(operator ?? '');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setHost('');
    setName('');
    setEnvironment('lab');
    setAuthorized(true);
    setReference('');
    setApprover(operator ?? '');
    setError(null);
  }, [open, operator]);

  const hostValid = HOST.test(host.trim()) && !host.trim().startsWith('-');
  const valid = hostValid && (!authorized || (reference.trim() && approver.trim()));

  const submit = async (): Promise<void> => {
    setPending(true);
    setError(null);
    try {
      await api.createAsset({
        host: host.trim(),
        name: name.trim() || undefined,
        environment,
        authorized,
        authorization_ref: authorized ? reference.trim() : undefined,
        authorized_by: authorized ? approver.trim() : undefined,
        actor: operator ?? undefined,
      });
      toast.success(`${host.trim()} registered`, authorized ? 'It can be scanned now.' : 'Authorize it before scanning.');
      await invalidate('/api/assets', '/api/activity');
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
      title="Register an asset"
      description="A bare hostname or IP address. URLs, ranges and command-line options are rejected."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!valid} loading={pending} onClick={() => void submit()}>
            Register
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Host" error={host && !hostValid ? 'Enter a hostname or IP address' : null}>
            {(id) => <Input id={id} value={host} onChange={(e) => setHost(e.target.value)} placeholder="10.0.0.12 or app.lab.internal" className="font-mono" spellCheck={false} />}
          </Field>
          <Field label="Display name (optional)">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder="Staging API" />}</Field>
        </div>
        <Field label="Environment" hint="Production findings are prioritized higher; lab findings lower.">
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
            <span className="font-medium text-ink">I have written authorization to test this host.</span> The reference and approver are stored with every scan of it.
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
        {error && (
          <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}

function AuthorizeDialog({ asset, open, onClose }: { asset: Asset; open: boolean; onClose: () => void }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const [reference, setReference] = useState('');
  const [approver, setApprover] = useState(operator ?? '');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setReference('');
      setApprover(operator ?? '');
      setError(null);
    }
  }, [open, operator]);

  const submit = async (): Promise<void> => {
    setPending(true);
    try {
      await api.setAuthorization(asset.id, { authorized: true, authorization_ref: reference.trim(), authorized_by: approver.trim(), actor: operator ?? undefined });
      toast.success(`${asset.host} authorized for scanning`);
      await invalidate('/api/assets', '/api/activity');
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
      title={`Authorize ${asset.host}`}
      description="Record the written permission that allows this host to be tested."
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Authorization reference">{(id) => <Input id={id} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="CHG-2041" />}</Field>
        <Field label="Authorized by">{(id) => <Input id={id} value={approver} onChange={(e) => setApprover(e.target.value)} />}</Field>
      </div>
      {error && (
        <p className="mt-4 rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}
