/**
 * One global pointer reading, shared by the cursor layer and the reactive
 * grid canvas. A single passive listener, a plain mutable object, and no
 * React state — nothing here can trigger a re-render on mouse move.
 */
export interface PointerState {
  x: number;
  y: number;
  /** Set once the pointer has actually moved; avoids a flash at (0,0). */
  seen: boolean;
  /** False for touch/pen so the desktop affordances stay out of the way. */
  fine: boolean;
  down: boolean;
}

export const pointer: PointerState = { x: -9999, y: -9999, seen: false, fine: true, down: false };

let installed = false;

export function installPointerTracker(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  const move = (e: PointerEvent): void => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.seen = true;
    pointer.fine = e.pointerType === 'mouse';
  };
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener(
    'pointerdown',
    (e) => {
      move(e);
      pointer.down = true;
    },
    { passive: true },
  );
  window.addEventListener(
    'pointerup',
    () => {
      pointer.down = false;
    },
    { passive: true },
  );
  window.addEventListener(
    'pointerleave',
    () => {
      pointer.seen = false;
      pointer.x = -9999;
      pointer.y = -9999;
    },
    { passive: true },
  );
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const hasFinePointer = (): boolean => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
