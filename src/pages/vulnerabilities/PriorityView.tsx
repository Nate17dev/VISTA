import { Fragment, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Info, Search } from 'lucide-react';
import { HudFrame } from '@/components/HudFrame';
import { cn, SEVERITY_HEX } from '@/lib/format';
import { rank, type Tier } from '@/lib/priority';
import type { Environment, Finding, Severity } from '@/lib/types';
import { Badge, Card, CardHeader, CvssChip, EmptyState, ErrorState, Segmented, SeverityBadge, SkeletonRows, TierBadge } from '@/ui';
import { PriorityMatrix } from '@/ui/Charts';

const TIERS: { tier: Tier; label: string; hint: string }[] = [
  { tier: 'P1', label: 'Fix now', hint: 'Priority ≥ 9' },
  { tier: 'P2', label: 'This week', hint: '7 – 8.9' },
  { tier: 'P3', label: 'This cycle', hint: '4 – 6.9' },
  { tier: 'P4', label: 'Track', hint: 'Below 4' },
];

const TIER_HEX: Record<Tier, string> = { P1: SEVERITY_HEX.critical, P2: SEVERITY_HEX.high, P3: SEVERITY_HEX.medium, P4: 'rgb(var(--c-ink-faint))' };

/** CVSS says how severe a weakness is in general; priority says how urgently this instance should be fixed. */
export function PriorityView({ findings, loading, error, onRetry }: { findings: Finding[] | undefined; loading: boolean; error: unknown; onRetry: () => void }): JSX.Element {
  const navigate = useNavigate();
  const [tier, setTier] = useState<Tier | 'all'>('all');
  const [env, setEnv] = useState<Environment | 'all'>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const ranked = useMemo(() => rank((findings ?? []).filter((f) => f.verify_status !== 'FIXED')), [findings]);
  const tierCounts = useMemo(() => {
    const counts: Record<Tier, number> = { P1: 0, P2: 0, P3: 0, P4: 0 };
    for (const r of ranked) counts[r.priority.tier] += 1;
    return counts;
  }, [ranked]);
  const unscored = ranked.filter((r) => r.priority.baseSource === 'severity').length;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ranked.filter(
      ({ finding: f, priority: p }) =>
        (tier === 'all' || p.tier === tier) && (env === 'all' || f.environment === env) && (!q || [f.title, f.target, ...f.cve_ids].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [ranked, tier, env, query]);

  const points = useMemo(
    () => rows.slice(0, 400).map(({ finding: f, priority: p }) => ({ id: f.id, title: f.title, cvss: p.base, priority: p.score, severity: f.severity as Severity })),
    [rows],
  );

  if (error && !findings) return <Card><ErrorState error={error} onRetry={onRetry} /></Card>;

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <p className="label">Remediation priority · {ranked.length} open findings, by tier</p>
        <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-elevated" role="img" aria-label="Open findings by remediation tier">
          {TIERS.map(
            (t) =>
              tierCounts[t.tier] > 0 && (
                <motion.button
                  key={t.tier}
                  onClick={() => setTier(tier === t.tier ? 'all' : t.tier)}
                  aria-pressed={tier === t.tier}
                  aria-label={`Filter to ${t.tier} · ${t.label}, ${tierCounts[t.tier]} findings`}
                  className={cn('h-full border-0 p-0', tier !== 'all' && tier !== t.tier && 'opacity-40')}
                  style={{ background: TIER_HEX[t.tier] }}
                  initial={{ flexGrow: 0 }}
                  animate={{ flexGrow: tierCounts[t.tier] }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              ),
          )}
        </div>
        <ul className="mt-4 flex flex-wrap items-baseline gap-x-7 gap-y-2.5">
          {TIERS.map((t) => (
            <li key={t.tier}>
              <button
                onClick={() => setTier(tier === t.tier ? 'all' : t.tier)}
                aria-pressed={tier === t.tier}
                aria-label={`Filter to ${t.tier} · ${t.label}, ${loading ? 0 : tierCounts[t.tier]} findings, ${t.hint}${tier === t.tier ? ', filtered' : ''}`}
                title={t.hint}
                className="group flex items-baseline gap-2"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: TIER_HEX[t.tier] }} aria-hidden />
                <span className={cn('font-display text-xl font-semibold leading-none tabular', tier === t.tier ? 'text-accent' : 'text-ink')}>
                  {loading ? '—' : tierCounts[t.tier]}
                </span>
                <span className={cn('label', tier === t.tier ? 'text-accent' : 'text-ink-faint group-hover:text-ink-muted')}>
                  {t.tier} · {t.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <HudFrame designation="Risk matrix">
          <CardHeader title="Priority matrix" subtitle="Each dot is an open finding. Above the diagonal, context raised its priority." />
          <div className="p-4">{loading ? <SkeletonRows rows={6} className="p-0" /> : points.length ? <PriorityMatrix points={points} onSelect={(id) => navigate(`/vulnerabilities/${id}`)} /> : <EmptyState title="No open findings" />}</div>
        </HudFrame>
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-accent" />
            <h2 className="text-[13.5px] font-semibold">How priority is scored</h2>
          </div>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-muted">
            <li>
              <span className="text-ink">Base:</span> the CVSS base score - from the scanner, or proposed by AI analysis (marked <span className="text-ai">✦</span>) when the scanner gave none.
              Unscored findings use their severity band&apos;s midpoint; unclassified ones the Low midpoint.
            </li>
            <li>
              <span className="text-ink">Environment:</span> production +1.0, lab −1.0.
            </li>
            <li>
              <span className="text-ink">Exposure:</span> +0.5 for remote-access and database ports (SSH, RDP, SMB, SQL…).
            </li>
            <li>
              <span className="text-ink">History:</span> +0.5 if still detected after a fix; +0.3 when several scanners agree.
            </li>
            <li>Verified fixes leave the queue. Informational findings are capped at 1.</li>
          </ul>
          {unscored > 0 && (
            <p className="mt-4 rounded-lg border border-warn/25 bg-warn/[0.06] p-3 text-xs text-warn">
              {unscored} finding{unscored === 1 ? ' has' : 's have'} no CVSS.{' '}
              <Link to="/analyst" className="underline">
                Analyze with AI
              </Link>{' '}
              to propose one.
            </p>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <h2 className="mr-auto text-[13.5px] font-semibold">Remediation queue</h2>
          <label className="flex h-8 w-full items-center gap-2 rounded-lg border border-line-strong bg-canvas/60 px-2.5 focus-within:border-accent/50 sm:w-56">
            <Search className="h-3.5 w-3.5 text-ink-faint" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter" aria-label="Filter queue" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-faint" />
          </label>
          <Segmented
            label="Environment"
            value={env}
            onChange={setEnv}
            options={[
              { value: 'all', label: 'All' },
              { value: 'production', label: 'Production' },
              { value: 'staging', label: 'Staging' },
              { value: 'lab', label: 'Lab' },
            ]}
          />
        </div>
        {loading ? (
          <SkeletonRows rows={8} />
        ) : rows.length === 0 ? (
          <EmptyState title="Nothing in this view" body={ranked.length ? 'Clear the filters to see the full queue.' : 'No open findings.'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <caption className="sr-only">Remediation queue, highest priority first</caption>
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-wider text-ink-faint">
                  <th scope="col" className="w-12 px-5 py-2.5 font-semibold">#</th>
                  <th scope="col" className="px-2 py-2.5 font-semibold">Tier</th>
                  <th scope="col" className="px-2 py-2.5 font-semibold">Finding</th>
                  <th scope="col" className="px-2 py-2.5 font-semibold">Severity</th>
                  <th scope="col" className="px-2 py-2.5 text-right font-semibold">CVSS</th>
                  <th scope="col" className="px-2 py-2.5 text-right font-semibold">Priority</th>
                  <th scope="col" className="w-10 px-5 py-2.5">
                    <span className="sr-only">Expand</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 500).map(({ finding: f, priority: p }, i) => {
                  const open = expanded === f.id;
                  return (
                    <Fragment key={f.id}>
                      <tr
                        className={cn('cursor-pointer border-b border-line transition-colors hover:bg-raised/40', open && 'bg-raised/40')}
                        onClick={() => setExpanded(open ? null : f.id)}
                        onKeyDown={(e) => e.key === 'Enter' && setExpanded(open ? null : f.id)}
                        tabIndex={0}
                        aria-expanded={open}
                      >
                        <td className="px-5 py-3 font-mono text-xs text-ink-faint tabular">{i + 1}</td>
                        <td className="px-2 py-3">
                          <TierBadge tier={p.tier} />
                        </td>
                        <td className="max-w-[460px] px-2 py-3">
                          <p className="truncate font-medium text-ink">{f.title}</p>
                          <p className="truncate font-mono text-[11px] text-ink-faint">
                            {f.target}
                            {f.port ? `:${f.port}` : ''} {f.environment && `· ${f.environment}`}
                          </p>
                        </td>
                        <td className="px-2 py-3">
                          <SeverityBadge severity={f.severity} />
                        </td>
                        <td className="px-2 py-3 text-right">
                          <CvssChip score={f.cvss_score} source={f.cvss_source} aiScore={f.ai_cvss_score} />
                        </td>
                        <td className="px-2 py-3 text-right">
                          <PriorityBar score={p.score} />
                        </td>
                        <td className="px-5 py-3 text-ink-faint">
                          <ChevronRight className={cn('h-4 w-4 transition-transform', open && 'rotate-90')} />
                        </td>
                      </tr>
                      <AnimatePresence initial={false}>
                        {open && (
                          <tr className="border-b border-line bg-canvas/40">
                            <td colSpan={7} className="p-0">
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                <div className="flex flex-wrap items-start gap-6 px-5 py-4">
                                  <div className="min-w-[260px] flex-1">
                                    <p className="label mb-2">Score working</p>
                                    <ul className="space-y-1 font-mono text-xs">
                                      <li className="flex justify-between gap-6 text-ink-muted">
                                        <span>Base ({p.baseSource === 'severity' ? 'severity band' : p.baseSource === 'ai' ? 'AI-proposed CVSS' : 'scanner CVSS'})</span>
                                        <span className="text-ink">{p.base.toFixed(1)}</span>
                                      </li>
                                      {p.factors.map((fa) => (
                                        <li key={fa.label} className="flex justify-between gap-6 text-ink-muted">
                                          <span>{fa.label}</span>
                                          <span className={cn(fa.delta === null ? 'text-ink-faint' : fa.delta > 0 ? 'text-sev-high' : 'text-ok')}>
                                            {fa.delta === null ? 'note' : `${fa.delta > 0 ? '+' : '−'}${Math.abs(fa.delta).toFixed(1)}`}
                                          </span>
                                        </li>
                                      ))}
                                      <li className="flex justify-between gap-6 border-t border-line pt-1 font-semibold text-ink">
                                        <span>Priority (0–10)</span>
                                        <span>{p.score.toFixed(1)}</span>
                                      </li>
                                    </ul>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    <Link to={`/vulnerabilities/${f.id}`}>
                                      <Badge>Details →</Badge>
                                    </Link>
                                    <Link to={`/analyst/${f.id}`}>
                                      <Badge tone="ai">AI analysis →</Badge>
                                    </Link>
                                    <Link to={`/remediation/${f.id}`}>
                                      <Badge tone="accent">Plan remediation →</Badge>
                                    </Link>
                                  </div>
                                </div>
                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
            {rows.length > 500 && <p className="px-5 py-3 text-xs text-ink-faint">Showing the top 500 of {rows.length}. Narrow the filters to see the rest.</p>}
          </div>
        )}
      </Card>
    </div>
  );
}

function PriorityBar({ score }: { score: number }): JSX.Element {
  const color = score >= 9 ? 'bg-sev-critical' : score >= 7 ? 'bg-sev-high' : score >= 4 ? 'bg-sev-medium' : 'bg-sev-low';
  return (
    <span className="inline-flex items-center gap-2">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-elevated">
        <motion.span className={cn('block h-full rounded-full', color)} initial={{ width: 0 }} animate={{ width: `${score * 10}%` }} transition={{ duration: 0.5 }} />
      </span>
      <span className="w-7 text-right font-mono text-xs font-semibold text-ink tabular">{score.toFixed(1)}</span>
    </span>
  );
}
