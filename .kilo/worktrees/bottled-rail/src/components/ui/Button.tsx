import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'quiet';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  block?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'vista-sheen bg-gradient-to-b from-accent/95 to-accent-deep text-canvas-deep font-semibold shadow-[0_1px_0_0_rgb(255_255_255/0.25)_inset,0_8px_20px_-10px_rgb(34_211_238/0.7)] hover:from-accent hover:to-accent-deep/90 active:translate-y-px disabled:from-accent/40 disabled:to-accent/30',
  secondary:
    'border border-hairline/70 bg-surface-2/70 text-ink hover:border-hairline-strong/70 hover:bg-surface-3/70 active:translate-y-px',
  ghost: 'text-ink-muted hover:bg-white/[0.06] hover:text-ink',
  danger:
    'border border-sev-critical/40 bg-sev-critical/10 text-sev-critical hover:bg-sev-critical/20 hover:border-sev-critical/60 active:translate-y-px',
  quiet: 'border border-hairline/50 bg-transparent text-ink-muted hover:bg-white/[0.05] hover:text-ink',
};

const SIZES: Record<Size, string> = {
  sm: 'h-7 gap-1.5 rounded-md px-2.5 text-xs',
  md: 'h-9 gap-2 rounded-md px-3.5 text-[13px]',
  lg: 'h-11 gap-2 rounded-lg px-5 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', loading, icon, iconRight, block, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      data-cursor={disabled || loading ? 'disabled' : 'action'}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-all duration-150 ease-precise',
        'disabled:cursor-not-allowed disabled:opacity-55',
        VARIANTS[variant],
        SIZES[size],
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : icon}
      {children}
      {iconRight}
    </button>
  );
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: Size;
  variant?: Variant;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, size = 'md', variant = 'ghost', className, children, disabled, ...rest },
  ref,
) {
  const dims = size === 'sm' ? 'h-7 w-7 rounded-md' : size === 'lg' ? 'h-11 w-11 rounded-lg' : 'h-9 w-9 rounded-md';
  return (
    <button
      ref={ref}
      aria-label={label}
      title={label}
      disabled={disabled}
      data-cursor={disabled ? 'disabled' : 'action'}
      className={cn(
        'inline-flex shrink-0 items-center justify-center transition-all duration-150 ease-precise disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        dims,
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});

export interface LinkButtonProps {
  to: string;
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  block?: boolean;
  className?: string;
  children: ReactNode;
  title?: string;
}

/** A router link wearing the button styles — never a <button> around an <a>. */
export function LinkButton({
  to,
  variant = 'secondary',
  size = 'md',
  icon,
  iconRight,
  block,
  className,
  children,
  title,
}: LinkButtonProps): JSX.Element {
  return (
    <Link
      to={to}
      title={title}
      data-cursor="action"
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-all duration-150 ease-precise',
        VARIANTS[variant],
        SIZES[size],
        block && 'w-full',
        className,
      )}
    >
      {icon}
      {children}
      {iconRight}
    </Link>
  );
}
