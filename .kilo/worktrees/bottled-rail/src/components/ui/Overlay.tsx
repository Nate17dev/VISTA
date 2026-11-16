import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { X, AlertTriangle, ShieldAlert } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button, IconButton } from './Button';

function useDismiss(open: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md', icon }: ModalProps): JSX.Element | null {
  useDismiss(open, onClose);
  if (!open) return null;

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6">
      <div className="absolute inset-0 animate-fade-in bg-canvas-deep/80 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cn('panel relative w-full animate-scale-in overflow-hidden shadow-lift', widths[size])}
      >
        <div className="flex items-start gap-3 border-b border-hairline/50 px-5 py-4">
          {icon ? <div className="mt-0.5 shrink-0">{icon}</div> : null}
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
            {description ? <p className="mt-1 text-xs leading-relaxed text-ink-muted">{description}</p> : null}
          </div>
          <IconButton label="Close" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </IconButton>
        </div>
        {children ? <div className="max-h-[60vh] overflow-y-auto px-5 py-4">{children}</div> : null}
        {footer ? (
          <div className="flex items-center justify-end gap-2 border-t border-hairline/50 bg-canvas-deep/40 px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  width?: string;
  label: string;
}

export function Drawer({ open, onClose, children, width = 'max-w-[840px]', label }: DrawerProps): JSX.Element | null {
  useDismiss(open, onClose);
  const ref = useRef<HTMLDivElement>(null);
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex justify-end" aria-label={label}>
      <div className="absolute inset-0 animate-fade-in bg-canvas-deep/75 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative flex h-full w-full animate-slide-left flex-col border-l border-hairline/60 bg-surface-1/95 shadow-lift backdrop-blur-2xl',
          width,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  body: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  /** Requires the operator to type this exact string before confirming. */
  typeToConfirm?: string;
  checklist?: string[];
  loading?: boolean;
  typed?: string;
  onTypedChange?: (value: string) => void;
}

/**
 * The single confirmation surface for anything consequential.
 * Nothing destructive in VISTA is ever one accidental click away — the
 * confirm control stays disabled until the operator has actually read it.
 */
export function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title,
  body,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  typeToConfirm,
  checklist,
  loading,
  typed = '',
  onTypedChange,
}: ConfirmDialogProps): JSX.Element | null {
  const ready = !typeToConfirm || typed.trim() === typeToConfirm;

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      icon={
        tone === 'danger' ? (
          <ShieldAlert className="h-5 w-5 text-sev-critical" />
        ) : (
          <AlertTriangle className="h-5 w-5 text-sev-medium" />
        )
      }
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} disabled={!ready} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-[13px] leading-relaxed text-ink-muted">
        <div>{body}</div>
        {checklist?.length ? (
          <ul className="panel-inset space-y-2 px-3 py-2.5">
            {checklist.map((item) => (
              <li key={item} className="flex gap-2 text-xs text-ink-muted">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                {item}
              </li>
            ))}
          </ul>
        ) : null}
        {typeToConfirm ? (
          <div className="space-y-1.5">
            <p className="text-xs text-ink-faint">
              Type <span className="mono rounded bg-white/[0.06] px-1 text-ink">{typeToConfirm}</span> to continue.
            </p>
            <input
              autoFocus
              value={typed}
              data-cursor="text"
              onChange={(e) => onTypedChange?.(e.target.value)}
              className="mono h-9 w-full rounded-md border border-hairline/70 bg-canvas-deep/60 px-3 text-[13px] text-ink focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/25"
              placeholder={typeToConfirm}
            />
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
