import { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BrainCircuit, CheckCircle2, Info, KeyRound, LogOut, Server, ShieldHalf, SlidersHorizontal, Zap } from 'lucide-react';
import { useAiConfig, useScanners } from '@/app/data';
import { useSession } from '@/app/session';
import { HudFrame } from '@/components/HudFrame';
import { ServiceOrbit } from '@/components/ServiceOrbit';
import { api, errorMessage } from '@/lib/api';
import { bridge, type AppInfo } from '@/lib/bridge';
import { cn } from '@/lib/format';
import { invalidate } from '@/lib/query';
import type { AIConfig } from '@/lib/types';
import { ScannerPaths, SecuritySection } from './settings/ScannerSettings';
import { AiUnavailable, Badge, Button, Card, CardHeader, CodeBlock, Detail, ErrorState, Field, Input, PageHeader, SkeletonRows, Toggle, useToast } from '@/ui';
import { Settings as SettingsIcon } from 'lucide-react';

const SECTIONS = [
  { id: 'ai', label: 'AI provider', icon: BrainCircuit },
  { id: 'scanners', label: 'Scanners', icon: Server },
  { id: 'security', label: 'Security', icon: ShieldHalf },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'about', label: 'About', icon: Info },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

export function SettingsPage(): JSX.Element {
  const { section } = useParams();
  const current: SectionId = SECTIONS.some((s) => s.id === section) ? (section as SectionId) : 'ai';
  return (
    <>
      <PageHeader eyebrow="System · configuration" title="Settings" description="AI provider, scanners, scan safety and console preferences." icon={<SettingsIcon className="h-5 w-5" />} />
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <nav className="card flex h-fit gap-1 overflow-x-auto p-1.5 lg:block" aria-label="Settings sections">
          {SECTIONS.map((s) => (
            <NavLink
              key={s.id}
              to={`/settings/${s.id}`}
              className={cn(
                'flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-3 text-[13px] font-medium transition-colors',
                current === s.id ? 'bg-accent/[0.08] text-ink shadow-inset-accent' : 'text-ink-muted hover:bg-raised/60 hover:text-ink',
              )}
            >
              <s.icon className={cn('h-4 w-4', current === s.id ? 'text-accent' : 'text-ink-faint')} />
              {s.label}
            </NavLink>
          ))}
        </nav>
        <motion.div key={current} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="min-w-0 space-y-5">
          {current === 'ai' && <AiProvider />}
          {current === 'scanners' && <ScannerPaths />}
          {current === 'security' && <SecuritySection />}
          {current === 'preferences' && <Preferences />}
          {current === 'about' && <About />}
        </motion.div>
      </div>
    </>
  );
}

const MODEL_SUGGESTIONS = [
  'meta/llama-3.3-70b-instruct',
  'meta/llama-3.1-405b-instruct',
  'nvidia/llama-3.1-nemotron-70b-instruct',
  'mistralai/mixtral-8x22b-instruct-v0.1',
  'qwen/qwen2.5-coder-32b-instruct',
];

type Form = AIConfig['settings'];

function AiProvider(): JSX.Element {
  const toast = useToast();
  const { operator, backend, mode } = useSession();
  const config = useAiConfig();
  const scanners = useScanners();
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [test, setTest] = useState<{ ok: true; model: string; latency_ms: number } | { ok: false; error: unknown } | null>(null);

  useEffect(() => {
    if (config.data) setForm(config.data.settings);
  }, [config.data]);

  // The orbit is overall service health (scanners, backend, AI reachability) -
  // it renders even when the AI config form itself can't (no key, demo mode,
  // a fetch error), since those are exactly the states it needs to show.
  const orbit = (
    <HudFrame designation="Service orbit" className="p-5">
      <ServiceOrbit scanners={scanners.data?.scanners ?? []} ops={null} backendState={backend.state} databaseOk={null} desktop={bridge() !== null} aiConfig={config.data ?? null} aiTestOk={null} dataMode={mode} />
    </HudFrame>
  );

  if (config.loading)
    return (
      <>
        {orbit}
        <Card><SkeletonRows rows={6} /></Card>
      </>
    );
  if (config.error || !config.data || !form)
    return (
      <>
        {orbit}
        <Card className="p-5">{config.error ? <AiUnavailable error={config.error} onRetry={config.refresh} /> : <ErrorState error="No configuration" />}</Card>
      </>
    );

  const saved = config.data.settings;
  const dirty = (Object.keys(form) as (keyof Form)[]).some((k) => form[k] !== saved[k]);
  const set = <K extends keyof Form>(key: K, value: Form[K]): void => setForm((f) => (f ? { ...f, [key]: value } : f));
  const key = config.data.key;

  const save = async (): Promise<void> => {
    setSaving(true);
    setError(null);
    try {
      await api.saveAiConfig({ ...form, actor: operator ?? undefined });
      await invalidate('/api/ai/config', '/api/activity');
      setTest(null);
      toast.success('AI settings saved');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const runTest = async (): Promise<void> => {
    setTesting(true);
    setTest(null);
    try {
      const r = await api.testAi();
      setTest({ ok: true, model: r.model, latency_ms: r.latency_ms });
    } catch (err) {
      setTest({ ok: false, error: err });
    } finally {
      setTesting(false);
    }
  };

  return (
    <>
      {orbit}
      <HudFrame designation="AI provider">
        <CardHeader title="NVIDIA NIM" subtitle="Powers AI analysis, remediation plans and the assistant" icon={<BrainCircuit className="h-4 w-4" />} actions={<Badge tone={form.enabled && key.configured ? 'ok' : 'warn'}>{form.enabled ? (key.configured ? 'Ready' : 'Needs a key') : 'Disabled'}</Badge>} />
        <div className="p-5">
          <div className={cn('flex items-start gap-3 rounded-xl border p-4', key.configured ? 'border-ok/25 bg-ok/[0.05]' : 'border-warn/30 bg-warn/[0.05]')}>
            <KeyRound className={cn('mt-0.5 h-4 w-4 shrink-0', key.configured ? 'text-ok' : 'text-warn')} />
            <div className="min-w-0 flex-1 text-xs leading-relaxed">
              {key.configured ? (
                <>
                  <p className="font-semibold text-ink">API key configured</p>
                  <p className="mt-0.5 text-ink-muted">
                    <span className="font-mono">{key.variable}</span> from {key.source}
                    {key.path && <span className="block break-all font-mono text-ink-faint">{key.path}</span>}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-ink">No API key found</p>
                  <p className="mt-0.5 text-ink-muted">Add your key to this file, then restart VISTA:</p>
                  <p className="mt-1 break-all font-mono text-ink">{key.expected_path}</p>
                  <div className="mt-2">
                    <CodeBlock>NVIDIA_API_KEY=nvapi-your-key-here</CodeBlock>
                  </div>
                </>
              )}
              <p className="mt-2 text-ink-faint">For security the key is never entered or shown in the console; only the backend reads it.</p>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            <Toggle checked={form.enabled} onChange={(v) => set('enabled', v)} label="Enable AI features" description="When off, analysis, remediation plans and the assistant report AI as unavailable." />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Model" hint="Any chat model id from build.nvidia.com">
                {(id) => (
                  <>
                    <Input id={id} value={form.model} onChange={(e) => set('model', e.target.value)} list="nim-models" className="font-mono" spellCheck={false} />
                    <datalist id="nim-models">
                      {MODEL_SUGGESTIONS.map((m) => (
                        <option key={m} value={m} />
                      ))}
                    </datalist>
                  </>
                )}
              </Field>
              <Field label="Endpoint" hint="HTTPS, or http://localhost for a self-hosted NIM">
                {(id) => <Input id={id} value={form.base_url} onChange={(e) => set('base_url', e.target.value)} className="font-mono" spellCheck={false} />}
              </Field>
              <Field label="Timeout (seconds)" hint="5 – 120">
                {(id) => <Input id={id} type="number" min={5} max={120} value={form.timeout_seconds} onChange={(e) => set('timeout_seconds', Number(e.target.value))} />}
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Temperature" hint="0 – 1">
                  {(id) => <Input id={id} type="number" min={0} max={1} step={0.1} value={form.temperature} onChange={(e) => set('temperature', Number(e.target.value))} />}
                </Field>
                <Field label="Max tokens" hint="256 – 8192">
                  {(id) => <Input id={id} type="number" min={256} max={8192} step={256} value={form.max_tokens} onChange={(e) => set('max_tokens', Number(e.target.value))} />}
                </Field>
              </div>
            </div>
            {error && <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad">{error}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
          <Button variant="ghost" disabled={!dirty || saving} onClick={() => setForm(saved)}>
            Discard
          </Button>
          <Button variant="primary" disabled={!dirty} loading={saving} onClick={() => void save()}>
            Save changes
          </Button>
          <Button className="ml-auto" variant="ai" icon={<Zap className="h-4 w-4" />} loading={testing} disabled={dirty} title={dirty ? 'Save first' : undefined} onClick={() => void runTest()}>
            Test connection
          </Button>
        </div>
      </HudFrame>
      {test &&
        (test.ok ? (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 rounded-xl border border-ok/25 bg-ok/[0.06] p-4 text-xs">
            <CheckCircle2 className="h-4 w-4 text-ok" />
            <span className="text-ink">
              Connected. <span className="font-mono">{test.model}</span> answered in {(test.latency_ms / 1000).toFixed(1)}s.
            </span>
          </motion.div>
        ) : (
          <AiUnavailable error={test.error} onRetry={() => void runTest()} />
        ))}
    </>
  );
}

function Preferences(): JSX.Element {
  const { prefs, setPrefs, operator, signOut } = useSession();
  return (
    <>
      <Card>
        <CardHeader title="Console" icon={<SlidersHorizontal className="h-4 w-4" />} />
        <div className="space-y-5 p-5">
          <Toggle checked={prefs.sidebarCollapsed} onChange={(v) => setPrefs({ sidebarCollapsed: v })} label="Collapse sidebar" description="Icons only. Also Ctrl+B." />
          <Toggle
            checked={prefs.motion === 'reduced'}
            onChange={(v) => setPrefs({ motion: v ? 'reduced' : 'full' })}
            label="Reduce motion"
            description="Turns off page transitions, chart animation and the boot animation."
          />
          <Toggle checked={prefs.assistant} onChange={(v) => setPrefs({ assistant: v })} label="Show the VISTA assistant" description="The docked robot in the corner. Also Ctrl+J." />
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
