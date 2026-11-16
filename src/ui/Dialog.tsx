import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { cn } from '@/lib/format';
import { Button } from './Button';

const FOCUSABLE = 'a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 'max-w-lg',
  tone = 'default',
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  width?: string;
  tone?: 'default' | 'danger' | 'ai';
}): JSX.Element {
  const titleId = useId();
  const descriptionId = useId();
  const panel = useRef<HTMLDivElement>(null);
  // Callers pass onClose inline; a ref keeps the effect from re-running
  // (and stealing focus) on every render.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        closeRef.current();
        return;
      }
      // Keep keyboard focus inside the dialog while it is open.
      if (e.key !== 'Tab' || !panel.current) return;
      const focusable = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!panel.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    // Focus the first control inside the dialog.
    window.setTimeout(() => panel.current?.querySelector<HTMLElement>('input, textarea, select, button:not([data-close])')?.focus(), 30);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-modal flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div className="absolute inset-0 bg-canvas/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            className={cn(
              'relative w-full overflow-hidden rounded-2xl border bg-panel shadow-pop',
              width,
              tone === 'danger' ? 'border-bad/30' : tone === 'ai' ? 'border-ai/30' : 'border-line-strong',
            )}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <h2 id={titleId} className="text-[15px] font-semibold text-ink">
                  {title}
                </h2>
                {description && (
                  <p id={descriptionId} className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {description}
                  </p>
                )}
              </div>
              <button data-close className="rounded-md p-1 text-ink-faint hover:bg-raised hover:text-ink" onClick={onClose} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            {children && <div className="max-h-[65vh] overflow-y-auto px-5 py-4">{children}</div>}
            {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-canvas/40 px-5 py-3">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/**
 * A confirmation that has to be meant. With `requireText`, the confirm button
 * stays disabled until the operator types that word - used for actions whose
 * consequences reach beyond VISTA.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
  tone = 'default',
  requireText,
  loading,
  children,
  blocked,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  tone?: 'default' | 'danger' | 'ai';
  requireText?: string;
  loading?: boolean;
  children?: ReactNode;
  /** An extra condition the confirm button waits for (e.g. an acknowledgement). */
  blocked?: boolean;
}): JSX.Element {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (open) setTyped('');
  }, [open]);
  const ready = !blocked && (!requireText || typed.trim().toLowerCase() === requireText.toLowerCase());

  return (
    <Modal
      open={open}
      onClose={loading ? () => undefined : onClose}
      title={title}
      tone={tone}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} disabled={!ready} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {tone === 'danger' && (
          <div className="flex items-center gap-2 text-xs font-medium text-bad">
            <AlertTriangle className="h-4 w-4" /> This cannot be undone from VISTA.
          </div>
        )}
        <div className="text-[13px] leading-relaxed text-ink-muted">{body}</div>
        {children}
        {requireText && (
          <label className="block">
            <span className="text-xs text-ink-muted">
              Type <span className="font-mono font-semibold text-ink">{requireText}</span> to confirm
            </span>
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && ready && !loading && onConfirm()}
              aria-label={`Type ${requireText} to confirm`}
              className="mt-1.5 h-9 w-full rounded-lg border border-line-strong bg-canvas px-3 font-mono text-[13px] text-ink outline-none focus:border-accent/50"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        )}
      </div>
    </Modal>
  );
}
