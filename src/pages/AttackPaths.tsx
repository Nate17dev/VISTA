import { Fragment, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useCurrentFindings } from '@/app/data';
import { bestSingleFix, findAttackPaths, simulateLink, type AttackPath, type PathStep } from '@/lib/attackPaths';
import { plural } from '@/lib/format';
import { Badge, Button, Card, EmptyState, ErrorState, FindingBadge, HeaderChip, PageHeader, SeverityBadge, SkeletonRows } from '@/ui';

const SHOWN = 3;

/** Findings that are worse together. Possible paths from fixed rules, never tried. */
export function AttackPathsPage(): JSX.Element {
  const findings = useCurrentFindings();
  const paths = useMemo(() => findAttackPaths(findings.data ?? []), [findings.data]);
  const best = useMemo(() => bestSingleFix(paths), [paths]);

  return (
    <>
      <PageHeader
        title="Attack Paths"
        description="Findings that could be combined into a bigger attack. These are possible paths, not proven ones: VISTA never tries them."
        aside={paths.length > 0 ? <HeaderChip>{plural(paths.length, 'possible path')}</HeaderChip> : undefined}
      />
      {findings.loading ? (
        <SkeletonRows rows={6} />
      ) : findings.error ? (
        <Card>
          <ErrorState error={findings.error} onRetry={findings.refresh} />
        </Card>
      ) : paths.length === 0 ? (
        <Card>
          <EmptyState
            title="No known combinations"
            body="None of the open findings match a combination VISTA knows. That does not rule out an attack: single findings still matter, and unchecked areas may hide more."
            action={
              <Link to="/blind-spots">
                <Button>See blind spots</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-5">
          {best && (
            <Card className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <h2 className="text-[13.5px] font-semibold text-ink">
                  One fix breaks {best.breaks} of {paths.length} paths
                </h2>
                <p className="mt-1 break-words text-xs text-ink-muted">
                  {best.fix.title} on <span className="font-mono">{best.fix.target}</span>
                </p>
              </div>
              <Link to={simulateLink([best.fix])}>
                <Button variant="primary">Simulate this fix</Button>
              </Link>
            </Card>
          )}
          {paths.map((p) => (
            <PathCard key={p.id} path={p} />
          ))}
        </div>
      )}
    </>
  );
}

function PathCard({ path: p }: { path: AttackPath }): JSX.Element {
  return (
    <Card>
      <div className="border-b border-line px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[13.5px] font-semibold text-ink">{p.outcome}</h2>
          {p.exploited && (
            <Badge tone="bad" title="A finding on this path is on CISA's Known Exploited Vulnerabilities catalog">
              Exploited
            </Badge>
          )}
        </div>
        <p className="mt-0.5 break-all font-mono text-xs text-ink-faint">
          {p.target}
          {p.port !== null && `, port ${p.port}`}
        </p>
      </div>
      <ol className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-stretch">
        {p.steps.map((s, i) => (
          <Fragment key={s.label}>
            {i > 0 && (
              <li aria-hidden className="flex items-center justify-center text-ink-faint">
                <ArrowRight className="hidden h-4 w-4 lg:block" />
                <ArrowDown className="h-4 w-4 lg:hidden" />
              </li>
            )}
            <Step step={s} index={i + 1} />
          </Fragment>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5">
        <p className="min-w-0 flex-1 basis-64 text-xs leading-relaxed text-ink-muted">{p.why}</p>
        {p.breakWith?.some((g) => g.findings.some((f) => f.decision)) ? (
          <span className="text-xs text-ink-faint">You accepted the risks that make this path possible.</span>
        ) : p.breakWith ? (
          <Link to={simulateLink(p.breakWith)}>
            <Button size="sm">{p.breakWith.length === 1 ? 'Break with 1 fix' : `Break with ${p.breakWith.length} fixes`}</Button>
          </Link>
        ) : (
          <span className="text-xs text-ink-faint">No fix is recorded for either step.</span>
        )}
      </div>
    </Card>
  );
}

function Step({ step: s, index }: { step: PathStep; index: number }): JSX.Element {
  return (
    <li className="min-w-0 flex-1 rounded-xl border border-line bg-canvas/40 p-4">
      <h3 className="text-xs font-semibold text-ink">
        {index}. {s.label}
      </h3>
      <ul className="mt-2.5 space-y-2">
        {s.findings.slice(0, SHOWN).map((f) => (
          <li key={f.id} className="flex items-start justify-between gap-3">
            <Link to={`/vulnerabilities/${f.id}`} className="min-w-0 break-words text-xs text-ink-muted hover:text-ink hover:underline">
              {f.title}
            </Link>
            <span className="flex shrink-0 items-center gap-1.5">
              {f.decision && <FindingBadge finding={f} />}
              <SeverityBadge severity={f.severity} />
            </span>
          </li>
        ))}
      </ul>
      {s.findings.length > SHOWN && <p className="mt-2 text-2xs text-ink-faint">and {s.findings.length - SHOWN} more like this</p>}
    </li>
  );
}
