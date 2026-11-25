import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Download, FileJson, FileSpreadsheet, FileText } from 'lucide-react';
import { HudFrame } from '@/components/HudFrame';
import { SecurityScore } from '@/components/SecurityScore';
import { SeverityDonut } from '@/components/SeverityDonut';
import { SeverityStrip } from '@/components/SeverityStrip';
import { isFinishedScan, useRemediations, useScanFindings, useScans } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { cn, formatDateTime, SCANNER_LABEL, SEVERITIES, severityCounts, SEVERITY_LABEL } from '@/lib/format';
import { rank } from '@/lib/priority';
import type { ReportFormat, Scan } from '@/lib/types';
import { Button, Card, CardHeader, EmptyState, ErrorState, JobStatusBadge, PageHeader, ScanStatusBadge, Segmented, SectionLabel, SeverityBadge, SkeletonRows, TierBadge, useToast } from '@/ui';

type ReportState = 'idle' | 'generating' | 'ready' | 'saving';

const FORMATS: { value: ReportFormat; label: string; icon: JSX.Element; detail: string }[] = [
  { value: 'pdf', label: 'PDF', icon: <FileText className="h-3.5 w-3.5" />, detail: 'For people: executive summary, statistics, every finding with evidence, AI analysis, remediation and the audit timeline.' },
  { value: 'json', label: 'JSON', icon: <FileJson className="h-3.5 w-3.5" />, detail: 'For tools: the complete report model, including scanner configuration and the timeline.' },
  { value: 'csv', label: 'CSV', icon: <FileSpreadsheet className="h-3.5 w-3.5" />, detail: 'For spreadsheets: one row per finding. Formula-like cells are neutralized.' },
];

export function ReportsPage(): JSX.Element {
  const scans = useScans();
  const [params, setParams] = useSearchParams();
  const finished = useMemo(() => (scans.data ?? []).filter((s) => isFinishedScan(s) || s.status === 'failed' || s.status === 'cancelled'), [scans.data]);
  const selectedId = params.get('scan') ?? finished[0]?.id ?? null;
  const selected = finished.find((s) => s.id === selectedId) ?? null;
  // Which reports exist is known only once generated in this session; the backend overwrites a report on each generation.
  const [states, setStates] = useState<Record<string, ReportState>>({});

  return (
    <>
      <PageHeader
        eyebrow="06 · Reporting"
        title="Reports"
        description="Assessment reports drawn from the same records the console shows. Scanner results and AI output are labelled as what they are."
        icon={<FileText className="h-5 w-5" />}
      />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card className="h-fit">
          <CardHeader title="Finished scans" subtitle="Choose a scan to report on" />
          {scans.loading ? (
            <SkeletonRows rows={6} />
          ) : scans.error ? (
            <ErrorState error={scans.error} onRetry={scans.refresh} />
          ) : finished.length === 0 ? (
            <EmptyState icon={<FileText className="h-5 w-5" />} title="Awaiting scan" body="A report can be generated once a scan finishes." />
          ) : (
            <ul className="max-h-[calc(100vh-280px)] divide-y divide-line overflow-y-auto">
              {finished.map((s) => {
                const key = `${s.id}`;
                const done = Object.entries(states).some(([k, v]) => k.startsWith(key) && v === 'ready');
                return (
                  <li key={s.id}>
                    <button
                      onClick={() => setParams({ scan: s.id }, { replace: true })}
                      aria-current={s.id === selectedId || undefined}
                      className={cn('flex w-full items-center gap-4 px-5 py-3 text-left transition-colors', s.id === selectedId ? 'bg-accent/[0.07] shadow-inset-accent' : 'hover:bg-raised/40')}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-raised text-ink-faint">
                        {done ? <CheckCircle2 className="h-4 w-4 text-ok" /> : <FileText className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-[13px] text-ink">{s.requested_target}</p>
                        <p className="text-xs text-ink-faint">{formatDateTime(s.finished_at ?? s.started_at)}</p>
                      </div>
                      <ScanStatusBadge status={s.status} />
                      <span className="w-20 text-right text-xs text-ink-muted tabular">{s.finding_count} findings</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {selected && (
          <ReportPanel
            key={selected.id}
            scan={selected}
            stateFor={(fmt) => states[`${selected.id}:${fmt}`] ?? 'idle'}
            setState={(fmt, st) => setStates((m) => ({ ...m, [`${selected.id}:${fmt}`]: st }))}
          />
        )}
      </div>
    </>
  );
}

function ReportPanel({ scan, stateFor, setState }: { scan: Scan; stateFor: (f: ReportFormat) => ReportState; setState: (f: ReportFormat, s: ReportState) => void }): JSX.Element {
  const toast = useToast();
  const { mode } = useSession();
  const [format, setFormat] = useState<ReportFormat>('pdf');
  const findings = useScanFindings(scan.id);
  const remediations = useRemediations().data;
  const counts = useMemo(() => severityCounts(findings.data ?? []), [findings.data]);
  const ranked = useMemo(() => rank((findings.data ?? []).filter((f) => f.severity === 'critical' || f.severity === 'high')).slice(0, 6), [findings.data]);
  const ids = useMemo(() => new Set((findings.data ?? []).map((f) => f.id)), [findings.data]);
  const plans = (remediations ?? []).filter((r) => ids.has(r.finding_id) && r.status !== 'rejected');
  const analysed = (findings.data ?? []).filter((f) => f.has_ai_analysis).length;
  const verified = (findings.data ?? []).filter((f) => f.verify_status === 'FIXED').length;
  const still = (findings.data ?? []).filter((f) => f.verify_status === 'STILL_DETECTED').length;
  const state = stateFor(format);
  const fmt = FORMATS.find((f) => f.value === format)!;

  const generate = async (): Promise<void> => {
    setState(format, 'generating');
    try {
      await api.generateReport(scan.id, format);
      setState(format, 'ready');
      toast.success(`${fmt.label} report generated`, 'Save it to choose where it goes.');
    } catch (err) {
      setState(format, 'idle');
      toast.error('Report could not be generated', errorMessage(err));
    }
  };

  const save = async (): Promise<void> => {
    setState(format, 'saving');
    try {
      const result = await api.saveReport(scan.id, format);
      if (result.saved) toast.success('Report saved', 'The export is recorded in the audit log.');
      else if (result.error) toast.error('Report not saved', result.error);
    } catch (err) {
      toast.error('Report not saved', errorMessage(err));
    } finally {
      setState(format, 'ready');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
      <HudFrame designation="Report preview" className="overflow-hidden">
        {/* a preview of what the report contains, drawn from the same data */}
        <div className="relative overflow-hidden border-b border-line p-6">
          <div className="pointer-events-none absolute inset-0 tech-grid opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
          <div className="relative flex flex-wrap items-center gap-6">
            <SecurityScore score={scan.core_score} size={124} />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-accent-soft">VISTA security assessment report</p>
              <h2 className="mt-2 break-all font-mono text-lg font-semibold text-ink">{scan.requested_target}</h2>
              <p className="mt-1 text-xs text-ink-faint">
                {formatDateTime(scan.started_at)} · {scan.environment ?? 'environment unknown'} · permission confirmed by {scan.confirmed_by ?? 'operator'}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <Fig label="Findings" value={scan.finding_count} />
                <Fig label="Open ports" value={scan.open_ports} />
                <Fig label="AI analysed" value={findings.data ? `${analysed}/${findings.data.length}` : '—'} />
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-6 p-6">
          {findings.loading ? (
            <SkeletonRows rows={4} className="p-0" />
          ) : (
            <>
              <section>
                <SectionLabel>Vulnerability statistics</SectionLabel>
                <SeverityStrip counts={counts} height={8} />
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
                  {SEVERITIES.filter((s) => s !== 'unclassified' || counts[s]).map((s) => (
                    <span key={s} className="text-xs text-ink-muted">
                      {SEVERITY_LABEL[s]} <span className="font-semibold text-ink tabular">{counts[s]}</span>
                    </span>
                  ))}
                </div>
              </section>
              <section>
                <SectionLabel>Severity → target</SectionLabel>
                <SeverityDonut findings={findings.data ?? []} />
              </section>
              <section>
                <SectionLabel>Critical and high-risk findings</SectionLabel>
                {ranked.length ? (
                  <ul className="space-y-1.5">
                    {ranked.map(({ finding: f, priority }) => (
                      <li key={f.id} className="flex items-center gap-2 text-xs">
                        <TierBadge tier={priority.tier} />
                        <SeverityBadge severity={f.severity} />
                        <span className="truncate text-ink-muted">{f.title}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-ink-faint">None in this scan.</p>
                )}
              </section>
              <div className="grid gap-5 md:grid-cols-2">
                <section>
                  <SectionLabel>Scanner results</SectionLabel>
                  {(scan.jobs ?? []).length ? (
                    <ul className="space-y-1.5">
                      {scan.jobs!.map((j) => (
                        <li key={j.id} className="flex items-center gap-2 text-xs">
                          <span className="w-20 text-ink">{SCANNER_LABEL[j.scanner]}</span>
                          <JobStatusBadge status={j.status} />
                          <span className="ml-auto text-ink-faint">{j.findings_count} findings</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-ink-faint">Recorded before per-scanner jobs.</p>
                  )}
                </section>
                <section>
                  <SectionLabel>Remediation & verification</SectionLabel>
                  <ul className="space-y-1 text-xs text-ink-muted">
                    <li>
                      {plans.length} plan{plans.length === 1 ? '' : 's'} · {plans.filter((r) => r.approved_by).length} human-approved
                    </li>
                    <li>
                      {verified} verified fixed · {still} still detected
                    </li>
                  </ul>
                </section>
              </div>
            </>
          )}
        </div>
      </HudFrame>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[13.5px] font-semibold text-ink">Export</h3>
          <Segmented label="Report format" value={format} onChange={setFormat} options={FORMATS.map((f) => ({ value: f.value, label: <span className="flex items-center gap-1.5">{f.icon}{f.label}</span> }))} />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-faint">{fmt.detail}</p>
        <div className="mt-4 flex gap-2">
          <Button variant={state === 'ready' || state === 'saving' ? 'secondary' : 'primary'} loading={state === 'generating'} disabled={state === 'saving' || mode !== 'live'} onClick={() => void generate()} className="flex-1">
            {state === 'ready' || state === 'saving' ? 'Regenerate' : `Generate ${fmt.label}`}
          </Button>
          <Button variant="primary" icon={<Download className="h-4 w-4" />} disabled={state !== 'ready' && state !== 'saving'} loading={state === 'saving'} onClick={() => void save()} className="flex-1">
            Save {fmt.label}…
          </Button>
        </div>
        {mode !== 'live' && <p className="mt-3 text-xs text-warn">Reports are generated by the VISTA backend{mode === 'demo' ? ' and are not available for sample data' : ', which is not running'}.</p>}
      </Card>
    </motion.div>
  );
}

const Fig = ({ label, value }: { label: string; value: React.ReactNode }): JSX.Element => (
  <div className="rounded-lg border border-line bg-canvas/50 py-2">
    <p className="font-display text-lg font-semibold text-ink tabular">{value}</p>
    <p className="text-2xs text-ink-faint">{label}</p>
  </div>
);
