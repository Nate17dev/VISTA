import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Upload, ScanLine, ShieldOff, MoreHorizontal, Globe, Server, Cloud, Network, AppWindow } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { FilterBar, FilterSelect } from '@/components/common/FilterBar';
import {
  Panel,
  TableShell,
  Th,
  Td,
  Tr,
  Badge,
  Button,
  LinkButton,
  DemoBadge,
  EmptyState,
  ConfirmDialog,
  Checkbox,
  Tooltip,
  useToast,
} from '@/components/ui';
import { MOCK_ASSETS } from '@/services/mock/assets';
import { ASSET_TYPE_LABEL, ENV_CLASS, ENV_LABEL, riskBand, SEVERITY_DOT } from '@/utils/severity';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { Asset, AssetType, Environment } from '@/types';

const TYPE_ICON: Record<AssetType, JSX.Element> = {
  'web-app': <AppWindow className="h-3.5 w-3.5" />,
  api: <Server className="h-3.5 w-3.5" />,
  domain: <Globe className="h-3.5 w-3.5" />,
  ip: <Network className="h-3.5 w-3.5" />,
  cloud: <Cloud className="h-3.5 w-3.5" />,
};

type RiskFilter = 'all' | 'severe' | 'elevated' | 'moderate' | 'low';

export function Targets(): JSX.Element {
  const [search, setSearch] = useState('');
  const [env, setEnv] = useState<Environment | 'all'>('all');
  const [type, setType] = useState<AssetType | 'all'>('all');
  const [status, setStatus] = useState<Asset['status'] | 'all'>('all');
  const [risk, setRisk] = useState<RiskFilter>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmScan, setConfirmScan] = useState(false);
  const { push } = useToast();
  const navigate = useNavigate();

  const filtered = useMemo(
    () =>
      MOCK_ASSETS.filter((asset) => {
        if (env !== 'all' && asset.environment !== env) return false;
        if (type !== 'all' && asset.type !== type) return false;
        if (status !== 'all' && asset.status !== status) return false;
        if (risk !== 'all' && riskBand(asset.riskScore).label.toLowerCase() !== risk) return false;
        if (search) {
          const needle = search.toLowerCase();
          if (![asset.name, asset.host, asset.owner, ...asset.tags].join(' ').toLowerCase().includes(needle)) return false;
        }
        return true;
      }),
    [search, env, type, status, risk],
  );

  const activeFilters = [env, type, status, risk].filter((v) => v !== 'all').length;
  const selectable = filtered.filter((a) => a.authorized);
  const allSelected = selectable.length > 0 && selectable.every((a) => selected.includes(a.id));
  const unauthorizedSelected = selected.some((id) => !MOCK_ASSETS.find((a) => a.id === id)?.authorized);

  const toggle = (id: string): void =>
    setSelected((current) => (current.includes(id) ? current.filter((s) => s !== id) : [...current, id]));

  return (
    <div>
      <PageHeader
        stage="discover"
        crumbs={[{ label: 'Targets & Assets' }]}
        title="Targets & Assets"
        description="Every asset VISTA is authorized to test. An asset cannot be scanned until an owner has confirmed authorization in writing."
        meta={
          <>
            <DemoBadge label="Demo inventory" />
            <span className="text-[11px] text-ink-dim">
              {MOCK_ASSETS.filter((a) => a.authorized).length} authorized · {MOCK_ASSETS.filter((a) => !a.authorized).length}{' '}
              awaiting confirmation
            </span>
          </>
        }
        actions={
          <>
            <Button
              variant="quiet"
              icon={<Upload className="h-3.5 w-3.5" />}
              onClick={() =>
                push({
                  tone: 'info',
                  title: 'Import assets',
                  detail: 'CSV and CMDB import connect to /api/assets/import in a live deployment.',
                })
              }
            >
              Import assets
            </Button>
            <Button
              variant="secondary"
              icon={<ScanLine className="h-3.5 w-3.5" />}
              disabled={selected.length === 0}
              onClick={() => setConfirmScan(true)}
            >
              Scan selected{selected.length ? ` (${selected.length})` : ''}
            </Button>
            <LinkButton to="/targets/new" variant="primary" icon={<Plus className="h-3.5 w-3.5" />}>
              Add target
            </LinkButton>
          </>
        }
      />

      <div className="p-4 md:p-6">
        <Panel className="overflow-hidden">
          <FilterBar
            search={search}
            onSearch={setSearch}
            placeholder="Search by name, host, owner or tag…"
            activeCount={activeFilters}
            onClear={() => {
              setEnv('all');
              setType('all');
              setStatus('all');
              setRisk('all');
            }}
            right={
              <span className="text-[11px] text-ink-dim">
                {filtered.length} of {MOCK_ASSETS.length}
              </span>
            }
          >
            <FilterSelect
              label="Environment"
              value={env}
              onChange={setEnv}
              options={[
                { value: 'all', label: 'All environments' },
                { value: 'production', label: 'Production' },
                { value: 'staging', label: 'Staging' },
                { value: 'lab', label: 'Lab' },
              ]}
            />
            <FilterSelect
              label="Type"
              value={type}
              onChange={setType}
              options={[
                { value: 'all', label: 'All types' },
                { value: 'web-app', label: 'Web application' },
                { value: 'api', label: 'API' },
                { value: 'domain', label: 'Domain' },
                { value: 'ip', label: 'IP address' },
                { value: 'cloud', label: 'Cloud asset' },
              ]}
            />
            <FilterSelect
              label="Status"
              value={status}
              onChange={setStatus}
              options={[
                { value: 'all', label: 'Any status' },
                { value: 'active', label: 'Active' },
                { value: 'scanning', label: 'Scanning' },
                { value: 'paused', label: 'Paused' },
                { value: 'unverified', label: 'Unverified' },
              ]}
            />
            <FilterSelect
              label="Risk"
              value={risk}
              onChange={setRisk}
              options={[
                { value: 'all', label: 'Any risk' },
                { value: 'severe', label: 'Severe' },
                { value: 'elevated', label: 'Elevated' },
                { value: 'moderate', label: 'Moderate' },
                { value: 'low', label: 'Low' },
              ]}
            />
          </FilterBar>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<ShieldOff className="h-8 w-8" />}
              title="No assets match these filters"
              description="Widen the filters, or register a new authorized target."
              action={
                <LinkButton to="/targets/new" variant="primary" size="sm" icon={<Plus className="h-3.5 w-3.5" />}>
                  Add target
                </LinkButton>
              }
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <TableShell>
                  <thead>
                    <tr>
                      <Th className="w-9">
                        <Checkbox
                          checked={allSelected}
                          onChange={(next) => setSelected(next ? selectable.map((a) => a.id) : [])}
                          label={<span className="sr-only">Select all</span>}
                        />
                      </Th>
                      <Th>Asset</Th>
                      <Th>Type</Th>
                      <Th>Environment</Th>
                      <Th className="hidden lg:table-cell">Last scan</Th>
                      <Th>Risk</Th>
                      <Th>Status</Th>
                      <Th align="right">Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((asset) => {
                      const band = riskBand(asset.riskScore);
                      return (
                        <Tr key={asset.id} selected={selected.includes(asset.id)}>
                          <Td onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={selected.includes(asset.id)}
                              onChange={() => toggle(asset.id)}
                              disabled={!asset.authorized}
                              label={<span className="sr-only">Select {asset.name}</span>}
                            />
                          </Td>
                          <Td>
                            <Link to={`/assets/${asset.id}`} data-cursor="action" className="group/link block max-w-[260px]">
                              <span className="block truncate text-[13px] text-ink transition-colors group-hover/link:text-accent">
                                {asset.name}
                              </span>
                              <span className="mono block truncate text-[10px] text-ink-dim">{asset.host}</span>
                            </Link>
                          </Td>
                          <Td>
                            <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-muted">
                              {TYPE_ICON[asset.type]}
                              <span className="hidden xl:inline">{ASSET_TYPE_LABEL[asset.type]}</span>
                            </span>
                          </Td>
                          <Td>
                            <Badge size="xs" className={ENV_CLASS[asset.environment]}>
                              {ENV_LABEL[asset.environment]}
                            </Badge>
                          </Td>
                          <Td className="hidden text-[12px] lg:table-cell">{timeAgo(asset.lastScanAt)}</Td>
                          <Td>
                            <div className="flex items-center gap-2">
                              <span className={cn('mono w-6 text-[12px]', band.className)}>{asset.riskScore || '—'}</span>
                              <span className="h-1 w-14 overflow-hidden rounded-full bg-white/[0.06]">
                                <span
                                  className="block h-full rounded-full"
                                  style={{ width: `${asset.riskScore}%`, background: band.hex }}
                                />
                              </span>
                              <span className="hidden text-[10px] text-ink-dim xl:inline">{band.label}</span>
                            </div>
                          </Td>
                          <Td>
                            <StatusChip asset={asset} />
                          </Td>
                          <Td align="right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip content={asset.authorized ? 'Configure a scan' : 'Authorization required first'} side="left">
                                <button
                                  disabled={!asset.authorized}
                                  onClick={() => navigate(`/scans/configure?asset=${asset.id}`)}
                                  data-cursor={asset.authorized ? 'action' : 'disabled'}
                                  className="rounded p-1.5 text-ink-faint transition-colors hover:bg-white/[0.06] hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                  <ScanLine className="h-3.5 w-3.5" />
                                </button>
                              </Tooltip>
                              <Link
                                to={`/assets/${asset.id}`}
                                data-cursor="action"
                                aria-label={`Open ${asset.name}`}
                                className="rounded p-1.5 text-ink-faint transition-colors hover:bg-white/[0.06] hover:text-ink"
                              >
                                <MoreHorizontal className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </Td>
                        </Tr>
                      );
                    })}
                  </tbody>
                </TableShell>
              </div>

              {/* Mobile cards — the table is rebuilt, not shrunk */}
              <ul className="divide-y divide-hairline/25 md:hidden">
                {filtered.map((asset) => {
                  const band = riskBand(asset.riskScore);
                  return (
                    <li key={asset.id}>
                      <Link
                        to={`/assets/${asset.id}`}
                        data-cursor="target"
                        className="block px-4 py-3 transition-colors active:bg-white/[0.04]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-ink">{asset.name}</p>
                            <p className="mono mt-0.5 truncate text-[11px] text-ink-dim">{asset.host}</p>
                          </div>
                          <Badge size="xs" className={ENV_CLASS[asset.environment]}>
                            {ENV_LABEL[asset.environment]}
                          </Badge>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-ink-faint">
                          <span className="inline-flex items-center gap-1">
                            {TYPE_ICON[asset.type]}
                            {ASSET_TYPE_LABEL[asset.type]}
                          </span>
                          <span className={band.className}>Risk {asset.riskScore || '—'}</span>
                          <span>Scanned {timeAgo(asset.lastScanAt)}</span>
                        </div>
                        <div className="mt-2 flex items-center gap-1.5">
                          {(['critical', 'high', 'medium', 'low'] as const).map((sev) =>
                            asset.findingCounts[sev] ? (
                              <span key={sev} className="inline-flex items-center gap-1 text-[10px] text-ink-faint">
                                <span className={cn('h-1.5 w-1.5 rounded-full', SEVERITY_DOT[sev])} />
                                {asset.findingCounts[sev]}
                              </span>
                            ) : null,
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={confirmScan}
        onCancel={() => setConfirmScan(false)}
        onConfirm={() => {
          setConfirmScan(false);
          push({
            tone: 'success',
            title: `Queued ${selected.length} scan${selected.length === 1 ? '' : 's'}`,
            detail: 'In a live deployment this posts to /api/scans for each selected asset.',
          });
          setSelected([]);
        }}
        title="Start scans on selected assets"
        confirmLabel="Queue scans"
        body={
          <>
            <p>
              VISTA will queue a standard scan against {selected.length} asset{selected.length === 1 ? '' : 's'}. Scanning generates
              real traffic against the target and is recorded in the audit log against your account.
            </p>
            {unauthorizedSelected ? (
              <p className="mt-2 text-sev-critical">One or more selected assets are not authorized and will be skipped.</p>
            ) : null}
          </>
        }
        checklist={[
          'Every selected asset carries a current written authorization record.',
          'Production assets follow the configured rate limit and scan window.',
          'The scan and its result are attributed to your account in the audit log.',
        ]}
      />
    </div>
  );
}

function StatusChip({ asset }: { asset: Asset }): JSX.Element {
  if (!asset.authorized) {
    return (
      <Tooltip content="Scanning is blocked until an owner confirms written authorization." side="left">
        <Badge size="xs" tone="warn" dot>
          Unverified
        </Badge>
      </Tooltip>
    );
  }
  if (asset.status === 'scanning') {
    return (
      <Badge size="xs" tone="accent">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70 motion-optional" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
        </span>
        Scanning
      </Badge>
    );
  }
  if (asset.status === 'paused') {
    return (
      <Badge size="xs" tone="muted" dot>
        Paused
      </Badge>
    );
  }
  return (
    <Badge size="xs" tone="ok" dot>
      Active
    </Badge>
  );
}
