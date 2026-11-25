import { useMemo } from 'react';
import { ACCENT_HEX, AI_HEX, SCANNER_LABEL } from '@/lib/format';
import type { BackendState } from '@/lib/bridge';
import type { AIConfig, ScannerInfo } from '@/lib/types';

const OK_HEX = '#3ecf8e';
const WARN_HEX = '#f5c451';
const BAD_HEX = '#ff5c5c';
const IDLE_HEX = '#54545c';

const SIZE = 360;
const CENTER = SIZE / 2;
const INNER_R = 92;
const OUTER_R = 150;

function polar(r: number, angleDeg: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [CENTER + r * Math.cos(rad), CENTER + r * Math.sin(rad)];
}

interface OrbitNode {
  id: string;
  label: string;
  sub: string;
  color: string;
  ring: 'inner' | 'outer';
  dashed?: boolean;
}

function scannerColor(health: ScannerInfo['health']): string {
  switch (health) {
    case 'ready':
      return OK_HEX;
    case 'degraded':
      return WARN_HEX;
    case 'error':
    case 'blocked':
      return BAD_HEX;
    default:
      return IDLE_HEX;
  }
}

function backendColor(state: BackendState): string {
  if (state === 'ready') return OK_HEX;
  if (state === 'starting') return WARN_HEX;
  return BAD_HEX;
}

/**
 * VISTA's own service boundary, drawn as trust distance from the core - not a
 * force layout. Scanners and the local backend sit on the inner, trusted
 * ring; the AI provider (a third party over the network) sits on an outer
 * ring joined by a dashed line. Every node's color is a real, already-fetched
 * state - nothing here is computed or invented for the picture.
 */
export function ServiceOrbit({
  scanners,
  backendState,
  aiConfig,
  dataMode,
}: {
  scanners: ScannerInfo[];
  backendState: BackendState;
  aiConfig: AIConfig | null;
  dataMode: 'live' | 'demo' | 'offline';
}): JSX.Element {
  const inner = useMemo<OrbitNode[]>(() => {
    const nodes: OrbitNode[] = scanners.map((s) => ({
      id: s.name,
      label: SCANNER_LABEL[s.name] ?? s.name,
      sub: s.health === 'ready' ? s.version ?? 'ready' : s.health,
      color: scannerColor(s.health),
      ring: 'inner',
    }));
    nodes.push({ id: 'backend', label: 'Local backend', sub: backendState, color: backendColor(backendState), ring: 'inner' });
    return nodes;
  }, [scanners, backendState]);

  const aiColor = !aiConfig ? IDLE_HEX : !aiConfig.settings.enabled ? IDLE_HEX : aiConfig.key.configured ? OK_HEX : WARN_HEX;
  const outer: OrbitNode[] = [
    {
      id: 'ai',
      label: 'NVIDIA NIM',
      sub: !aiConfig ? 'unknown' : !aiConfig.settings.enabled ? 'disabled' : aiConfig.key.configured ? 'connected' : 'needs a key',
      color: aiColor,
      ring: 'outer',
      dashed: true,
    },
  ];

  const demoActive = dataMode === 'demo';

  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} role="img" aria-label="VISTA service trust map">
        <circle cx={CENTER} cy={CENTER} r={OUTER_R} fill="none" stroke="currentColor" className="text-line" strokeDasharray="2 6" />
        <circle cx={CENTER} cy={CENTER} r={INNER_R} fill="none" stroke="currentColor" className="text-line-strong" />

        {outer.map((n, i) => {
          const angle = (360 / outer.length) * i + 20;
          const [x, y] = polar(OUTER_R, angle);
          const [cx, cy] = polar(INNER_R, angle);
          return (
            <g key={n.id}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke={n.color} strokeOpacity={0.5} strokeWidth={1} strokeDasharray={n.dashed ? '3 4' : undefined} />
              <circle cx={x} cy={y} r={10} fill={n.color} fillOpacity={0.18} stroke={n.color} strokeWidth={1.5} />
              <circle cx={x} cy={y} r={3.5} fill={n.color} />
              <text x={x} y={y - 18} textAnchor="middle" className="fill-ink font-mono text-[10px] font-medium">
                {n.label}
              </text>
              <text x={x} y={y + 24} textAnchor="middle" className="fill-ink-faint text-[9px] uppercase tracking-wider">
                {n.sub}
              </text>
            </g>
          );
        })}

        {inner.map((n, i) => {
          const angle = (360 / inner.length) * i;
          const [x, y] = polar(INNER_R, angle);
          return (
            <g key={n.id}>
              <line x1={CENTER} y1={CENTER} x2={x} y2={y} stroke={n.color} strokeOpacity={0.35} strokeWidth={1} />
              <circle cx={x} cy={y} r={9} fill={n.color} fillOpacity={0.18} stroke={n.color} strokeWidth={1.5} />
              <circle cx={x} cy={y} r={3} fill={n.color} />
              <text x={x} y={y - 15} textAnchor="middle" className="fill-ink font-mono text-[10px] font-medium">
                {n.label}
              </text>
              <text x={x} y={y + 20} textAnchor="middle" className="fill-ink-faint text-[9px] uppercase tracking-wider">
                {n.sub}
              </text>
            </g>
          );
        })}

        <circle cx={CENTER} cy={CENTER} r={22} fill={ACCENT_HEX} fillOpacity={0.12} stroke={ACCENT_HEX} strokeWidth={1.5} />
        <text x={CENTER} y={CENTER - 2} textAnchor="middle" className="fill-ink font-display text-[11px] font-semibold">
          VISTA
        </text>
        <text x={CENTER} y={CENTER + 11} textAnchor="middle" className="fill-ink-faint text-[8px] uppercase tracking-wider">
          core
        </text>

        {/* Demo workspace: a real data-mode flag (src/app/session.tsx), not a fabricated boundary. */}
        <g>
          {(() => {
            const [bx, by] = [54, SIZE - 30];
            const color = demoActive ? BAD_HEX : IDLE_HEX;
            return (
              <>
                <line x1={bx + 46} y1={by - 4} x2={CENTER - INNER_R + 4} y2={CENTER + 8} stroke={color} strokeOpacity={0.5} strokeWidth={1} strokeDasharray="2 4" />
                {demoActive && (
                  <text x={(bx + 46 + (CENTER - INNER_R + 4)) / 2} y={(by - 4 + (CENTER + 8)) / 2 - 4} textAnchor="middle" className="fill-bad text-[11px] font-bold">
                    ×
                  </text>
                )}
                <rect x={bx - 44} y={by - 16} width={92} height={32} rx={8} fill="none" stroke={color} strokeOpacity={0.5} strokeDasharray="2 3" />
                <text x={bx + 2} y={by - 2} textAnchor="middle" className="fill-ink text-[9px] font-semibold">
                  Demo workspace
                </text>
                <text x={bx + 2} y={by + 10} textAnchor="middle" className="fill-ink-faint text-[8px] uppercase tracking-wider">
                  {demoActive ? 'isolated · active' : 'not active'}
                </text>
              </>
            );
          })()}
        </g>
      </svg>
      <div className="min-w-0 flex-1 space-y-2 text-xs text-ink-faint">
        <p className="text-2xs uppercase tracking-[0.12em] text-ink-faint">Rings = trust distance from VISTA core · node color = last check result</p>
        <ul className="space-y-1">
          <li>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: OK_HEX }} /> Ready
          </li>
          <li>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: WARN_HEX }} /> Needs attention
          </li>
          <li>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: IDLE_HEX }} /> Unavailable / not checked
          </li>
          <li>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: AI_HEX }} aria-hidden /> Outer ring = external service (NVIDIA NIM, over the network)
          </li>
        </ul>
        <p>
          Data mode: <span className="font-mono text-ink">{dataMode}</span>
          {demoActive && ' — demo data is generated locally and never reaches the live backend or database.'}
        </p>
      </div>
    </div>
  );
}
