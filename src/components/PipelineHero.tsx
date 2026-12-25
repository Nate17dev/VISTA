import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BrainCircuit, ListOrdered, Radar, ScanSearch, ShieldCheck, Wrench, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/format';

const STAGES: { label: string; detail: string; icon: LucideIcon }[] = [
  { label: 'Recon', detail: 'nmap maps ports and services', icon: ScanSearch },
  { label: 'Scan', detail: 'Nuclei, Nikto and ZAP probe for known weaknesses', icon: Radar },
  { label: 'Analyze', detail: 'The AI model explains each finding', icon: BrainCircuit },
  { label: 'Prioritize', detail: 'CVSS plus context decides what goes first', icon: ListOrdered },
  { label: 'Remediate', detail: 'A plan a person reviews and approves', icon: Wrench },
  { label: 'Verify', detail: 'A re-scan proves the fix held', icon: ShieldCheck },
];

/**
 * The pipeline, told as a sequence: one stage lights at a time and a pulse
 * of data travels to it. Under reduced motion every stage is simply shown.
 */
export function PipelineHero({ className }: { className?: string }): JSX.Element {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % STAGES.length), 1600);
    return () => window.clearInterval(t);
  }, [reduced]);

  return (
    <ol className={cn('relative grid grid-cols-3 gap-2 sm:grid-cols-6', className)} aria-label="The VISTA pipeline">
      {/* the rail and the travelling pulse (wide layout only) */}
      <span className="pointer-events-none absolute left-[8%] right-[8%] top-[22px] hidden h-px bg-line-strong sm:block" aria-hidden />
      {!reduced && (
        <motion.span
          className="pointer-events-none absolute top-[19px] hidden h-[7px] w-[7px] rounded-full bg-accent shadow-[0_0_14px_3px_rgb(var(--c-accent)/0.7)] sm:block"
          animate={{ left: `${8 + (active / (STAGES.length - 1)) * 84}%` }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          style={{ marginLeft: -3 }}
          aria-hidden
        />
      )}
      {STAGES.map((s, i) => {
        const lit = reduced || i <= active;
        const current = !reduced && i === active;
        const Icon = s.icon;
        return (
          <li key={s.label} className="relative flex flex-col items-center text-center">
            <motion.span
              className={cn(
                'relative z-10 flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur transition-colors duration-500',
                current ? 'border-accent/70 bg-accent/20 text-accent' : lit ? 'border-accent/30 bg-panel text-accent-soft' : 'border-line-strong bg-panel text-ink-faint',
              )}
              animate={current ? { scale: [1, 1.08, 1] } : { scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              {current && <span className="absolute inset-0 animate-ping2 rounded-xl border border-accent/50" aria-hidden />}
              <Icon className="h-5 w-5" aria-hidden />
            </motion.span>
            <span className="mt-2 font-mono text-[9.5px] text-ink-faint">{String(i + 1).padStart(2, '0')}</span>
            <span className={cn('font-mono text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-500', lit ? 'text-ink' : 'text-ink-faint')}>{s.label}</span>
            <span className="mt-1 hidden break-words text-[11px] leading-snug text-ink-faint lg:block">{s.detail}</span>
          </li>
        );
      })}
    </ol>
  );
}
