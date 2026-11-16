import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cn, SEVERITY_HEX, SEVERITY_LABEL } from '@/lib/format';
import type { Severity } from '@/lib/types';

/** One severity's open count, linking to the filtered register. */
export function SeverityCard({ severity, count, total, loading, index = 0 }: { severity: Severity; count: number; total: number; loading?: boolean; index?: number }): JSX.Element {
  const share = total ? count / total : 0;
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.35 }}>
      <Link
        to={`/vulnerabilities?severity=${severity}`}
        className="card group relative block overflow-hidden p-4 transition-colors hover:border-line-strong"
        aria-label={`${count} open ${SEVERITY_LABEL[severity].toLowerCase()} findings`}
      >
        <span className="absolute inset-y-0 left-0 w-0.5" style={{ background: SEVERITY_HEX[severity] }} aria-hidden />
        <div className="flex items-center justify-between">
          <span className="label">{SEVERITY_LABEL[severity]}</span>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: SEVERITY_HEX[severity], boxShadow: count ? `0 0 8px ${SEVERITY_HEX[severity]}` : undefined }} aria-hidden />
        </div>
        <p className={cn('mt-2 font-display text-[30px] font-semibold leading-none tracking-tight tabular', count ? 'text-ink' : 'text-ink-faint')}>{loading ? '—' : count}</p>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-elevated">
          <motion.div className="h-full rounded-full" style={{ background: SEVERITY_HEX[severity] }} initial={{ width: 0 }} animate={{ width: `${share * 100}%` }} transition={{ duration: 0.8, delay: 0.1 + index * 0.05 }} />
        </div>
        <p className="mt-1.5 text-2xs text-ink-faint">{total ? `${Math.round(share * 100)}% of open` : 'None open'}</p>
      </Link>
    </motion.div>
  );
}
