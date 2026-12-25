import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCurrentFindings, useScans } from '@/app/data';
import { findAttackPaths } from '@/lib/attackPaths';
import { cn, plural } from '@/lib/format';
import { fixesToClear, groupFixes, remaining, simulate, TIERS, type FixGroup, type Outcome } from '@/lib/simulate';
import { Badge, Button, Card, CardHeader, EmptyState, ErrorState, PageHeader, SeverityBadge, SkeletonRows, TierBadge } from '@/ui';

const PAGE = 50;

/** Tick fixes, see what they would change. Nothing here touches a target or
 * changes a finding: only a re-scan shows whether a fix worked. */
export function SimulatorPage(): JSX.Element {
  const findings = useCurrentFindings();
  const scans = useScans();
  const [params] = useSearchParams();
  const [ticked, setTicked] = useState<Set<string>>(() => new Set(params.getAll('fix'))); // ticked from Attack Paths
  const [shown, setShown] = useState(PAGE);

  const fixes = useMemo(() => groupFixes(findings.data ?? []), [findings.data]);
  // A tick is dropped by itself when a new scan no longer has that fix.
  const chosen = useMemo(() => fixes.filter((f) => ticked.has(f.id)), [fixes, ticked]);
  const outcome = useMemo(() => simulate(findings.data ?? [], scans.data ?? [], chosen), [findings.data, scans.data, chosen]);
  const paths = useMemo(
    () => ({ before: findAttackPaths(findings.data ?? []).length, after: findAttackPaths(remaining(findings.data ?? [], chosen)).length }),
    [findings.data, chosen],
  );
  const urgent = useMemo(() => fixesToClear(fixes, 'P1'), [fixes]);
  const serious = useMemo(() => fixesToClear(fixes, 'P2'), [fixes]);
  const blocked = fixes.filter((f) => !f.available).length;

  const pick = (list: FixGroup[]): void => setTicked(new Set(list.map((f) => f.id)));
  const toggle = (id: string): void =>
    setTicked((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <PageHeader title="Fix Simulator" description="Tick the fixes you could make and see what would change. Nothing is applied or scanned." />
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
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="order-2 min-w-0 xl:order-1">
            <CardHeader
              title={plural(fixes.length - blocked, 'fix', 'fixes')}
              subtitle="Most urgent first, from each target's latest scan"
              actions={
                <>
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
                    Untick all
                  </Button>
                </>
              }
            />
            <ul className="divide-y divide-line">
              {fixes.slice(0, shown).map((f) => (
                <FixRow key={f.id} fix={f} on={ticked.has(f.id)} onToggle={() => toggle(f.id)} />
              ))}
            </ul>
            {fixes.length > shown && (
              <div className="border-t border-line px-5 py-3">
                <Button size="sm" variant="ghost" onClick={() => setShown((n) => n + PAGE)}>
                  Show {Math.min(PAGE, fixes.length - shown)} more
                </Button>
              </div>
            )}
          </Card>
          <div className="order-1 xl:sticky xl:top-0 xl:order-2">
            <OutcomeCard outcome={outcome} paths={paths} chosen={chosen.length} blocked={blocked} />
          </div>
        </div>
      )}
    </>
  );
}

function FixRow({ fix, on, onToggle }: { fix: FixGroup; on: boolean; onToggle: () => void }): JSX.Element {
  return (
    <li className={cn('flex items-start gap-3 px-5 py-3.5', on && 'bg-accent/[0.06]')}>
      <input id={`fix-${fix.id}`} type="checkbox" checked={on} disabled={!fix.available} onChange={onToggle} className="mt-1 accent-accent" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={`fix-${fix.id}`} className={cn('min-w-0 break-words text-[13px] font-medium text-ink', fix.available && 'cursor-pointer')}>
            {fix.title}
          </label>
          {fix.exploited && (
            <Badge tone="bad" title="On CISA's Known Exploited Vulnerabilities catalog">
              Exploited
            </Badge>
          )}
          {!fix.available && <Badge tone="neutral">No fix yet</Badge>}
        </div>
        {fix.action && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">{fix.action}</p>}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
          <span className="max-w-full truncate font-mono">{fix.target}</span>
          <Link to={`/vulnerabilities/${fix.findings[0].id}`} className="hover:text-ink hover:underline">
            {fix.available ? 'Clears ' : ''}
            {plural(fix.findings.length, 'finding')}
          </Link>
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <TierBadge tier={fix.tier} />
        <SeverityBadge severity={fix.severity} />
      </div>
    </li>
  );
}

const Change = ({ before, after }: { before: number; after: number }): JSX.Element => (
  <span className="flex items-center gap-2 font-mono tabular">
    <span className={before === after ? 'text-ink' : 'text-ink-faint'}>{before}</span>
    {before !== after && (
      <>
        <ArrowRight className="h-3 w-3 text-ink-faint" aria-label="becomes" />
        <span className="font-semibold text-ok">{after}</span>
      </>
    )}
  </span>
);

function OutcomeCard({ outcome, paths, chosen, blocked }: { outcome: Outcome; paths: { before: number; after: number }; chosen: number; blocked: number }): JSX.Element {
  const stuck = outcome.scores.some((s) => s.before === 0 && s.after === 0);
  return (
    <Card aria-label="Result" aria-live="polite">
      <CardHeader title={chosen ? `After ${plural(chosen, 'fix', 'fixes')}` : 'If you fix nothing'} subtitle={`${outcome.cleared} of ${plural(outcome.open, 'open finding')} cleared`} />
      <dl className="space-y-2.5 border-b border-line px-5 py-4 text-xs">
        {TIERS.map((t) => (
          <div key={t} className="flex items-center justify-between">
            <dt>
              <TierBadge tier={t} />
            </dt>
            <dd>
              <Change before={outcome.before[t]} after={outcome.after[t]} />
            </dd>
          </div>
        ))}
        {paths.before > 0 && (
          <div className="flex items-center justify-between border-t border-line pt-2.5">
            <dt className="text-ink-muted">Possible attack paths</dt>
            <dd>
              <Change before={paths.before} after={paths.after} />
            </dd>
          </div>
        )}
      </dl>
      <div className="px-5 py-4">
        <h3 className="label mb-3">Security score, out of 100</h3>
        <dl className="max-h-[280px] space-y-2.5 overflow-y-auto text-xs">
          {outcome.scores.map((s) => (
            <div key={s.target} className="flex items-center justify-between gap-3">
              <dt className="min-w-0 truncate font-mono text-ink-muted" title={s.target}>
                {s.target}
              </dt>
              <dd>
                <Change before={s.before} after={s.after} />
              </dd>
            </div>
          ))}
        </dl>
        {stuck && <p className="mt-3 text-xs leading-relaxed text-ink-muted">A score stays at 0 until enough findings are cleared.</p>}
        {blocked > 0 && <p className="mt-3 text-xs leading-relaxed text-ink-muted">{plural(blocked, 'item has', 'items have')} no fix yet, so {blocked === 1 ? 'it' : 'they'} can’t be ticked.</p>}
        <p className="mt-3 text-xs leading-relaxed text-ink-faint">This assumes every fix works and causes no new problems. Scan again to confirm.</p>
      </div>
    </Card>
  );
}
