import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/* ────────────────────────────────────────────────────────────────────
 * The login globe: a canvas-rendered, lit 3D sphere. Decorative only
 * (illustrative, not live data). Drag to spin with momentum, the globe
 * leans toward the cursor, and a click sends a scan pulse from that point
 * with probe arcs to the nearest hosts.
 * ──────────────────────────────────────────────────────────────────── */

type V3 = [number, number, number];

const fromLatLon = (lat: number, lon: number): V3 => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function slerp(a: V3, b: V3, t: number): V3 {
  const d = Math.min(1, Math.max(-1, dot(a, b)));
  const om = Math.acos(d);
  if (om < 1e-4) return a;
  const s = Math.sin(om);
  const k1 = Math.sin((1 - t) * om) / s;
  const k2 = Math.sin(t * om) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

/** A smooth pseudo-landmass, so the dot globe has continents to read. */
function land(lat: number, lon: number): number {
  return Math.sin(3 * lon + 1.3) * Math.cos(2 * lat) + 0.6 * Math.sin(5 * lon - 2 * lat + 0.7) + 0.45 * Math.cos(7 * lat + 2 * lon) + 0.25 * Math.sin(11 * lon + 3 * lat);
}

const N_DOTS = 2400;
const DOTS: { p: V3; land: boolean }[] = Array.from({ length: N_DOTS }, (_, i) => {
  const y = 1 - (i / (N_DOTS - 1)) * 2;
  const r = Math.sqrt(1 - y * y);
  const th = i * Math.PI * (3 - Math.sqrt(5));
  const p: V3 = [Math.cos(th) * r, y, Math.sin(th) * r];
  const lat = Math.asin(y);
  const lon = Math.atan2(p[0], p[2]);
  return { p, land: land(lat, lon) > 0.42 && Math.abs(lat) < 1.3 };
});

// hosts sit on land, spread around the globe
const HOSTS: V3[] = (() => {
  const lands = DOTS.filter((d) => d.land);
  const step = Math.max(1, Math.floor(lands.length / 18));
  const out: V3[] = [];
  for (let k = 0; out.length < 18 && k < lands.length; k += step) out.push(lands[k]!.p);
  return out;
})();

// each host links to its two nearest neighbours
const ARCS: [number, number, number][] = (() => {
  const seen = new Set<string>();
  const out: [number, number, number][] = [];
  HOSTS.forEach((h, i) => {
    HOSTS.map((o, j) => ({ j, d: dot(h, o) }))
      .filter((x) => x.j !== i)
      .sort((a, b) => b.d - a.d)
      .slice(0, 2)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push([i, j, (out.length * 0.37) % 1]);
      });
  });
  return out;
})();

/** How much of an arc a pulse's trail covers, and how many strokes fade it. */
const TRAIL = 0.28;
const TRAIL_LAYERS = 9;
const RING_STEPS = 180;

const STARS = Array.from({ length: 140 }, (_, i) => {
  const r = (n: number): number => {
    const x = Math.sin(i * 91.17 + n * 47.3) * 9631.7;
    return x - Math.floor(x);
  };
  return { x: r(1), y: r(2), s: 0.3 + r(3) * 1.2, d: 0.2 + r(4) * 0.8, ph: r(5) * 6.28 };
});

interface Palette {
  viz: string;
  ai: string;
  ink: string;
  crit: string;
  body0: string;
  body1: string;
  light: boolean;
}

function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string, fb: string): string => cs.getPropertyValue(n).trim().split(/\s+/).join(',') || fb;
  const light = document.documentElement.dataset.theme === 'light';
  return {
    viz: v('--c-viz', '190,242,100'),
    ai: v('--c-ai', '167,139,250'),
    ink: v('--c-ink', '244,244,245'),
    crit: v('--sev-critical', '251,94,120'),
    body0: light ? '255,255,255' : '58,66,52',
    body1: light ? '206,216,232' : '12,14,13',
    light,
  };
}

/** Draws a 3D polyline, lifting the pen wherever a point is hidden. */
function strokeVisible(ctx: CanvasRenderingContext2D, pts: { x: number; y: number; vis: boolean }[]): void {
  ctx.beginPath();
  let pen = false;
  for (const q of pts) {
    if (q.vis) {
      if (pen) ctx.lineTo(q.x, q.y);
      else ctx.moveTo(q.x, q.y);
      pen = true;
    } else pen = false;
  }
  ctx.stroke();
}

export function ThreatGlobe({ size = 560, className }: { size?: number; className?: string }): JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let pal = readPalette();
    const themeWatch = new MutationObserver(() => {
      pal = readPalette();
      if (reduced) raf = requestAnimationFrame(frame);
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let W = 0;
    let H = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const fit = (): void => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(fit);

    // rotation: yaw spins, pitch tilts; velocity carries momentum after a drag
    let yaw = 0.6;
    let pitch = -0.32;
    let vYaw = 0.0016;
    const lean = { x: 0, y: 0 };
    let leanTarget = { x: 0, y: 0 };
    let drag: { x: number; y: number; yaw: number; pitch: number; t: number; lx: number } | null = null;
    const pulses: { p: V3; t0: number; targets: number[] }[] = [];

    const rotate = (p: V3, yw: number, pt: number): V3 => {
      const cy = Math.cos(yw);
      const sy = Math.sin(yw);
      const x1 = p[0] * cy + p[2] * sy;
      const z1 = -p[0] * sy + p[2] * cy;
      const cp = Math.cos(pt);
      const sp = Math.sin(pt);
      return [x1, p[1] * cp - z1 * sp, p[1] * sp + z1 * cp];
    };
    const unrotate = (v: V3, yw: number, pt: number): V3 => {
      const cp = Math.cos(-pt);
      const sp = Math.sin(-pt);
      const y1 = v[1] * cp - v[2] * sp;
      const z1 = v[1] * sp + v[2] * cp;
      const cy = Math.cos(-yw);
      const sy = Math.sin(-yw);
      return [v[0] * cy + z1 * sy, y1, -v[0] * sy + z1 * cy];
    };
    const view = (): { cx: number; cy: number; R: number; yw: number; pt: number } => ({
      cx: W / 2 + lean.x * 14,
      cy: H / 2 + lean.y * 10,
      R: Math.min(W, H) * 0.315, // the widest orbit is 1.5 R and must fit inside the canvas
      yw: yaw + lean.x * 0.15,
      pt: pitch + lean.y * 0.12,
    });

    const onDown = (e: PointerEvent): void => {
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
      drag = { x: e.clientX, y: e.clientY, yaw, pitch, t: performance.now(), lx: e.clientX };
    };
    const onMove = (e: PointerEvent): void => {
      const r = canvas.getBoundingClientRect();
      leanTarget = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
      if (!drag) return;
      const now = performance.now();
      yaw = drag.yaw + (e.clientX - drag.x) * 0.008;
      pitch = Math.max(-1.1, Math.min(1.1, drag.pitch + (e.clientY - drag.y) * 0.006));
      vYaw = (((e.clientX - drag.lx) * 0.008) / Math.max(8, now - drag.t)) * 16;
      drag.lx = e.clientX;
      drag.t = now;
      if (reduced) raf = requestAnimationFrame(frame);
    };
    const onUp = (e: PointerEvent): void => {
      canvas.style.cursor = 'grab';
      const moved = drag ? Math.hypot(e.clientX - drag.x, e.clientY - drag.y) : 99;
      drag = null;
      if (moved > 4) return;
      // a click: find the point on the globe under the cursor and pulse from it
      const r = canvas.getBoundingClientRect();
      const { cx, cy, R, yw, pt } = view();
      const mx = (e.clientX - r.left - cx) / R;
      const my = -(e.clientY - r.top - cy) / R;
      const d2 = mx * mx + my * my;
      if (d2 > 1) return;
      const p = norm(unrotate([mx, my, Math.sqrt(1 - d2)], yw, pt));
      const targets = HOSTS.map((h, i) => ({ i, d: dot(h, p) }))
        .sort((a, b) => b.d - a.d)
        .slice(0, 3)
        .map((x) => x.i);
      pulses.push({ p, t0: performance.now(), targets });
      if (pulses.length > 5) pulses.shift();
      if (reduced) raf = requestAnimationFrame(frame);
    };
    const onLeave = (): void => {
      leanTarget = { x: 0, y: 0 };
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointerleave', onLeave);

    const start = performance.now();
    let raf = 0;
    let last = start;

    function frame(now: number): void {
      if (!ctx || W === 0) return;
      const dt = Math.min(48, Math.max(0, now - last));
      last = now;
      const t = Math.max(0, now - start) / 1000;
      if (!drag && !reduced) {
        vYaw += (0.0016 - vYaw) * 0.02; // momentum eases back to a gentle cruise
        yaw += vYaw * (dt / 16);
      }
      lean.x += (leanTarget.x - lean.x) * 0.06;
      lean.y += (leanTarget.y - lean.y) * 0.06;
      const { cx, cy, R, yw, pt } = view();
      const LIGHT = norm([-0.55, 0.5, 0.65]);
      const P = (p: V3): { x: number; y: number; z: number } => {
        const v = rotate(p, yw, pt);
        return { x: cx + v[0] * R, y: cy - v[1] * R, z: v[2] };
      };

      ctx.clearRect(0, 0, W, H);

      // stars, with a little parallax
      for (const s of STARS) {
        const a = (0.25 + 0.35 * Math.sin(t * s.d * 2 + s.ph)) * (pal.light ? 0.6 : 1);
        ctx.fillStyle = `rgba(${pal.light ? pal.viz : pal.ink},${Math.max(0.05, a)})`;
        ctx.fillRect(s.x * W - lean.x * 8 * s.d, s.y * H - lean.y * 6 * s.d, s.s, s.s);
      }

      // atmosphere halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.45);
      halo.addColorStop(0, `rgba(${pal.viz},${pal.light ? 0.3 : 0.35})`);
      halo.addColorStop(0.35, `rgba(${pal.viz},${pal.light ? 0.1 : 0.12})`);
      halo.addColorStop(1, `rgba(${pal.viz},0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // orbit rings with satellites; back halves are drawn before the sphere
      const rings = [
        { tilt: 0.9, rot: 0.3, r: 1.32, speed: 0.06, color: pal.ai },
        { tilt: -0.5, rot: 1.9, r: 1.5, speed: -0.04, color: pal.viz },
      ];
      const ringPts = rings.map((rg) =>
        Array.from({ length: RING_STEPS + 1 }, (_, i) => {
          const a = (i / RING_STEPS) * Math.PI * 2;
          const x0 = Math.cos(a) * rg.r;
          const z0 = Math.sin(a) * rg.r;
          const y1 = z0 * Math.sin(rg.tilt);
          const z1 = z0 * Math.cos(rg.tilt);
          const c = Math.cos(rg.rot);
          const s = Math.sin(rg.rot);
          const v = rotate([x0 * c - y1 * s, x0 * s + y1 * c, z1], yw * 0.3, pt);
          return { x: cx + v[0] * R, y: cy - v[1] * R, z: v[2] };
        }),
      );
      const drawRings = (front: boolean): void => {
        rings.forEach((rg, k) => {
          const pts = ringPts[k]!;
          // Brightness follows depth, so the line does not jump where it passes behind
          // the globe. Depth changes evenly across a flat ring seen at an angle, which
          // is exactly what a linear gradient square to its turning line draws.
          const turn = pts.reduce((m, q) => (Math.abs(q.z) < Math.abs(m.z) ? q : m));
          const len = Math.hypot(turn.x - cx, turn.y - cy) || 1;
          const [nx, ny] = [-(turn.y - cy) / len, (turn.x - cx) / len];
          const near = pts.reduce((m, q) => (q.z > m.z ? q : m));
          const reach = (near.x - cx) * nx + (near.y - cy) * ny;
          const shade = ctx.createLinearGradient(cx - nx * reach, cy - ny * reach, cx + nx * reach, cy + ny * reach);
          shade.addColorStop(0, `rgba(${rg.color},0.14)`);
          shade.addColorStop(0.5, `rgba(${rg.color},0.34)`);
          shade.addColorStop(1, `rgba(${rg.color},0.6)`);
          ctx.strokeStyle = Math.abs(reach) < 1 ? `rgba(${rg.color},0.34)` : shade;
          ctx.lineWidth = 1.2;
          const inHalf = (z: number): boolean => (front ? z >= 0 : z < 0);
          // each half runs on to the first point of the other, so they meet
          strokeVisible(ctx, pts.map((q, i) => ({ ...q, vis: inHalf(q.z) || (i > 0 && inHalf(pts[i - 1]!.z)) })));
          for (let s = 0; s < 2; s++) {
            const frac = (((t * rg.speed + s * 0.5) % 1) + 1) % 1;
            const at = frac * RING_STEPS;
            const p0 = pts[Math.floor(at)]!;
            const p1 = pts[Math.min(RING_STEPS, Math.floor(at) + 1)]!;
            const f = at - Math.floor(at);
            const q = { x: p0.x + (p1.x - p0.x) * f, y: p0.y + (p1.y - p0.y) * f, z: p0.z + (p1.z - p0.z) * f };
            if (front !== q.z >= 0) continue;
            const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 11);
            g.addColorStop(0, `rgba(${rg.color},0.9)`);
            g.addColorStop(1, `rgba(${rg.color},0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(q.x, q.y, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = pal.light ? `rgb(${rg.color})` : '#fff';
            ctx.beginPath();
            ctx.arc(q.x, q.y, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      };
      drawRings(false);

      // the sphere body, lit from the upper left, with a rim light
      const body = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.1, cx, cy, R);
      body.addColorStop(0, `rgb(${pal.body0})`);
      body.addColorStop(1, `rgb(${pal.body1})`);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      const rim = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R);
      rim.addColorStop(0, `rgba(${pal.viz},0)`);
      rim.addColorStop(1, `rgba(${pal.viz},${pal.light ? 0.3 : 0.32})`);
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // graticule
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = `rgba(${pal.viz},${pal.light ? 0.16 : 0.1})`;
      for (let la = -60; la <= 60; la += 30) {
        strokeVisible(
          ctx,
          Array.from({ length: 61 }, (_, k) => {
            const q = P(fromLatLon((la * Math.PI) / 180, (k * 6 * Math.PI) / 180));
            return { x: q.x, y: q.y, vis: q.z > 0 };
          }),
        );
      }
      for (let lo = 0; lo < 180; lo += 30) {
        strokeVisible(
          ctx,
          Array.from({ length: 61 }, (_, k) => {
            const q = P(fromLatLon(((k * 6 - 90) * Math.PI) / 180, (lo * Math.PI) / 180));
            return { x: q.x, y: q.y, vis: q.z > 0 };
          }),
        );
      }

      // dots: land bright and lit by the light, ocean faint
      for (const d of DOTS) {
        const v = rotate(d.p, yw, pt);
        if (v[2] < 0.02) continue;
        const lit = Math.max(0, dot(v, LIGHT));
        const edge = Math.min(1, v[2] * 2.2);
        const x = cx + v[0] * R;
        const y = cy - v[1] * R;
        if (d.land) {
          ctx.fillStyle = `rgba(${pal.viz},${(0.4 + lit * 0.6) * edge})`;
          const s = 1.4 + v[2] * 1.6;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        } else {
          ctx.fillStyle = `rgba(${pal.ink},${(pal.light ? 0.12 : 0.11) * edge})`;
          ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
        }
      }

      // arcs with a travelling packet and a fading trail. The packet's place is
      // worked out every frame, not picked from fixed points, so it glides.
      const arc = (a: V3, b: V3, phase: number, color: string, alpha: number, lift: number): void => {
        const at = (s: number): { x: number; y: number; vis: boolean } => {
          const h = 1 + lift * Math.sin(Math.PI * s);
          const v = rotate(slerp(a, b, s), yw, pt);
          return { x: cx + v[0] * R * h, y: cy - v[1] * R * h, vis: v[2] > 0 || Math.hypot(v[0] * h, v[1] * h) > 1 };
        };
        const span = (from: number, to: number, steps: number): { x: number; y: number; vis: boolean }[] =>
          Array.from({ length: steps + 1 }, (_, i) => at(from + ((to - from) * i) / steps));
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = `rgba(${color},${alpha * 0.35})`;
        ctx.lineWidth = 1;
        strokeVisible(ctx, span(0, 1, 64));
        // past the end, the trail runs on into the host instead of vanishing
        if (phase > 0 && phase < 1 + TRAIL) {
          const head = Math.min(1, phase);
          const tail = Math.max(0, phase - TRAIL);
          // whole strokes laid over each other, each starting nearer the packet: an even fade with no seams
          ctx.strokeStyle = `rgba(${color},${alpha * 0.2})`;
          for (let k = 0; k < TRAIL_LAYERS; k++) {
            ctx.lineWidth = 1.2 + k * 0.12;
            strokeVisible(ctx, span(tail + ((head - tail) * k) / TRAIL_LAYERS, head, 20));
          }
          const q = at(head);
          const fade = Math.min(1, phase / 0.08, (1 + TRAIL - phase) / TRAIL); // eases in and out
          if (q.vis) {
            ctx.fillStyle = `rgba(${pal.light ? color : '255,255,255'},${fade})`;
            ctx.beginPath();
            ctx.arc(q.x, q.y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'miter';
      };
      for (const [i, j, off] of ARCS) {
        const ph = reduced ? -1 : (t * 0.28 + off) % 1.5;
        arc(HOSTS[i]!, HOSTS[j]!, ph, (i + j) % 5 === 0 ? pal.crit : pal.viz, 0.95, 0.18);
      }

      // hosts: glowing pins with a soft pulse
      HOSTS.forEach((h, i) => {
        const q = P(h);
        if (q.z < 0.05) return;
        const color = i % 6 === 0 ? pal.crit : pal.viz;
        const pulse = reduced ? 0 : (t * 0.8 + i * 0.13) % 1;
        ctx.strokeStyle = `rgba(${color},${0.6 * (1 - pulse) * q.z})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 3 + pulse * 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(${color},${0.5 + q.z * 0.5})`;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // click pulses: a ring spreading over the surface, then probe arcs
      let live = false;
      for (const pl of pulses) {
        const age = (now - pl.t0) / 1000;
        if (age > 3.2) continue;
        live = true;
        const ang = Math.min(0.7, age * 0.6);
        const ref: V3 = Math.abs(pl.p[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        const u = norm(cross(pl.p, ref));
        const w = cross(pl.p, u);
        ctx.strokeStyle = `rgba(${pal.viz},${Math.max(0, 1 - age / 1.6)})`;
        ctx.lineWidth = 2;
        strokeVisible(
          ctx,
          Array.from({ length: 97 }, (_, k) => {
            const th = (k / 96) * Math.PI * 2;
            const ring: V3 = [0, 1, 2].map((ax) => pl.p[ax]! * Math.cos(ang) + (u[ax]! * Math.cos(th) + w[ax]! * Math.sin(th)) * Math.sin(ang)) as V3;
            const q = P(ring);
            return { x: q.x, y: q.y, vis: q.z > 0 };
          }),
        );
        const c = P(pl.p);
        if (c.z > 0) {
          ctx.fillStyle = pal.light ? `rgb(${pal.viz})` : '#fff';
          ctx.beginPath();
          ctx.arc(c.x, c.y, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        pl.targets.forEach((ti, k) => arc(pl.p, HOSTS[ti]!, age * 0.9 - k * 0.15, pal.ai, Math.max(0, 1 - age / 3.2), 0.25));
      }

      drawRings(true);

      // a soft specular highlight
      const spec = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.5, 0, cx - R * 0.45, cy - R * 0.5, R * 0.6);
      spec.addColorStop(0, `rgba(255,255,255,${pal.light ? 0.5 : 0.08})`);
      spec.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // under reduced motion only interactions repaint (and a pulse plays out)
      if (!reduced || live || drag) raf = requestAnimationFrame(frame);
    }

    ro.observe(canvas);
    fit();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      themeWatch.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  // The wrapper sets the size; the canvas fills it absolutely, so its pixel
  // buffer can never push the layout wider.
  return (
    <div className={className} style={{ position: 'relative', width: '100%', maxWidth: size, aspectRatio: '1 / 1' }}>
      <canvas
        ref={ref}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', cursor: 'grab', touchAction: 'none' }}
        title="Drag to spin · click to send a scan pulse"
      />
    </div>
  );
}
