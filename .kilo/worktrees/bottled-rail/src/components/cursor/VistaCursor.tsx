import { useEffect, useRef } from 'react';
import { pointer, installPointerTracker, hasFinePointer, prefersReducedMotion } from '@/utils/pointer';

type CursorState = 'default' | 'action' | 'target' | 'text' | 'disabled';

interface Props {
  enabled: boolean;
}

/**
 * The VISTA pointer.
 *
 * A small centre point with a tracking ring and one trailing echo. It reads
 * `data-cursor` on whatever is under the pointer to decide its state, so any
 * component can opt into a behaviour without this file knowing about it:
 *
 *   data-cursor="action"    a control — the ring closes in
 *   data-cursor="target"    an analysable surface — reticle brackets appear
 *   data-cursor="text"      a text field — the ring becomes a caret
 *   data-cursor="disabled"  inert — the accent drains out
 *
 * Everything below runs on one requestAnimationFrame loop writing transforms
 * and nothing else. No React state is touched while the pointer moves.
 */
export function VistaCursor({ enabled }: Props): JSX.Element | null {
  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const railHRef = useRef<HTMLElement>(null);
  const railVRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!enabled) return;
    installPointerTracker();

    const layer = layerRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const trail = trailRef.current;
    if (!layer || !dot || !ring || !trail) return;

    const root = document.documentElement;
    root.dataset.vistaCursor = 'on';

    const reduced = prefersReducedMotion();
    let ringX = pointer.x;
    let ringY = pointer.y;
    let trailX = pointer.x;
    let trailY = pointer.y;
    let frame = 0;
    let state: CursorState = 'default';
    let dragging = false;
    let downAt: { x: number; y: number } | null = null;

    const resolveState = (target: EventTarget | null): CursorState => {
      if (!(target instanceof Element)) return 'default';
      const tagged = target.closest<HTMLElement>('[data-cursor]');
      if (tagged) {
        const value = tagged.dataset.cursor as CursorState | undefined;
        if (value === 'action' || value === 'target' || value === 'text' || value === 'disabled') return value;
      }
      const control = target.closest<HTMLElement>(
        'button, a[href], [role="button"], [role="tab"], [role="menuitem"], summary, label[for], select',
      );
      if (control) {
        const disabled = control.hasAttribute('disabled') || control.getAttribute('aria-disabled') === 'true';
        return disabled ? 'disabled' : 'action';
      }
      if (target.closest('input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]')) return 'text';
      return 'default';
    };

    const applyState = (next: CursorState): void => {
      if (next === state) return;
      state = next;
      layer.dataset.state = next;
    };

    const onOver = (e: PointerEvent): void => applyState(resolveState(e.target));

    const onDown = (e: PointerEvent): void => {
      layer.dataset.pressed = 'true';
      downAt = { x: e.clientX, y: e.clientY };
      if (reduced) return;
      const pulse = document.createElement('div');
      pulse.className = 'vista-cursor-pulse';
      pulse.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      pulse.addEventListener('animationend', () => pulse.remove(), { once: true });
      layer.appendChild(pulse);
    };

    const onUp = (): void => {
      layer.dataset.pressed = 'false';
      layer.dataset.dragging = 'false';
      dragging = false;
      downAt = null;
    };

    const onMove = (e: PointerEvent): void => {
      if (downAt && !dragging) {
        const dist = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
        if (dist > 6) {
          dragging = true;
          layer.dataset.dragging = 'true';
        }
      }
    };

    const onLeave = (): void => {
      layer.style.opacity = '0';
    };
    const onEnter = (): void => {
      layer.style.opacity = '1';
    };

    window.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('pointerenter', onEnter);

    const tick = (): void => {
      frame = requestAnimationFrame(tick);
      const { x, y } = pointer;
      if (!pointer.seen) return;

      // The dot is exact; the ring and trail ease toward it. Two different
      // rates is what makes the pointer read as instrument rather than lag.
      const ringEase = reduced ? 1 : 0.34;
      const trailEase = reduced ? 1 : 0.14;
      ringX += (x - ringX) * ringEase;
      ringY += (y - ringY) * ringEase;
      trailX += (x - trailX) * trailEase;
      trailY += (y - trailY) * trailEase;

      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      trail.style.transform = `translate3d(${trailX}px, ${trailY}px, 0)`;
      if (reticleRef.current) reticleRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      if (dragging) {
        if (railHRef.current) railHRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
        if (railVRef.current) railVRef.current.style.transform = `translate3d(${x}px, 0, 0)`;
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('pointerenter', onEnter);
      delete root.dataset.vistaCursor;
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={layerRef}
      className="vista-cursor-layer"
      data-state="default"
      data-pressed="false"
      data-dragging="false"
      aria-hidden="true"
    >
      <div className="vista-cursor-drag">
        <i ref={railHRef} className="h" />
        <i ref={railVRef} className="v" />
      </div>
      <div ref={trailRef} className="vista-cursor-trail" />
      <div ref={ringRef} className="vista-cursor-ring" />
      <div ref={reticleRef} className="vista-cursor-reticle">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div ref={dotRef} className="vista-cursor-dot" />
    </div>
  );
}

/** True when the custom pointer should run at all. */
export const cursorSupported = (): boolean => hasFinePointer();
