import { cn, SEVERITY_HEX, SEVERITY_LABEL } from '@/lib/format';
import type { Severity } from '@/lib/types';

/* A severity marker with its own shape as well as its colour, so severities
 * read apart at a glance (and without colour vision):
 * critical ◆ diamond · high ▲ triangle · medium ● disc · low ○ ring
 * info ▢ rounded square · unclassified ◌ dashed ring. */
export function SeverityMark({ severity, size = 10, className }: { severity: Severity; size?: number; className?: string }): JSX.Element {
  const s = severity in SEVERITY_HEX ? severity : 'unclassified';
  const c = SEVERITY_HEX[s];
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" className={cn('shrink-0 overflow-visible', className)} aria-hidden>
      <title>{SEVERITY_LABEL[s]}</title>
      {s === 'critical' && (
        <>
          <rect x="1.6" y="1.6" width="6.8" height="6.8" rx="1.3" transform="rotate(45 5 5)" fill={c} fillOpacity="0.22" />
          <rect x="2.9" y="2.9" width="4.2" height="4.2" rx="0.8" transform="rotate(45 5 5)" fill={c} />
        </>
      )}
      {s === 'high' && <path d="M5 1.2 L9.1 8.4 Q9.3 8.9 8.7 8.9 H1.3 Q0.7 8.9 0.9 8.4 Z" fill={c} />}
      {s === 'medium' && (
        <>
          <circle cx="5" cy="5" r="4.6" fill={c} fillOpacity="0.2" />
          <circle cx="5" cy="5" r="2.8" fill={c} />
        </>
      )}
      {s === 'low' && <circle cx="5" cy="5" r="3.4" fill="none" stroke={c} strokeWidth="2" />}
      {s === 'info' && <rect x="1.6" y="1.6" width="6.8" height="6.8" rx="2" fill="none" stroke={c} strokeWidth="1.6" />}
      {s === 'unclassified' && <circle cx="5" cy="5" r="3.6" fill="none" stroke={c} strokeWidth="1.4" strokeDasharray="1.6 1.6" />}
    </svg>
  );
}
