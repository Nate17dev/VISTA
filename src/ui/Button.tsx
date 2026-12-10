import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/format';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'ai';
type Size = 'sm' | 'md';

const VARIANTS: Record<Variant, string> = {
  primary: 'btn-shine bg-primary font-semibold text-on-primary shadow-glow-primary hover:-translate-y-px hover:bg-primary-soft active:scale-[0.98]',
  secondary: 'border border-line-strong bg-panel text-ink hover:bg-raised active:scale-[0.98]',
  ghost: 'text-ink-muted hover:bg-raised hover:text-ink',
  danger: 'border border-bad/40 bg-bad/10 text-bad hover:bg-bad/20',
  ai: 'border border-ai/40 bg-ai/10 text-ai-soft hover:bg-ai/20 hover:shadow-glow-ai',
};

const SIZES: Record<Size, string> = {
  sm: 'h-[30px] gap-1.5 rounded-full px-3.5 text-[12px]',
  md: 'h-[36px] gap-2 rounded-full px-5 text-[13px]',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', icon, loading, disabled, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium transition-all duration-200',
        'active:translate-y-px active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, active, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors',
        'hover:bg-raised hover:text-ink active:scale-95 disabled:opacity-40',
        active && 'bg-raised text-accent',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});
