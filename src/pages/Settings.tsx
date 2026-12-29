import { aiConfigured } from '@/components/AiProviderName';
import { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, LogOut, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { useAiConfig, useDatabase, useScanners, useSecuritySettings } from '@/app/data';
import { useSession } from '@/app/session';
import { ServiceOrbit } from '@/components/ServiceOrbit';
import { api, errorMessage, paths } from '@/lib/api';
import { bridge, type AppInfo } from '@/lib/bridge';
import { cn, timeAgo } from '@/lib/format';
import { invalidate, useQuery } from '@/lib/query';
import type { AIConfig, AIEngineId, AIProviderId, ScannerInfo } from '@/lib/types';
import { BackupSection } from './settings/BackupSettings';
import { NotificationSection } from './settings/NotificationSettings';
import { TicketSection } from './settings/TicketSettings';
import { SiteLoginsSection } from './settings/SiteLogins';
import { ScannerPaths, SecuritySection } from './settings/ScannerSettings';
import { AiUnavailable, Button, Card, CardHeader, Detail, HeaderChip, PageHeader, SkeletonRows, Toggle, useToast } from '@/ui';

/* Settings (design/references 13 / 14). The AI provider section is the
 * reference layout: section nav, the service orbit, the AI provider form,
 * and Scanners / Authorized targets / Safety panels. Every status is a real
 * check result; options VISTA does not have are disabled and say so. */


const SECTIONS = [
  { id: 'ai', label: 'AI provider' },
  { id: 'scanners', label: 'Scanners' },
  { id: 'security', label: 'Targets & scope' },
  { id: 'logins', label: 'Site logins' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'backups', label: 'Backups' },
  { id: 'preferences', label: 'Appearance' },
  { id: 'about', label: 'About' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];
type Form = AIConfig['settings'];
type TestResult = { ok: true; model: string; latency_ms: number; at: string } | { ok: false; error: unknown; at: string } | null;

const scannerReady = (s: ScannerInfo): boolean => s.health === 'ready';

export function SettingsPage(): JSX.Element {
  const { section } = useParams();
  const current: SectionId = SECTIONS.some((s) => s.id === section) ? (section as SectionId) : 'ai';
  const toast = useToast();
  const { operator } = useSession();
  const config = useAiConfig();
  const scanners = useScanners();
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [test, setTest] = useState<TestResult>(null);
  const [localTest, setLocalTest] = useState<TestResult>(null);
  const [testing, setTesting] = useState(false);
  const [rechecking, setRechecking] = useState(false);

  useEffect(() => {
    if (config.data) setForm(config.data.settings);
  }, [config.data]);

  const saved = config.data?.settings ?? null;
  const dirty = Boolean(form && saved && (Object.keys(form) as (keyof Form)[]).some((k) => form[k] !== saved[k]));

  const save = async (): Promise<void> => {
    if (!form) return;
    setSaving(true);
    setError(null);
    try {
      await api.saveAiConfig({ ...form, actor: operator ?? undefined });
      await invalidate('/api/ai/config', '/api/activity');
      setTest(null);
      setLocalTest(null);
      toast.success('AI settings saved');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const runTest = async (): Promise<void> => {
    setTesting(true);
    const check = async (engine: AIEngineId, set: (r: TestResult) => void): Promise<void> => {
      try {
        const r = await api.testAi(engine);
        set({ ok: true, model: r.model, latency_ms: r.latency_ms, at: new Date().toISOString() });
      } catch (err) {
        set({ ok: false, error: err, at: new Date().toISOString() });
      }
    };
    try {
      const both = (config.data?.engines?.length ?? 1) > 1;
      await Promise.all([check('main', setTest), both ? check('local', setLocalTest) : Promise.resolve()]);
    } finally {
      setTesting(false);
    }
  };

  const recheck = async (): Promise<void> => {
    setRechecking(true);
    try {
      await api.scanners(true);
      await invalidate('/api/scanners', '/api/ops/status', '/api/system/database');
    } catch (err) {
      toast.error('Re-check failed', errorMessage(err));
    } finally {
      setRechecking(false);
    }
  };

  const checkedAt = scanners.data?.checked_at ?? null;
  const notReady = (scanners.data?.scanners ?? []).filter((s) => !scannerReady(s)).length;

  return (
    <>
      <PageHeader
        title="Settings"
        description="Providers, scanners, scope and safety · every status below is a real check result, not a label"
        actions={
          current === 'ai' ? (
            <>
              <Button disabled={!dirty || saving} onClick={() => saved && setForm(saved)}>
                Reset section
              </Button>
              <Button variant="primary" disabled={!dirty} loading={saving} onClick={() => void save()}>
                Save changes
              </Button>
            </>
          ) : undefined
        }
        aside={
          <>
            <HeaderChip active={Boolean(checkedAt)}>{checkedAt ? `All checks ran ${timeAgo(checkedAt)}` : 'Checks not run yet'}</HeaderChip>
            <HeaderChip onClick={() => void recheck()} title="Run every scanner and tool check again">
              <RefreshCw className={cn('h-[10px] w-[10px]', rechecking && 'animate-spin')} /> Re-check
            </HeaderChip>
          </>
        }
      />
      <div className={cn('grid gap-5', current === 'ai' ? 'xl:grid-cols-[183px_minmax(0,1fr)_342px]' : 'lg:grid-cols-[183px_minmax(0,1fr)]')}>
        <nav className="card flex h-[580px] flex-col p-[9px]" aria-label="Settings sections">
          <ul className="space-y-[4px]">
            {SECTIONS.map((s) => {
              const tone = s.id === 'scanners' ? (notReady ? 'bg-warn' : 'bg-ok') : s.id === 'ai' ? (config.data && aiConfigured(config.data) ? 'bg-ok' : 'bg-warn') : s.id === 'about' || s.id === 'preferences' || s.id === 'notifications' || s.id === 'logins' || s.id === 'tickets' || s.id === 'backups' ? 'bg-ink-faint' : 'bg-ok';
              return (
                <li key={s.id}>
                  <NavLink
                    to={`/settings/${s.id}`}
                    className={cn('flex h-[31px] items-center gap-[10px] rounded-[6px] px-[12px] text-[11.5px] transition-colors', current === s.id ? 'border border-accent/30 bg-elevated/70 text-ink' : 'text-ink-muted hover:bg-raised/60 hover:text-ink')}
                  >
                    <span className={cn('h-[5px] w-[5px] rounded-full', tone)} aria-hidden />
                    {s.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
          <div className="mt-auto rounded-[6px] border border-dashed border-line-strong px-[10px] py-[9px] text-[9.5px] leading-[14px] text-ink-muted">
            <p className="text-[10px] font-semibold text-ink">Secrets</p>
            API keys are never displayed and never reach the console: only the backend reads them.
          </div>
        </nav>
        <motion.div key={current} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={cn('min-w-0', current === 'ai' ? 'contents' : 'space-y-5')}>
          {current === 'ai' && (
            <AiSection config={config} form={form} setForm={setForm} error={error} test={test} localTest={localTest} testing={testing} dirty={dirty} onTest={() => void runTest()} scanners={scanners.data?.scanners ?? []} />
          )}
          {current === 'scanners' && <ScannerPaths />}
          {current === 'security' && <SecuritySection />}
          {current === 'logins' && <SiteLoginsSection />}
          {current === 'notifications' && <NotificationSection />}
          {current === 'tickets' && <TicketSection />}
          {current === 'backups' && <BackupSection />}
          {current === 'preferences' && <Preferences />}
          {current === 'about' && <About />}
        </motion.div>
      </div>
      {current === 'ai' && (
        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_412px]">
          <ScannersPanel scanners={scanners.data?.scanners ?? []} loading={scanners.loading} />
          <TargetsPanel />
          <SafetyPanel />
        </div>
      )}
    </>
  );
}

function AiSection({
  config,
  form,
  setForm,
  error,
  test,
  localTest,
  testing,
  dirty,
  onTest,
  scanners,
}: {
  config: ReturnType<typeof useAiConfig>;
  form: Form | null;
  setForm: (f: Form) => void;
  error: string | null;
  test: TestResult;
  localTest: TestResult;
  testing: boolean;
  dirty: boolean;
  onTest: () => void;
  scanners: ScannerInfo[];
}): JSX.Element {
  const { backend, mode } = useSession();
  const ops = useQuery(paths.opsStatus, api.opsStatus, { poll: 60_000 });
  const database = useDatabase();
  const [showLast, setShowLast] = useState(false);
  const set = <K extends keyof Form>(key: K, value: Form[K]): void => {
    if (form) setForm({ ...form, [key]: value });
  };
  const key = config.data?.key;
  const providers = config.data?.providers ?? [];
  const chosen = providers.find((p) => p.id === form?.provider);
  // the key shown belongs to the saved provider; a different, unsaved choice is checked after saving
  const switching = Boolean(form && config.data && form.provider !== config.data.provider);
  const keyName = chosen?.key_names[0] ?? 'NVIDIA_API_KEY';
  const keyOk = Boolean(key && (key.configured || key.required === false));
  const pick = (id: AIProviderId): void => {
    const p = providers.find((x) => x.id === id);
    if (!form || !p) return;
    const saved = config.data?.settings;
    const back = saved && saved.provider === id; // returning to the saved provider restores its saved values
    setForm({ ...form, provider: id, base_url: back ? saved.base_url : p.default_base_url ?? '', model: back ? saved.model : p.default_model ?? '' });
  };
  const status = !config.data ? 'Unavailable' : !form?.enabled ? 'Disabled' : switching ? 'Unsaved' : !keyOk ? 'Needs a key' : test?.ok ? 'Connected' : test && !test.ok ? 'Test failed' : 'Configured';

  return (
    <>
      <section className="card relative flex h-[580px] flex-col overflow-hidden px-5 pb-[10px] pt-[11px]" aria-label="Service orbit">
        <h2 className="panel-title">Service orbit</h2>
        <p className="panel-sub mt-[3px]">Rings = trust distance · node colour = last check result</p>
        <div className="min-h-0 flex-1 pt-[6px]">
          <ServiceOrbit
            scanners={scanners}
            ops={ops.data?.tools ?? null}
            backendState={backend.state}
            databaseOk={database.data ? true : database.error ? false : null}
            desktop={bridge() !== null}
            aiConfig={config.data ?? null}
            aiTestOk={test ? test.ok : null}
            dataMode={mode}
          />
        </div>
      </section>

      <aside className="card flex min-h-[580px] flex-col px-5 pb-[13px] pt-[13px]" aria-label="AI provider">
        <div className="flex items-start justify-between">
          <div>
            <p className="panel-title text-ai-soft">✦ AI provider</p>
            <h2 className="mt-[4px] text-[14px] font-semibold text-ink">{chosen?.label ?? 'NVIDIA NIM'}</h2>
          </div>
          <span className={cn('inline-flex items-center gap-[5px] rounded-[3px] border px-[6px] text-[9.5px] leading-[16px]', status === 'Connected' || status === 'Configured' ? 'border-ok/40 bg-ok/10 text-ok' : 'border-warn/40 bg-warn/10 text-warn')}>
            <span className="h-[5px] w-[5px] rounded-full bg-current" aria-hidden />
            {status}
          </span>
        </div>
        {config.loading ? (
          <SkeletonRows rows={6} />
        ) : config.error || !form || !key ? (
          <div className="mt-4">
            <AiUnavailable error={config.error ?? 'No configuration'} onRetry={config.refresh} />
          </div>
        ) : (
          <>
            <div className="mt-[10px] flex w-fit flex-wrap gap-[2px] rounded-[5px] border border-line-strong p-[2px] text-[10.5px]" role="radiogroup" aria-label="Provider">
              {providers.map((p) => (
                <button
                  key={p.id}
                  role="radio"
                  aria-checked={form.provider === p.id}
                  title={p.hint ?? (p.local_only ? 'Runs on this machine' : `${p.label} · key ${p.key_names[0]}`)}
                  onClick={() => pick(p.id)}
                  className={cn('rounded-[3px] px-[6px] py-[2px]', form.provider === p.id ? 'bg-elevated text-ink' : 'text-ink-muted hover:text-ink')}
                >
                  {p.id === 'nvidia-nim' ? 'NVIDIA' : p.id === 'openai' ? 'OpenAI' : p.id === 'gemini' ? 'Gemini' : p.id === 'groq' ? 'Groq' : p.id === 'local' ? 'Local' : 'Custom'}
                </button>
              ))}
            </div>
            <p className="panel-title mt-[12px]">API key</p>
            {switching ? (
              <p className="mt-[6px] rounded-[5px] border border-dashed border-line-strong px-[10px] py-[7px] text-[10px] text-ink-muted">
                {chosen?.key_required ? <>Uses <span className="font-mono text-ink">{keyName}</span> from the backend .env file. Save to check it.</> : 'No key needed for a model server on this machine. Save to use it.'}
              </p>
            ) : (
              <>
                <div className="mt-[6px] flex h-[30px] items-center justify-between rounded-[5px] border border-line-strong bg-canvas/40 px-[10px] font-mono text-[11px]">
                  <span className={keyOk ? 'text-ink' : 'text-warn'}>{key.configured ? `${key.variable ?? 'key'} · ••••••••••••` : key.required === false ? 'not needed' : 'not set'}</span>
                  <span className="rounded-[3px] border border-line-strong px-[5px] text-[8.5px] text-ink-muted" title={key.configured ? `Replace it in ${key.source ?? 'the key file'} and restart VISTA` : `Add ${keyName} to ${key.expected_path ?? 'the key file'} and restart VISTA`}>
                    {key.configured ? 'Replace' : 'Add'}
                  </span>
                </div>
                <p className="mt-[4px] text-[9px] text-ink-faint">
                  {key.configured
                    ? `Read by the backend from ${key.source ?? 'its key file'} · never sent to the UI`
                    : key.required === false
                      ? `Optional: set ${keyName} if your local server asks for one`
                      : `Add ${keyName} to ${key.expected_path ?? 'the key file'}, then restart`}
                </p>
              </>
            )}
            <div className="mt-[10px] [&_button[role=switch]]:scale-90">
              <Toggle checked={form.enabled} onChange={(v) => set('enabled', v)} label="Enable AI features" description="When off, analysis and plans report AI as unavailable." />
            </div>
            <p className="panel-title mt-[10px]">Model</p>
            <input value={form.model} onChange={(e) => set('model', e.target.value)} spellCheck={false} aria-label="Model" className="mt-[6px] h-[30px] w-full rounded-[5px] border border-line-strong bg-canvas/40 px-[10px] font-mono text-[11.5px] text-ink outline-none focus:border-accent/50" />
            <p className="panel-title mt-[10px]">Base URL</p>
            <input value={form.base_url} onChange={(e) => set('base_url', e.target.value)} spellCheck={false} aria-label="Base URL" className="mt-[6px] h-[28px] w-full rounded-[5px] border border-line-strong bg-canvas/40 px-[10px] font-mono text-[10px] text-ink outline-none focus:border-accent/50" />
            <p className="panel-title mt-[10px]">Max output tokens</p>
            <div className="mt-[6px] inline-flex w-fit rounded-[5px] border border-line-strong p-[2px] text-[10.5px]" role="radiogroup" aria-label="Max output tokens">
              {[1024, 2048, 4096].map((n) => (
                <button key={n} role="radio" aria-checked={form.max_tokens === n} onClick={() => set('max_tokens', n)} className={cn('rounded-[3px] px-[10px] py-[2px]', form.max_tokens === n ? 'bg-elevated text-ink' : 'text-ink-muted')}>
                  {n / 1024}k
                </button>
              ))}
            </div>
            <div className="mt-[10px] flex items-center justify-between">
              <p className="panel-title">Request timeout</p>
              <span className="font-mono text-[10px] text-ink">{form.timeout_seconds} s</span>
            </div>
            <input type="range" min={5} max={120} value={form.timeout_seconds} onChange={(e) => set('timeout_seconds', Number(e.target.value))} aria-label="Request timeout" className="mt-[4px] w-full accent-ai" />
            <div className="mt-[8px] [&_button[role=switch]]:scale-90">
              <Toggle
                checked={form.redact_evidence}
                onChange={(v) => set('redact_evidence', v)}
                label="Send redacted evidence only"
                description="Hostnames and IPs leave as placeholders; replies are mapped back"
              />
            </div>
            {!chosen?.local_only && (
              <div className="mt-[4px] [&_button[role=switch]]:scale-90">
                <Toggle
                  checked={form.with_local}
                  onChange={(v) => set('with_local', v)}
                  label="Also use the AI on this computer"
                  description="Both analyse each finding. With no network, the local one answers alone."
                />
                {form.with_local && (
                  <>
                    <input value={form.local_model} onChange={(e) => set('local_model', e.target.value)} spellCheck={false} aria-label="Local model" className="mt-[4px] h-[26px] w-full rounded-[5px] border border-line-strong bg-canvas/40 px-[10px] font-mono text-[10.5px] text-ink outline-none focus:border-accent/50" />
                    {localTest && (
                      <p className={cn('mt-[4px] text-[9.5px]', localTest.ok ? 'text-ink-muted' : 'text-warn')}>
                        {localTest.ok ? `Local model answered in ${(localTest.latency_ms / 1000).toFixed(1)}s` : errorMessage(localTest.error)}
                      </p>
                    )}
                  </>
                )}
              </div>
            )}
            {error && <p className="mt-2 rounded-[5px] border border-bad/30 bg-bad/10 px-2 py-1 text-[10px] text-bad">{error}</p>}
            <div className="mt-auto grid grid-cols-2 gap-[8px] pt-2">
              <Button variant="primary" loading={testing} disabled={dirty} title={dirty ? 'Save first' : undefined} onClick={onTest}>
                Test connection
              </Button>
              <Button disabled={!test} onClick={() => setShowLast((s) => !s)}>
                View last result
              </Button>
            </div>
            <p className="mt-[8px] text-[9.5px] text-ink-faint">
              {test ? (
                test.ok ? (
                  <span className="text-ink-muted">
                    <CheckCircle2 className="mr-1 inline h-3 w-3 text-ok" />
                    Connected. <span className="font-mono">{test.model}</span> answered in {(test.latency_ms / 1000).toFixed(1)}s · {timeAgo(test.at)}
                  </span>
                ) : (
                  <span className="text-warn">Last check failed {timeAgo(test.at)}</span>
                )
              ) : (
                'Not tested in this session'
              )}
            </p>
            {showLast && test && !test.ok && <AiUnavailable error={test.error} onRetry={onTest} />}
          </>
        )}
      </aside>
    </>
  );
}

const HEALTH: Record<string, { label: string; tone: string }> = {
  ready: { label: 'Ready', tone: 'text-ok' },
  degraded: { label: 'Degraded', tone: 'text-warn' },
  missing: { label: 'Unavailable', tone: 'text-ink-faint' },
  error: { label: 'Error', tone: 'text-bad' },
  blocked: { label: 'Blocked', tone: 'text-warn' },
};

function ScannersPanel({ scanners, loading }: { scanners: ScannerInfo[]; loading: boolean }): JSX.Element {
  const ready = scanners.filter(scannerReady).length;
  return (
    <section className="card px-5 pb-[12px] pt-[12px]" aria-label="Scanners">
      <div className="flex items-center justify-between">
        <h2 className="text-[11.5px] font-medium text-ink">Scanners</h2>
        <span className="rounded-[3px] border border-line-strong px-[6px] text-[9px] leading-[16px] text-ink-muted">
          {ready} ready · {scanners.length - ready} not ready
        </span>
      </div>
      {loading ? (
        <SkeletonRows rows={4} />
      ) : scanners.length === 0 ? (
        <p className="mt-3 text-[10.5px] text-ink-faint">No scanner status: the backend reports scanners once it runs.</p>
      ) : (
        <ul className="mt-[10px] space-y-[6px]">
          {scanners.map((s) => {
            const h = HEALTH[s.health] ?? HEALTH.error;
            return (
              <li key={s.name} className="grid grid-cols-[78px_44px_minmax(0,1fr)_80px] items-center text-[10.5px]">
                <span className={cn('font-semibold', s.available ? 'text-ink' : 'text-ink-faint')}>{s.label}</span>
                <span className="font-mono text-[9.5px] text-ink-muted">{s.version ?? '—'}</span>
                <span className="truncate font-mono text-[9.5px] text-ink-muted" title={s.path ?? s.message ?? ''}>
                  {s.path ?? s.message ?? '—'}
                </span>
                <span className={cn('flex items-center justify-end gap-[5px] text-[9.5px]', h.tone)}>
                  <span className="h-[5px] w-[5px] rounded-full bg-current" aria-hidden />
                  {h.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** The lab-target allowlist: private and loopback targets must be on it to be scanned. */
function TargetsPanel(): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const security = useSecuritySettings();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const targets = security.data?.lab_targets ?? [];
  const store = async (next: string[]): Promise<void> => {
    setBusy(true);
    try {
      await api.saveSecuritySettings(next, operator ?? undefined);
      await invalidate('/api/settings/security', '/api/activity');
      setValue('');
    } catch (err) {
      toast.error('Targets not saved', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="card px-5 pb-[12px] pt-[12px]" aria-label="Authorized targets">
      <h2 className="text-[11.5px] font-medium text-ink">Authorized targets</h2>
      {security.loading ? (
        <SkeletonRows rows={3} />
      ) : security.error ? (
        <p className="mt-3 text-[10.5px] text-ink-faint">{errorMessage(security.error)}</p>
      ) : (
        <>
          <ul className="mt-[10px] space-y-[6px]">
            {targets.map((t) => (
              <li key={t} className="flex h-[26px] items-center justify-between rounded-[5px] border border-line-strong bg-canvas/40 px-[10px] font-mono text-[10.5px] text-ink">
                {t}
                <button aria-label={`Remove ${t}`} disabled={busy} onClick={() => void store(targets.filter((x) => x !== t))} className="text-ink-faint hover:text-bad">
                  <X className="h-3 w-3" />
                </button>
              </li>
            ))}
            {!targets.length && <li className="text-[10.5px] text-ink-faint">No lab targets yet.</li>}
          </ul>
          <form
            className="mt-[8px] flex gap-[6px]"
            onSubmit={(e) => {
              e.preventDefault();
              if (value.trim()) void store([...targets, value.trim()]);
            }}
          >
            <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Add CIDR or hostname..." aria-label="Add lab target" className="h-[28px] min-w-0 flex-1 rounded-[5px] border border-line-strong bg-canvas/40 px-[10px] text-[10.5px] outline-none focus:border-accent/50" />
            <Button size="sm" type="submit" disabled={!value.trim()} loading={busy}>
              Add target
            </Button>
          </form>
          <p className="mt-[8px] text-[9.5px] text-ink-faint">Private and loopback targets outside this list are refused; every asset also needs a recorded authorization.</p>
        </>
      )}
    </section>
  );
}

function SafetyPanel(): JSX.Element {
  const rows: [string, string, boolean, string][] = [
    ['AI never applies changes', 'Remediation stays advisory', true, 'Built in: VISTA has no code path that applies a fix'],
    ['Demo workspace isolated', 'No demo rows reach live data', true, 'Built in: the demo workspace is read-only and separate'],
    ['Confirm before every scan', 'Authorization is confirmed first', true, 'Built in: every scan and re-test asks for confirmation'],
    ['Auto-verify after fix', 'Re-scan to confirm closure', true, 'Built in: marking an approved fix applied starts a re-scan of that finding'],
  ];
  return (
    <section className="card px-5 pb-[12px] pt-[12px]" aria-label="Safety and workspace">
      <h2 className="text-[11.5px] font-medium text-ink">Safety &amp; workspace</h2>
      <div className="mt-[10px] space-y-[8px] [&_button[role=switch]]:scale-90">
        {rows.map(([label, description, checked, title]) => (
          <div key={label} title={title}>
            <Toggle checked={checked} disabled onChange={() => undefined} label={label} description={description} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Preferences(): JSX.Element {
  const { prefs, setPrefs, operator, signOut } = useSession();
  return (
    <>
      <Card>
        <CardHeader title="Console" icon={<SlidersHorizontal className="h-4 w-4" />} />
        <div className="space-y-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-ink">Theme</p>
              <p className="text-xs text-ink-faint">Dark for the operations room, light for daylight and printing.</p>
            </div>
            <div role="radiogroup" aria-label="Theme" className="flex rounded-lg border border-line-strong bg-raised/60 p-0.5">
              {(['dark', 'light'] as const).map((t) => (
                <button
                  key={t}
                  role="radio"
                  aria-checked={prefs.theme === t}
                  onClick={() => setPrefs({ theme: t })}
                  className={cn(
                    'h-7 rounded-md px-4 text-xs capitalize transition-colors',
                    prefs.theme === t ? 'bg-panel font-medium text-ink shadow-card ring-1 ring-line-strong' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <Toggle checked={prefs.sidebarCollapsed} onChange={(v) => setPrefs({ sidebarCollapsed: v })} label="Collapse sidebar" description="Icons only. Also Ctrl+B." />
          <Toggle
            checked={prefs.motion === 'reduced'}
            onChange={(v) => setPrefs({ motion: v ? 'reduced' : 'full' })}
            label="Reduce motion"
            description="Turns off page transitions, chart animation and the boot animation."
          />
          <Toggle checked={prefs.assistant} onChange={(v) => setPrefs({ assistant: v })} label="Show the VISTA assistant" description="The docked robot in the corner. Also Ctrl+J." />
          {bridge() && (
            <Toggle
              checked={prefs.runInBackground}
              onChange={(v) => setPrefs({ runInBackground: v })}
              label="Keep running in the background"
              description="Closing the window keeps VISTA in the system tray, so scheduled reports still run. Quit from the tray icon."
            />
          )}
        </div>
      </Card>
      <Card>
        <CardHeader title="Operator" />
        <div className="flex flex-wrap items-center gap-4 p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-semibold uppercase text-accent">{operator?.slice(0, 1)}</div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-ink">{operator}</p>
            <p className="text-xs text-ink-faint">{prefs.operator ? 'Remembered on this computer' : 'For this session only'}</p>
          </div>
          <Button icon={<LogOut className="h-4 w-4" />} onClick={signOut}>
            Switch operator
          </Button>
        </div>
      </Card>
    </>
  );
}

function About(): JSX.Element {
  const { backend, mode } = useSession();
  const [info, setInfo] = useState<AppInfo | null>(null);
  useEffect(() => {
    void bridge()?.app.info().then(setInfo);
  }, []);
  return (
    <Card className="p-5">
      <dl className="divide-y divide-line">
        <Detail label="Version">{info?.version ?? '—'}</Detail>
        <Detail label="Data">{mode === 'live' ? 'Live backend' : 'Demo data (read-only)'}</Detail>
        <Detail label="Backend">
          <span className="capitalize">{backend.state}</span>
          {backend.detail && <span className="block text-xs text-ink-faint">{backend.detail}</span>}
        </Detail>
        <Detail label="Data folder">
          <span className="font-mono text-xs">%LOCALAPPDATA%\VISTA</span>
        </Detail>
        {info && (
          <>
            <Detail label="Electron">{info.electron}</Detail>
            <Detail label="Chromium">{info.chrome}</Detail>
            <Detail label="Platform">
              {info.platform} {info.arch}
            </Detail>
          </>
        )}
      </dl>
    </Card>
  );
}
