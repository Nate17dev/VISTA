/**
 * The living background.
 *
 * Three blurred light sources drifting on very long cycles (40–70s) behind
 * everything else. Pure CSS — no canvas, no JavaScript, no per-frame cost —
 * and low enough in contrast that it never competes with content. It reads as
 * atmosphere rather than as an animation you can catch moving.
 *
 * `data-motion="reduced"` and `prefers-reduced-motion` both freeze it in place;
 * the light sources stay, they simply stop drifting.
 */
export function AmbientField(): JSX.Element {
  return (
    <div className="vista-ambient pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <span className="vista-ambient-orb vista-ambient-orb--a" />
      <span className="vista-ambient-orb vista-ambient-orb--b" />
      <span className="vista-ambient-orb vista-ambient-orb--c" />
      <span className="vista-ambient-scan" />
    </div>
  );
}
