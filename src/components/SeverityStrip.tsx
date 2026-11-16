import { motion } from 'framer-motion';
import { SEVERITIES, SEVERITY_HEX, SEVERITY_LABEL } from '@/lib/format';
import type { Severity } from '@/lib/types';

/** One horizontal bar, split by severity. Empty when there is nothing open. */
export function SeverityStrip({ counts, height = 6 }: { counts: Record<Severity, number>; height?: number }): JSX.Element {
  const total = SEVERITIES.reduce((n, s) => n + (counts[s] ?? 0), 0);
  const summary = total ? SEVERITIES.filter((s) => counts[s]).map((s) => `${counts[s]} ${SEVERITY_LABEL[s].toLowerCase()}`).join(', ') : 'none';
  return (
    <div className="flex w-full gap-0.5 overflow-hidden rounded-full bg-elevated" style={{ height }} role="img" aria-label={`Severity breakdown: ${summary}`}>
      {total > 0 &&
        SEVERITIES.filter((s) => counts[s]).map((s, i) => (
          <motion.span
            key={s}
            className="h-full"
            style={{ background: SEVERITY_HEX[s] }}
            initial={{ width: 0 }}
            animate={{ width: `${(100 * counts[s]) / total}%` }}
            transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            title={`${SEVERITY_LABEL[s]}: ${counts[s]}`}
          />
        ))}
    </div>
  );
}
