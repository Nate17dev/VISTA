import { memo } from 'react';
import { cn } from '@/utils/cn';

/**
 * VISTA AI — the robot character.
 *
 * Pure SVG so it scales to any size and costs nothing to load. The only things
 * that ever move inside it are small solid shapes driven by CSS custom
 * properties (`--gaze-x`, `--gaze-y`, `--thrust`) and class-driven keyframes:
 * every glow, gradient and blur is static, so the compositor can cache the
 * raster and the flight loop only has to move the wrapper.
 *
 * Expressions are what the robot uses to say what the assistant is doing —
 * they read as instrument states, not cartoon emotions.
 */
export type RobotExpression =
  'idle' | 'hover' | 'thinking' | 'analyzing' | 'typing' | 'success' | 'warning' | 'error' | 'listening' | 'sleep';

export interface VistaRobotProps {
  expression?: RobotExpression;
  /** Horizontal gaze, -1 (left) to 1 (right). */
  gazeX?: number;
  /** Vertical gaze, -1 (up) to 1 (down). */
  gazeY?: number;
  /** Propulsion intensity, 0 to 1. */
  thrust?: number;
  size?: number;
  className?: string;
  /** Suppresses every looping animation for reduced-motion users. */
  still?: boolean;
  title?: string;
}

let uid = 0;

export const VistaRobot = memo(function VistaRobot({
  expression = 'idle',
  gazeX,
  gazeY,
  thrust,
  size = 72,
  className,
  still = false,
  title,
}: VistaRobotProps): JSX.Element {
  // Gradient ids must be unique per instance or two robots on one page collide.
  const id = `vr${(uid += 1)}`;
  const g = (name: string): string => `${id}-${name}`;

  // Left unset, these inherit from the flight wrapper, which writes them every
  // frame. Setting them here would shadow that, so only do it when a caller
  // has actually supplied a value (the docked avatar, or a static preview).
  const vars: Record<string, string> = {};
  if (gazeX !== undefined) vars['--gaze-x'] = gazeX.toFixed(3);
  if (gazeY !== undefined) vars['--gaze-y'] = gazeY.toFixed(3);
  if (thrust !== undefined) vars['--thrust'] = thrust.toFixed(3);

  return (
    <svg
      viewBox="0 0 100 124"
      width={size}
      height={size * 1.24}
      className={cn('vista-robot', still && 'vista-robot--still', className)}
      data-expression={expression}
      role={title ? 'img' : 'presentation'}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={vars as React.CSSProperties}
    >
      <defs>
        {/* Dark metallic shell, lit from the upper left */}
        <linearGradient id={g('shell')} x1="22%" y1="4%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#233247" />
          <stop offset="42%" stopColor="#111a2b" />
          <stop offset="100%" stopColor="#070c16" />
        </linearGradient>

        {/* Torso reads slightly cooler than the head */}
        <linearGradient id={g('torso')} x1="20%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#1d2a3e" />
          <stop offset="55%" stopColor="#0e1624" />
          <stop offset="100%" stopColor="#060a12" />
        </linearGradient>

        {/* The visor: near-black glass with a cool sheen */}
        <linearGradient id={g('visor')} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#0a1a2c" />
          <stop offset="45%" stopColor="#040a14" />
          <stop offset="100%" stopColor="#020610" />
        </linearGradient>

        <linearGradient id={g('rim')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9fd8ff" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#5b9ae0" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.32" />
        </linearGradient>

        <linearGradient id={g('eye')} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c8f7ff" />
          <stop offset="55%" stopColor="#4fe3ff" />
          <stop offset="100%" stopColor="#2f9fe8" />
        </linearGradient>

        <linearGradient id={g('chev')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7de8ff" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>

        {/* Propulsion cone */}
        <linearGradient id={g('thrust')} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#7de8ff" stopOpacity="0.75" />
          <stop offset="45%" stopColor="#3b82f6" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
        </linearGradient>

        <radialGradient id={g('halo')} cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#22d3ee" stopOpacity="0" />
          <stop offset="82%" stopColor="#22d3ee" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={g('eyeglow')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#5fe6ff" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#5fe6ff" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={g('ground')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0a1220" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#0a1220" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={g('scan')} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7de8ff" stopOpacity="0" />
          <stop offset="50%" stopColor="#7de8ff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#7de8ff" stopOpacity="0" />
        </linearGradient>

        {/* Keeps the scan sweep inside the visor */}
        <clipPath id={g('visorclip')}>
          <rect x="28.5" y="24.5" width="43" height="23" rx="11" />
        </clipPath>
      </defs>

      {/* ── Contact shadow on the surface below ───────────────────────── */}
      <ellipse className="vr-ground" cx="50" cy="120" rx="25" ry="4.5" fill={`url(#${g('ground')})`} />

      {/* ── Propulsion ────────────────────────────────────────────────── */}
      <g className="vr-thrust">
        <path d="M43.5 95 L56.5 95 L53.5 115 Q50 120 46.5 115 Z" fill={`url(#${g('thrust')})`} />
        <ellipse cx="50" cy="96" rx="7.5" ry="2" fill="#7de8ff" opacity="0.28" />
        <ellipse className="vr-thrust-core" cx="50" cy="95.6" rx="4.2" ry="1.1" fill="#bdf2ff" opacity="0.55" />
      </g>

      {/* ── Arms: detached pods, the way a hover drone carries them ───── */}
      <g className="vr-arm vr-arm--l">
        <rect x="14" y="64.5" width="8.6" height="23" rx="4.3" fill={`url(#${g('torso')})`} />
        <rect x="14.6" y="65.1" width="7.4" height="21.8" rx="3.7" fill="none" stroke={`url(#${g('rim')})`} strokeWidth="0.85" />
        <rect x="16.1" y="81.6" width="4.4" height="1.7" rx="0.85" fill="#22d3ee" opacity="0.75" />
      </g>
      <g className="vr-arm vr-arm--r">
        <rect x="77.4" y="64.5" width="8.6" height="23" rx="4.3" fill={`url(#${g('torso')})`} />
        <rect x="78" y="65.1" width="7.4" height="21.8" rx="3.7" fill="none" stroke={`url(#${g('rim')})`} strokeWidth="0.85" />
        <rect x="79.5" y="81.6" width="4.4" height="1.7" rx="0.85" fill="#22d3ee" opacity="0.75" />
      </g>

      {/* ── Torso ─────────────────────────────────────────────────────── */}
      <g className="vr-body">
        <path
          d="M31 59 Q50 53.5 69 59 L74 89 Q50 99 26 89 Z"
          fill={`url(#${g('torso')})`}
          stroke={`url(#${g('rim')})`}
          strokeWidth="1"
        />
        {/* Chest plate */}
        <path d="M36 63.5 Q50 59.5 64 63.5 L67 85 Q50 92 33 85 Z" fill="#050a13" opacity="0.74" />
        {/* VISTA chevron */}
        <path className="vr-chest" d="M45.4 68.8 h2.7 L50 75.9 l1.9-7.1 H54.6 L51.3 80 h-2.6 Z" fill={`url(#${g('chev')})`} />
        {/* Vents */}
        <rect x="40" y="88.5" width="20" height="1.5" rx="0.75" fill="#22d3ee" opacity="0.34" />
        <rect x="43" y="91.5" width="14" height="1.2" rx="0.6" fill="#22d3ee" opacity="0.2" />
      </g>

      {/* ── Neck ──────────────────────────────────────────────────────── */}
      <rect x="45.5" y="51" width="9" height="9" rx="3" fill="#0b1422" stroke={`url(#${g('rim')})`} strokeWidth="0.7" />
      <rect x="47" y="54" width="6" height="1.5" rx="0.75" fill="#22d3ee" opacity="0.62" />

      {/* ── Holographic data motes — only visible while analyzing ─────── */}
      <g className="vr-motes">
        <rect x="16" y="30" width="2.6" height="2.6" rx="0.7" fill="#7de8ff" />
        <rect x="84" y="24" width="2.2" height="2.2" rx="0.6" fill="#8b5cf6" />
        <rect x="10" y="48" width="2" height="2" rx="0.5" fill="#7de8ff" />
        <rect x="88" y="44" width="2.6" height="2.6" rx="0.7" fill="#7de8ff" />
        <rect x="20" y="12" width="2" height="2" rx="0.5" fill="#8b5cf6" />
        <rect x="79" y="9" width="2.2" height="2.2" rx="0.6" fill="#7de8ff" />
      </g>

      {/* ── Listening halo ────────────────────────────────────────────── */}
      <circle className="vr-halo" cx="50" cy="34" r="34" fill={`url(#${g('halo')})`} />

      {/* ── Head ──────────────────────────────────────────────────────── */}
      <g className="vr-head">
        {/* Antenna */}
        <path d="M50 15 v-7" stroke="#44608a" strokeWidth="1.4" strokeLinecap="round" />
        <circle className="vr-antenna" cx="50" cy="5.6" r="2.3" fill="#22d3ee" />
        <circle className="vr-antenna-halo" cx="50" cy="5.6" r="4.6" fill="#22d3ee" opacity="0.16" />

        {/* Skull */}
        <rect
          x="18"
          y="13"
          width="64"
          height="44"
          rx="19"
          fill={`url(#${g('shell')})`}
          stroke={`url(#${g('rim')})`}
          strokeWidth="1.1"
        />
        {/* Upper-left specular */}
        <path
          d="M30 24 Q35.5 17.6 46 16.4"
          stroke="#cfe9ff"
          strokeOpacity="0.5"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        {/* Ear pods */}
        <rect x="18" y="26.5" width="4.6" height="13" rx="2.3" fill="#101a2b" stroke={`url(#${g('rim')})`} strokeWidth="0.7" />
        <rect x="77.4" y="26.5" width="4.6" height="13" rx="2.3" fill="#101a2b" stroke={`url(#${g('rim')})`} strokeWidth="0.7" />

        {/* Visor */}
        <rect x="28.5" y="24.5" width="43" height="23" rx="11" fill={`url(#${g('visor')})`} />
        <rect
          x="26.6"
          y="26.6"
          width="46.8"
          height="24.8"
          rx="11.4"
          fill="none"
          stroke="#4a7ba8"
          strokeOpacity="0.4"
          strokeWidth="0.8"
        />

        {/* Static eye bloom — never moves, so no filter is re-rasterised */}
        <ellipse cx="41.1" cy="36" rx="8.4" ry="7.2" fill={`url(#${g('eyeglow')})`} />
        <ellipse cx="58.9" cy="36" rx="8.4" ry="7.2" fill={`url(#${g('eyeglow')})`} />

        {/* Eyes — the only thing that tracks the cursor */}
        <g className="vr-eyes">
          <rect className="vr-eye" x="37.4" y="31.6" width="7.4" height="8.8" rx="2.6" fill={`url(#${g('eye')})`} />
          <rect className="vr-eye" x="55.2" y="31.6" width="7.4" height="8.8" rx="2.6" fill={`url(#${g('eye')})`} />
          {/* Catchlights */}
          <rect className="vr-catchlight" x="38.7" y="33" width="2.1" height="2.2" rx="0.9" fill="#ffffff" opacity="0.85" />
          <rect className="vr-catchlight" x="56.5" y="33" width="2.1" height="2.2" rx="0.9" fill="#ffffff" opacity="0.85" />
        </g>

        {/* Thinking sweep, clipped to the visor */}
        <g clipPath={`url(#${g('visorclip')})`}>
          <rect className="vr-scan" x="-16" y="24.5" width="16" height="23" fill={`url(#${g('scan')})`} />
        </g>

        {/* Visor glass reflection */}
        <path
          d="M32 29.5 Q37.5 26 45 25.6"
          stroke="#dff2ff"
          strokeOpacity="0.3"
          strokeWidth="1.3"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
});
