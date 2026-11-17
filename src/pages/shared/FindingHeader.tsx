import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIsPresent } from 'framer-motion';
import { Crosshair } from 'lucide-react';
import { SCANNER_LABEL } from '@/lib/format';
import { prioritize, rank } from '@/lib/priority';
import type { Finding } from '@/lib/types';
import { Badge, CvssChip, SeverityBadge, TierBadge, VerifyBadge } from '@/ui';

/** Keeps `/base/:findingId` pointing at a real finding - the top-ranked one by default. */
export function useSelectedFinding(
  base: string,
  findingId: string | undefined,
  findings: Finding[] | undefined,
  lookup: Finding[] | undefined = findings,
): Finding | null {
  const navigate = useNavigate();
  // A page animating out still renders (with its frozen location); it must
  // never navigate, or it would pull the operator back from where they went.
  const present = useIsPresent();
  const selected = useMemo(() => lookup?.find((f) => f.id === findingId) ?? null, [lookup, findingId]);
  useEffect(() => {
    if (!present || !findings || !lookup || selected) return;
    const first = rank(findings.filter((f) => f.verify_status !== 'FIXED'))[0]?.finding ?? findings[0];
    if (first) navigate(`${base}/${first.id}`, { replace: true });
  }, [present, findings, lookup, selected, base, navigate]);
  return selected;
}

export function FindingHeader({ finding, actions }: { finding: Finding; actions?: React.ReactNode }): JSX.Element {
  const priority = prioritize(finding);
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-6 py-5">
      <div className="min-w-0 flex-1 basis-[220px]">
        <div className="flex flex-wrap items-center gap-2">
          <TierBadge tier={priority.tier} />
          <SeverityBadge severity={finding.severity} />
          <VerifyBadge status={finding.verify_status} />
          {finding.environment && <Badge tone={finding.environment === 'production' ? 'bad' : 'neutral'}>{finding.environment}</Badge>}
        </div>
        <h2 className="mt-2.5 font-display text-lg font-semibold leading-snug text-ink">{finding.title}</h2>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-faint">
          <span className="flex items-center gap-1.5 font-mono text-ink-muted">
            <Crosshair className="h-3.5 w-3.5" />
            {finding.target}
            {finding.port ? `:${finding.port}` : ''}
          </span>
          <span>Detected by {finding.scanner ? SCANNER_LABEL[finding.scanner] : finding.sources.join(', ') || 'scanner'}</span>
          <span className="flex items-center gap-1.5">
            CVSS <CvssChip score={finding.cvss_score} source={finding.cvss_source} aiScore={finding.ai_cvss_score} />
          </span>
          <span>Priority {priority.score.toFixed(1)}</span>
        </p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
