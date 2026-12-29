import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, CalendarClock, Radar, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAssets, useScanners, useSiteLogins } from '@/app/data';
import { useSession } from '@/app/session';
import { api, ApiError, errorMessage } from '@/lib/api';
import { cn, formatDateTime, SCANNER_LABEL } from '@/lib/format';
import { isFolderScanner, SCANNER_ORDER } from '@/lib/pipeline';
import type { ScanPreset } from '@/lib/coverage';
import { invalidate } from '@/lib/query';
import { urlOnHost } from '@/lib/targets';
import type { ScannerName, ScanOptions, ScanSchedule, ScheduleCadence } from '@/lib/types';
import { scheduleWhen } from '../reports/Schedules';
import { Badge, Button, Field, Input, Modal, Segmented, Select, SkeletonRows, Spinner, useToast } from '@/ui';

const ROLE: Record<ScannerName, string> = {
  nmap: 'Recon: open ports and services',
  nuclei: 'Template checks for known vulnerabilities (reports CVSS)',
  nikto: 'Web server misconfiguration checks',
  zap: 'Web application scan (spider + passive, optionally active)',
  testssl: 'TLS/SSL configuration and certificate analysis',
  trivy: 'Vulnerable dependencies, leaked passwords and keys, unsafe settings',
};

const NUCLEI_SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'] as const;
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

type LaunchMode = 'now' | 'schedule';

const originOf = (url: string): string | null => {
  try {
    return new URL(url.trim()).origin;
  } catch {
    return null;
  }
};

/** Launch a scan now, or save it as a schedule (`editing` edits an existing one).
 * Both go through the same backend checks; a schedule's permission is a
 * standing one, tied to the asset's authorization reference. */

export function LaunchScan({ open, onClose, assetId, initialMode = 'now', editing = null, preset = null }: { open: boolean; onClose: () => void; assetId?: string; initialMode?: LaunchMode; editing?: ScanSchedule | null; preset?: ScanPreset | null }): JSX.Element {
  const navigate = useNavigate();
  const toast = useToast();
  const { operator } = useSession();
  const assets = useAssets();
  const scanners = useScanners();
  const siteLogins = useSiteLogins();

  const authorized = useMemo(() => (assets.data ?? []).filter((a) => a.authorized), [assets.data]);
  const [selectedAsset, setSelectedAsset] = useState<string>('');
  const [url, setUrl] = useState('');
  const [chosen, setChosen] = useState<Set<ScannerName>>(new Set());
  const [severities, setSeverities] = useState<Set<string>>(new Set(['critical', 'high', 'medium', 'low']));
  const [rateLimit, setRateLimit] = useState(50);
  const [zapMode, setZapMode] = useState<'baseline' | 'active'>('baseline');
  const [depth, setDepth] = useState<'standard' | 'deep'>('standard');
  const [spiderMinutes, setSpiderMinutes] = useState(3);
  const [ajaxSpider, setAjaxSpider] = useState(false);
  const [ajaxMinutes, setAjaxMinutes] = useState(5);
  const [login, setLogin] = useState('');
  const [includeDev, setIncludeDev] = useState(false);
  const [secrets, setSecrets] = useState(true);
  const [setupFiles, setSetupFiles] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const [mode, setMode] = useState<LaunchMode>(initialMode);
  const [name, setName] = useState('');
  const [cadence, setCadence] = useState<ScheduleCadence>('weekly');
  const [weekday, setWeekday] = useState(6);
  const [hour, setHour] = useState(1);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const registry = scanners.data?.scanners;
  const available = useMemo(() => new Set((registry ?? []).filter((s) => s.available).map((s) => s.name)), [registry]);

  // The form is filled once per opening. The asset and scanner lists refresh in the
  // background, and that must not undo what someone has typed or unticked.
  const filled = useRef({ asset: false, scanners: false });
  useEffect(() => {
    if (!open) return;
    filled.current = { asset: false, scanners: false };
    setConfirmed(false);
    setError(null);
    if (editing) {
      filled.current = { asset: true, scanners: true };
      setMode('schedule');
      setSelectedAsset(editing.asset_id ?? '');
      setUrl(editing.asset && editing.target !== editing.asset.host ? editing.target : '');
      setChosen(new Set(editing.scanners));
      setSeverities(new Set(editing.options.nuclei?.severities ?? ['critical', 'high', 'medium', 'low']));
      setRateLimit(editing.options.nuclei?.rate_limit ?? 50);
      setZapMode(editing.options.zap?.mode === 'active' ? 'active' : 'baseline');
      setDepth(editing.options.nmap?.depth === 'deep' ? 'deep' : 'standard');
      setSpiderMinutes(editing.options.zap?.spider_minutes ?? 3);
      setAjaxSpider(editing.options.zap?.ajax_spider === true);
      setAjaxMinutes(editing.options.zap?.ajax_minutes ?? 5);
      setIncludeDev(editing.options.trivy?.include_dev === true);
      setSecrets(editing.options.trivy?.secrets !== false);
      setSetupFiles(editing.options.trivy?.settings !== false);
      setLogin(editing.options.nuclei?.login ?? editing.options.zap?.login ?? '');
      setName(editing.name);
      setCadence(editing.cadence);
      setWeekday(editing.weekday ?? 6);
      setHour(editing.hour);
      return;
    }
    setMode(initialMode);
    setUrl('');
    setZapMode('baseline');
    setDepth('standard');
    setAjaxSpider(false);
    setIncludeDev(false);
    setSecrets(true);
    setSetupFiles(true);
    setLogin('');
    setName('');
    setCadence('weekly');
    setWeekday(6);
    setHour(1);
    if (preset) {
      // From Blind Spots: only a starting point, shown here for review before anything runs.
      setUrl(preset.target);
      setLogin(preset.login);
      setZapMode(preset.zapActive ? 'active' : 'baseline');
      setIncludeDev(preset.includeDev);
      if (preset.allSeverities) setSeverities(new Set(['critical', 'high', 'medium', 'low']));
    }
  }, [open, editing]);
  useEffect(() => {
    if (!open || !assets.data || filled.current.asset) return;
    filled.current.asset = true;
    setSelectedAsset(assetId ?? authorized[0]?.id ?? '');
  }, [open, editing, assets.data]);
  useEffect(() => {
    if (!open || !registry || filled.current.scanners) return;
    filled.current.scanners = true;
    // Default: every available scanner except the opt-in ones (ZAP takes minutes; testssl needs its own binary).
    setChosen(new Set((preset?.scanners ?? SCANNER_ORDER.filter((s) => s !== 'zap' && s !== 'testssl')).filter((s) => available.has(s))));
  }, [open, editing, registry]);

  const asset = authorized.find((a) => a.id === selectedAsset);
  const folder = asset?.kind === 'folder';
  const offered = SCANNER_ORDER.filter((s) => isFolderScanner(s) === folder);
  // Only what this kind of asset can run counts, whatever was ticked for another one.
  const selected = new Set(offered.filter((s) => chosen.has(s)));
  const ajax = registry?.find((s) => s.name === 'zap')?.ajax_spider;
  // Logins for this host; one that has since been removed from .env stays visible so it can be cleared.
  const logins = (siteLogins.data?.logins ?? []).filter((l) => !l.problem && l.host === asset?.host);
  const canSignIn = selected.has('nuclei') || selected.has('zap');
  const chosenLogin = canSignIn ? logins.find((l) => l.name === login) : undefined;
  const ajaxOk = ajax?.available === true && !chosenLogin;
  const ajaxOn = ajaxSpider && ajaxOk;
  const loginMissing = canSignIn && login !== '' && !siteLogins.loading && !chosenLogin;
  const loginWrongSite = Boolean(chosenLogin && originOf(url) !== chosenLogin.origin);
  const urlValid = !url.trim() || (asset ? urlOnHost(url.trim(), asset.host) : false);
  const zapNeedsUrl = selected.has('zap') && !url.trim();
  const scheduling = mode === 'schedule';
  const scheduleName = name.trim() || (asset ? `${asset.name} ${cadence}` : '');
  const valid = Boolean(asset) && selected.size > 0 && urlValid && !loginMissing && !loginWrongSite && confirmed && (!selected.has('nuclei') || severities.size > 0) && (!scheduling || Boolean(scheduleName));

  const toggle = (name: ScannerName): void =>
    setChosen((s) => {
      const next = new Set(s);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const submit = async (): Promise<void> => {
    if (!asset) return;
    setPending(true);
    setError(null);
    const options: ScanOptions = {};
    if (selected.has('nuclei')) options.nuclei = { severities: [...severities], rate_limit: rateLimit, ...(chosenLogin ? { login: chosenLogin.name } : {}) };
    if (selected.has('zap')) options.zap = { mode: zapMode, spider_minutes: spiderMinutes, ...(ajaxOn ? { ajax_spider: true, ajax_minutes: ajaxMinutes } : {}), ...(chosenLogin ? { login: chosenLogin.name } : {}) };
    if (selected.has('nmap') && depth === 'deep') options.nmap = { depth };
    if (selected.has('trivy')) options.trivy = { include_dev: includeDev, secrets, settings: setupFiles };
    if (scheduling) {
      const input = {
        name: scheduleName,
        asset_id: asset.id,
        ...(url.trim() ? { target: url.trim() } : editing ? { target: asset.host } : {}),
        scanners: [...selected],
        options,
        cadence,
        weekday: cadence === 'weekly' ? weekday : null,
        hour,
        actor: operator ?? undefined,
      };
      try {
        const s = editing ? await api.updateScanSchedule(editing.id, input, true) : await api.createScanSchedule(input);
        toast.success(editing ? 'Schedule updated' : 'Scan scheduled', `${scheduleWhen(s)} · ${s.next_run_at ? `next run ${formatDateTime(s.next_run_at)}` : 'paused'}`);
        await invalidate('/api/scans', '/api/activity');
        onClose();
        if (!editing) navigate('/scans?view=history');
      } catch (err) {
        setError(err);
      } finally {
        setPending(false);
      }
      return;
    }
    try {
      const scan = await api.startScan({
        assetId: asset.id,
        target: url.trim() || undefined,
        scanners: [...selected],
        options,
        actor: operator ?? undefined,
      });
      toast.success(`Scan of ${scan.requested_target} started`, `${scan.scanners.join(', ')}`);
      await invalidate('/api/scans', '/api/activity', '/api/dashboard');
      onClose();
      navigate(`/scans/${scan.id}`);
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  const labRefused = error instanceof ApiError && error.status === 403 && /lab target|internal|private|loopback/i.test(error.message);

  return (
    <Modal
      open={open}
      onClose={pending ? () => undefined : onClose}
      width="max-w-2xl"
      title={editing ? `Edit “${editing.name}”` : scheduling ? 'Schedule a scan' : 'Launch a scan'}
      description={
        folder
          ? 'Trivy reads this folder on this computer. It downloads its vulnerability database when needed (about 2 GB on disk); your project files are not uploaded.'
          : scheduling
          ? 'VISTA starts this scan by itself at the chosen time, while it is running, through the same checks as a manual scan. Real network traffic will be sent to the target each time.'
          : 'Real network traffic will be sent to the target. Only authorized assets can be scanned, and you confirm permission for every scan.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button variant="primary" icon={scheduling ? <CalendarClock className="h-4 w-4" /> : <Radar className="h-4 w-4" />} disabled={!valid} loading={pending} onClick={() => void submit()}>
            {editing ? 'Save schedule' : scheduling ? 'Schedule scan' : 'Start scan'}
          </Button>
        </>
      }
    >
      {assets.loading || scanners.loading ? (
        <SkeletonRows rows={5} className="p-0" />
      ) : authorized.length === 0 ? (
        <div className="rounded-xl border border-warn/30 bg-warn/[0.06] p-4 text-xs text-ink-muted">
          <p className="font-medium text-warn">No authorized assets</p>
          <p className="mt-1">
            Register a host and record its authorization first.{' '}
            <Link to="/assets" className="text-accent underline" onClick={onClose}>
              Go to Assets
            </Link>
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {!editing && (
            <Segmented
              label="When"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'now', label: 'Run now' },
                { value: 'schedule', label: 'Schedule' },
              ]}
            />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Asset" hint={asset ? `Authorization ${asset.authorization_ref} · ${asset.authorized_by}` : undefined}>
              {(id) => (
                <Select id={id} value={selectedAsset} onChange={(e) => {
                    setSelectedAsset(e.target.value);
                    setUrl('');
                    setLogin('');
                    setConfirmed(false); // permission is confirmed for one asset, not for whichever is chosen next
                  }}>
                  {authorized.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.host}
                      {a.name !== a.host ? ` - ${a.name}` : ''} ({a.environment})
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            {!folder && <Field
              label="URL (optional)"
              error={url.trim() && !urlValid ? `Must be an http(s) URL on ${asset?.host}` : null}
              hint={zapNeedsUrl ? `ZAP will use http://${asset?.host}/` : 'Scan a specific web app on this host'}
            >
              {(id) => <Input id={id} value={url} onChange={(e) => setUrl(e.target.value)} placeholder={asset ? `https://${asset.host}/` : ''} className="font-mono" spellCheck={false} />}
            </Field>}
          </div>

          <section>
            <h3 className="label mb-2">Scanners</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {offered.map((name) => {
                const info = registry?.find((s) => s.name === name);
                const ok = available.has(name);
                return (
                  <li key={name}>
                    <label
                      className={cn(
                        'flex h-full cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors',
                        !ok ? 'cursor-not-allowed border-line opacity-60' : chosen.has(name) ? 'border-accent/40 bg-accent/[0.06]' : 'border-line hover:border-line-strong',
                      )}
                    >
                      <input type="checkbox" disabled={!ok} checked={chosen.has(name)} onChange={() => toggle(name)} className="mt-0.5 accent-accent" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="text-[13px] font-medium text-ink">{SCANNER_LABEL[name]}</span>
                          {ok ? (
                            <span className="font-mono text-2xs text-ink-faint">v{info?.version}</span>
                          ) : (
                            <Badge tone="warn">{info?.installed === false && info?.path ? 'Unavailable' : 'Not configured'}</Badge>
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-faint">{ok ? ROLE[name] : info?.message ?? 'Not detected on this machine'}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          {canSignIn && (logins.length > 0 || login !== '') && (
            <section className="space-y-2 rounded-xl border border-line bg-canvas/40 p-4">
              <Field
                label="Sign in as"
                error={loginMissing ? `The login “${login}” is no longer set up` : loginWrongSite ? `This login is only for ${chosenLogin?.origin}: use a URL on that site` : null}
              >
                {(id) => (
                  <Select
                    id={id}
                    value={login}
                    onChange={(e) => {
                      const next = logins.find((l) => l.name === e.target.value);
                      setLogin(e.target.value);
                      if (next?.origin && originOf(url) !== next.origin) setUrl(`${next.origin}/`);
                    }}
                  >
                    <option value="">Not signed in</option>
                    {loginMissing && <option value={login}>{login} (missing)</option>}
                    {logins.map((l) => (
                      <option key={l.name} value={l.name}>
                        {l.name} - {l.origin}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              {chosenLogin && (
                <p className="text-xs text-ink-faint">
                  Nuclei and ZAP scan as this user; other scanners stay signed out. Links that sign out or delete are skipped, and full responses are not kept as evidence.
                </p>
              )}
              {chosenLogin && selected.has('zap') && zapMode === 'active' && (
                <p className="flex gap-2 text-xs text-warn">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> An active scan submits forms as this user and can change or create data. Use a test account on a test system.
                </p>
              )}
            </section>
          )}

          {selected.has('trivy') && (
            <section className="space-y-3 rounded-xl border border-line bg-canvas/40 p-4">
              <h3 className="label">What to look for, besides vulnerable packages</h3>
              {(
                [
                  [secrets, setSecrets, 'Passwords and keys left in files', 'VISTA notes the file and line, never the value.'],
                  [setupFiles, setSetupFiles, 'Unsafe settings', 'In Docker, Kubernetes, Helm, CloudFormation and Azure files. Terraform is left out, because checking it can download from addresses in the files.'],
                  [includeDev, setIncludeDev, 'Include development dependencies', 'Turn this on for Electron and bundled web apps: they often list packages they ship as development dependencies.'],
                ] as const
              ).map(([on, set, label, hint]) => (
                <label key={label} className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="mt-0.5 accent-accent" />
                  <span className="text-xs leading-relaxed text-ink-muted">
                    <span className="font-medium text-ink">{label}</span>
                    <span className="block">{hint}</span>
                  </span>
                </label>
              ))}
            </section>
          )}

          {selected.has('nmap') && (
            <section className="space-y-3 rounded-xl border border-line bg-canvas/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="label">Nmap depth</h3>
                <Segmented
                  label="Nmap depth"
                  value={depth}
                  onChange={setDepth}
                  options={[
                    { value: 'standard', label: 'Standard' },
                    { value: 'deep', label: 'Deep' },
                  ]}
                />
              </div>
              {depth === 'deep' ? (
                <>
                  <p className="text-xs text-ink-faint">
                    All 65,535 TCP ports with raw packets, common UDP ports, the operating system, and Nmap's safe checks for known flaws. Takes from a few minutes to
                    an hour.
                  </p>
                  <p className="flex gap-2 text-xs text-warn">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Sends far more traffic. It can set off security alarms and strain old or small devices, such as
                    printers and industrial equipment.
                  </p>
                </>
              ) : (
                <p className="text-xs text-ink-faint">The 1,000 most used TCP ports and the services on them.</p>
              )}
            </section>
          )}

          {selected.has('nuclei') && (
            <section className="grid gap-4 rounded-xl border border-line bg-canvas/40 p-4 sm:grid-cols-[1fr_160px]">
              <div>
                <h3 className="label mb-2">Nuclei severities</h3>
                <div className="flex flex-wrap gap-2">
                  {NUCLEI_SEVERITIES.map((s) => (
                    <label key={s} className="flex cursor-pointer items-center gap-1.5 rounded-md border border-line px-2 py-1 text-xs text-ink-muted">
                      <input
                        type="checkbox"
                        className="accent-accent"
                        checked={severities.has(s)}
                        onChange={() =>
                          setSeverities((cur) => {
                            const next = new Set(cur);
                            if (next.has(s)) next.delete(s);
                            else next.add(s);
                            return next;
                          })
                        }
                      />
                      {s}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-2xs text-ink-faint">DoS, intrusive, fuzzing and brute-force templates are never run.</p>
              </div>
              <Field label="Rate limit (req/s)" hint="1 – 150">
                {(id) => <Input id={id} type="number" min={1} max={150} value={rateLimit} onChange={(e) => setRateLimit(Math.max(1, Math.min(150, Number(e.target.value) || 1)))} />}
              </Field>
            </section>
          )}

          {selected.has('zap') && (
            <section className="space-y-3 rounded-xl border border-line bg-canvas/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="label">OWASP ZAP mode</h3>
                <Segmented
                  label="ZAP mode"
                  value={zapMode}
                  onChange={setZapMode}
                  options={[
                    { value: 'baseline', label: 'Baseline (passive)' },
                    { value: 'active', label: 'Active' },
                  ]}
                />
              </div>
              {zapMode === 'active' ? (
                <p className="flex gap-2 text-xs text-warn">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Active scanning sends attack payloads (injection, XSS probes) to the application. Use it only where
                  active testing is explicitly authorized.
                </p>
              ) : (
                <p className="text-xs text-ink-faint">Spider plus passive analysis of responses. No attack payloads are sent.</p>
              )}
              <Field label="Spider time limit (minutes)" hint="1 – 60" className="max-w-[200px]">
                {(id) => <Input id={id} type="number" min={1} max={60} value={spiderMinutes} onChange={(e) => setSpiderMinutes(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} />}
              </Field>
              <div className="border-t border-line pt-3">
                <label className={cn('flex items-start gap-3', ajaxOk ? 'cursor-pointer' : 'cursor-not-allowed opacity-70')}>
                  <input type="checkbox" className="mt-0.5 accent-accent" disabled={!ajaxOk} checked={ajaxOn} onChange={(e) => setAjaxSpider(e.target.checked)} />
                  <span className="text-xs leading-relaxed text-ink-muted">
                    <span className="font-medium text-ink">AJAX spider</span>
                    {ajax?.available && ajax.browser && <span className="ml-1.5 font-mono text-2xs text-ink-faint">{ajax.browser.replace('-headless', '')} {ajax.browser_version}</span>}
                    <span className="block">
                      Opens the app in a headless browser to find pages built by JavaScript (single-page apps). It follows links only: no buttons are clicked and
                      nothing is typed into forms. Slower; adds its own time limit.
                    </span>
                    {ajax?.available && chosenLogin && <span className="mt-1 block text-warn">Not available with a site login.</span>}
                    {!ajax?.available && <span className="mt-1 block text-warn">{ajax?.message ?? 'Not available: ZAP did not report a usable browser.'}</span>}
                  </span>
                </label>
                {ajaxOn && (
                  <Field label="AJAX spider time limit (minutes)" hint="1 – 60" className="mt-3 max-w-[200px]">
                    {(id) => <Input id={id} type="number" min={1} max={60} value={ajaxMinutes} onChange={(e) => setAjaxMinutes(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} />}
                  </Field>
                )}
              </div>
            </section>
          )}

          {scheduling && (
            <section className="grid gap-4 rounded-xl border border-line bg-canvas/40 p-4 sm:grid-cols-2">
              <Field label="Schedule name">
                {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder={scheduleName} maxLength={120} />}
              </Field>
              <Field label="Repeat">
                {(id) => (
                  <Select id={id} value={cadence} onChange={(e) => setCadence(e.target.value as ScheduleCadence)}>
                    <option value="weekly">Weekly</option>
                    <option value="daily">Daily</option>
                  </Select>
                )}
              </Field>
              {cadence === 'weekly' && (
                <Field label="Day">
                  {(id) => (
                    <Select id={id} value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
                      {WEEKDAYS.map((d, i) => (
                        <option key={d} value={i}>
                          {d}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              )}
              <Field label="Hour" hint="This computer's local time">
                {(id) => (
                  <Select id={id} value={hour} onChange={(e) => setHour(Number(e.target.value))}>
                    {Array.from({ length: 24 }, (_, h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, '0')}:00
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <p className="text-2xs text-ink-faint sm:col-span-2">
                Runs only while VISTA is open or running in the tray (Settings → Run in background). A time missed while VISTA was closed starts late only within 2 hours;
                after that it is recorded as missed.
              </p>
            </section>
          )}

          {asset && (
            <label className={cn('flex cursor-pointer items-start gap-3 rounded-xl border p-4', confirmed ? 'border-ok/30 bg-ok/[0.05]' : 'border-warn/30 bg-warn/[0.05]')}>
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 accent-accent" />
              <span className="text-xs leading-relaxed text-ink-muted">
                <span className="flex items-center gap-1.5 font-medium text-ink">
                  <ShieldCheck className="h-3.5 w-3.5 text-ok" /> I confirm I have permission to scan <span className="font-mono">{url.trim() || asset.host}</span>
                  {scheduling && ' every time this schedule runs'}
                </span>
                Authorization <span className="font-mono text-ink">{asset.authorization_ref}</span>, recorded by {asset.authorized_by}.{' '}
                {scheduling
                  ? `This standing confirmation is stored with the schedule under ${operator ?? 'your name'}. If the asset loses its authorization or the reference changes, the schedule pauses instead of scanning.`
                  : `This confirmation is stored with the scan under ${operator ?? 'your name'}.`}
                {asset.environment === 'production' && (
                  <span className="mt-1 flex items-center gap-1.5 text-warn">
                    <AlertTriangle className="h-3.5 w-3.5" /> This is a production system.{scheduling && ' Scheduled scans run unattended: pick a quiet hour.'}
                  </span>
                )}
              </span>
            </label>
          )}

          {pending && <Spinner label="Starting scanners…" />}
          {error !== null && (
            <div className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
              {errorMessage(error)}
              {labRefused && (
                <p className="mt-1 text-ink-muted">
                  Internal and loopback addresses are refused unless listed as lab targets.{' '}
                  <Link to="/settings/security" className="text-accent underline" onClick={onClose}>
                    Settings → Security
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
