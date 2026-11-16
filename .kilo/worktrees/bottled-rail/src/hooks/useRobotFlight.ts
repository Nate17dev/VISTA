import { useEffect, useRef } from 'react';
import { pointer, installPointerTracker } from '@/utils/pointer';

/**
 * The flight engine for the VISTA AI robot.
 *
 * One requestAnimationFrame loop drives everything: the drift path, the spring
 * that chases it, the banking angle, the trail, the propulsion intensity and
 * the gaze. It writes `transform` and two custom properties and nothing else,
 * so React never re-renders while the robot is flying.
 *
 * The idle path is four sine waves at deliberately unrelated frequencies. Two
 * would read as a loop; four take long enough to repeat that the motion looks
 * like a thing holding station in air rather than an animation playing.
 */

export interface FlightAnchor {
  x: number;
  y: number;
}

export interface RobotFlightOptions {
  enabled: boolean;
  /** Skip the flight path entirely and hold a near-still hover. */
  reduced: boolean;
  /** Half the robot's rendered width, used to keep it inside the viewport. */
  radius: number;
  /** True while the robot should be sitting in the chat header. */
  docked: boolean;
  /** The element it docks into; measured each frame so it tracks the panel
   *  while the panel is still animating into place. */
  dockRef: React.RefObject<HTMLElement>;
  /** A gentle per-screen bias away from home, in pixels. */
  follow: { dx: number; dy: number };
  /** Bottom inset to clear the mobile tab bar. */
  bottomInset: number;
}

export interface FlightHandles {
  /** The element that is moved. */
  bodyRef: React.RefObject<HTMLDivElement>;
  /** Trail nodes, painted in order from closest to furthest behind. */
  trailRef: React.MutableRefObject<(HTMLSpanElement | null)[]>;
  /** Current viewport position, readable without subscribing to it. */
  positionRef: React.MutableRefObject<FlightAnchor>;
}

const TRAIL_LENGTH = 6;

export function useRobotFlight(options: RobotFlightOptions): FlightHandles {
  const bodyRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<(HTMLSpanElement | null)[]>([]);
  const positionRef = useRef<FlightAnchor>({ x: 0, y: 0 });

  // The loop reads options through a ref so changing a prop never restarts it.
  const optsRef = useRef(options);
  optsRef.current = options;

  useEffect(() => {
    if (!options.enabled) return;
    installPointerTracker();

    const body = bodyRef.current;
    if (!body) return;

    const home = (): FlightAnchor => {
      const { radius, bottomInset } = optsRef.current;
      const narrow = window.innerWidth < 768;
      return {
        x: window.innerWidth - radius - (narrow ? 20 : 46),
        y: window.innerHeight - radius - bottomInset - (narrow ? 24 : 40),
      };
    };

    let x = home().x;
    let y = home().y;
    let vx = 0;
    let vy = 0;
    const trail = Array.from({ length: TRAIL_LENGTH }, () => ({ x, y }));
    let gazeX = 0;
    let gazeY = 0;
    let frame = 0;
    let start = performance.now();
    let blinking = false;
    let blinkAt = performance.now() + 2600 + Math.random() * 3200;

    const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

    const step = (now: number): void => {
      frame = requestAnimationFrame(step);
      const { reduced, radius, docked, dockRef, follow, bottomInset } = optsRef.current;
      const t = (now - start) / 1000;

      const base = home();

      // ── Where the robot wants to be ────────────────────────────────
      // Read layout before any write this frame, so nothing thrashes.
      let targetX = base.x + follow.dx;
      let targetY = base.y + follow.dy;
      let onStation = false;
      if (docked && dockRef.current) {
        const rect = dockRef.current.getBoundingClientRect();
        if (rect.width > 0) {
          targetX = rect.left + rect.width / 2;
          targetY = rect.top + rect.height / 2;
          onStation = true;
        }
      }

      // ── Idle drift: layered, so the path never reads as a loop ─────
      if (!reduced) {
        if (onStation) {
          // Docked it still breathes, but only just.
          targetX += Math.sin(t * 0.9) * 2.2;
          targetY += Math.sin(t * 1.35 + 0.8) * 2.6;
        } else {
          targetX += Math.sin(t * 0.63) * 13 + Math.sin(t * 0.27 + 1.9) * 8 + Math.sin(t * 1.13 + 0.4) * 3;
          targetY += Math.sin(t * 0.81 + 0.6) * 11 + Math.sin(t * 0.34 + 2.7) * 7 + Math.sin(t * 1.47) * 2.5;
        }
      } else if (!onStation) {
        targetY += Math.sin(t * 0.5) * 3;
      }

      // ── Cursor attraction: notices you, never chases you ───────────
      let nearness = 0;
      if (pointer.seen && pointer.fine && !reduced) {
        const dx = pointer.x - x;
        const dy = pointer.y - y;
        const dist = Math.hypot(dx, dy);
        const reach = 300;
        if (dist < reach) {
          nearness = 1 - dist / reach;
          const pull = onStation ? 4 : 22;
          targetX += (dx / (dist || 1)) * nearness * pull;
          targetY += (dy / (dist || 1)) * nearness * pull;
        }
      }

      // Keep it on screen whatever the drift and pull add up to.
      targetX = clamp(targetX, radius + 8, window.innerWidth - radius - 8);
      targetY = clamp(targetY, radius + 8, window.innerHeight - radius - bottomInset - 4);

      // ── Spring ─────────────────────────────────────────────────────
      const stiffness = onStation ? 0.15 : 0.055;
      const damping = onStation ? 0.78 : 0.88;
      vx = (vx + (targetX - x) * stiffness) * damping;
      vy = (vy + (targetY - y) * stiffness) * damping;
      x += vx;
      y += vy;
      positionRef.current.x = x;
      positionRef.current.y = y;

      // ── Attitude: banks into the direction of travel ───────────────
      const bank = reduced ? 0 : clamp(vx * 1.9, -13, 13);
      const speed = Math.hypot(vx, vy);
      const thrust = clamp(0.38 + speed * 0.11 + nearness * 0.22, 0, 1);

      body.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${bank.toFixed(2)}deg)`;
      body.style.setProperty('--thrust', thrust.toFixed(3));
      body.style.setProperty('--nearness', nearness.toFixed(3));

      // ── Gaze ───────────────────────────────────────────────────────
      if (pointer.seen && pointer.fine) {
        const gx = clamp((pointer.x - x) / 260, -1, 1);
        const gy = clamp((pointer.y - y) / 220, -1, 1);
        gazeX += (gx - gazeX) * 0.09;
        gazeY += (gy - gazeY) * 0.09;
      } else {
        gazeX += (0 - gazeX) * 0.05;
        gazeY += (0 - gazeY) * 0.05;
      }
      body.style.setProperty('--gaze-x', gazeX.toFixed(3));
      body.style.setProperty('--gaze-y', gazeY.toFixed(3));

      // ── Blink ──────────────────────────────────────────────────────
      if (!reduced) {
        if (!blinking && now > blinkAt) {
          blinking = true;
          body.dataset.blink = 'true';
          blinkAt = now + 130;
        } else if (blinking && now > blinkAt) {
          blinking = false;
          delete body.dataset.blink;
          // Double blinks now and then; a fixed cadence reads mechanical.
          blinkAt = now + (Math.random() < 0.22 ? 220 : 2800 + Math.random() * 4200);
        }
      }

      // ── Trail ──────────────────────────────────────────────────────
      if (!reduced) {
        let px = x;
        let py = y;
        for (let i = 0; i < trail.length; i += 1) {
          const node = trail[i];
          const ease = 0.34 - i * 0.03;
          node.x += (px - node.x) * ease;
          node.y += (py - node.y) * ease;
          px = node.x;
          py = node.y;
          const el = trailRef.current[i];
          if (el) {
            const fade = (1 - i / trail.length) * Math.min(1, speed * 0.55) * 0.75;
            el.style.transform = `translate3d(${node.x.toFixed(1)}px, ${node.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(1 - i * 0.12).toFixed(2)})`;
            el.style.opacity = fade.toFixed(3);
          }
        }
      }
    };

    // Nothing needs to animate while the window is in the background.
    const onVisibility = (): void => {
      if (document.hidden) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        start = performance.now() - 1;
        blinkAt = performance.now() + 2000;
        frame = requestAnimationFrame(step);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onResize = (): void => {
      const base = home();
      x = clamp(x, optsRef.current.radius, base.x + optsRef.current.radius);
      y = clamp(y, optsRef.current.radius, window.innerHeight - optsRef.current.radius);
    };
    window.addEventListener('resize', onResize);

    frame = requestAnimationFrame(step);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, [options.enabled]);

  return { bodyRef, trailRef, positionRef };
}

export const ROBOT_TRAIL_LENGTH = TRAIL_LENGTH;
