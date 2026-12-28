import { useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { useCurrentFindings, useScans } from '@/app/data';
import { bestNext, pathChanges, type NextFix, type PathChange } from '@/lib/compareFixes';
import { cn, plural } from '@/lib/format';
import { isReal, type Tier } from '@/lib/priority';
import { fixesToClear, groupFixes, simulate, TIERS, type FixGroup, type Outcome } from '@/lib/simulate';
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, SkeletonRows, TierBadge } from '@/ui';

const PAGE = 50;
const SCORES_SHOWN = 6;
const PATHS_SHOWN = 4;
const STUCK_SHOWN = 5;

/** Switch fixes on, and compare today with what would be left. Nothing here
 * touches a target or changes a finding: only a re-scan shows whether a fix worked. */
export function SimulatorPage(): JSX.Element {
  const findings = useCurrentFindings();
  const scans = useScans();
  const [params] = useSearchParams();
  const [switched, setSwitched] = useState<Set<string>>(() => new Set(params.getAll('fix'))); // switched on from Attack Paths
  const [shown, setShown] = useState(PAGE);
  const [allScores, setAllScores] = useState(false);

  const list = useMemo(() => findings.data ?? [], [findings.data]);
  const runs = useMemo(() => scans.data ?? [], [scans.data]);
  const fixes = useMemo(() => groupFixes(list), [list]);
  // A switch is dropped by itself when a new scan no longer has that fix.
  const chosen = useMemo(() => fixes.filter((f) => f.available && switched.has(f.id)), [fixes, switched]);
  const outcome = useMemo(() => simulate(list, runs, chosen), [list, runs, chosen]);
  const paths = useMemo(() => pathChanges(list, chosen), [list, chosen]);
  const next = useMemo(() => bestNext(list, runs, fixes, chosen), [list, runs, fixes, chosen]);
  const urgent = useMemo(() => fixesToClear(fixes, 'P1'), [fixes]);
  const serious = useMemo(() => fixesToClear(fixes, 'P2'), [fixes]);
  const usable = fixes.filter((f) => f.available);
  const stuck = fixes.filter((f) => !f.available);
  const accepted = list.filter((f) => f.decision?.kind === 'accepted' && isReal(f)).length;

  const pick = (some: FixGroup[]): void => setSwitched(new Set(some.map((f) => f.id)));
  const toggle = (id: string): void =>
    setSwitched((s) => {
      const copy = new Set(s);
      if (!copy.delete(id)) copy.add(id);
      return copy;
    });
  const side = { outcome, paths, allScores, onAllScores: () => setAllScores((v) => !v) };

  return (
    <>
      <PageHeader
        title="Fix Simulator"
        description="Switch fixes on and compare. Nothing is applied or scanned."
        aside={
          usable.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {urgent.length > 0 && (
                <Button size="sm" onClick={() => pick(urgent)}>
                  Clear P1 ({urgent.length})
                </Button>
              )}
              {serious.length > urgent.length && (
                <Button size="sm" onClick={() => pick(serious)}>
                  {urgent.length ? 'Clear P1 and P2' : 'Clear P2'} ({serious.length})
                </Button>
              )}
              <Button size="sm" variant="ghost" disabled={!chosen.length} onClick={() => pick([])}>
                Turn all off
              </Button>
            </div>
          ) : undefined
        }
      />
      {findings.loading ? (
        <SkeletonRows rows={6} />
      ) : findings.error ? (
        <Card>
          <ErrorState error={findings.error} onRetry={findings.refresh} />
        </Card>
      ) : fixes.length === 0 ? (
        <Card>
          <EmptyState title="Nothing to fix" body="The latest scans have no open findings. Check Blind Spots to see what they did not look at." />
        </Card>
      ) : (
        // Wide: today, fixes, after. Narrower: the fixes stay beside their result, with today below it.
        <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:grid-rows-[auto_1fr] min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)] min-[1200px]:grid-rows-none">
          <Side {...side} when="today" title="Today" note="From the latest scans" count={outcome.open} />
          <Side
            {...side}
            when="after"
            title={chosen.length ? `After ${plural(chosen.length, 'fix', 'fixes')}` : 'After'}
            note={chosen.length ? 'If every fix works' : 'Switch on a fix to compare'}
            count={outcome.open - outcome.cleared}
            active={chosen.length > 0}
          />
          <section aria-label="Fixes" className="order-2 min-w-0 md:col-start-1 md:row-span-2 md:row-start-1 min-[1200px]:col-start-2 min-[1200px]:row-span-1">
            <div className="flex items-baseline justify-between gap-3 px-1 pb-2.5">
              <h2 className="text-[15px] font-semibold text-ink">
                {chosen.length} of {plural(usable.length, 'fix', 'fixes')} on
              </h2>
              <span className="text-xs text-ink-faint">Most urgent first</span>
            </div>
            <ul className="space-y-2">
              {usable.slice(0, shown).map((f) => (
                <FixRow
                  key={f.id}
                  fix={f}
                  on={switched.has(f.id)}
                  onToggle={() => toggle(f.id)}
                  broke={paths.filter((p) => p.by.some((g) => g.id === f.id)).length}
                  next={next?.fix.id === f.id ? next : null}
                />
              ))}
            </ul>
            {usable.length > shown && (
              <Button size="sm" variant="ghost" className="mt-2" onClick={() => setShown((n) => n + PAGE)}>
                Show {Math.min(PAGE, usable.length - shown)} more
              </Button>
            )}
            {stuck.length > 0 && (
              <ul className="mt-2 space-y-2">
                {stuck.slice(0, STUCK_SHOWN).map((f) => (
                  <li key={f.id} className="flex items-start gap-3 rounded-2xl border border-dashed border-line-strong px-4 py-3 text-xs leading-relaxed text-ink-muted">
                    <TierBadge tier={f.tier} />
                    <p className="min-w-0 break-words">
                      <Link to={`/vulnerabilities/${f.findings[0].id}`} className="font-medium text-ink hover:underline">
                        {f.title}
                      </Link>
                      {f.findings.length > 1 && ` (${plural(f.findings.length, 'finding')})`}
                      <span className="block text-ink-faint">{f.target}</span>
                    </p>
                  </li>
                ))}
                {stuck.length > STUCK_SHOWN && <li className="px-1 text-xs text-ink-faint">And {stuck.length - STUCK_SHOWN} more with no fix yet.</li>}
              </ul>
            )}
            {accepted > 0 && (
              <p className="mt-3 px-1 text-xs text-ink-faint">
                <Link to="/vulnerabilities?view=table&status=accepted" className="text-ink-muted underline hover:text-ink">
                  {plural(accepted, 'accepted risk')}
                </Link>{' '}
                not listed, but still counted in the score.
              </p>
            )}
          </section>
          <p role="status" className="sr-only">
            {chosen.length ? `With ${plural(chosen.length, 'fix', 'fixes')} on, ${outcome.open - outcome.cleared} of ${plural(outcome.open, 'open finding')} would be left.` : 'No fixes are on.'}
          </p>
        </div>
      )}
    </>
  );
}

function FixRow({ fix, on, onToggle, broke, next }: { fix: FixGroup; on: boolean; onToggle: () => void; broke: number; next: NextFix | null }): JSX.Element {
  const id = `fix-${fix.id}`;
  const reasons = next && [next.breaks > 0 && `breaks ${next.breaks === 1 ? 'an attack path' : `${next.breaks} attack paths`}`, next.score && next.score.after > next.score.before && `score ${next.score.before} to ${next.score.after}`].filter(Boolean);
  return (
    <li className={cn('card flex items-start gap-3 rounded-2xl border px-4 py-3 transition-colors', on ? '!border-accent/45 ![background-image:linear-gradient(rgb(var(--c-accent)/0.1),rgb(var(--c-accent)/0.1))]' : next && '!border-ai/50 ![background-image:linear-gradient(rgb(var(--c-ai)/0.08),rgb(var(--c-ai)/0.08))]')}>
      <span className="mt-px">
        <TierBadge tier={fix.tier} />
      </span>
      <div className="min-w-0 flex-1">
        <label id={id} htmlFor={`${id}-switch`} className="cursor-pointer break-words text-[13.5px] font-semibold leading-snug text-ink">
          {fix.title}
        </label>
        {fix.exploited && (
          <span className="ml-2 inline-block align-middle">
            <Badge tone="bad" title="On CISA's Known Exploited Vulnerabilities catalog">
              Exploited
            </Badge>
          </span>
        )}
        {fix.action && (
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-muted" title={fix.action}>
            {fix.action}
          </p>
        )}
        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs">
          <span className="max-w-full truncate text-ink-faint">{fix.target}</span>
          {on && broke > 0 && <span className="text-ai-soft">Breaks {broke === 1 ? 'an attack path' : `${broke} attack paths`}</span>}
          {next && <span className="font-medium text-ai-soft">Best next{reasons?.length ? `: ${reasons.join(', ')}` : ''}</span>}
        </p>
      </div>
      <Link to={`/vulnerabilities/${fix.findings[0].id}`} className={cn('mt-0.5 shrink-0 text-xs font-medium hover:underline', on ? 'text-accent' : 'text-ink-muted')}>
        Clears {fix.findings.length}
        <span className="sr-only">, view the finding for {fix.title}</span>
      </Link>
      <button
        id={`${id}-switch`}
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        onClick={onToggle}
        className={cn('relative h-[22px] w-10 shrink-0 rounded-full transition-colors duration-200', on ? 'bg-primary' : 'bg-ink/20')}
      >
        <span className={cn('absolute left-[3px] top-[3px] h-4 w-4 rounded-full shadow transition-transform duration-200 motion-reduce:transition-none', on ? 'translate-x-[18px] bg-on-primary' : 'bg-white')} aria-hidden />
      </button>
    </li>
  );
}

type When = 'today' | 'after';

/** One side of the comparison. Both sides have the same parts in the same
 * order and on the same scale, so they can be read across. */
function Side({ when, title, note, count, active, outcome, paths, allScores, onAllScores }: {
  when: When;
  title: string;
  note: string;
  count: number;
  active?: boolean;
  outcome: Outcome;
  paths: PathChange[];
  allScores: boolean;
  onAllScores: () => void;
}): JSX.Element {
  const after = when === 'after';
  const { scores } = outcome;
  const listed = allScores ? scores : scores.slice(0, SCORES_SHOWN);
  const most = Math.max(1, ...TIERS.map((t) => outcome.before[t]));
  const open = after ? paths.filter((p) => !p.broken).length : paths.length;
  const floored = after && active && scores.some((s) => s.before === 0 && s.after === 0);
  return (
    <Card
      aria-label={title}
      className={cn('relative min-w-0 md:col-start-2 min-[1200px]:sticky min-[1200px]:top-0 min-[1200px]:row-start-1', after ? 'order-1 md:row-start-1 min-[1200px]:col-start-3' : 'order-3 md:row-start-2 min-[1200px]:col-start-1', active && '!border-ok/35')}
    >
      <div aria-hidden className={cn('pointer-events-none absolute inset-x-0 top-0 h-56 rounded-t-[inherit] bg-gradient-to-b to-transparent transition-opacity duration-500', after ? 'from-ok/[0.13]' : 'from-bad/[0.11]', after && !active && 'opacity-0')} />
      <div className="relative divide-y divide-line px-5">
        <header className="flex items-start justify-between gap-3 py-5">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-ink">{title}</h2>
            <p className="mt-1 text-xs text-ink-muted">{note}</p>
          </div>
          <p className="shrink-0 text-right">
            <span className={cn('block text-[34px] font-semibold leading-none', active && outcome.cleared > 0 ? 'text-ok' : 'text-ink')}>{count}</span>
            <span className="mt-1 block text-xs text-ink-muted">open {count === 1 ? 'finding' : 'findings'}</span>
          </p>
        </header>

        {scores.length > 0 && (
          <Part title="Security score, out of 100">
            {scores.length <= 2 ? (
              <ul className="flex justify-around gap-3">
                {scores.map((s) => (
                  <li key={s.target} className="min-w-0 max-w-[150px] flex-1 text-center">
                    <ScoreRing before={s.before} after={after ? s.after : null} />
                    <p className="mt-2 truncate text-xs text-ink-muted" title={s.target}>
                      {s.target}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <ul className="space-y-2.5">
                  {listed.map((s) => (
                    <ScoreBar key={s.target} target={s.target} before={s.before} after={after ? s.after : null} />
                  ))}
                </ul>
                {scores.length > SCORES_SHOWN && (
                  <button onClick={onAllScores} className="mt-3 text-xs font-medium text-accent hover:underline">
                    {allScores ? 'Show fewer' : `Show all ${scores.length} targets`}
                  </button>
                )}
              </>
            )}
            {floored && <p className="mt-3 text-xs leading-relaxed text-ink-muted">A score stays at 0 until enough findings are cleared.</p>}
          </Part>
        )}

        <Part title="Open findings by priority">
          <ul className="space-y-2.5">
            {TIERS.map((t) => (
              <TierRow key={t} tier={t} before={outcome.before[t]} after={after ? outcome.after[t] : null} most={most} />
            ))}
          </ul>
        </Part>

        {paths.length > 0 && (
          <Part title="Possible attack paths" value={open}>
            <ul className="space-y-3">
              {paths.slice(0, PATHS_SHOWN).map((p) => (
                <PathRow key={p.path.id} change={p} after={after} />
              ))}
            </ul>
            {paths.length > PATHS_SHOWN && (
              <Link to="/attack-paths" className="mt-3 block text-xs font-medium text-accent hover:underline">
                And {paths.length - PATHS_SHOWN} more
              </Link>
            )}
          </Part>
        )}

        {after && <p className="py-4 text-xs leading-relaxed text-ink-faint">A plan, not a result: it assumes every fix works and causes no new problems. Scan again to confirm.</p>}
      </div>
    </Card>
  );
}

const Part = ({ title, value, children }: { title: string; value?: number; children: ReactNode }): JSX.Element => (
  <section className="py-5">
    <h3 className="mb-3.5 flex items-center justify-between text-[13px] font-medium text-ink">
      {title}
      {value !== undefined && <span className="text-[15px] font-semibold tabular">{value}</span>}
    </h3>
    {children}
  </section>
);

const scoreTone = (n: number): string => (n < 40 ? 'text-bad' : n < 70 ? 'text-sev-high' : 'text-ok');

/** What a score says aloud; `after` is null on the Today side. */
const scoreWords = (before: number, after: number | null): string => (after === null || after === before ? `${before} out of 100` : `${after} out of 100, was ${before}`);
const gained = (before: number, after: number | null): number => (after === null ? 0 : Math.round((after - before) * 10) / 10);

function ScoreRing({ before, after }: { before: number; after: number | null }): JSX.Element {
  const r = 42;
  const round = 2 * Math.PI * r;
  const gain = gained(before, after);
  const arc = (from: number, to: number, className: string): JSX.Element => (
    <circle
      cx="50"
      cy="50"
      r={r}
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
      strokeDasharray={`${(round * (to - from)) / 100} ${round}`}
      transform={`rotate(${from * 3.6 - 90} 50 50)`}
      className={cn('transition-[stroke-dasharray] duration-500 motion-reduce:transition-none', className)}
    />
  );
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[128px]" role="img" aria-label={scoreWords(before, after)}>
      <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="7" className="text-ink/10" />
        {arc(0, before, gain ? 'text-ink-faint' : scoreTone(before))}
        {after !== null && arc(before, after, 'text-ok')}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden>
        <span className={cn('text-[28px] font-semibold leading-none tabular', !gain && before === 0 ? 'text-bad' : 'text-ink')}>{after ?? before}</span>
        {gain > 0 && <span className="mt-1 text-xs font-semibold text-ok">+{gain}</span>}
      </div>
    </div>
  );
}

function ScoreBar({ target, before, after }: { target: string; before: number; after: number | null }): JSX.Element {
  const gain = gained(before, after);
  return (
    <li className="text-xs">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate text-ink-muted" title={target}>
          {target}
        </span>
        <span className="shrink-0 font-semibold tabular text-ink">
          <span aria-hidden>
            {after ?? before}
            {gain > 0 && <span className="ml-1.5 text-ok">+{gain}</span>}
          </span>
          <span className="sr-only">{scoreWords(before, after)}</span>
        </span>
      </div>
      <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden>
        <span className={cn('bg-current transition-[width] duration-500', gain ? 'text-ink-faint' : scoreTone(before))} style={{ width: `${before}%` }} />
        {gain > 0 && <span className="bg-ok transition-[width] duration-500" style={{ width: `${gain}%` }} />}
      </div>
    </li>
  );
}

const TIER_BAR: Record<Tier, string> = { P1: 'bg-sev-critical', P2: 'bg-sev-high', P3: 'bg-sev-medium', P4: 'bg-ink-faint' };

function TierRow({ tier, before, after, most }: { tier: Tier; before: number; after: number | null; most: number }): JSX.Element {
  const now = after ?? before;
  return (
    <li className="flex items-center gap-3">
      <TierBadge tier={tier} />
      <span className="relative h-2.5 min-w-0 flex-1" aria-hidden>
        {after !== null && after < before && <span className="absolute inset-y-0 left-0 rounded-[3px] border border-dashed border-ink-faint" style={{ width: `${(before / most) * 100}%` }} />}
        <span className={cn('absolute inset-y-0 left-0 rounded-[3px] transition-[width] duration-500 motion-reduce:transition-none', TIER_BAR[tier])} style={{ width: `${(now / most) * 100}%` }} />
      </span>
      <span className="w-6 text-right text-[13px] font-semibold tabular text-ink">{now}</span>
      {after !== null && (
        <span className={cn('w-9 text-xs tabular', after < before ? 'text-ok' : 'text-ink-faint')}>
          {after < before ? `−${before - after}` : 'same'}
        </span>
      )}
    </li>
  );
}

function PathRow({ change: { path, broken, by }, after }: { change: PathChange; after: boolean }): JSX.Element {
  const fixed = after && broken;
  const Icon = fixed ? CircleCheck : CircleAlert;
  return (
    <li className="flex items-start gap-2.5 text-xs">
      <Icon className={cn('mt-px h-4 w-4 shrink-0', fixed ? 'text-ok' : 'text-bad')} aria-hidden />
      <p className="min-w-0">
        <span className="block break-words text-[13px] leading-snug text-ink">{path.outcome}</span>
        <span className={cn('mt-0.5 block break-words', fixed ? 'text-ok' : 'text-ink-muted')}>
          {fixed ? (by.length ? `Broken by ${by.map((f) => f.title).join(', ')}` : 'Broken') : after ? 'Still possible' : 'Possible now'} on {path.target}
        </span>
      </p>
    </li>
  );
}
