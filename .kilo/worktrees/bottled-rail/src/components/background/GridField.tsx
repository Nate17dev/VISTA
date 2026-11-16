import { useEffect, useRef } from 'react';
import { pointer, installPointerTracker, prefersReducedMotion } from '@/utils/pointer';

interface Node {
  x: number;
  y: number;
  /** 0 → dormant, 1 → fully illuminated. Eased every frame. */
  lit: number;
}

const SPACING = 68;
const RADIUS = 168;
const LINK_DISTANCE = 104;

/**
 * The reactive substrate behind the application shell.
 *
 * A sparse network of nodes drawn on a canvas. Nodes near the pointer
 * brighten and briefly link to their neighbours, then ease back down. It is
 * deliberately close to invisible at rest — the point is that the surface
 * acknowledges the pointer, not that it performs.
 *
 * One canvas, one rAF loop, no React state, and the loop idles out entirely
 * once every node has settled.
 */
export function GridField({ className = '' }: { className?: string }): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    installPointerTracker();
    const reduced = prefersReducedMotion();

    let nodes: Node[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let idleFrames = 0;

    const build = (): void => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes = [];
      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          // A deterministic offset keeps the field from reading as graph paper
          // while staying stable across resizes.
          const seed = Math.sin(r * 37.19 + c * 11.73) * 43758.5453;
          const jx = (seed - Math.floor(seed) - 0.5) * SPACING * 0.42;
          const seed2 = Math.sin(c * 29.41 + r * 7.31) * 24634.6345;
          const jy = (seed2 - Math.floor(seed2) - 0.5) * SPACING * 0.42;
          nodes.push({ x: c * SPACING + jx, y: r * SPACING + jy, lit: 0 });
        }
      }
    };

    const draw = (): void => {
      frame = requestAnimationFrame(draw);

      const px = pointer.seen ? pointer.x : -9999;
      const py = pointer.seen ? pointer.y : -9999;
      const rect = canvas.getBoundingClientRect();
      const localX = px - rect.left;
      const localY = py - rect.top;

      let active = 0;
      const ease = reduced ? 1 : 0.12;
      const lit: Node[] = [];

      for (const node of nodes) {
        const dx = node.x - localX;
        const dy = node.y - localY;
        const dist = Math.hypot(dx, dy);
        const target = dist < RADIUS ? 1 - dist / RADIUS : 0;
        node.lit += (target - node.lit) * ease;
        if (node.lit > 0.015) {
          lit.push(node);
          active += 1;
        } else {
          node.lit = 0;
        }
      }

      // Nothing is moving and nothing is lit — stop painting.
      if (active === 0) {
        idleFrames += 1;
        if (idleFrames > 2) {
          ctx.clearRect(0, 0, width, height);
          cancelAnimationFrame(frame);
          frame = 0;
          return;
        }
      } else {
        idleFrames = 0;
      }

      ctx.clearRect(0, 0, width, height);

      // Links between illuminated neighbours. `lit` is small by construction,
      // so the pairwise pass stays cheap.
      ctx.lineWidth = 1;
      for (let i = 0; i < lit.length; i += 1) {
        for (let j = i + 1; j < lit.length; j += 1) {
          const a = lit[i];
          const b = lit[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > LINK_DISTANCE) continue;
          const strength = Math.min(a.lit, b.lit) * (1 - d / LINK_DISTANCE);
          if (strength < 0.03) continue;
          ctx.strokeStyle = `rgba(34, 211, 238, ${strength * 0.3})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const node of lit) {
        const r = 1 + node.lit * 1.7;
        ctx.fillStyle = `rgba(103, 232, 249, ${0.1 + node.lit * 0.5})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const wake = (): void => {
      if (!frame) {
        idleFrames = 0;
        frame = requestAnimationFrame(draw);
      }
    };

    build();
    frame = requestAnimationFrame(draw);

    const observer = new ResizeObserver(() => {
      build();
      wake();
    });
    observer.observe(canvas);
    window.addEventListener('pointermove', wake, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('pointermove', wake);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
