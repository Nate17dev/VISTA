import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * A rotating 3D globe of network nodes for the sign-in screen.
 *
 * Real 3D, no WebGL library: points sit on a sphere (Fibonacci lattice),
 * are rotated with a 3x3 matrix every frame and projected with perspective
 * into SVG. Points on the far side fade and shrink, so depth reads clearly.
 * The mouse tilts the globe. Purely decorative: it shows no data.
 */

type V3 = [number, number, number];

const N = 420; // lattice points
const R = 1;
const CAMERA = 3.4; // camera distance, in radii

// Deterministic pseudo-random, so the globe looks the same every launch.
function rng(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function lattice(n: number): V3[] {
  const pts: V3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    pts.push([Math.cos(t) * r * R, y * R, Math.sin(t) * r * R]);
  }
  return pts;
}

/** Points along the great circle between a and b, lifted off the surface in the middle. */
function arc(a: V3, b: V3, steps = 28): V3[] {
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  const out: V3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = Math.sin(omega) || 1;
    const k1 = Math.sin((1 - t) * omega) / s;
    const k2 = Math.sin(t * omega) / s;
    const lift = 1 + Math.sin(Math.PI * t) * 0.16 * omega;
    out.push([(a[0] * k1 + b[0] * k2) * lift, (a[1] * k1 + b[1] * k2) * lift, (a[2] * k1 + b[2] * k2) * lift]);
  }
  return out;
}

function rotate(p: V3, yaw: number, pitch: number): V3 {
  const [x, y, z] = p;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
}

/** Fractional part in [0, 1), safe for negative input. */
const frac = (x: number): number => ((x % 1) + 1) % 1;

const SEV = ['var(--sev-critical)', 'var(--sev-high)', 'var(--sev-medium)', 'var(--c-accent)'];

export function ThreatGlobe({ size = 560, className }: { size?: number; className?: string }): JSX.Element {
  const reduced = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const [t, setT] = useState(0);
  const tilt = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  const model = useMemo(() => {
    const rand = rng(7);
    const points = lattice(N);
    // ~22 "hosts": highlighted nodes with a severity colour.
    const hosts = Array.from({ length: 22 }, () => {
      const i = Math.floor(rand() * N);
      const r = rand();
      return { p: points[i], sev: r < 0.14 ? 0 : r < 0.36 ? 1 : r < 0.6 ? 2 : 3, phase: rand() * Math.PI * 2 };
    });
    // Arcs between hosts: the "paths" an attacker could take.
    // Each arc joins a host to its nearest neighbour, so paths stay short and hug the surface.
    const dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const arcs = Array.from({ length: 10 }, (_, k) => {
      const from = hosts[k * 2];
      const to = hosts
        .filter((h) => h !== from && dist(h.p, from.p) > 0.25)
        .reduce((best, h) => (dist(h.p, from.p) < dist(best.p, from.p) ? h : best));
      return { pts: arc(from.p, to.p), sev: from.sev, offset: rand() };
    });
    // Two orbit rings, tilted.
    const ring = (tiltA: number, radius: number): V3[] =>
      Array.from({ length: 96 }, (_, i) => {
        const a = (i / 96) * Math.PI * 2;
        return rotate([Math.cos(a) * radius, 0, Math.sin(a) * radius], 0, tiltA);
      });
    return { points, hosts, arcs, rings: [ring(0.42, 1.32), ring(-0.9, 1.18)] };
  }, []);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number): void => {
      const g = tilt.current;
      g.x += (g.tx - g.x) * 0.06;
      g.y += (g.ty - g.y) * 0.06;
      // rAF timestamps can precede the start time on the first frame: never go negative.
      setT(Math.max(0, now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const move = (e: PointerEvent): void => {
      const box = svg.current?.getBoundingClientRect();
      if (!box) return;
      tilt.current.tx = ((e.clientX - (box.left + box.width / 2)) / window.innerWidth) * 0.9;
      tilt.current.ty = ((e.clientY - (box.top + box.height / 2)) / window.innerHeight) * 0.6;
    };
    window.addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, [reduced]);

  const yaw = t * 0.16 + tilt.current.x;
  const pitch = -0.32 + tilt.current.y;
  const half = size / 2;
  const scale = size * 0.36;
  const project = (p: V3): { x: number; y: number; z: number; k: number } => {
    const [x, y, z] = rotate(p, yaw, pitch);
    const k = CAMERA / (CAMERA - z);
    return { x: half + x * scale * k, y: half + y * scale * k, z, k };
  };
  const path = (pts: V3[], from = 0, to = pts.length): string =>
    pts
      .slice(from, to)
      .map((p, i) => {
        const q = project(p);
        return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
      })
      .join('');

  return (
    <svg ref={svg} viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden role="presentation">
      <defs>
        <radialGradient id="tg-core" cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor="rgb(var(--c-accent))" stopOpacity="0.2" />
          <stop offset="55%" stopColor="rgb(var(--c-primary))" stopOpacity="0.08" />
          <stop offset="100%" stopColor="rgb(var(--c-primary))" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tg-halo" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="rgb(var(--c-accent))" stopOpacity="0" />
          <stop offset="86%" stopColor="rgb(var(--c-accent))" stopOpacity="0.16" />
          <stop offset="100%" stopColor="rgb(var(--c-accent))" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* atmosphere */}
      <circle cx={half} cy={half} r={scale * 1.42} fill="url(#tg-halo)" />
      <circle cx={half} cy={half} r={scale * 1.04} fill="url(#tg-core)" />

      {/* back halves of the orbit rings */}
      {model.rings.map((ring, i) => (
        <path key={`rb${i}`} d={path(ring)} fill="none" stroke="rgb(var(--c-ink-faint))" strokeOpacity={0.14} strokeWidth={0.8} strokeDasharray="2 5" />
      ))}

      {/* lattice: depth-faded dots */}
      {model.points.map((p, i) => {
        const q = project(p);
        const front = (q.z + 1) / 2; // 0 back … 1 front
        return <circle key={i} cx={q.x} cy={q.y} r={0.5 + front * 1.25} fill="rgb(var(--c-accent))" fillOpacity={0.08 + front * 0.5} />;
      })}

      {/* attack-path arcs with a travelling pulse */}
      {model.arcs.map((a, i) => {
        const head = Math.floor(frac(t * 0.35 + a.offset) * a.pts.length);
        const front = project(a.pts[Math.floor(a.pts.length / 2)]).z > -0.2;
        return (
          <g key={`a${i}`} opacity={front ? 1 : 0.25}>
            <path d={path(a.pts)} fill="none" stroke={`rgb(${SEV[a.sev]})`} strokeOpacity={0.28} strokeWidth={1} />
            {!reduced && <path d={path(a.pts, Math.max(0, head - 6), head + 1)} fill="none" stroke={`rgb(${SEV[a.sev]})`} strokeWidth={2} strokeLinecap="round" />}
          </g>
        );
      })}

      {/* hosts */}
      {model.hosts.map((h, i) => {
        const q = project(h.p);
        if (q.z < -0.15) return null;
        const pulse = reduced ? 0 : (Math.sin(t * 2.2 + h.phase) + 1) / 2;
        const c = `rgb(${SEV[h.sev]})`;
        return (
          <g key={`h${i}`}>
            <circle cx={q.x} cy={q.y} r={(5 + pulse * 7) * q.k} fill="none" stroke={c} strokeOpacity={0.5 * (1 - pulse)} strokeWidth={1} />
            <circle cx={q.x} cy={q.y} r={2.6 * q.k} fill={c} />
          </g>
        );
      })}

      {/* a scanning ring: a latitude line that sweeps up and down the globe */}
      {!reduced &&
        (() => {
          const lat = Math.sin(t * 0.6) * 0.92;
          const r = Math.sqrt(1 - lat * lat);
          const ring: V3[] = Array.from({ length: 72 }, (_, i) => {
            const a = (i / 72) * Math.PI * 2;
            return [Math.cos(a) * r, lat, Math.sin(a) * r];
          });
          return <path d={`${path(ring)}Z`} fill="rgb(var(--c-accent))" fillOpacity={0.04} stroke="rgb(var(--c-accent))" strokeOpacity={0.55} strokeWidth={1.2} />;
        })()}

      {/* front halves of the orbit rings, with a scanning satellite */}
      {model.rings.map((ring, i) => {
        const sat = project(ring[Math.floor(frac(t * (i ? 0.07 : 0.1)) * ring.length)]);
        return (
          <g key={`rf${i}`}>
            {sat.z > 0 && (
              <>
                <circle cx={sat.x} cy={sat.y} r={9} fill="rgb(var(--c-ai))" fillOpacity={0.18} />
                <circle cx={sat.x} cy={sat.y} r={3.2} fill="rgb(var(--c-ai))" />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
