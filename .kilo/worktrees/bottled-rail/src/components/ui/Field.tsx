import { forwardRef } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

const BASE =
  'w-full rounded-md border border-hairline/70 bg-canvas-deep/60 px-3 text-[13px] text-ink placeholder:text-ink-dim transition-colors duration-150 focus:border-accent/60 focus:bg-canvas-deep/80 focus:outline-none focus:ring-1 focus:ring-accent/25 disabled:cursor-not-allowed disabled:opacity-55';

export interface FieldProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  children: ReactNode;
  className?: string;
  htmlFor?: string;
}

export function Field({ label, hint, error, required, children, className, htmlFor }: FieldProps): JSX.Element {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label ? (
        <label htmlFor={htmlFor} className="flex items-center gap-1 text-xs font-medium text-ink-muted">
          {label}
          {required ? <span className="text-accent">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="text-xs text-sev-critical">{error}</p>
      ) : hint ? (
        <p className="text-xs leading-relaxed text-ink-faint">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input(
  { className, invalid, ...rest },
  ref,
) {
  return (
    <input ref={ref} data-cursor="text" className={cn(BASE, 'h-9', invalid && 'border-sev-critical/60', className)} {...rest} />
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, ...rest },
  ref,
) {
  return <textarea ref={ref} data-cursor="text" className={cn(BASE, 'py-2 leading-relaxed', className)} {...rest} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, children, ...rest },
  ref,
) {
  return (
    <div className="relative">
      <select ref={ref} className={cn(BASE, 'h-9 appearance-none pr-8', className)} {...rest}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
    </div>
  );
});

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
}): JSX.Element {
  return (
    <label
      data-cursor={disabled ? 'disabled' : 'action'}
      className={cn(
        'group flex cursor-pointer items-start gap-2.5 select-none',
        disabled && 'cursor-not-allowed opacity-55',
        className,
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all duration-150',
          checked
            ? 'border-accent bg-accent text-canvas-deep'
            : 'border-hairline-strong/70 bg-canvas-deep/60 group-hover:border-accent/50',
        )}
      >
        {checked ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
      </span>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="min-w-0">
        <span className="block text-[13px] leading-snug text-ink">{label}</span>
        {description ? <span className="mt-0.5 block text-xs leading-relaxed text-ink-faint">{description}</span> : null}
      </span>
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  /** Required when `label` is an element rather than a string, so the
   *  control still has a name for assistive technology. */
  ariaLabel?: string;
}): JSX.Element {
  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      data-cursor={disabled ? 'disabled' : 'action'}
      className={cn(
        'relative h-5 w-9 shrink-0 rounded-full border transition-colors duration-200',
        checked ? 'border-accent/60 bg-accent/30' : 'border-hairline/70 bg-canvas-deep/70',
        disabled && 'cursor-not-allowed opacity-55',
      )}
    >
      <span
        className={cn(
          'absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-all duration-200 ease-swift',
          checked ? 'left-[18px] bg-accent shadow-[0_0_8px_1px_rgb(34_211_238/0.5)]' : 'left-[3px] bg-ink-dim',
        )}
      />
    </button>
  );

  if (!label) return control;

  return (
    <div className="flex items-start justify-between gap-6">
      <div className="min-w-0">
        <p className="text-[13px] text-ink">{label}</p>
        {description ? <p className="mt-0.5 text-xs leading-relaxed text-ink-faint">{description}</p> : null}
      </div>
      {control}
    </div>
  );
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  size = 'md',
  className,
}: {
  value: T;
  onChange: (next: T) => void;
  options: { value: T; label: ReactNode; icon?: ReactNode }[];
  size?: 'sm' | 'md';
  className?: string;
}): JSX.Element {
  return (
    <div className={cn('inline-flex rounded-md border border-hairline/60 bg-canvas-deep/50 p-0.5', className)} role="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            data-cursor="action"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[5px] font-medium transition-all duration-150',
              size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
              active ? 'bg-surface-3/90 text-ink shadow-inset' : 'text-ink-faint hover:text-ink-muted',
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
