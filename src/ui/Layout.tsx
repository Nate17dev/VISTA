import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CountUp, WordReveal } from './TextFx';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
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
  // once the title scrolls away, a slim bar keeps the page name and its chips in reach
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = titleRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setStuck(!e!.isIntersecting && e!.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <>
    <div className="pointer-events-none sticky top-0 z-30 h-0" aria-hidden={!stuck}>
      <div
        className={cn(
          'absolute inset-x-0 top-2 flex min-w-0 items-center justify-between gap-3 overflow-hidden rounded-xl border border-line bg-panel/80 px-4 py-2 shadow-pop backdrop-blur-xl transition-all duration-300',
          stuck ? 'pointer-events-auto translate-y-0 opacity-100' : '-translate-y-3 opacity-0',
        )}
      >
        <span className="min-w-0 truncate font-display text-[14px] font-semibold text-ink">{title}</span>
        {aside && <div className="hidden min-w-0 items-center gap-[6px] overflow-hidden md:flex">{aside}</div>}
      </div>
    </div>
    <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0" ref={titleRef}>
        <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.025em] text-ink">{typeof title === 'string' ? <WordReveal text={title} /> : title}</h1>
        {description && <p className="mt-1.5 max-w-[80ch] text-[13px] leading-[19px] text-ink-muted">{description}</p>}
      </div>
      {aside && <div className="mb-[1px] flex flex-wrap items-center gap-[6px]">{aside}</div>}
      {actions && (
        <TopBarActions>
          <div className="flex items-center gap-2">{actions}</div>
        </TopBarActions>
      )}
    </header>
    </>
  );
}

/** A small outlined chip beside a page title: `active` is the cyan selected state. */
export function HeaderChip({ active, children, onClick, title }: { active?: boolean; children: ReactNode; onClick?: () => void; title?: string }): JSX.Element {
  const className = cn(
    'inline-flex h-[30px] items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] transition-colors duration-200',
    active ? 'border-transparent bg-ink font-medium text-canvas' : 'border-line-strong bg-panel text-ink-muted hover:text-ink',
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
  // a gentle 3D tilt toward the cursor
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [5, -5]), { stiffness: 220, damping: 18 });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-6, 6]), { stiffness: 220, damping: 18 });
  const numeric = typeof value === 'number' || (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value));
  return (
    <motion.div
      className={cn('card group relative overflow-hidden p-5', className)}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{ delay: index * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* a soft tinted glow in the corner, in the figure's own colour */}
      <span className={cn('pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-current opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.14]', TONE[tone])} aria-hidden />
      <div className="relative flex items-center justify-between">
        <span className="text-[12px] font-medium text-ink-muted">{label}</span>
        {icon && <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg bg-ink/[0.05] transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110', TONE[tone] === 'text-ink' ? 'text-ink-muted' : TONE[tone])}>{icon}</span>}
      </div>
      {loading ? (
        <Skeleton className="mt-4 h-8 w-24" />
      ) : (
        <div className={cn('relative mt-3 font-display text-[32px] font-semibold leading-none tabular', TONE[tone])}>{numeric ? <CountUp value={Number(value)} /> : value}</div>
      )}
      {sub && <div className="relative mt-2.5 text-[12px] text-ink-faint">{sub}</div>}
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
