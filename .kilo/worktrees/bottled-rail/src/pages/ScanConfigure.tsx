import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Zap,
  Gauge,
  Layers,
  SlidersHorizontal,
  ShieldAlert,
  Play,
  Radar,
  Network,
  Boxes,
  Globe2,
  Bug,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import {
  Panel,
  PanelHeader,
  Select,
  Field,
  Checkbox,
  Switch,
  Button,
  Badge,
  ConfirmDialog,
  Disclosure,
  Input,
  DemoBadge,
  useToast,
  Tooltip,
} from '@/components/ui';
import { MOCK_ASSETS } from '@/services/mock/assets';
import { SCANNER_CATALOG, SCAN_TYPE_PRESETS, DEFAULT_SCAN_OPTIONS } from '@/services/scans.service';
import { start } from '@/services/scans.service';
import { ASSET_TYPE_LABEL, ENV_CLASS, ENV_LABEL, riskBand } from '@/utils/severity';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { ScanOptions, ScanType, ScannerId } from '@/types';

const OPTION_META: { key: keyof ScanOptions; label: string; description: string; icon: JSX.Element }[] = [
  {
    key: 'reconnaissance',
    label: 'Reconnaissance',
    description: 'DNS, subdomain and certificate transparency lookups.',
    icon: <Radar className="h-3.5 w-3.5" />,
  },
  {
    key: 'portDiscovery',
    label: 'Port discovery',
    description: 'Establish which TCP/UDP ports respond.',
    icon: <Network className="h-3.5 w-3.5" />,
  },
  {
    key: 'serviceDetection',
    label: 'Service detection',
    description: 'Identify the product and version behind each open port.',
    icon: <Boxes className="h-3.5 w-3.5" />,
  },
  {
    key: 'webVulnerabilityScan',
    label: 'Web vulnerability scan',
    description: 'Application-layer testing: injection, session handling, headers.',
    icon: <Bug className="h-3.5 w-3.5" />,
  },
  {
    key: 'cveDetection',
    label: 'CVE detection',
    description: 'Match detected versions against known advisories.',
    icon: <ShieldAlert className="h-3.5 w-3.5" />,
  },
  {
    key: 'technologyDetection',
    label: 'Technology detection',
    description: 'Fingerprint the stack from responses and assets.',
    icon: <Globe2 className="h-3.5 w-3.5" />,
  },
  {
    key: 'aiAnalysis',
    label: 'AI analysis',
    description: 'Correlate raw scanner output into analyst-ready findings.',
    icon: <Sparkles className="h-3.5 w-3.5" />,
  },
];

const TYPE_ICON: Record<ScanType, JSX.Element> = {
  quick: <Zap className="h-4 w-4" />,
  standard: <Gauge className="h-4 w-4" />,
  deep: <Layers className="h-4 w-4" />,
  custom: <SlidersHorizontal className="h-4 w-4" />,
};

export function ScanConfigure(): JSX.Element {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { push } = useToast();

  const authorized = MOCK_ASSETS.filter((a) => a.authorized);
  const [assetId, setAssetId] = useState(params.get('asset') ?? authorized[0]?.id ?? '');
  const asset = MOCK_ASSETS.find((a) => a.id === assetId) ?? authorized[0];

  const [scanType, setScanType] = useState<ScanType>('standard');
  const [scanners, setScanners] = useState<
    Record<ScannerId, { enabled: boolean; timeoutSec: number; scope: string; intensity: string }>
  >(() =>
    SCANNER_CATALOG.reduce(
      (acc, s) => ({ ...acc, [s.id]: { enabled: s.enabled, timeoutSec: s.timeoutSec, scope: s.scope, intensity: s.intensity } }),
      {} as Record<ScannerId, { enabled: boolean; timeoutSec: number; scope: string; intensity: string }>,
    ),
  );
  const [options, setOptions] = useState<ScanOptions>(DEFAULT_SCAN_OPTIONS);
  const [confirm, setConfirm] = useState(false);
  const [typed, setTyped] = useState('');
  const [starting, setStarting] = useState(false);

  const applyPreset = (type: ScanType): void => {
    setScanType(type);
    if (type === 'custom') return;
    const preset = SCAN_TYPE_PRESETS[type].scanners;
    setScanners((current) =>
      SCANNER_CATALOG.reduce(
        (acc, s) => ({ ...acc, [s.id]: { ...current[s.id], enabled: preset.includes(s.id) } }),
        {} as typeof current,
      ),
    );
    setOptions((current) => ({
      ...current,
      webVulnerabilityScan: type !== 'quick',
      aiAnalysis: type !== 'quick',
      rateLimitRps: type === 'deep' ? 40 : type === 'quick' ? 15 : 25,
    }));
  };

  const enabledScanners = useMemo(
    () => (Object.entries(scanners) as [ScannerId, { enabled: boolean }][]).filter(([, v]) => v.enabled).map(([id]) => id),
    [scanners],
  );

  const isProduction = asset?.environment === 'production';
  const requiresTypedConfirm = isProduction && scanType === 'deep';

  const launch = async (): Promise<void> => {
    if (!asset) return;
    setStarting(true);
    const { data } = await start({
      assetId: asset.id,
      assetName: asset.name,
      assetHost: asset.host,
      environment: asset.environment,
      type: scanType,
      options,
      enabledScanners,
    });
    setStarting(false);
    push({ tone: 'success', title: 'Scan started', detail: `${data.reference} is now running against ${asset.name}.` });
    navigate(`/scans/${data.id}`);
  };

  return (
    <div>
      <PageHeader
        stage="scan"
        crumbs={[{ label: 'Scans', to: '/scans' }, { label: 'Scan Configuration' }]}
        title="Scan configuration"
        description="Choose the target, the profile and exactly which engines run. Nothing is sent until you confirm."
        meta={<DemoBadge label="Demo — no traffic is generated" />}
      />

      <div className="mx-auto max-w-[1180px] p-4 md:p-6">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_330px]">
          <div className="space-y-4">
            {/* Target */}
            <Panel>
              <PanelHeader title="Target" subtitle="Only assets with recorded authorization can be selected" />
              <div className="space-y-4 px-5 py-4">
                <Field label="Selected asset" htmlFor="asset">
                  <Select id="asset" value={assetId} onChange={(e) => setAssetId(e.target.value)}>
                    {authorized.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} — {a.host}
                      </option>
                    ))}
                  </Select>
                </Field>

                {asset ? (
                  <div className="grid gap-3 rounded-card border border-hairline/50 bg-white/[0.02] px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Detail label="Host" value={<span className="mono break-all text-[12px]">{asset.host}</span>} />
                    <Detail label="Type" value={ASSET_TYPE_LABEL[asset.type]} />
                    <Detail
                      label="Environment"
                      value={
                        <Badge size="xs" className={ENV_CLASS[asset.environment]}>
                          {ENV_LABEL[asset.environment]}
                        </Badge>
                      }
                    />
                    <Detail label="Last scan" value={timeAgo(asset.lastScanAt)} />
                    <Detail
                      label="Current risk"
                      value={
                        <span className={riskBand(asset.riskScore).className}>
                          {asset.riskScore} · {riskBand(asset.riskScore).label}
                        </span>
                      }
                    />
                    <Detail label="Owner" value={asset.owner} />
                    <Detail
                      label="Authorization"
                      value={<span className="text-state-ok">{asset.authorizedBy ?? 'Recorded'}</span>}
                      className="sm:col-span-2"
                    />
                  </div>
                ) : null}

                {isProduction ? (
                  <div className="flex gap-2.5 rounded-card border border-sev-medium/30 bg-sev-medium/[0.06] px-3.5 py-2.5">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-sev-medium" />
                    <p className="text-[11px] leading-relaxed text-ink-muted">
                      <span className="font-medium text-sev-medium">Production target.</span> Rate limiting is enforced, deep
                      profiles require a typed confirmation, and the scan is attributed to your account for the full audit trail.
                    </p>
                  </div>
                ) : null}
              </div>
            </Panel>

            {/* Profile */}
            <Panel>
              <PanelHeader
                title="Scan type"
                subtitle="A profile sets the engines and intensity; you can still adjust anything below"
              />
              <div className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-2 xl:grid-cols-4">
                {(Object.keys(SCAN_TYPE_PRESETS) as ScanType[]).map((type) => {
                  const preset = SCAN_TYPE_PRESETS[type];
                  const active = scanType === type;
                  return (
                    <button
                      key={type}
                      onClick={() => applyPreset(type)}
                      data-cursor="target"
                      className={cn(
                        'rounded-card border px-3.5 py-3 text-left transition-all duration-200',
                        active
                          ? 'border-accent/45 bg-accent/[0.07] shadow-[0_0_0_1px_rgb(34_211_238/0.15)]'
                          : 'border-hairline/50 bg-white/[0.015] hover:border-hairline-strong/60 hover:bg-white/[0.035]',
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            'inline-flex items-center gap-2 text-[13px] font-medium',
                            active ? 'text-accent' : 'text-ink',
                          )}
                        >
                          {TYPE_ICON[type]}
                          {preset.label}
                        </span>
                        {active ? <span className="h-1.5 w-1.5 rounded-full bg-accent" /> : null}
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">{preset.description}</p>
                      <p className="mono mt-2 text-[10px] text-ink-dim">{preset.duration}</p>
                    </button>
                  );
                })}
              </div>
              <p className="border-t border-hairline/40 px-5 py-2.5 text-[11px] text-ink-faint">
                {SCAN_TYPE_PRESETS[scanType].note}
              </p>
            </Panel>

            {/* Scanners */}
            <Panel>
              <PanelHeader
                title="Scanners"
                subtitle="Each engine can be enabled, scoped and time-boxed independently"
                actions={
                  <span className="text-[11px] text-ink-dim">
                    {enabledScanners.length} of {SCANNER_CATALOG.length} enabled
                  </span>
                }
              />
              <div className="divide-y divide-hairline/30">
                {SCANNER_CATALOG.map((scanner) => {
                  const state = scanners[scanner.id];
                  return (
                    <div key={scanner.id} className={cn('px-5 py-3.5 transition-colors', !state.enabled && 'opacity-60')}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Cpu className={cn('h-3.5 w-3.5', state.enabled ? 'text-accent' : 'text-ink-dim')} />
                            <span className="text-[13px] font-medium text-ink">{scanner.label}</span>
                            {scanner.id === 'ai-engine' ? (
                              <Badge size="xs" tone="accent">
                                AI
                              </Badge>
                            ) : null}
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">{scanner.description}</p>
                        </div>
                        <Switch
                          checked={state.enabled}
                          onChange={(enabled) => {
                            setScanners((c) => ({ ...c, [scanner.id]: { ...c[scanner.id], enabled } }));
                            setScanType('custom');
                          }}
                        />
                      </div>

                      {state.enabled ? (
                        <div className="mt-3 grid gap-3 sm:grid-cols-3">
                          <Field label="Scope">
                            <Input
                              value={state.scope}
                              onChange={(e) =>
                                setScanners((c) => ({ ...c, [scanner.id]: { ...c[scanner.id], scope: e.target.value } }))
                              }
                              className="h-8 text-[12px]"
                            />
                          </Field>
                          <Field label="Timeout (seconds)">
                            <Input
                              type="number"
                              min={30}
                              max={7200}
                              value={state.timeoutSec}
                              onChange={(e) =>
                                setScanners((c) => ({
                                  ...c,
                                  [scanner.id]: { ...c[scanner.id], timeoutSec: Number(e.target.value) },
                                }))
                              }
                              className="mono h-8 text-[12px]"
                            />
                          </Field>
                          <Field label="Intensity">
                            <Select
                              value={state.intensity}
                              onChange={(e) =>
                                setScanners((c) => ({ ...c, [scanner.id]: { ...c[scanner.id], intensity: e.target.value } }))
                              }
                              className="h-8 text-[12px]"
                            >
                              <option value="passive">Passive</option>
                              <option value="balanced">Balanced</option>
                              <option value="thorough">Thorough</option>
                            </Select>
                          </Field>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </Panel>

            {/* Options */}
            <Panel>
              <PanelHeader title="Scan options" subtitle="What the pipeline performs once the engines are running" />
              <div className="grid grid-cols-1 gap-x-8 gap-y-3.5 px-5 py-4 lg:grid-cols-2">
                {OPTION_META.map((option) => (
                  <Checkbox
                    key={option.key}
                    checked={Boolean(options[option.key])}
                    onChange={(next) => setOptions((c) => ({ ...c, [option.key]: next }))}
                    label={
                      <span className="inline-flex items-center gap-2">
                        <span className="text-accent/80">{option.icon}</span>
                        {option.label}
                      </span>
                    }
                    description={option.description}
                  />
                ))}
              </div>

              <div className="px-5 pb-5">
                <Disclosure
                  title="Advanced settings"
                  subtitle="Rate limiting, concurrency and request behaviour"
                  icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Rate limit (requests/second)" hint="Lower values reduce load on production targets.">
                      <Input
                        type="number"
                        min={1}
                        max={200}
                        value={options.rateLimitRps}
                        onChange={(e) => setOptions((c) => ({ ...c, rateLimitRps: Number(e.target.value) }))}
                        className="mono"
                      />
                    </Field>
                    <Field label="Max concurrency">
                      <Input
                        type="number"
                        min={1}
                        max={64}
                        value={options.maxConcurrency}
                        onChange={(e) => setOptions((c) => ({ ...c, maxConcurrency: Number(e.target.value) }))}
                        className="mono"
                      />
                    </Field>
                    <Field label="Request timeout (seconds)">
                      <Input
                        type="number"
                        min={1}
                        max={300}
                        value={options.requestTimeoutSec}
                        onChange={(e) => setOptions((c) => ({ ...c, requestTimeoutSec: Number(e.target.value) }))}
                        className="mono"
                      />
                    </Field>
                    <Field label="User agent" hint="Identifies the scanner in the target's logs. Keep it attributable.">
                      <Input
                        value={options.userAgent}
                        onChange={(e) => setOptions((c) => ({ ...c, userAgent: e.target.value }))}
                        className="mono text-[12px]"
                      />
                    </Field>
                    <div className="space-y-3 sm:col-span-2">
                      <Switch
                        checked={options.followRedirects}
                        onChange={(followRedirects) => setOptions((c) => ({ ...c, followRedirects }))}
                        label="Follow redirects"
                        description="Follow 3xx responses within the configured scope boundary only."
                      />
                      <Switch
                        checked={options.respectRobotsTxt}
                        onChange={(respectRobotsTxt) => setOptions((c) => ({ ...c, respectRobotsTxt }))}
                        label="Respect robots.txt"
                        description="Skip paths the target has asked automated clients not to visit."
                      />
                    </div>
                  </div>
                </Disclosure>
              </div>
            </Panel>
          </div>

          {/* Launch panel */}
          <aside>
            <Panel accent className="sticky top-4">
              <PanelHeader title="Ready to scan" subtitle="Review before starting" dense />
              <div className="space-y-3 px-4 py-4 text-[12px]">
                <Detail label="Target" value={asset?.name ?? '—'} />
                <Detail label="Host" value={<span className="mono break-all">{asset?.host ?? '—'}</span>} />
                <Detail
                  label="Environment"
                  value={
                    asset ? (
                      <Badge size="xs" className={ENV_CLASS[asset.environment]}>
                        {ENV_LABEL[asset.environment]}
                      </Badge>
                    ) : (
                      '—'
                    )
                  }
                />
                <Detail label="Profile" value={SCAN_TYPE_PRESETS[scanType].label} />
                <Detail label="Estimated" value={SCAN_TYPE_PRESETS[scanType].duration} />
                <Detail label="Rate limit" value={`${options.rateLimitRps} req/s`} />
                <div>
                  <p className="mb-1.5 text-ink-dim">Engines</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SCANNER_CATALOG.map((s) => (
                      <Badge key={s.id} size="xs" tone={scanners[s.id].enabled ? 'accent' : 'muted'}>
                        {s.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-hairline/40 px-4 py-4">
                <Tooltip
                  side="top"
                  content={
                    enabledScanners.length === 0 ? 'Enable at least one scanner.' : 'You will be asked to confirm once more.'
                  }
                >
                  <Button
                    variant="primary"
                    size="lg"
                    block
                    icon={<Play className="h-4 w-4" />}
                    disabled={enabledScanners.length === 0 || !asset}
                    onClick={() => setConfirm(true)}
                  >
                    START SECURITY SCAN
                  </Button>
                </Tooltip>
                <p className="mt-2.5 text-[10px] leading-relaxed text-ink-dim">
                  Scanning generates real traffic against the selected host. Confirm the authorization record still covers this
                  exact target before you start.
                </p>
              </div>
            </Panel>
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={confirm}
        onCancel={() => {
          setConfirm(false);
          setTyped('');
        }}
        onConfirm={() => {
          setConfirm(false);
          setTyped('');
          void launch();
        }}
        loading={starting}
        tone={isProduction ? 'danger' : 'default'}
        title="Start security scan"
        confirmLabel="Start scan"
        typeToConfirm={requiresTypedConfirm ? asset?.host : undefined}
        typed={typed}
        onTypedChange={setTyped}
        body={
          <>
            <p>
              VISTA will run a <span className="text-ink">{SCAN_TYPE_PRESETS[scanType].label.toLowerCase()}</span> against{' '}
              <span className="mono text-ink">{asset?.host}</span> using {enabledScanners.length} engine
              {enabledScanners.length === 1 ? '' : 's'}.
            </p>
            {requiresTypedConfirm ? (
              <p className="mt-2 text-sev-critical">
                This is a deep scan on a production asset. Type the hostname to confirm you intend to run it now.
              </p>
            ) : null}
          </>
        }
        checklist={[
          `Authorization for ${asset?.host ?? 'this host'} is current and covers this scope.`,
          `Rate limit ${options.rateLimitRps} req/s and concurrency ${options.maxConcurrency} are appropriate for this target.`,
          'The scan, its findings and its operator are recorded in the audit log.',
          'Cancelling mid-scan stops further requests but keeps whatever has already been found.',
        ]}
      />
    </div>
  );
}

function Detail({ label, value, className }: { label: string; value: React.ReactNode; className?: string }): JSX.Element {
  return (
    <div className={className}>
      <p className="text-[10px] uppercase tracking-[0.1em] text-ink-dim">{label}</p>
      <p className="mt-1 text-[12px] text-ink-muted">{value}</p>
    </div>
  );
}
