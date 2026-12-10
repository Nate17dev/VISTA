import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Small deterministic PRNG so the field looks the same on every launch. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Node {
  x: number;
  y: number;
  r: number;
  kind: 'host' | 'service' | 'vuln';
}

/**
 * Decorative network: hosts and services linked by thin lines, data flowing
 * along a few of them, and an occasional vulnerability pulse. It illustrates
 * what VISTA does; it depicts no real system and shows no figures.
 */
export function NetworkField({ className, density = 34 }: { className?: string; density?: number }): JSX.Element {
  const reduced = useReducedMotion();
  const { nodes, links } = useMemo(() => {
    const rand = mulberry32(7331);
    const nodes: Node[] = Array.from({ length: density }, (_, i) => ({
      x: 40 + rand() * 920,
      y: 30 + rand() * 540,
      r: 1.6 + rand() * 2.2,
      kind: i % 11 === 3 ? 'vuln' : i % 3 === 0 ? 'host' : 'service',
    }));
    const links: [number, number][] = [];
    nodes.forEach((a, i) => {
      const near = nodes
        .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
        .filter((n) => n.j !== i)
        .sort((p, q) => p.d - q.d)
        .slice(0, 2);
      for (const n of near) if (n.d < 210 && !links.some(([x, y]) => (x === n.j && y === i) || (x === i && y === n.j))) links.push([i, n.j]);
    });
    return { nodes, links };
  }, [density]);

  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <radialGradient id="nf-fade" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="nf-mask">
          <rect width="1000" height="600" fill="url(#nf-fade)" />
        </mask>
        <linearGradient id="nf-sweep" x1="0" x2="1">
          <stop offset="0%" stopColor="rgb(var(--c-accent))" stopOpacity="0" />
          <stop offset="50%" stopColor="rgb(var(--c-accent))" stopOpacity="0.16" />
          <stop offset="100%" stopColor="rgb(var(--c-accent))" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g mask="url(#nf-mask)">
        {links.map(([a, b], i) => (
          <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="rgb(255 255 255 / 0.08)" strokeWidth={0.8} />
        ))}
        {/* data in transit on every fourth link */}
        {!reduced &&
          links
            .filter((_, i) => i % 4 === 0)
            .map(([a, b], i) => (
              <line
                key={`f${i}`}
                x1={nodes[a].x}
                y1={nodes[a].y}
                x2={nodes[b].x}
                y2={nodes[b].y}
                stroke="rgb(var(--c-accent))"
                strokeOpacity={0.55}
                strokeWidth={1}
                strokeDasharray="2 22"
                className="animate-flow"
                style={{ animationDuration: `${1.2 + (i % 5) * 0.4}s` }}
              />
            ))}
        {nodes.map((n, i) => (
          <g key={i}>
            {n.kind === 'vuln' && !reduced && (
              <motion.circle
                cx={n.x}
                cy={n.y}
                r={n.r}
                fill="none"
                stroke="rgb(var(--sev-critical))"
                strokeWidth={1}
                initial={{ scale: 1, opacity: 0.7 }}
                animate={{ scale: 6, opacity: 0 }}
                transition={{ duration: 2.6, repeat: Infinity, delay: (i % 4) * 0.7, ease: 'easeOut' }}
                style={{ transformOrigin: `${n.x}px ${n.y}px` }}
              />
            )}
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill={n.kind === 'vuln' ? 'rgb(var(--sev-critical))' : n.kind === 'host' ? 'rgb(var(--c-accent))' : 'rgb(255 255 255 / 0.5)'}
              fillOpacity={n.kind === 'service' ? 0.55 : 0.9}
            />
          </g>
        ))}
        {/* a scanner sweep crossing the field */}
        {!reduced && (
          <motion.rect
            y={0}
            width={180}
            height={600}
            fill="url(#nf-sweep)"
            initial={{ x: -200 }}
            animate={{ x: 1100 }}
            transition={{ duration: 7, repeat: Infinity, ease: 'linear', repeatDelay: 2 }}
          />
        )}
      </g>
    </svg>
  );
}
