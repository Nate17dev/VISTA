import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/format';
import { Skeleton } from './Feedback';
import { TopBarActions } from './TopBarSlot';

/**
 * Page title and one-line subtitle. `actions` render in the top bar beside
 * search (as in the reference design); `aside` holds the small chips on the
 * right of the title row.
 */
export function PageHeader({
  title,
  description,
  actions,
  aside,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Kept for callers; the reference design shows no icon tile or eyebrow. */
  icon?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
  aside?: ReactNode;
}): JSX.Element {
  return (
    <header className="mb-[12px] flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-[20px] font-semibold leading-[20px] tracking-[-0.005em] text-ink">{title}</h1>
        {description && <p className="mt-[4px] text-[11px] leading-[16px] text-ink-muted">{description}</p>}
      </div>
      {aside && <div className="mb-[1px] flex flex-wrap items-center gap-[6px]">{aside}</div>}
      {actions && (
        <TopBarActions>
          <div className="flex items-center gap-2">{actions}</div>
        </TopBarActions>
      )}
    </header>
  );
}

/** A small outlined chip beside a page title: `active` is the cyan selected state. */
export function HeaderChip({ active, children, onClick, title }: { active?: boolean; children: ReactNode; onClick?: () => void; title?: string }): JSX.Element {
  const className = cn(
    'inline-flex h-[21px] items-center gap-1.5 rounded-[4px] border px-[8px] text-[10.5px] transition-colors',
    active ? 'border-accent/60 bg-accent/[0.08] text-accent' : 'border-line-strong bg-panel/60 text-ink-muted hover:text-ink',
  );
  return onClick ? (
    <button type="button" onClick={onClick} aria-pressed={active} className={className} title={title}>
      {children}
    </button>
  ) : (
    <span className={className} title={title}>
      {children}
    </span>
  );
}

const TONE = {
  default: 'text-ink',
  accent: 'text-accent',
  ok: 'text-ok',
  warn: 'text-warn',
  bad: 'text-bad',
  ai: 'text-ai-soft',
  critical: 'text-sev-critical',
  high: 'text-sev-high',
  medium: 'text-sev-medium',
  low: 'text-sev-low',
} as const;

export type StatTone = keyof typeof TONE;

export function Stat({
  label,
  value,
  sub,
  icon,
  tone = 'default',
  loading,
  index = 0,
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  tone?: StatTone;
  loading?: boolean;
  index?: number;
  className?: string;
}): JSX.Element {
  return (
    <motion.div
      className={cn('card relative overflow-hidden p-4', className)}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        {icon && <span className="text-ink-faint">{icon}</span>}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-7 w-20" />
      ) : (
        <div className={cn('mt-2 font-display text-[26px] font-semibold leading-none tracking-tight tabular', TONE[tone])}>{value}</div>
      )}
      {sub && <div className="mt-2 text-xs text-ink-faint">{sub}</div>}
    </motion.div>
  );
}

export function Tabs<T extends string>({
  value,
  onChange,
  tabs,
  label = 'Sections',
}: {
  value: T;
  onChange: (v: T) => void;
  tabs: { value: T; label: ReactNode; count?: number }[];
  label?: string;
}): JSX.Element {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none]">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            'relative -mb-px flex h-10 shrink-0 items-center gap-2 px-3 text-[13px] font-medium transition-colors',
            value === t.value ? 'text-ink' : 'text-ink-faint hover:text-ink-muted',
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="rounded-full bg-raised px-1.5 text-2xs text-ink-muted tabular">{t.count}</span>}
          <span
            className={cn(
              'absolute inset-x-2 -bottom-px h-0.5 origin-center rounded-full bg-accent transition-transform duration-200',
              value === t.value ? 'scale-x-100' : 'scale-x-0',
            )}
          />
        </button>
      ))}
    </div>
  );
}

/** A key/value row for detail panels. */
export function Detail({ label, children }: { label: string; children: ReactNode }): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-[13px]">
      <dt className="shrink-0 text-ink-faint">{label}</dt>
      <dd className="min-w-0 break-words text-right text-ink">{children}</dd>
    </div>
  );
}

export function Prose({ label, children, className }: { label: string; children: ReactNode; className?: string }): JSX.Element {
  return (
    <section className={className}>
      <h3 className="label mb-1.5">{label}</h3>
      <div className="max-w-[72ch] whitespace-pre-line text-[13px] leading-relaxed text-ink-muted">{children}</div>
    </section>
  );
}

export function CodeBlock({ children, label, copy = true }: { children: string; label?: string; copy?: boolean }): JSX.Element {
  const [copied, setCopied] = useState(false);
  const doCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable - the text is still selectable */
    }
  };
  return (
    <div className="group relative overflow-hidden rounded-lg border border-line-strong bg-canvas">
      {label && <div className="border-b border-line px-3 py-1.5 font-mono text-2xs text-ink-faint">{label}</div>}
      {copy && (
        <button
          onClick={() => void doCopy()}
          className="absolute right-1.5 top-1.5 rounded-md border border-line-strong bg-panel/90 p-1 text-ink-faint opacity-0 transition-opacity hover:text-ink focus:opacity-100 group-hover:opacity-100"
          aria-label={copied ? 'Copied' : 'Copy to clipboard'}
          title={copied ? 'Copied' : 'Copy'}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-ok" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      )}
      <pre className="max-h-[420px] overflow-auto p-3 font-mono text-xs leading-relaxed text-ink-muted">
        <code>{children}</code>
      </pre>
    </div>
  );
}

/** A section label with an optional trailing line, for grouping inside cards. */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }): JSX.Element {
  return (
    <div className={cn('mb-2 flex items-center gap-3', className)}>
      <h3 className="label shrink-0">{children}</h3>
      <span className="h-px flex-1 bg-line" aria-hidden />
    </div>
  );
}
