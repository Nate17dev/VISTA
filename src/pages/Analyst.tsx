import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BrainCircuit, CircleHelp, ExternalLink, FileSearch, RefreshCw, RotateCcw, ScrollText, Send, Sparkles, Wrench } from 'lucide-react';
import { CiaTriangleGauge, parseCiaFromVector } from '@/components/CiaTriangleGauge';
import { EvidenceLedger } from '@/components/EvidenceLedger';
import { HudFrame } from '@/components/HudFrame';
import { RichText } from '@/components/RichText';
import { useAiConfig, useAnalysis, useCurrentFindings, useFindings } from '@/app/data';
import { useSession } from '@/app/session';
import { api, ApiError, errorMessage } from '@/lib/api';
import { cn, formatClock, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import type { Analysis, Finding, Level } from '@/lib/types';
import { AiBadge, AiUnavailable, Badge, Button, Card, ConfirmDialog, EmptyState, PageHeader, Prose, SkeletonRows, Tabs, Textarea, useToast } from '@/ui';
import { AiWorking } from './shared/AiWorking';
import { FindingHeader, useSelectedFinding } from './shared/FindingHeader';
import { FindingList } from './shared/FindingList';

export function AnalystPage(): JSX.Element {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'briefings' ? 'briefings' : 'findings';
  const config = useAiConfig();
  const ready = config.data ? config.data.settings.enabled && config.data.key.configured : null;

  return (
    <>
      <PageHeader
        eyebrow="04 · AI analysis"
        title="AI Security Analyst"
        description="NVIDIA NIM reads the scanner evidence and explains it. What the scanner saw and what the model concludes are always shown apart."
        icon={<BrainCircuit className="h-5 w-5" />}
        actions={
          config.data && (
            <span className="flex items-center gap-2 rounded-lg border border-line-strong bg-panel/70 px-3 py-1.5 font-mono text-[11px] text-ink-muted">
              <span className={cn('h-1.5 w-1.5 rounded-full', ready ? 'bg-ai' : 'bg-warn')} />
              {ready ? config.data.settings.model : 'AI not configured'}
            </span>
          )
        }
      />
      <Tabs
        label="Analyst modes"
        value={tab}
        onChange={(v) => setParams(v === 'findings' ? {} : { tab: v }, { replace: true })}
        tabs={[
          { value: 'findings', label: 'Finding analysis' },
          { value: 'briefings', label: 'Briefings' },
        ]}
      />
      <div className="mt-5">{tab === 'findings' ? <FindingsWorkspace /> : <Briefings />}</div>
    </>
  );
}

// ── per-finding analysis ─────────────────────────────────────────────
function FindingsWorkspace(): JSX.Element {
  const { findingId } = useParams();
  const navigate = useNavigate();
  const findings = useCurrentFindings();
  // Look the selection up among every finding, so a link to one from an older scan still opens it.
  const allFindings = useFindings();
  const selected = useSelectedFinding('/analyst', findingId, findings.data, allFindings.data);

  return (
    <div className="grid gap-5 lg:h-[calc(100vh-290px)] lg:min-h-[560px] lg:grid-cols-[340px_1fr]">
      <FindingList
        findings={findings.data}
        loading={findings.loading}
        error={findings.error}
        onRetry={findings.refresh}
        selectedId={selected?.id ?? null}
        onSelect={(id) => navigate(`/analyst/${id}`)}
        marker={(f) => (f.has_ai_analysis ? <Sparkles className="h-3 w-3 text-ai" aria-label="Analysed" /> : null)}
      />
      <HudFrame designation="Analysis" className="min-h-0 overflow-y-auto">
        {selected ? (
          <FindingAnalysis key={selected.id} finding={selected} />
        ) : findings.loading ? (
          <SkeletonRows rows={8} />
        ) : (
          <EmptyState icon={<FileSearch className="h-5 w-5" />} title="Awaiting scan" body="Findings appear here once a scan completes." />
        )}
      </HudFrame>
    </div>
  );
}

function FindingAnalysis({ finding }: { finding: Finding }): JSX.Element {
  const navigate = useNavigate();
  const toast = useToast();
  const { operator } = useSession();
  const analysis = useAnalysis(finding.id);
  const config = useAiConfig();
  const [running, setRunning] = useState(false);
  const [aiError, setAiError] = useState<unknown>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyPending, setVerifyPending] = useState(false);

  const run = async (refresh: boolean): Promise<void> => {
    setRunning(true);
    setAiError(null);
    try {
      await api.analyze(finding.id, refresh, operator ?? undefined);
      await Promise.all([analysis.refresh(), invalidate('/api/findings', '/api/activity')]);
      toast.success('Analysis complete', finding.title);
    } catch (err) {
      setAiError(err);
      if (!(err instanceof ApiError && err.aiUnavailable)) toast.error('Analysis failed', errorMessage(err));
    } finally {
      setRunning(false);
    }
  };

  const verify = async (): Promise<void> => {
    setVerifyPending(true);
    try {
      await api.verify(finding.id, operator ?? undefined);
      toast.info('Re-test started', 'The finding is re-checked against the target in the background.');
      setVerifying(false);
      await invalidate('/api/findings', '/api/activity');
    } catch (err) {
      toast.error('Re-test could not start', errorMessage(err));
    } finally {
      setVerifyPending(false);
    }
  };

  const data = analysis.data;

  return (
    <div>
      <FindingHeader
        finding={finding}
        actions={
          <>
            <Button size="sm" icon={<RotateCcw className="h-3.5 w-3.5" />} disabled={finding.verify_status === 'VERIFYING'} onClick={() => setVerifying(true)}>
              {finding.verify_status === 'VERIFYING' ? 'Re-testing…' : 'Re-test'}
            </Button>
            <Button size="sm" variant="ai" icon={<Wrench className="h-3.5 w-3.5" />} onClick={() => navigate(`/remediation/${finding.id}`)}>
              Plan remediation
            </Button>
          </>
        }
      />

      <div className="grid gap-6 p-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="text-[13px] font-semibold text-ink">AI analysis</h3>
              {data && <AiBadge label={data.model} />}
            </div>
            {data && !running && (
              <Button size="sm" variant="ghost" icon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => void run(true)}>
                Re-analyse
              </Button>
            )}
          </div>
          {running ? (
            <AiWorking label={data ? 'Re-analysing this finding…' : 'Analysing this finding…'} model={config.data?.settings.model} />
          ) : aiError ? (
            <AiUnavailable error={aiError} onRetry={() => void run(Boolean(data))} />
          ) : analysis.loading ? (
            <SkeletonRows rows={3} className="p-0" />
          ) : analysis.error ? (
            <AiUnavailable error={analysis.error} onRetry={analysis.refresh} />
          ) : data ? (
            <AnalysisBody analysis={data} />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-ai/30 bg-ai/[0.04] p-5">
              <div>
                <p className="text-[13px] font-medium text-ink">Not analysed yet</p>
                <p className="mt-0.5 max-w-md text-xs text-ink-muted">
                  Sends this finding&apos;s scanner evidence to NVIDIA NIM for an explanation, impact and root cause, a CVSS proposal and verification steps.
                </p>
              </div>
              <Button variant="ai" icon={<Sparkles className="h-4 w-4" />} onClick={() => void run(false)}>
                Analyze with NIM
              </Button>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="rounded-xl border border-line bg-canvas/40 p-4">
            <div className="mb-2 flex items-center gap-2">
              <ScrollText className="h-3.5 w-3.5 text-ink-faint" />
              <h3 className="label">Scanner evidence</h3>
            </div>
            <p className="max-h-72 overflow-y-auto whitespace-pre-line break-words text-xs leading-relaxed text-ink-muted">{finding.description || 'The scanner reported no further detail.'}</p>
          </section>
          {finding.diagnosis && (
            <section className="rounded-xl border border-line bg-canvas/40 p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="label">Diagnosis</h3>
                <Badge>Rule-based</Badge>
              </div>
              <p className="text-xs leading-relaxed text-ink-muted">{finding.diagnosis}</p>
              {finding.remediation && <p className="mt-2 text-xs leading-relaxed text-ink-faint">{finding.remediation}</p>}
            </section>
          )}
          <section className="rounded-xl border border-line bg-canvas/40 p-4">
            <h3 className="label mb-2">CVSS</h3>
            {finding.cvss_vector ? (
              <>
                <p className="text-xs text-ink-muted">
                  Scanner · <span className="font-mono text-ink">{finding.cvss_score?.toFixed(1) ?? '—'}</span>
                </p>
                <p className="mt-1 break-all font-mono text-2xs text-ink-faint">{finding.cvss_vector}</p>
              </>
            ) : (
              <p className="text-xs text-ink-faint">The scanner reported no CVSS.{finding.ai_cvss_score !== null ? ' The AI proposal is used for priority and marked ✦.' : ''}</p>
            )}
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={verifying}
        onClose={() => setVerifying(false)}
        onConfirm={() => void verify()}
        loading={verifyPending}
        title="Re-test this finding?"
        confirmLabel="Start re-test"
        body={`VISTA re-runs the scanner that reported this finding against ${finding.target} and records whether it is still present. The asset's authorization is checked again first.`}
      />
    </div>
  );
}

const LEVEL_TONE: Record<Level, 'bad' | 'warn' | 'neutral'> = { high: 'bad', medium: 'warn', low: 'neutral' };

function AnalysisBody({ analysis }: { analysis: Analysis }): JSX.Element {
  const a = analysis.analysis;
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 rounded-xl border border-ai/20 bg-ai/[0.03] p-5">
      <p className="max-w-[78ch] text-[14px] leading-relaxed text-ink">{a.summary}</p>

      <div className="flex flex-wrap gap-2">
        <Badge tone={LEVEL_TONE[a.likelihood]}>Likelihood: {a.likelihood}</Badge>
        <Badge tone={a.confidence === 'high' ? 'ok' : a.confidence === 'medium' ? 'warn' : 'neutral'}>Confidence: {a.confidence}</Badge>
        {a.cvss_score !== null && <Badge tone="ai">Proposed CVSS {a.cvss_score.toFixed(1)}</Badge>}
        {a.affected_component && <Badge>{a.affected_component}</Badge>}
        {a.evidence_conclusive !== undefined && <Badge tone={a.evidence_conclusive ? 'ok' : 'warn'}>{a.evidence_conclusive ? 'Evidence conclusive' : 'Evidence not conclusive'}</Badge>}
      </div>

      <div className="grid gap-4 md:grid-cols-[180px_minmax(0,1fr)]">
        <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-canvas/50 p-3">
          <CiaTriangleGauge values={parseCiaFromVector(a.cvss_vector)} />
          <p className="mt-1 text-center text-2xs text-ink-faint">Parsed from the CVSS vector&apos;s own C/I/A letters</p>
        </div>
        <EvidenceLedger
          facts={a.evidence_facts ?? []}
          inferences={[
            a.attack_scenario ? { label: 'How it is typically abused', text: a.attack_scenario } : null,
            a.technical_detail ? { label: 'Root cause', text: a.technical_detail } : null,
          ].filter((x): x is { label: string; text: string } => x !== null)}
          conclusive={a.evidence_conclusive}
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Prose label="Impact">{a.impact}</Prose>
        {a.risk_context && <Prose label="Risk in context">{a.risk_context}</Prose>}
        {a.recommended_mitigation && <Prose label="Recommended mitigation">{a.recommended_mitigation}</Prose>}
        {a.false_positive_indicators && <Prose label="Could it be a false positive?">{a.false_positive_indicators}</Prose>}
        {a.cvss_rationale && (
          <Prose label="CVSS rationale">
            {a.cvss_vector && <span className="mb-1 block break-all font-mono text-2xs text-ai-soft">{a.cvss_vector}</span>}
            {a.cvss_rationale}
          </Prose>
        )}
        {a.limitations && <Prose label="Limitations">{a.limitations}</Prose>}
      </div>

      {(a.verification_steps ?? []).length > 0 && (
        <section>
          <h3 className="label mb-1.5">How to verify</h3>
          <ol className="list-decimal space-y-1 pl-5 text-xs leading-relaxed text-ink-muted">
            {a.verification_steps!.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>
      )}

      {a.references.length > 0 && (
        <section>
          <h3 className="label mb-1.5">References</h3>
          <ul className="space-y-1">
            {a.references.map((r) => (
              <li key={r} className="flex items-start gap-1.5 text-xs text-ink-muted">
                <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-ink-faint" />
                {/^https?:\/\//.test(r) ? (
                  <a href={r} target="_blank" rel="noreferrer" className="break-all text-accent hover:underline">
                    {r}
                  </a>
                ) : (
                  <span className="break-words">{r}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="border-t border-ai/15 pt-3 text-2xs text-ink-faint">
        Generated by {analysis.model} {timeAgo(analysis.created_at)}
        {analysis.latency_ms ? ` in ${(analysis.latency_ms / 1000).toFixed(1)}s` : ''}. AI output can be wrong - verify before acting.
      </p>
    </motion.div>
  );
}

// ── briefings ────────────────────────────────────────────────────────
const BRIEFS: { id: string; title: string; detail: string; prompt: string }[] = [
  {
    id: 'executive',
    title: 'Executive summary',
    detail: 'Posture in plain language for a non-technical reader',
    prompt:
      'Write an executive summary of the current security posture for a non-technical manager. Cover: overall risk, the most serious issues and their business impact, what is being done (remediation status), and the top three decisions needed. Use only the workspace data. No more than 250 words.',
  },
  {
    id: 'fix-first',
    title: 'What to fix first, and why',
    detail: 'Prioritization rationale across all open findings',
    prompt:
      'Rank the five open findings that should be fixed first. For each: one line on why (severity, CVSS, exposure, environment), and the expected effort. Then say which findings can safely wait. Use only the workspace data.',
  },
  {
    id: 'correlation',
    title: 'Correlate findings',
    detail: 'Shared root causes and attack chains',
    prompt:
      'Look across all open findings and group the ones that likely share a root cause (same misconfiguration, same software, same host). For each group, name the likely root cause and the single change that would resolve most of it. Point out any combination of findings that together forms a more serious attack path. Mark anything that is inference rather than directly in the data.',
  },
  {
    id: 'cvss',
    title: 'Explain the CVSS scores',
    detail: 'What the top scores mean in this environment',
    prompt:
      'Explain the CVSS scores of the three highest-scored open findings in plain terms: what each base metric means for that finding, and how the real-world risk in this environment might differ from the base score.',
  },
  {
    id: 'verification',
    title: 'Verification review',
    detail: 'Which fixes held, which did not, what next',
    prompt:
      'Review remediation and verification status: which fixes were verified, which findings are still detected or could not be re-tested, and what should happen next for each. Use only the workspace data; say clearly if there is nothing to review.',
  },
];

interface Briefing {
  id: string;
  title: string;
  question: string;
  answer: string | null;
  error: unknown;
  model?: string;
  latency?: number;
  at: string;
}

function Briefings(): JSX.Element {
  const [items, setItems] = useState<Briefing[]>([]);
  const [question, setQuestion] = useState('');
  const pending = items.some((b) => b.answer === null && b.error === null);

  const ask = async (title: string, prompt: string): Promise<void> => {
    const id = `${Date.now()}`;
    setItems((cur) => [{ id, title, question: prompt, answer: null, error: null, at: new Date().toISOString() }, ...cur]);
    try {
      const reply = await api.chat([{ role: 'user', content: prompt }], 'AI Analyst');
      setItems((cur) => cur.map((b) => (b.id === id ? { ...b, answer: reply.reply, model: reply.model, latency: reply.latency_ms } : b)));
    } catch (err) {
      setItems((cur) => cur.map((b) => (b.id === id ? { ...b, error: err } : b)));
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
      <aside className="space-y-3">
        <Card className="p-2">
          <p className="label px-2 pb-1 pt-1.5">Request a briefing</p>
          <ul>
            {BRIEFS.map((b) => (
              <li key={b.id}>
                <button
                  disabled={pending}
                  onClick={() => void ask(b.title, b.prompt)}
                  className="group flex w-full items-start gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-raised/60 disabled:opacity-50"
                >
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ai" />
                  <span>
                    <span className="block text-[13px] font-medium text-ink group-hover:text-ai-soft">{b.title}</span>
                    <span className="block text-2xs text-ink-faint">{b.detail}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (question.trim() && !pending) {
                void ask('Question', question.trim());
                setQuestion('');
              }
            }}
          >
            <label className="label mb-1.5 flex items-center gap-1.5" htmlFor="analyst-question">
              <CircleHelp className="h-3.5 w-3.5" /> Ask the analyst
            </label>
            <Textarea
              id="analyst-question"
              value={question}
              onChange={(e) => setQuestion(e.target.value.slice(0, 1200))}
              placeholder="e.g. Is the exposed RDP on the staging host reachable from the internet, and how bad is that?"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit();
              }}
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-2xs text-ink-faint">Ctrl+Enter to send</span>
              <Button type="submit" size="sm" variant="ai" icon={<Send className="h-3.5 w-3.5" />} disabled={!question.trim() || pending}>
                Ask
              </Button>
            </div>
          </form>
        </Card>
        <p className="px-1 text-2xs leading-relaxed text-ink-faint">
          Briefings are answered by NVIDIA NIM from this workspace&apos;s scans, findings and remediation records, as the backend summarizes them. They are generated, can be wrong,
          and are not saved.
        </p>
      </aside>

      <section className="min-w-0 space-y-4" aria-live="polite">
        {items.length === 0 ? (
          <Card>
            <EmptyState icon={<BrainCircuit className="h-5 w-5 text-ai" />} title="No briefings yet" body="Pick a briefing or ask a question. Each answer is grounded in the scans and findings in this workspace." />
          </Card>
        ) : (
          items.map((b) => (
            <motion.article key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
              <header className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
                <Sparkles className="h-4 w-4 text-ai" />
                <h3 className="text-[13.5px] font-semibold text-ink">{b.title}</h3>
                <span className="font-mono text-[11px] text-ink-faint">{formatClock(b.at)}</span>
                <span className="ml-auto">{b.model && <AiBadge label={b.model} />}</span>
              </header>
              <div className="px-5 py-4 text-[13px] leading-relaxed text-ink-muted">
                {b.title === 'Question' && <p className="mb-3 rounded-lg border border-line bg-canvas/40 px-3 py-2 text-xs text-ink">{b.question}</p>}
                {b.answer !== null ? (
                  <RichText text={b.answer} />
                ) : b.error !== null ? (
                  <AiUnavailable error={b.error} onRetry={() => void ask(b.title, b.question)} />
                ) : (
                  <AiWorking label="Preparing the briefing…" />
                )}
              </div>
              {b.latency !== undefined && <p className="border-t border-line px-5 py-2 text-2xs text-ink-faint">Answered in {(b.latency / 1000).toFixed(1)}s. AI-generated - verify before acting.</p>}
            </motion.article>
          ))
        )}
      </section>
    </div>
  );
}
