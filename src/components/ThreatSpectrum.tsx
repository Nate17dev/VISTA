import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SEVERITY_HEX, SEVERITY_LABEL, tint } from '@/lib/format';
import type { Severity } from '@/lib/types';
import { SeverityMark } from '@/ui/SeverityMark';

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
      <div className="relative" role="img" aria-label={`Open findings by severity: ${summary}`}>
        <div className="relative flex h-4 gap-[3px] overflow-hidden rounded-full bg-ink/[0.06] p-[3px]">
          {total === 0 ? (
            <div className="h-full w-full" />
          ) : (
            items.map(
              (i, k) =>
                i.count > 0 && (
                  <motion.div
                    key={i.severity}
                    className="group/seg relative h-full min-w-[6px] rounded-full"
                    style={{ background: SEVERITY_HEX[i.severity], boxShadow: `0 0 12px ${tint(SEVERITY_HEX[i.severity], 0.35)}` }}
                    initial={{ flexGrow: 0, opacity: 0 }}
                    animate={{ flexGrow: i.count, opacity: 1 }}
                    whileHover={{ scaleY: 1.35 }}
                    transition={{ duration: 0.8, delay: k * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    title={`${i.count} ${SEVERITY_LABEL[i.severity].toLowerCase()} · ${Math.round((i.count / total) * 100)}%`}
                  >
                    {/* a glossy highlight along the top */}
                    <span className="absolute inset-x-1 top-[1px] h-[35%] rounded-full bg-white/35" aria-hidden />
                  </motion.div>
                ),
            )
          )}
          {/* a light sweeping across the bar */}
          {total > 0 && <span className="spectrum-shine pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden />}
        </div>
        {/* the share of each severity under its segment */}
        {total > 0 && (
          <div className="mt-1.5 flex gap-[3px] px-[3px]" aria-hidden>
            {items.map(
              (i) =>
                i.count > 0 && (
                  <span key={i.severity} className="min-w-[6px] truncate font-mono text-[9.5px] text-ink-faint" style={{ flexGrow: i.count, flexBasis: 0 }}>
                    {Math.round((i.count / total) * 100)}%
                  </span>
                ),
            )}
          </div>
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
              <SeverityMark severity={i.severity} size={10} />
              <span className="font-display text-xl font-semibold leading-none tabular text-ink group-hover:text-accent-soft">{loading ? '—' : i.count}</span>
              <span className="label text-ink-faint group-hover:text-ink-muted">{SEVERITY_LABEL[i.severity]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
