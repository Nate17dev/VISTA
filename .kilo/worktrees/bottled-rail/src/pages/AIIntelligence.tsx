import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Sparkles, ShieldCheck, ArrowRight, Gauge, Link2, RefreshCw, User } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Panel, PanelHeader, Badge, SeverityBadge, Button, DemoBadge, Tabs, EmptyState } from '@/components/ui';
import { AiNotice } from '@/components/common/AiNotice';
import { VistaMark } from '@/components/common/VistaMark';
import { MOCK_AI_ANALYSES, AI_SUGGESTED_PROMPTS, AI_MODEL } from '@/services/mock/ai';
import { MOCK_FINDINGS } from '@/services/mock/findings';
import { chat, citationsFor } from '@/services/ai.service';
import { SEVERITY_HEX } from '@/utils/severity';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { ChatMessage, Finding } from '@/types';

type SectionId = 'interpretation' | 'root-cause' | 'impact' | 'related';

const SUMMARY = {
  headline: '3 critical findings require immediate attention.',
  detail:
    'Two of the three sit on the Customer Identity Service and describe one path rather than three separate problems: the administration console is reachable without authentication, the token endpoint has no lockout, and refresh tokens stay valid for thirty days. The third is an unsafe deserialization path on the payments export endpoint, which needs a code change and a release window.',
  confidence: 0.84,
};

export function AIIntelligence(): JSX.Element {
  const [selectedId, setSelectedId] = useState(MOCK_AI_ANALYSES[0]?.findingId ?? '');
  const [section, setSection] = useState<SectionId>('interpretation');
  const analysis = MOCK_AI_ANALYSES.find((a) => a.findingId === selectedId) ?? MOCK_AI_ANALYSES[0];
  const finding = MOCK_FINDINGS.find((f) => f.id === analysis?.findingId);

  const related = (analysis?.relatedFindingIds ?? [])
    .map((id) => MOCK_FINDINGS.find((f) => f.id === id))
    .filter((f): f is Finding => Boolean(f));

  return (
    <div>
      <PageHeader
        stage="analyze"
        crumbs={[{ label: 'VISTA Intelligence' }]}
        title="VISTA Intelligence"
        description="Correlation across every scanner, written up as a draft an engineer can check. Nothing here is a verdict."
        meta={
          <>
            <Badge size="xs" tone="accent">
              <Sparkles className="h-2.5 w-2.5" />
              {AI_MODEL}
            </Badge>
            <DemoBadge label="Demo analyses" />
          </>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        {/* Summary */}
        <Panel accent className="overflow-hidden">
          <div className="grid gap-5 px-5 py-5 lg:grid-cols-[1fr_260px]">
            <div className="min-w-0">
              <p className="eyebrow mb-2">AI security summary</p>
              <h2 className="text-[19px] font-semibold leading-snug tracking-tight text-ink text-balance">{SUMMARY.headline}</h2>
              <p className="mt-2.5 max-w-3xl text-[13px] leading-relaxed text-ink-muted">{SUMMARY.detail}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/vulnerabilities?severity=critical"
                  data-cursor="action"
                  className="inline-flex items-center gap-1.5 rounded-md border border-sev-critical/30 bg-sev-critical/[0.08] px-2.5 py-1.5 text-[11px] text-sev-critical transition-colors hover:bg-sev-critical/[0.14]"
                >
                  Review the 3 criticals
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  to="/remediation"
                  data-cursor="action"
                  className="inline-flex items-center gap-1.5 rounded-md border border-hairline/60 px-2.5 py-1.5 text-[11px] text-ink-muted transition-colors hover:border-accent/30 hover:text-accent"
                >
                  Open remediation queue
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="rounded-card border border-hairline/45 bg-white/[0.015] px-4 py-3.5">
              <div className="flex items-center justify-between">
                <span className="eyebrow">Confidence</span>
                <Gauge className="h-3.5 w-3.5 text-accent/70" />
              </div>
              <p className="mono mt-2 text-[26px] font-semibold leading-none text-accent">
                {Math.round(SUMMARY.confidence * 100)}%
              </p>
              <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent"
                  style={{ width: `${SUMMARY.confidence * 100}%` }}
                />
              </div>
              <p className="mt-2.5 text-[10px] leading-relaxed text-ink-dim">
                How sure the engine is that its interpretation matches the evidence. It is not a measure of how severe the finding
                is.
              </p>
            </div>
          </div>
          <div className="border-t border-hairline/40 px-5 py-3">
            <AiNotice variant="banner" model={AI_MODEL} />
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(380px,460px)]">
          {/* Analyses */}
          <div className="space-y-4">
            <Panel className="overflow-hidden">
              <PanelHeader
                title="Finding analyses"
                subtitle="Drafts produced during the AI phase of each scan"
                actions={<span className="text-[11px] text-ink-dim">{MOCK_AI_ANALYSES.length} drafts</span>}
              />
              <div className="flex gap-2 overflow-x-auto border-b border-hairline/40 px-4 py-2.5 scrollbar-none">
                {MOCK_AI_ANALYSES.map((item) => {
                  const f = MOCK_FINDINGS.find((x) => x.id === item.findingId);
                  const active = item.findingId === selectedId;
                  return (
                    <button
                      key={item.findingId}
                      onClick={() => setSelectedId(item.findingId)}
                      data-cursor="action"
                      className={cn(
                        'flex shrink-0 items-center gap-2 rounded-md border px-2.5 py-1.5 text-[11px] transition-colors',
                        active
                          ? 'border-accent/40 bg-accent/[0.08] text-accent'
                          : 'border-hairline/50 text-ink-faint hover:text-ink-muted',
                      )}
                    >
                      {f ? <span className="h-1.5 w-1.5 rounded-full" style={{ background: SEVERITY_HEX[f.severity] }} /> : null}
                      <span className="mono">{f?.reference}</span>
                    </button>
                  );
                })}
              </div>

              {analysis && finding ? (
                <div className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to={`/vulnerabilities/${finding.id}`} data-cursor="action" className="block">
                        <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-ink transition-colors hover:text-accent">
                          {finding.title}
                        </h3>
                      </Link>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <SeverityBadge severity={finding.severity} size="xs" />
                        <span className="mono text-[11px] text-ink-faint">CVSS {finding.cvss.toFixed(1)}</span>
                        <span className="text-[11px] text-ink-dim">{finding.assetName}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="mono text-[15px] font-semibold text-accent">{Math.round(analysis.confidence * 100)}%</p>
                      <p className="text-[10px] text-ink-dim">confidence</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-card border border-accent/20 bg-accent/[0.04] px-4 py-3">
                    <p className="text-[13px] leading-relaxed text-ink">{analysis.summary}</p>
                  </div>

                  <Tabs
                    className="mt-4"
                    variant="pill"
                    value={section}
                    onChange={setSection}
                    items={[
                      { value: 'interpretation', label: 'Threat interpretation' },
                      { value: 'root-cause', label: 'Root cause' },
                      { value: 'impact', label: 'Potential impact' },
                      { value: 'related', label: 'Related findings', count: related.length },
                    ]}
                  />

                  <div className="mt-3.5 min-h-[128px]">
                    {section === 'interpretation' ? (
                      <div className="space-y-3">
                        <p className="text-[13px] leading-relaxed text-ink-muted">{analysis.threatInterpretation}</p>
                        <div className="rounded-card border border-hairline/45 bg-white/[0.015] px-3.5 py-2.5">
                          <p className="eyebrow mb-1">Exploitability</p>
                          <p className="text-[12px] leading-relaxed text-ink-muted">{analysis.exploitability}</p>
                        </div>
                      </div>
                    ) : null}
                    {section === 'root-cause' ? (
                      <p className="text-[13px] leading-relaxed text-ink-muted">{analysis.rootCause}</p>
                    ) : null}
                    {section === 'impact' ? (
                      <div className="space-y-3">
                        <p className="text-[13px] leading-relaxed text-ink-muted">{analysis.potentialImpact}</p>
                        <div className="rounded-card border border-hairline/45 bg-white/[0.015] px-3.5 py-2.5">
                          <p className="eyebrow mb-1">Business context</p>
                          <p className="text-[12px] leading-relaxed text-ink-muted">{analysis.businessContext}</p>
                        </div>
                      </div>
                    ) : null}
                    {section === 'related' ? (
                      related.length ? (
                        <ul className="space-y-1.5">
                          {related.map((rel) => (
                            <li key={rel.id}>
                              <Link
                                to={`/vulnerabilities/${rel.id}`}
                                data-cursor="action"
                                className="flex items-center gap-3 rounded-card border border-hairline/45 bg-white/[0.015] px-3 py-2 transition-colors hover:border-accent/25"
                              >
                                <Link2 className="h-3.5 w-3.5 shrink-0 text-ink-dim" />
                                <SeverityBadge severity={rel.severity} size="xs" showDot={false} />
                                <span className="min-w-0 flex-1 truncate text-[12px] text-ink-muted">{rel.title}</span>
                                <ArrowRight className="h-3 w-3 shrink-0 text-ink-dim" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[12px] text-ink-faint">No correlated findings for this one.</p>
                      )
                    ) : null}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline/40 pt-3.5">
                    <Button variant="secondary" size="sm" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                      Mark validated
                    </Button>
                    <Button variant="quiet" size="sm">
                      Dispute
                    </Button>
                    <span className="ml-auto text-[10px] text-ink-dim">Generated {timeAgo(analysis.generatedAt)}</span>
                  </div>
                </div>
              ) : (
                <EmptyState
                  title="No analyses available yet"
                  description="Correlation runs after a scan completes. Once findings land, drafts appear here for review."
                  ask="Summarize what the analysis engine has found so far."
                />
              )}
            </Panel>
          </div>

          {/* Ask VISTA */}
          <AskVista />
        </div>
      </div>
    </div>
  );
}

function AskVista(): JSX.Element {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'seed',
      role: 'assistant',
      ts: new Date().toISOString(),
      content:
        'I can work through the current findings with you — how severities were reached, what the evidence does and does not establish, how findings relate, and how to sequence the work.\n\nWhatever I produce is a draft to check against the evidence, not a conclusion to act on directly.',
    },
  ]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const ask = async (prompt: string): Promise<void> => {
    const text = prompt.trim();
    if (!text || busy) return;
    setDraft('');
    setBusy(true);

    const userMessage: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: text, ts: new Date().toISOString() };
    const replyId = `a-${Date.now()}`;
    setMessages((current) => [
      ...current,
      userMessage,
      { id: replyId, role: 'assistant', content: '', ts: new Date().toISOString(), pending: true },
    ]);

    let accumulated = '';
    for await (const token of chat(text)) {
      accumulated += token;
      setMessages((current) => current.map((m) => (m.id === replyId ? { ...m, content: accumulated } : m)));
    }
    setMessages((current) => current.map((m) => (m.id === replyId ? { ...m, pending: false, citations: citationsFor(text) } : m)));
    setBusy(false);
  };

  return (
    <Panel className="flex max-h-[760px] min-h-[560px] flex-col overflow-hidden xl:sticky xl:top-4">
      <PanelHeader
        icon={<VistaMark size={17} />}
        title="Ask VISTA"
        subtitle="Questions about the findings in this workspace"
        actions={
          <button
            onClick={() => setMessages((c) => c.slice(0, 1))}
            aria-label="Clear conversation"
            data-cursor="action"
            className="rounded p-1.5 text-ink-dim transition-colors hover:bg-white/[0.06] hover:text-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        }
      />

      <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.map((message) => (
          <div key={message.id} className={cn('flex gap-2.5', message.role === 'user' && 'flex-row-reverse')}>
            <span
              className={cn(
                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border',
                message.role === 'user' ? 'border-hairline/60 bg-white/[0.04] text-ink-faint' : 'border-accent/30 bg-accent/[0.08]',
              )}
            >
              {message.role === 'user' ? <User className="h-3 w-3" /> : <VistaMark size={13} />}
            </span>
            <div
              className={cn(
                'min-w-0 max-w-[88%] rounded-card border px-3.5 py-2.5',
                message.role === 'user' ? 'border-hairline/50 bg-white/[0.035]' : 'border-accent/20 bg-accent/[0.035]',
              )}
            >
              <div className="space-y-2 whitespace-pre-wrap text-[12.5px] leading-relaxed text-ink-muted">
                {formatMessage(message.content)}
                {message.pending ? (
                  <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-accent align-middle motion-optional" />
                ) : null}
              </div>
              {message.citations?.length ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-hairline/35 pt-2">
                  {message.citations.map((citation) =>
                    citation.href.startsWith('#') ? (
                      <Link
                        key={citation.href}
                        to={citation.href.replace('#', '')}
                        data-cursor="action"
                        className="inline-flex items-center gap-1 rounded border border-hairline/50 px-1.5 py-0.5 text-[10px] text-ink-faint transition-colors hover:border-accent/30 hover:text-accent"
                      >
                        {citation.label}
                      </Link>
                    ) : (
                      <a
                        key={citation.href}
                        href={citation.href}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="action"
                        className="inline-flex items-center gap-1 rounded border border-hairline/50 px-1.5 py-0.5 text-[10px] text-ink-faint transition-colors hover:border-accent/30 hover:text-accent"
                      >
                        {citation.label}
                      </a>
                    ),
                  )}
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-hairline/45 px-4 pb-3 pt-3">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {AI_SUGGESTED_PROMPTS.slice(0, 4).map((prompt) => (
            <button
              key={prompt}
              onClick={() => void ask(prompt)}
              disabled={busy}
              data-cursor={busy ? 'disabled' : 'action'}
              className="rounded border border-hairline/50 px-2 py-1 text-[10.5px] text-ink-faint transition-colors hover:border-accent/30 hover:text-accent disabled:opacity-40"
            >
              {prompt}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(draft);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void ask(draft);
              }
            }}
            rows={2}
            data-cursor="text"
            placeholder="Ask about a finding, a severity, or what to fix first…"
            className="max-h-28 min-h-[38px] flex-1 resize-none rounded-md border border-hairline/60 bg-canvas-deep/60 px-3 py-2 text-[12.5px] leading-relaxed text-ink placeholder:text-ink-dim focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/20"
          />
          <Button type="submit" variant="primary" size="md" disabled={!draft.trim() || busy} loading={busy} aria-label="Send">
            <Send className="h-3.5 w-3.5" />
          </Button>
        </form>
        <p className="mt-2 text-[10px] leading-relaxed text-ink-dim">
          Answers are drafted from the findings in this workspace and can be wrong. Check them against the evidence tab before they
          change a decision.
        </p>
      </div>
    </Panel>
  );
}

/** Renders the small amount of markdown the demo replies use: **bold** runs. */
function formatMessage(content: string): JSX.Element[] {
  return content.split('\n\n').map((para, i) => (
    <p key={i}>
      {para.split(/(\*\*[^*]+\*\*)/g).map((chunk, j) =>
        chunk.startsWith('**') && chunk.endsWith('**') ? (
          <strong key={j} className="font-semibold text-ink">
            {chunk.slice(2, -2)}
          </strong>
        ) : (
          <span key={j}>{chunk}</span>
        ),
      )}
    </p>
  ));
}
