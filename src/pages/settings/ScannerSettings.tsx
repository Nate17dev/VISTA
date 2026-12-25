import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Server, ShieldHalf, Trash2 } from 'lucide-react';
import { HudFrame } from '@/components/HudFrame';
import { StatusIndicator } from '@/components/StatusIndicator';
import { useScanners, useScannerSettings, useSecuritySettings } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { invalidate } from '@/lib/query';
import type { ScannerName, ScannerSettings } from '@/lib/types';
import { Button, Card, CardHeader, ErrorState, Field, Input, SkeletonRows, useToast } from '@/ui';

interface PathField {
  section: 'nuclei' | 'nikto' | 'nmap' | 'zap' | 'testssl' | 'trivy';
  key: string;
  label: string;
  placeholder: string;
  scanner: ScannerName;
}

/** Example paths shown as placeholders, for the operating system VISTA runs on. */
const OS: 'win' | 'mac' | 'linux' =
  typeof navigator === 'undefined' || /Windows/i.test(navigator.userAgent) ? 'win' : /Mac OS X|Macintosh/i.test(navigator.userAgent) ? 'mac' : 'linux';

const EXAMPLE: Record<string, Record<typeof OS, string>> = {
  nmap: { win: 'C:\Program Files (x86)\Nmap\nmap.exe', mac: '/opt/homebrew/bin/nmap', linux: '/usr/bin/nmap' },
  nuclei: { win: 'C:\Tools\nuclei.exe', mac: '/opt/homebrew/bin/nuclei', linux: '/usr/local/bin/nuclei' },
  nikto: { win: 'C:\Tools\nikto  (the folder, or program\nikto.pl)', mac: '/opt/homebrew/bin/nikto  (or a nikto folder)', linux: '/usr/bin/nikto  (or a nikto folder)' },
  perl: { win: 'C:\Strawberry\perl\bin\perl.exe', mac: '/usr/bin/perl', linux: '/usr/bin/perl' },
  zap: { win: 'C:\Program Files\ZAP\Zed Attack Proxy\zap-2.17.0.jar', mac: '/Applications/ZAP.app/Contents/Java/zap-2.17.0.jar', linux: '/usr/share/zaproxy/zap-2.17.0.jar' },
  java: { win: 'C:\Program Files\Eclipse Adoptium\jdk-21\bin\java.exe', mac: '/usr/bin/java', linux: '/usr/bin/java' },
  testssl: { win: 'C:\Tools\testssl.sh  (the folder, or testssl.sh)', mac: '/opt/homebrew/bin/testssl.sh  (or a testssl.sh folder)', linux: '/usr/bin/testssl  (or a testssl.sh folder)' },
  bash: { win: 'C:\Program Files\Git\bin\bash.exe', mac: '/bin/bash', linux: '/bin/bash' },
  trivy: { win: 'C:\\Tools\\trivy.exe', mac: '/opt/homebrew/bin/trivy', linux: '/usr/local/bin/trivy' },
};

const PATHS: PathField[] = [
  { section: 'nmap', key: 'path', label: 'nmap', placeholder: EXAMPLE.nmap![OS], scanner: 'nmap' },
  { section: 'nuclei', key: 'path', label: 'Nuclei', placeholder: EXAMPLE.nuclei![OS], scanner: 'nuclei' },
  { section: 'nikto', key: 'script_path', label: 'Nikto', placeholder: EXAMPLE.nikto![OS], scanner: 'nikto' },
  { section: 'nikto', key: 'perl_path', label: 'Perl (for Nikto)', placeholder: EXAMPLE.perl![OS], scanner: 'nikto' },
  { section: 'zap', key: 'path', label: 'OWASP ZAP jar', placeholder: EXAMPLE.zap![OS], scanner: 'zap' },
  { section: 'zap', key: 'java_path', label: 'Java 17+ (for ZAP)', placeholder: EXAMPLE.java![OS], scanner: 'zap' },
  { section: 'testssl', key: 'script_path', label: 'testssl.sh', placeholder: EXAMPLE.testssl![OS], scanner: 'testssl' },
  { section: 'testssl', key: 'bash_path', label: 'Bash (for testssl.sh)', placeholder: EXAMPLE.bash![OS], scanner: 'testssl' },
  { section: 'trivy', key: 'path', label: 'Trivy', placeholder: EXAMPLE.trivy![OS], scanner: 'trivy' },
];

const valueOf = (s: ScannerSettings, f: PathField): string => ((s[f.section] as Record<string, unknown>)[f.key] as string | null) ?? '';

/**
 * Executable paths. An empty path means auto-detect. A path is saved only
 * after the backend has run it and it identified itself as the expected tool.
 */
export function ScannerPaths(): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const settings = useScannerSettings();
  const scanners = useScanners();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [limits, setLimits] = useState({ timeout: 1800, concurrent: 2, rate: 50, zapTimeout: 1800 });
  const [saving, setSaving] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  useEffect(() => {
    if (!settings.data) return;
    setDraft(Object.fromEntries(PATHS.map((f) => [`${f.section}.${f.key}`, valueOf(settings.data!, f)])));
    setLimits({
      timeout: settings.data.scans.timeout_seconds,
      concurrent: settings.data.scans.max_concurrent,
      rate: settings.data.scans.nuclei_rate_limit,
      zapTimeout: settings.data.zap?.timeout_seconds ?? 1800,
    });
  }, [settings.data]);

  if (settings.loading) return <Card><SkeletonRows rows={6} /></Card>;
  if (settings.error || !settings.data) return <Card><ErrorState error={settings.error} onRetry={settings.refresh} /></Card>;

  const savePath = async (f: PathField): Promise<void> => {
    const id = `${f.section}.${f.key}`;
    const value = draft[id]?.trim() ?? '';
    setSaving(id);
    setErrors((e) => ({ ...e, [id]: null }));
    try {
      await api.saveScannerSettings({ [f.section]: { [f.key]: value || null }, actor: operator ?? undefined });
      await api.scanners(true);
      await invalidate('/api/settings/scanners', '/api/scanners', '/api/tools', '/api/activity');
      toast.success(value ? `${f.label} path verified and saved` : `${f.label} set to auto-detect`);
    } catch (err) {
      setErrors((e) => ({ ...e, [id]: errorMessage(err) }));
    } finally {
      setSaving(null);
    }
  };

  const saveLimits = async (): Promise<void> => {
    setSaving('limits');
    setErrors((e) => ({ ...e, limits: null }));
    try {
      await api.saveScannerSettings({
        scans: { timeout_seconds: limits.timeout, max_concurrent: limits.concurrent, nuclei_rate_limit: limits.rate },
        zap: { timeout_seconds: limits.zapTimeout },
        actor: operator ?? undefined,
      });
      await invalidate('/api/settings/scanners', '/api/activity');
      toast.success('Scan limits saved');
    } catch (err) {
      setErrors((e) => ({ ...e, limits: errorMessage(err) }));
    } finally {
      setSaving(null);
    }
  };

  return (
    <>
      <HudFrame designation="Scanner paths">
        <CardHeader
          title="Scanner executables"
          subtitle="Leave empty to auto-detect. A path is saved only after VISTA has run it and it identified itself as that tool."
          icon={<Server className="h-4 w-4" />}
          actions={
            <Link to="/tools" className="text-xs text-accent hover:underline">
              Tools & diagnostics →
            </Link>
          }
        />
        <ul className="divide-y divide-line">
          {PATHS.map((f) => {
            const id = `${f.section}.${f.key}`;
            const info = scanners.data?.scanners.find((s) => s.name === f.scanner);
            const changed = (draft[id] ?? '') !== valueOf(settings.data!, f);
            return (
              <li key={id} className="px-5 py-4">
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <label htmlFor={id} className="text-[13px] font-medium text-ink">
                    {f.label}
                  </label>
                  {info && <StatusIndicator tone={info.available ? 'ok' : 'idle'} label={info.available ? `Detected · v${info.version}` : 'Not configured'} />}
                </div>
                <div className="flex gap-2">
                  <Input
                    id={id}
                    value={draft[id] ?? ''}
                    onChange={(e) => setDraft((d) => ({ ...d, [id]: e.target.value }))}
                    placeholder={info?.path ?? f.placeholder}
                    className="font-mono text-xs"
                    spellCheck={false}
                  />
                  <Button disabled={!changed} loading={saving === id} onClick={() => void savePath(f)}>
                    {draft[id]?.trim() ? 'Verify & save' : 'Auto-detect'}
                  </Button>
                </div>
                {errors[id] ? <p className="mt-1.5 text-xs text-bad" role="alert">{errors[id]}</p> : info?.path && <p className="mt-1.5 break-all font-mono text-2xs text-ink-faint">In use: {info.path}</p>}
              </li>
            );
          })}
        </ul>
      </HudFrame>

      <Card>
        <CardHeader title="Scan limits" subtitle="Applied to new scans" />
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Scan timeout (s)" hint="60 – 21600">
            {(id) => <Input id={id} type="number" min={60} max={21600} value={limits.timeout} onChange={(e) => setLimits((l) => ({ ...l, timeout: Number(e.target.value) }))} />}
          </Field>
          <Field label="Scanners at once" hint="1 – 4">
            {(id) => <Input id={id} type="number" min={1} max={4} value={limits.concurrent} onChange={(e) => setLimits((l) => ({ ...l, concurrent: Number(e.target.value) }))} />}
          </Field>
          <Field label="Nuclei rate limit" hint="requests/s, 1 – 150">
            {(id) => <Input id={id} type="number" min={1} max={150} value={limits.rate} onChange={(e) => setLimits((l) => ({ ...l, rate: Number(e.target.value) }))} />}
          </Field>
          <Field label="ZAP timeout (s)" hint="300 – 21600">
            {(id) => <Input id={id} type="number" min={300} max={21600} value={limits.zapTimeout} onChange={(e) => setLimits((l) => ({ ...l, zapTimeout: Number(e.target.value) }))} />}
          </Field>
        </div>
        <div className="flex items-center gap-3 border-t border-line px-5 py-3">
          {errors.limits && <p className="text-xs text-bad" role="alert">{errors.limits}</p>}
          <Button className="ml-auto" variant="primary" loading={saving === 'limits'} onClick={() => void saveLimits()}>
            Save limits
          </Button>
        </div>
      </Card>
    </>
  );
}

/** Lab targets: internal destinations the operator allows despite the default refusal. */
export function SecuritySection(): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const security = useSecuritySettings();
  const [targets, setTargets] = useState<string[]>([]);
  const [entry, setEntry] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (security.data) setTargets(security.data.lab_targets);
  }, [security.data]);

  if (security.loading) return <Card><SkeletonRows rows={4} /></Card>;
  if (security.error || !security.data) return <Card><ErrorState error={security.error} onRetry={security.refresh} /></Card>;

  const dirty = JSON.stringify(targets) !== JSON.stringify(security.data.lab_targets);

  const save = async (): Promise<void> => {
    setSaving(true);
    setError(null);
    try {
      const saved = await api.saveSecuritySettings(targets, operator ?? undefined);
      setTargets(saved.lab_targets);
      await invalidate('/api/settings/security', '/api/activity');
      toast.success('Lab targets saved', 'The change is recorded in the audit log.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const add = (): void => {
    const v = entry.trim();
    if (v && !targets.includes(v)) setTargets((t) => [...t, v]);
    setEntry('');
  };

  return (
    <Card>
      <CardHeader title="Destination policy" subtitle="Where VISTA may send scan traffic" icon={<ShieldHalf className="h-4 w-4" />} />
      <div className="space-y-4 p-5">
        <div className="rounded-xl border border-line bg-canvas/40 p-4 text-xs leading-relaxed text-ink-muted">
          Before every scan and re-test VISTA resolves the target and checks every address. Loopback, private and link-local addresses are refused unless listed
          here as a lab target. Cloud metadata endpoints (e.g. 169.254.169.254) are refused always, whatever this list says. This list is a safety boundary - it does
          not replace the per-asset authorization.
        </div>
        <div>
          <label htmlFor="lab-target" className="mb-1.5 block text-xs font-medium text-ink-muted">
            Add a lab host, IP or CIDR range
          </label>
          <div className="flex gap-2">
            <Input
              id="lab-target"
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
              placeholder="10.20.0.0/24, 192.168.56.10 or lab.internal"
              className="font-mono text-xs"
              spellCheck={false}
            />
            <Button icon={<Plus className="h-4 w-4" />} disabled={!entry.trim()} onClick={add}>
              Add
            </Button>
          </div>
        </div>
        {targets.length === 0 ? (
          <p className="text-xs text-ink-faint">No lab targets. Only public destinations can be scanned.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {targets.map((t) => (
              <li key={t} className="flex items-center gap-3 px-4 py-2">
                <span className="flex-1 font-mono text-xs text-ink">{t}</span>
                <Button size="sm" variant="ghost" aria-label={`Remove ${t}`} onClick={() => setTargets((cur) => cur.filter((x) => x !== t))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        {error && (
          <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
        <Button variant="ghost" disabled={!dirty || saving} onClick={() => setTargets(security.data!.lab_targets)}>
          Discard
        </Button>
        <Button variant="primary" disabled={!dirty} loading={saving} onClick={() => void save()}>
          Save
        </Button>
      </div>
    </Card>
  );
}
