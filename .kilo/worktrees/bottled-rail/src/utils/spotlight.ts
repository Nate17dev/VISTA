/**
 * Spotlight rims for glass panels.
 *
 * One passive pointer listener for the whole app. It finds the panel under
 * the pointer, writes the pointer position into that panel's --mx/--my, and
 * marks it `data-lit`; CSS draws the lit rim. At most one write per frame,
 * and only the panel under the pointer is touched - no React state involved.
 */
const SELECTOR = '.panel';

export function installSpotlight(root: Document = document): () => void {
  let lit: HTMLElement | null = null;
  let frame = 0;
  let x = 0;
  let y = 0;
  let target: EventTarget | null = null;

  const paint = (): void => {
    frame = 0;
    const panel = target instanceof Element ? (target.closest(SELECTOR) as HTMLElement | null) : null;
    if (panel !== lit) {
      lit?.removeAttribute('data-lit');
      lit = panel;
      lit?.setAttribute('data-lit', '');
    }
    if (!lit) return;
    const rect = lit.getBoundingClientRect();
    lit.style.setProperty('--mx', `${x - rect.left}px`);
    lit.style.setProperty('--my', `${y - rect.top}px`);
    // -1..1 across the panel, for surfaces that tilt toward the pointer.
    lit.style.setProperty('--rx', (((x - rect.left) / rect.width) * 2 - 1).toFixed(3));
    lit.style.setProperty('--ry', (((y - rect.top) / rect.height) * 2 - 1).toFixed(3));
  };

  const onMove = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX;
    y = e.clientY;
    target = e.target;
    if (!frame) frame = requestAnimationFrame(paint);
  };

  const onLeave = (): void => {
    lit?.removeAttribute('data-lit');
    lit = null;
  };

  root.addEventListener('pointermove', onMove, { passive: true });
  root.documentElement.addEventListener('pointerleave', onLeave);
  return () => {
    root.removeEventListener('pointermove', onMove);
    root.documentElement.removeEventListener('pointerleave', onLeave);
    if (frame) cancelAnimationFrame(frame);
    onLeave();
  };
}
