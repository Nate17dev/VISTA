import { AiProviderName } from '@/components/AiProviderName';
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BrainCircuit, CircleHelp, RefreshCw, RotateCcw, Send, Sparkles } from 'lucide-react';
import { RichText } from '@/components/RichText';
import { useAiConfig, useAnalysis, useCurrentFindings, useFindings } from '@/app/data';
import { useSession } from '@/app/session';
import { api, ApiError, errorMessage } from '@/lib/api';
import { cn, formatClock } from '@/lib/format';
import { enginesOf, opinionsOf, shownOpinion } from '@/lib/opinions';
import { rank } from '@/lib/priority';
import { invalidate } from '@/lib/query';
import type { AIEngineId, Finding } from '@/lib/types';
import { AiBadge, AiUnavailable, Button, Card, ConfirmDialog, EmptyState, HeaderChip, PageHeader, SkeletonRows, Textarea, useToast } from '@/ui';
import { FindingTitle, ScenarioView, StackView } from './analyst/AnalysisViews';
import { Opinions } from './analyst/Opinions';
import { AiWorking } from './shared/AiWorking';
import { useSelectedFinding } from './shared/FindingHeader';

/* AI Analysis (design/references 10 Attack scenario, 11 Reasoning stack).
 * One finding at a time (/analyst/:id, default the top-ranked open finding);
 * ?view=stack switches views, ?tab=briefings keeps the workspace briefings. */

type View = 'scenario' | 'stack' | 'briefings';

/** Backend ids are UUIDs; the header shows their first block. */
const shortId = (id: string): string => (id.length > 12 ? id.slice(0, 8) : id);

export function AnalystPage(): JSX.Element {
  const [params, setParams] = useSearchParams();
  const view: View = params.get('tab') === 'briefings' || params.get('view') === 'briefings' ? 'briefings' : params.get('view') === 'stack' ? 'stack' : 'scenario';
  const setView = (v: View): void => setParams(v === 'scenario' ? {} : v === 'briefings' ? { tab: 'briefings' } : { view: v }, { replace: true });
  if (view === 'briefings') {
    return (
      <>
        <PageHeader title="AI Analysis" description={<>Briefings · questions answered by <AiProviderName /> from the workspace data</>} aside={<ViewChips view={view} onChange={setView} />} />
        <Briefings />
      </>
    );
  }
  return <FindingsWorkspace view={view} setView={setView} />;
}

function ViewChips({ view, onChange }: { view: View; onChange: (v: View) => void }): JSX.Element {
  return (
    <div className="flex flex-wrap gap-[6px] [&>*]:whitespace-nowrap" role="group" aria-label="AI Analysis views">
      {(
        [
          ['scenario', 'Attack scenario'],
          ['stack', 'Reasoning stack'],
          ['briefings', 'Briefings'],
        ] as [View, string][]
      ).map(([v, l]) => (
        <HeaderChip key={v} active={view === v} onClick={() => onChange(v)}>
          {l}
        </HeaderChip>
      ))}
    </div>
  );
}

/** Picks which finding is analysed: a compact list of the top open findings. */
function FindingPicker({ findings, selected }: { findings: Finding[]; selected: Finding }): JSX.Element {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [open, setOpen] = useState(false);
  const ranked = rank(findings.filter((f) => f.verify_status !== 'FIXED')).slice(0, 12);
  return (
    <div className="relative">
      <HeaderChip onClick={() => setOpen((o) => !o)} title="Choose the finding to analyse">
        {shortId(selected.id)} ▾
      </HeaderChip>
      {open && (
        <ul role="menu" className="absolute right-0 top-[25px] z-30 w-[320px] overflow-hidden rounded-[6px] border border-line-strong bg-panel py-1 shadow-pop">
          {ranked.map(({ finding: f }) => (
            <li key={f.id}>
              <button
                role="menuitem"
                onClick={() => (setOpen(false), navigate({ pathname: `/analyst/${f.id}`, search: params.toString() }))}
                className={cn('flex w-full items-center justify-between gap-3 px-3 py-[6px] text-left text-[11px] hover:bg-raised', f.id === selected.id ? 'text-accent' : 'text-ink')}
              >
                <span className="truncate">{f.title}</span>
                <span className="flex shrink-0 items-center gap-1 font-mono text-[9.5px] text-ink-faint">
                  {f.has_ai_analysis && <Sparkles className="h-3 w-3 text-ai" aria-label="Analysed" />}
                  {f.target}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FindingsWorkspace({ view, setView }: { view: Exclude<View, 'briefings'>; setView: (v: View) => void }): JSX.Element {
  const { findingId } = useParams();
  const findings = useCurrentFindings();
  // Look the selection up among every finding, so a link to one from an older scan still opens it.
  const allFindings = useFindings();
  const selected = useSelectedFinding('/analyst', findingId, findings.data, allFindings.data);

  if (!selected) {
    return (
      <>
        <PageHeader title="AI Analysis" description={<><AiProviderName /> explains a finding from its scanner evidence · every claim is tied to evidence or labelled as inference</>} aside={<ViewChips view={view} onChange={setView} />} />
        <Card>{findings.loading ? <SkeletonRows rows={8} /> : <EmptyState title="Awaiting scan" body="Findings appear here once a scan completes; each can then be analysed." />}</Card>
      </>
    );
  }
  return <FindingAnalysis key={selected.id} finding={selected} findings={findings.data ?? []} view={view} setView={setView} />;
}

function FindingAnalysis({ finding, findings, view, setView }: { finding: Finding; findings: Finding[]; view: Exclude<View, 'briefings'>; setView: (v: View) => void }): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const analysis = useAnalysis(finding.id);
  const config = useAiConfig();
  const engines = enginesOf(config.data);
  const [running, setRunning] = useState<AIEngineId[]>([]);
  const [errors, setErrors] = useState<Partial<Record<AIEngineId, unknown>>>({});
  const [picked, setPicked] = useState<AIEngineId | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyPending, setVerifyPending] = useState(false);

  const run = async (refresh: boolean): Promise<void> => {
    setRunning(engines.map((e) => e.id));
    setErrors({});
    setPicked(null);
    // Each engine is its own request, so a quick answer never waits for a slow one.
    const done = await Promise.all(
      engines.map(async ({ id }) => {
        try {
          await api.analyze(finding.id, refresh, operator ?? undefined, engines.length > 1 ? id : undefined);
          await Promise.all([analysis.refresh(), invalidate('/api/findings', '/api/activity')]);
          return true;
        } catch (err) {
          setErrors((cur) => ({ ...cur, [id]: err }));
          if (!(err instanceof ApiError && err.aiUnavailable)) toast.error('Analysis failed', errorMessage(err));
          return false;
        } finally {
          setRunning((cur) => cur.filter((x) => x !== id));
        }
      }),
    );
    if (done.some(Boolean)) toast.success('Analysis complete', finding.title);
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

  const opinions = opinionsOf(analysis.data);
  const data = shownOpinion(opinions, picked, Boolean(errors.main));
  const busy = running.length > 0;
  const both = engines.length > 1 || opinions.length > 1;
  // With two engines, an answer already here stays readable while the other works.
  const waiting = busy && (!both || !data);
  const aiError = !busy && (!both || !data) ? errors.main ?? errors.local : null;
  const tail = view === 'stack' ? 'every claim is tethered to scanner evidence or labelled as inference' : 'every step is tethered to the scanner evidence it came from';

  return (
    <>
      <PageHeader
        title="AI Analysis"
        description={<>{shortId(finding.id)} · {both && data?.engine === 'local' ? 'Model on this computer' : <AiProviderName />} · {tail}</>}
        actions={
          <>
            <Button icon={<RefreshCw className="h-3.5 w-3.5" />} disabled={busy} onClick={() => void run(Boolean(data))}>
              {data ? 'Re-run' : 'Run'}
            </Button>
            <Link to="/reports" title="Reports include every stored analysis when “Include AI analysis” is on" className="inline-flex h-[30px] items-center rounded-[6px] bg-primary px-3 text-[12px] text-on-primary shadow-glow-primary hover:bg-primary-soft">
              Add to report
            </Link>
          </>
        }
        aside={
          <>
            {data && <HeaderChip title="The model that wrote this analysis">✦ {data.model}</HeaderChip>}
            {data && <HeaderChip title="Time from request to response">response {data.latency_ms ? `${(data.latency_ms / 1000).toFixed(1)} s` : '—'}</HeaderChip>}
            <FindingPicker findings={findings} selected={finding} />
            <ViewChips view={view} onChange={setView} />
          </>
        }
      />

      {both && (busy || opinions.length > 0) && (
        <Opinions
          engines={engines.length > 1 ? engines : [engines[0], { id: 'local', label: 'Local model', model: null, onThisMachine: true }]}
          opinions={opinions}
          shown={data?.engine ?? 'main'}
          running={running}
          errors={errors}
          onPick={setPicked}
        />
      )}

      {waiting ? (
        <Card className="p-6">
          <AiWorking label={data ? 'Re-analysing this finding…' : 'Analysing this finding…'} model={config.data?.settings.model} />
        </Card>
      ) : aiError ? (
        <Card className="p-6">
          <FindingTitle finding={finding} kind="Analysis" />
          <div className="mt-4">
            <AiUnavailable error={aiError} onRetry={() => void run(Boolean(data))} />
          </div>
        </Card>
      ) : analysis.loading ? (
        <Card>
          <SkeletonRows rows={8} />
        </Card>
      ) : analysis.error ? (
        <Card className="p-6">
          <AiUnavailable error={analysis.error} onRetry={analysis.refresh} />
        </Card>
      ) : data ? (
        view === 'stack' ? (
          <StackView finding={finding} analysis={data} />
        ) : (
          <ScenarioView finding={finding} analysis={data} />
        )
      ) : (
        <Card className="p-6">
          <FindingTitle finding={finding} kind="Not analysed yet" />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-dashed border-ai/30 bg-ai/[0.04] p-5">
            <div>
              <p className="text-[12.5px] font-medium text-ink">Not analysed yet</p>
              <p className="mt-0.5 max-w-lg text-[11px] text-ink-muted">
                Sends this finding&apos;s scanner evidence to <AiProviderName />{engines.length > 1 && ' and, separately, to the model on this computer,'} for an explanation, an attack scenario, impact, a CVSS proposal and verification steps. What the scanner saw and what the model concludes stay labelled apart.
              </p>
              <p className="mt-2 text-[10.5px] text-ink-faint">
                Scanner evidence: <span className="text-ink-muted">{finding.description || 'no further detail'}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <Button icon={<RotateCcw className="h-3.5 w-3.5" />} disabled={finding.verify_status === 'VERIFYING'} onClick={() => setVerifying(true)}>
                {finding.verify_status === 'VERIFYING' ? 'Re-testing…' : 'Re-test'}
              </Button>
              <Button variant="ai" icon={<Sparkles className="h-4 w-4" />} onClick={() => void run(false)}>
                Analyze with AI
              </Button>
            </div>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={verifying}
        onClose={() => setVerifying(false)}
        onConfirm={() => void verify()}
        loading={verifyPending}
        title="Re-test this finding?"
        confirmLabel="Start re-test"
        body={`VISTA re-runs the scanner that reported this finding against ${finding.target} and records whether it is still present. The asset's authorization is checked again first.`}
      />
    </>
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
  localBecause?: string | null;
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
      setItems((cur) => cur.map((b) => (b.id === id ? { ...b, answer: reply.reply, model: reply.model, latency: reply.latency_ms, localBecause: reply.local_because } : b)));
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
          Briefings are answered by <AiProviderName /> from this workspace&apos;s scans, findings and remediation records, as the backend summarizes them. They are generated, can be wrong,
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
              {b.latency !== undefined && <p className="border-t border-line px-5 py-2 text-2xs text-ink-faint">{b.localBecause && `Answered by the model on this computer: ${b.localBecause} `}Answered in {(b.latency / 1000).toFixed(1)}s. AI-generated - verify before acting.</p>}
            </motion.article>
          ))
        )}
      </section>
    </div>
  );
}
