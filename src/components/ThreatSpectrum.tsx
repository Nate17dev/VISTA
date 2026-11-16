import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SEVERITY_HEX, SEVERITY_LABEL } from '@/lib/format';
import type { Severity } from '@/lib/types';

const SPECTRUM: Severity[] = ['critical', 'high', 'medium', 'low'];

/**
 * Open findings by severity as one continuous bar plus an inline stat row -
 * not four equal-weight boxes. Each segment and label links to the filtered
 * register, exactly like the SeverityCard grid it replaces.
 */
export function ThreatSpectrum({
  counts,
  total,
  loading,
}: {
  counts: Record<Severity, number>;
  total: number;
  loading?: boolean;
}): JSX.Element {
  const items = SPECTRUM.map((severity) => ({ severity, count: counts[severity] ?? 0 }));
  const summary = total ? items.filter((i) => i.count > 0).map((i) => `${i.count} ${SEVERITY_LABEL[i.severity].toLowerCase()}`).join(', ') : 'none open';

  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-elevated" role="img" aria-label={`Open findings by severity: ${summary}`}>
        {total === 0 ? (
          <div className="h-full w-full" />
        ) : (
          items.map(
            (i) =>
              i.count > 0 && (
                <motion.div
                  key={i.severity}
                  className="h-full"
                  style={{ background: SEVERITY_HEX[i.severity] }}
                  initial={{ flexGrow: 0 }}
                  animate={{ flexGrow: i.count }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
              ),
          )
        )}
      </div>
      <ul className="mt-4 flex flex-wrap items-baseline gap-x-7 gap-y-2.5">
        {items.map((i) => (
          <li key={i.severity}>
            <Link
              to={`/vulnerabilities?severity=${i.severity}`}
              className="group flex items-baseline gap-2"
              aria-label={`${i.count} open ${SEVERITY_LABEL[i.severity].toLowerCase()} findings`}
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: SEVERITY_HEX[i.severity], boxShadow: i.count ? `0 0 8px ${SEVERITY_HEX[i.severity]}` : undefined }} aria-hidden />
              <span className="font-display text-xl font-semibold leading-none tabular text-ink group-hover:text-accent-soft">{loading ? '—' : i.count}</span>
              <span className="label text-ink-faint group-hover:text-ink-muted">{SEVERITY_LABEL[i.severity]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
