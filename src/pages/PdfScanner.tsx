import { RingGauge } from '@/components/RingGauge';
import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Code2, Download, FileSearch, Link2, Loader2, Paperclip, Search, ShieldAlert, Trash2, Upload, X } from 'lucide-react';
import { HudFrame } from '@/components/HudFrame';
import { useSession } from '@/app/session';
import { analyzePdf, api, errorMessage, paths } from '@/lib/api';
import { bridge } from '@/lib/bridge';
import { cn, formatDateTime } from '@/lib/format';
import { invalidate, useQuery } from '@/lib/query';
import type { PdfAnalysis, PdfAnalysisSummary, PdfFinding, PdfRisk } from '@/lib/types';
import { Badge, Button, Card, CardHeader, ConfirmDialog, EmptyState, ErrorState, Input, PageHeader, SectionLabel, SeverityBadge, SkeletonRows, useToast } from '@/ui';

const MAX_BYTES = 50 * 1024 * 1024;

const RISK_TONE: Record<PdfRisk, string> = {
  clean: 'border-ok/30 bg-ok/10 text-ok',
  low: 'border-sev-low/35 bg-sev-low/10 text-sev-low',
  medium: 'border-sev-medium/35 bg-sev-medium/10 text-sev-medium',
  high: 'border-sev-high/35 bg-sev-high/10 text-sev-high',
  critical: 'border-sev-critical/35 bg-sev-critical/10 text-sev-critical',
};
const RISK_RING: Record<PdfRisk, string> = {
  clean: 'rgb(var(--c-ok))',
  low: 'rgb(var(--sev-low))',
  medium: 'rgb(var(--sev-medium))',
  high: 'rgb(var(--sev-high))',
  critical: 'rgb(var(--sev-critical))',
};

const RISK_TEXT: Record<PdfRisk, string> = {
  clean: 'text-ok',
  low: 'text-sev-low',
  medium: 'text-sev-medium',
  high: 'text-sev-high',
  critical: 'text-sev-critical',
};

const bytes = (n: number): string =>
  n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / (1024 * 1024)).toFixed(1)} MB`;

function RiskBadge({ level }: { level: PdfRisk }): JSX.Element {
  return <span className={cn('inline-flex items-center rounded-[5px] border px-1.5 py-0.5 text-2xs font-semibold capitalize', RISK_TONE[level])}>{level}</span>;
}

type QueueState = 'queued' | 'analyzing' | 'done' | 'failed';
interface QueueItem {
  key: string;
  file: File;
  state: QueueState;
  error?: string;
  resultId?: string;
  duplicate?: boolean;
}

export function PdfScannerPage(): JSX.Element {
  const { analysisId } = useParams();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const history = useQuery(paths.pdfAnalyses(q.trim()), () => api.pdfAnalyses(q.trim()));
  const items = history.data?.items ?? [];
  const selectedId = analysisId ?? items[0]?.id ?? null;

  return (
    <>
      <PageHeader
        eyebrow="Analysis · Files"
        title="PDF Security Scanner"
        description="Static analysis of untrusted PDFs: scripts, automatic actions, attachments, links, obfuscation and structure. Files are parsed in memory and never opened, rendered, executed or stored."
        icon={<FileSearch className="h-5 w-5" />}
      />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <UploadPanel onAnalyzed={(id) => navigate(`/pdf-scanner/${id}`)} />
          <Card className="min-w-0">
            <CardHeader title="Analysis history" subtitle={history.data ? `${history.data.total} analysed file${history.data.total === 1 ? '' : 's'}` : 'Previously analysed files'} />
            <div className="border-b border-line px-5 py-3">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" aria-hidden />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by file name or SHA-256 prefix" className="pl-8" aria-label="Filter analyses" maxLength={128} />
              </label>
            </div>
            {history.loading ? (
              <SkeletonRows rows={5} />
            ) : history.error ? (
              <ErrorState error={history.error} onRetry={history.refresh} />
            ) : items.length === 0 ? (
              <EmptyState icon={<FileSearch className="h-5 w-5" />} title={q ? 'No matching analyses' : 'No files analysed yet'} body={q ? undefined : 'Drop a PDF above to analyse it.'} />
            ) : (
              <ul className="max-h-[calc(100vh-460px)] min-h-[160px] divide-y divide-line overflow-y-auto">
                {items.map((a) => (
                  <HistoryRow key={a.id} a={a} active={a.id === selectedId} onSelect={() => navigate(`/pdf-scanner/${a.id}`)} />
                ))}
              </ul>
            )}
          </Card>
        </div>
        {selectedId ? (
          <AnalysisPanel key={selectedId} id={selectedId} onDeleted={() => navigate('/pdf-scanner', { replace: true })} />
        ) : (
          <Card className="h-fit">
            <EmptyState icon={<ShieldAlert className="h-5 w-5" />} title="Nothing selected" body="Analysis results appear here: risk score, evidence, objects involved and what to do next." />
          </Card>
        )}
      </div>
    </>
  );
}

function HistoryRow({ a, active, onSelect }: { a: PdfAnalysisSummary; active: boolean; onSelect: () => void }): JSX.Element {
  return (
    <li>
      <button
        onClick={onSelect}
        aria-current={active || undefined}
        className={cn('flex w-full items-center gap-3 px-5 py-3 text-left transition-colors', active ? 'bg-accent/[0.07] shadow-inset-accent' : 'hover:bg-raised/40')}
      >
        <span className={cn('w-8 shrink-0 text-right font-mono text-sm font-semibold tabular', RISK_TEXT[a.risk_level])}>{a.risk_score}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] text-ink" title={a.filename}>{a.filename}</p>
          <p className="truncate font-mono text-2xs text-ink-faint">
            {formatDateTime(a.created_at)} · {bytes(a.size)} · {a.sha256.slice(0, 12)}
          </p>
        </div>
        <RiskBadge level={a.risk_level} />
        <span className="w-16 text-right text-xs text-ink-muted tabular">{a.findings_count} found</span>
      </button>
    </li>
  );
}

function UploadPanel({ onAnalyzed }: { onAnalyzed: (id: string) => void }): JSX.Element {
  const toast = useToast();
  const { mode } = useSession();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const running = useRef(false);
  const live = mode === 'live' && Boolean(bridge());

  const patch = (key: string, p: Partial<QueueItem>): void => setQueue((qs) => qs.map((i) => (i.key === key ? { ...i, ...p } : i)));

  const add = (files: FileList | File[]): void => {
    const next: QueueItem[] = [];
    for (const file of Array.from(files)) {
      const key = `${file.name}:${file.size}:${file.lastModified}:${Math.random().toString(36).slice(2, 8)}`;
      if (file.size > MAX_BYTES) next.push({ key, file, state: 'failed', error: 'Larger than the 50 MB limit' });
      else if (file.size === 0) next.push({ key, file, state: 'failed', error: 'Empty file' });
      // The backend checks the %PDF- signature, so a disguised file is rejected there, not trusted by its name.
      else next.push({ key, file, state: 'queued' });
    }
    setQueue((qs) => [...qs, ...next]);
  };

  // One file at a time, in order. Each state shown is the real request state.
  useEffect(() => {
    if (running.current) return;
    const nextItem = queue.find((i) => i.state === 'queued');
    if (!nextItem) return;
    running.current = true;
    patch(nextItem.key, { state: 'analyzing' });
    analyzePdf(nextItem.file)
      .then((res) => {
        patch(nextItem.key, { state: 'done', resultId: res.id, duplicate: res.duplicate });
        void invalidate('/api/pdf/analyses', '/api/activity');
        if (res.risk_level === 'high' || res.risk_level === 'critical') toast.error(`${res.filename}: ${res.risk_level} risk`, `${res.findings_count} findings`);
        onAnalyzed(res.id);
      })
      .catch((err) => patch(nextItem.key, { state: 'failed', error: errorMessage(err) }))
      .finally(() => {
        running.current = false;
        setQueue((qs) => [...qs]); // re-run the effect for the next queued file
      });
  }, [queue, onAnalyzed, toast]);

  const onDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) add(e.dataTransfer.files);
  }, []);

  const pending = queue.filter((i) => i.state === 'queued').length;
  const busy = queue.some((i) => i.state === 'analyzing');

  return (
    <HudFrame>
      <Card className="min-w-0">
        <CardHeader
          title="Analyse files"
          subtitle="PDF up to 50 MB · several files are analysed one after another"
          actions={
            queue.length > 0 ? (
              <div className="flex gap-2">
                {pending > 0 && (
                  <Button size="sm" variant="ghost" icon={<X className="h-3.5 w-3.5" />} onClick={() => setQueue((qs) => qs.filter((i) => i.state !== 'queued'))}>
                    Cancel {pending} queued
                  </Button>
                )}
                {!busy && pending === 0 && (
                  <Button size="sm" variant="ghost" onClick={() => setQueue([])}>
                    Clear
                  </Button>
                )}
              </div>
            ) : undefined
          }
        />
        <div className="p-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (live) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={live ? onDrop : (e) => e.preventDefault()}
            className={cn(
              'relative flex flex-col items-center justify-center overflow-hidden rounded-xl px-6 py-8 text-center transition-all duration-300',
              live && 'drop-ants',
              dragging ? 'scale-[1.015] bg-accent/[0.08] shadow-[0_0_40px_-8px_rgb(var(--c-accent)/0.6)]' : 'bg-canvas/40',
              !live && 'border border-dashed border-line-strong opacity-60',
            )}
            style={{ '--tone': dragging ? 'var(--c-accent)' : 'var(--c-line-solid)' } as React.CSSProperties}
          >
            {/* a page being scanned: the beam sweeps it, faster while a file hovers */}
            <span className="relative mb-3 block h-[64px] w-[52px]" aria-hidden>
              <svg viewBox="0 0 52 64" className="absolute inset-0 h-full w-full">
                <path d="M6 2h28l12 12v46a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="rgb(var(--c-panel))" stroke="rgb(var(--c-accent))" strokeWidth={1.6} />
                <path d="M34 2v12h12" fill="none" stroke="rgb(var(--c-accent))" strokeWidth={1.6} />
                {[22, 30, 38, 46].map((y, i) => (
                  <line key={y} x1={11} x2={i % 2 ? 33 : 40} y1={y} y2={y} stroke="rgb(var(--c-ink) / 0.25)" strokeWidth={2} strokeLinecap="round" />
                ))}
              </svg>
              {live && <span className="scan-beam absolute inset-x-[-6px] top-[8px] h-[3px] rounded-full bg-accent shadow-[0_0_14px_3px_rgb(var(--c-accent)/0.6)]" style={dragging ? { animationDuration: '0.9s' } : undefined} />}
              <Upload className="absolute -bottom-1 -right-2 h-5 w-5 rounded-full bg-panel p-0.5 text-accent" />
            </span>
            <p className="text-sm font-medium text-ink">{live ? 'Drop PDF files here' : 'File analysis needs the VISTA backend'}</p>
            <p className="mt-1 text-xs text-ink-muted">Nothing in the file is executed or followed - links are listed, never visited.</p>
            <Button className="mt-4" size="sm" variant="primary" disabled={!live} onClick={() => input.current?.click()}>
              Choose files
            </Button>
            <input
              ref={input}
              type="file"
              accept=".pdf,application/pdf"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files?.length) add(e.target.files);
                e.target.value = '';
              }}
            />
          </div>
          {queue.length > 0 && (
            <ul className="mt-4 space-y-1.5" aria-live="polite">
              {queue.map((i) => (
                <li key={i.key} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-line bg-raised/30 px-3 py-2 text-xs">
                  {i.state === 'analyzing' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                  ) : i.state === 'done' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-ok" />
                  ) : i.state === 'failed' ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-bad" />
                  ) : (
                    <span className="h-3.5 w-3.5 rounded-full border border-line-strong" />
                  )}
                  <span className="min-w-0 flex-1 truncate text-ink" title={i.file.name}>{i.file.name}</span>
                  <span className="shrink-0 text-ink-faint">{bytes(i.file.size)}</span>
                  <span className={cn('shrink-0', i.state === 'failed' ? 'text-bad' : 'text-ink-muted')}>
                    {i.state === 'queued' && 'Queued'}
                    {i.state === 'analyzing' && 'Analysing…'}
                    {i.state === 'done' && (i.duplicate ? 'Already analysed' : 'Done')}
                    {i.state === 'failed' && 'Rejected'}
                  </span>
                  {i.state === 'failed' && <p className="w-full break-words pl-6 text-bad">{i.error ?? 'Failed'}</p>}
                  {i.state === 'done' && i.resultId && (
                    <button className="shrink-0 text-accent hover:underline" onClick={() => onAnalyzed(i.resultId!)}>
                      View
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </HudFrame>
  );
}

function AnalysisPanel({ id, onDeleted }: { id: string; onDeleted: () => void }): JSX.Element {
  const toast = useToast();
  const analysis = useQuery(paths.pdfAnalysis(id), () => api.pdfAnalysis(id));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (analysis.loading) return <Card><SkeletonRows rows={8} /></Card>;
  if (analysis.error || !analysis.data) return <Card><ErrorState error={analysis.error ?? new Error('Not found')} onRetry={analysis.refresh} /></Card>;
  const a: PdfAnalysis = analysis.data;
  const r = a.result;

  const exportAs = async (format: 'json' | 'csv'): Promise<void> => {
    const b = bridge();
    if (!b) return;
    const res = await b.backend.exportPdfAnalysis(a.id, format);
    if (res.saved) toast.success(`${format.toUpperCase()} export saved`);
    else if (res.error) toast.error('Export failed', res.error);
  };

  const remove = async (): Promise<void> => {
    setDeleting(true);
    try {
      await api.deletePdfAnalysis(a.id);
      await invalidate('/api/pdf/analyses', '/api/activity');
      toast.success('Analysis deleted');
      onDeleted();
    } catch (err) {
      toast.error('Could not delete', errorMessage(err));
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Card className="min-w-0">
        <div className="flex flex-wrap items-center gap-5 border-b border-line px-5 py-4">
          <div className="flex flex-col items-center">
            <RingGauge fraction={a.risk_score / 100} value={String(a.risk_score)} color={RISK_RING[a.risk_level]} size={92} />
            <span className="mt-1 text-2xs uppercase tracking-[0.14em] text-ink-faint">risk / 100</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="min-w-0 truncate text-[15px] font-semibold text-ink" title={a.filename}>{a.filename}</h2>
              <RiskBadge level={a.risk_level} />
              {a.encrypted && <Badge tone="warn">Encrypted</Badge>}
            </div>
            <p className="mt-1 break-all font-mono text-2xs text-ink-faint">SHA-256 {a.sha256}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={() => void exportAs('json')}>JSON</Button>
            <Button size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={() => void exportAs('csv')}>CSV</Button>
            <Button size="sm" variant="ghost" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setConfirmDelete(true)} aria-label="Delete analysis" />
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 px-5 py-4 text-xs sm:grid-cols-4">
          <Meta label="PDF version" value={r.pdf_version} />
          <Meta label="Size" value={bytes(r.size)} />
          <Meta label="Objects" value={`${r.object_count}${r.compressed_object_count ? ` (${r.compressed_object_count} packed)` : ''}`} />
          <Meta label="Streams" value={String(r.stream_count)} />
          <Meta label="Revisions" value={String(r.incremental_updates + 1)} />
          <Meta label="Analysed" value={formatDateTime(a.created_at)} />
          <Meta label="Duration" value={`${r.duration_ms} ms`} />
          <Meta label="Analyzer" value={`v${r.analyzer_version}`} />
        </dl>
        {Object.keys(r.keywords).length > 0 && (
          <div className="border-t border-line px-5 py-3">
            <SectionLabel>Security-relevant keywords</SectionLabel>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(r.keywords).map(([k, n]) => (
                <span key={k} className="rounded border border-line-strong bg-raised px-1.5 py-0.5 font-mono text-2xs text-ink-muted">
                  /{k} <span className="text-ink">×{n}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card className="min-w-0">
        <CardHeader title="Findings" subtitle="Verified from the file's own structure - no AI inference" icon={<ShieldAlert className="h-4 w-4" />} />
        {r.findings.length === 0 ? (
          <EmptyState icon={<CheckCircle2 className="h-5 w-5" />} title="No security indicators found" body="No scripts, automatic actions, attachments or suspicious structure were detected. See the limitations below." />
        ) : (
          <ul className="divide-y divide-line">
            {r.findings.map((f, i) => (
              <FindingRow key={`${f.id}:${i}`} f={f} />
            ))}
          </ul>
        )}
      </Card>

      {r.javascript.length > 0 && (
        <Card className="min-w-0">
          <CardHeader title="JavaScript" subtitle="Previews are inert text - nothing was executed" icon={<Code2 className="h-4 w-4" />} />
          <ul className="divide-y divide-line">
            {r.javascript.map((s) => (
              <li key={s.object} className="px-5 py-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-ink-muted">obj {s.object}</span>
                  <span className="text-ink-faint">{s.length} chars</span>
                  {s.indicators.map((ind) => <Badge key={ind} tone="bad">{ind}</Badge>)}
                </div>
                <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-line bg-canvas/60 p-2.5 font-mono text-2xs text-ink-muted">{s.preview}</pre>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {r.attachments.length > 0 && (
        <Card className="min-w-0">
          <CardHeader title="Embedded files" subtitle="Identified and hashed in memory - never extracted to disk or opened" icon={<Paperclip className="h-4 w-4" />} />
          <ul className="divide-y divide-line">
            {r.attachments.map((f, i) => (
              <li key={`${f.object}:${i}`} className="px-5 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{f.name ?? '(unnamed)'}</span>
                  <span className="text-ink-faint">{f.type} · {bytes(f.size)} · obj {f.object}</span>
                  {f.executable && <Badge tone="bad">Executable</Badge>}
                  {f.risky_name && <Badge tone="warn">Risky extension</Badge>}
                  {f.mismatch && <Badge tone="bad">Name / content mismatch</Badge>}
                  {!f.decoded && <Badge>Not decoded</Badge>}
                </div>
                {f.sha256 && <p className="mt-1 break-all font-mono text-2xs text-ink-faint">SHA-256 {f.sha256}</p>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {r.urls.length > 0 && (
        <Card className="min-w-0">
          <CardHeader title="Links" subtitle={`${r.urls.length} found · listed only, never visited`} icon={<Link2 className="h-4 w-4" />} />
          <ul className="max-h-80 divide-y divide-line overflow-y-auto">
            {r.urls.map((u) => (
              <li key={`${u.object}:${u.url}`} className="px-5 py-2.5 text-xs">
                <p className="break-all font-mono text-ink-muted">{u.url}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {u.domain && <span className="text-ink-faint">{u.domain}</span>}
                  {u.suspicious.map((s) => <Badge key={s} tone="warn">{s}</Badge>)}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="min-w-0">
        <CardHeader title="Limitations" subtitle="What this analysis could not see" />
        <ul className="list-disc space-y-1 px-9 py-4 text-xs text-ink-muted">
          {r.limitations.map((l) => <li key={l}>{l}</li>)}
        </ul>
        <p className="border-t border-line px-5 py-3 text-2xs text-ink-faint">VISTA does not keep uploaded files. To re-analyse, drop the file again.</p>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void remove()}
        title="Delete this analysis?"
        body={`The stored result for ${a.filename} is removed. The deletion is recorded in the activity log.`}
        confirmLabel="Delete"
        tone="danger"
        loading={deleting}
      />
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div className="min-w-0">
      <dt className="text-2xs uppercase tracking-[0.12em] text-ink-faint">{label}</dt>
      <dd className="mt-0.5 truncate text-ink">{value}</dd>
    </div>
  );
}

function FindingRow({ f }: { f: PdfFinding }): JSX.Element {
  return (
    <li className="px-5 py-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={f.severity} />
        <span className="text-[13px] font-medium text-ink">{f.title}</span>
        <span className="text-2xs text-ink-faint">confidence {f.confidence}</span>
      </div>
      <p className="mt-1.5 break-words text-xs text-ink-muted">
        <span className="text-ink-faint">Evidence: </span>
        {f.evidence}
        {f.object_refs.length > 0 && <span className="font-mono text-ink-faint"> · obj {f.object_refs.slice(0, 12).join(', ')}{f.object_refs.length > 12 ? '…' : ''}</span>}
      </p>
      <p className="mt-1 text-xs text-ink">{f.recommendation}</p>
    </li>
  );
}
