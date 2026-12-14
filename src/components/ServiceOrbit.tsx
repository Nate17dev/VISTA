import { AiProviderName } from '@/components/AiProviderName';
import { useMemo } from 'react';
import { DemoNote } from './DemoNote';
import type { BackendState } from '@/lib/bridge';
import type { AIConfig, OpsToolStatus, ScannerInfo } from '@/lib/types';

const OK = 'rgb(var(--c-ok))';
const WARN = 'rgb(var(--c-warn))';
const IDLE = 'rgb(var(--c-ink-faint))';
const AI = 'rgb(var(--c-ai))';
const CYAN = 'rgb(var(--c-viz))';

const W = 1000;
const H = 560;
const CX = 490;
const CY = 300;

type State = 'ready' | 'attention' | 'unavailable';
const COLOR: Record<State, string> = { ready: OK, attention: WARN, unavailable: IDLE };

interface OrbitNode {
  id: string;
  label: string;
  sub: string;
  state: State;
  x: number;
  y: number;
}

/** Fixed, hand-authored positions: distance from the core is trust distance, not a computed layout. */
const POS: Record<string, [number, number]> = {
  nuclei: [475, 140],
  nmap: [232, 222],
  ipc: [330, 278],
  backend: [590, 228],
  zap: [762, 196],
  nikto: [838, 352],
  database: [572, 372],
  clamav: [448, 462],
  yara: [190, 338],
};

function scannerNode(id: string, label: string, s: ScannerInfo | undefined): OrbitNode {
  const [x, y] = POS[id];
  if (!s) return { id, label, sub: 'not checked', state: 'unavailable', x, y };
  const state: State = s.health === 'ready' ? 'ready' : s.health === 'degraded' ? 'attention' : 'unavailable';
  const word = s.health === 'ready' ? 'ready' : s.health === 'missing' ? 'not installed' : s.health;
  return { id, label, sub: s.version && s.health === 'ready' ? `${s.version} · ${word}` : word, state, x, y };
}

function opsNode(id: string, label: string, t: OpsToolStatus | undefined): OrbitNode {
  const [x, y] = POS[id];
  if (!t) return { id, label, sub: 'not checked', state: 'unavailable', x, y };
  if (t.signatures?.stale) return { id, label, sub: t.signatures.age_days === null ? 'signature DB stale' : `DB ${t.signatures.age_days} d old`, state: 'attention', x, y };
  if (t.state === 'ready') return { id, label, sub: t.version ? `${t.version} · ready` : 'ready', state: 'ready', x, y };
  if (t.state === 'degraded' || t.state === 'configuration_required' || t.state === 'not_tested') return { id, label, sub: t.state.replace(/_/g, ' '), state: 'attention', x, y };
  return { id, label, sub: t.state === 'not_installed' ? 'unavailable' : t.state.replace(/_/g, ' '), state: 'unavailable', x, y };
}

/**
 * VISTA's own service boundary, drawn as trust distance from the core.
 * Scanners and local services sit on the inner rings; the AI provider - a
 * third party over the network - sits on the far outer ring behind a dashed
 * link. The demo workspace is drawn apart with a broken link, because sample
 * data never touches the live backend. Every node's state is a real check.
 */
export function ServiceOrbit({
  scanners,
  ops,
  backendState,
  databaseOk,
  desktop,
  aiConfig,
  aiTestOk,
  dataMode,
}: {
  scanners: ScannerInfo[];
  ops: OpsToolStatus[] | null;
  backendState: BackendState;
  databaseOk: boolean | null;
  desktop: boolean;
  aiConfig: AIConfig | null;
  /** The last connection test's outcome this session, if one ran. */
  aiTestOk: boolean | null;
  dataMode: 'live' | 'demo' | 'offline';
}): JSX.Element {
  const nodes = useMemo<OrbitNode[]>(() => {
    const byName = (n: string) => scanners.find((s) => s.name === n);
    const tool = (n: string) => ops?.find((t) => t.name === n);
    const backend: State = backendState === 'ready' ? 'ready' : backendState === 'starting' ? 'attention' : 'unavailable';
    const [bx, by] = POS.backend;
    const [dx, dy] = POS.database;
    const [ix, iy] = POS.ipc;
    return [
      scannerNode('nuclei', 'Nuclei', byName('nuclei')),
      scannerNode('nmap', 'Nmap', byName('nmap')),
      scannerNode('zap', 'OWASP ZAP', byName('zap')),
      scannerNode('nikto', 'Nikto', byName('nikto')),
      opsNode('yara', 'YARA', tool('yara')),
      opsNode('clamav', 'ClamAV', tool('clamav')),
      { id: 'backend', label: 'Flask backend', sub: backend === 'ready' ? 'healthy' : backendState, state: backend, x: bx, y: by },
      {
        id: 'database',
        label: 'Local database',
        sub: databaseOk === null ? 'not checked' : databaseOk ? 'healthy' : 'unavailable',
        state: databaseOk ? 'ready' : 'unavailable',
        x: dx,
        y: dy,
      },
      { id: 'ipc', label: 'IPC allowlist', sub: desktop ? 'enforced' : 'outside desktop app', state: desktop ? 'ready' : 'unavailable', x: ix, y: iy },
    ];
  }, [scanners, ops, backendState, databaseOk, desktop]);

  const keyOk = Boolean(aiConfig && (aiConfig.key.configured || aiConfig.key.required === false));
  const aiState = !aiConfig || !aiConfig.settings.enabled ? 'unavailable' : keyOk ? 'ready' : 'attention';
  const aiSub = !aiConfig
    ? 'unavailable'
    : !aiConfig.settings.enabled
      ? 'disabled'
      : !keyOk
        ? 'needs a key'
        : aiTestOk === true
          ? 'connected'
          : aiTestOk === false
            ? 'test failed'
            : 'configured';
  const NIM: [number, number] = [918, 216];

  return (
    <div className="flex h-full w-full flex-col">
      {/* Fills the panel's free space and scales to fit, so it is never shrink-wrapped to nothing. */}
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" className="block min-h-0 w-full flex-1" role="img" aria-label="VISTA service trust map">
        <defs>
          <radialGradient id="orbit-core-glow">
            <stop offset="0%" stopColor={CYAN} stopOpacity="0.22" />
            <stop offset="100%" stopColor={CYAN} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="orbit-ai-glow">
            <stop offset="0%" stopColor={AI} stopOpacity="0.55" />
            <stop offset="100%" stopColor={AI} stopOpacity="0" />
          </radialGradient>
          <filter id="orbit-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        <ellipse cx={CX} cy={CY} rx={210} ry={150} fill="url(#orbit-core-glow)" />
        <ellipse cx={CX} cy={CY} rx={205} ry={92} fill="none" stroke="rgb(var(--c-line) / 0.16)" />
        <ellipse cx={CX} cy={CY} rx={350} ry={168} fill="none" stroke="rgb(var(--c-line) / 0.2)" strokeDasharray="2 5" />
        <ellipse cx={CX} cy={CY} rx={465} ry={232} fill="none" stroke="rgb(var(--c-line) / 0.16)" strokeDasharray="2 6" />

        {nodes.map((n) => (
          <line
            key={`l-${n.id}`}
            x1={CX}
            y1={CY}
            x2={n.x}
            y2={n.y}
            stroke={COLOR[n.state]}
            strokeOpacity={n.state === 'unavailable' ? 0.15 : 0.45}
            strokeDasharray={n.state === 'unavailable' ? '3 5' : undefined}
          />
        ))}
        <line x1={CX} y1={CY} x2={NIM[0]} y2={NIM[1]} stroke={AI} strokeOpacity={0.6} strokeDasharray="4 5" />
        <line x1={NIM[0] + 40} y1={NIM[1] - 6} x2={NIM[0] + 76} y2={NIM[1] - 10} stroke={AI} strokeOpacity={0.7} strokeDasharray="2 4" />
        <circle cx={NIM[0] + 78} cy={NIM[1] - 10} r={3} fill={AI} />

        {nodes.map((n) => {
          const c = COLOR[n.state];
          const off = n.state === 'unavailable';
          return (
            <g key={n.id}>
              {!off && <circle cx={n.x} cy={n.y} r={16} fill={c} opacity={0.25} filter="url(#orbit-soft)" />}
              <circle cx={n.x} cy={n.y} r={13} fill="rgb(var(--c-panel))" stroke={c} strokeWidth={2} strokeDasharray={off ? '3 3' : undefined} strokeOpacity={off ? 0.7 : 1} />
              <circle cx={n.x} cy={n.y} r={4.5} fill={c} opacity={off ? 0.6 : 1} />
              <text x={n.x} y={n.y - 38} textAnchor="middle" className={off ? 'fill-ink-faint' : 'fill-ink'} fontSize={14} fontWeight={600}>
                {n.label}
              </text>
              <text x={n.x} y={n.y - 22} textAnchor="middle" fill={c} fontSize={11.5} className="font-mono" letterSpacing={0.4}>
                {n.sub}
              </text>
            </g>
          );
        })}

        <g>
          <circle cx={NIM[0]} cy={NIM[1]} r={46} fill="url(#orbit-ai-glow)" />
          <ellipse cx={NIM[0]} cy={NIM[1]} rx={42} ry={14} fill="none" stroke={AI} strokeOpacity={0.5} />
          <circle cx={NIM[0]} cy={NIM[1]} r={24} fill="rgb(var(--c-raised))" stroke={AI} strokeWidth={2.5} />
          <circle cx={NIM[0]} cy={NIM[1]} r={8} fill={aiState === 'unavailable' ? IDLE : AI} />
          <text x={NIM[0]} y={NIM[1] + 48} textAnchor="middle" className="fill-ink" fontSize={15} fontWeight={600}>
            <AiProviderName />
          </text>
          <text x={NIM[0]} y={NIM[1] + 64} textAnchor="middle" fill={aiState === 'ready' ? AI : aiState === 'attention' ? WARN : IDLE} fontSize={12}>
            {aiSub}
          </text>
        </g>

        <g>
          <ellipse cx={CX} cy={CY} rx={60} ry={24} fill="rgb(var(--c-viz) / 0.08)" stroke={CYAN} strokeWidth={2} />
          <ellipse cx={CX} cy={CY} rx={44} ry={16} fill="none" stroke={CYAN} strokeOpacity={0.5} />
          <circle cx={CX} cy={CY} r={22} fill="rgb(var(--c-panel))" stroke={CYAN} strokeWidth={2} />
          <path d={`M ${CX - 8} ${CY - 8} L ${CX} ${CY + 8} L ${CX + 8} ${CY - 8}`} fill="none" stroke={CYAN} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          <text x={CX} y={CY + 44} textAnchor="middle" className="fill-ink-faint" fontSize={12}>
            VISTA core
          </text>
        </g>

        {/* Sample data is served by the renderer itself and never reaches the backend: a broken link, always. */}
        <g>
          <rect x={56} y={474} width={198} height={58} rx={10} fill="rgb(var(--c-panel) / 0.8)" stroke="rgb(var(--c-line) / 0.35)" strokeDasharray="4 4" />
          <text x={78} y={500} className="fill-ink" fontSize={13.5} fontWeight={600}>
            🔒 Demo workspace
          </text>
          <text x={78} y={518} className="fill-ink-faint" fontSize={11}>
            {dataMode === 'demo' ? 'isolated · active now' : 'isolated · no link to live data'}
          </text>
          <line x1={258} y1={503} x2={318} y2={503} stroke="rgb(var(--sev-critical))" strokeWidth={1.5} strokeDasharray="3 4" />
          <text x={330} y={508} textAnchor="middle" fill="rgb(var(--sev-critical))" fontSize={16} fontWeight={700}>
            ×
          </text>
        </g>
      </svg>
      <div className="flex flex-wrap items-center gap-x-[14px] gap-y-1 pt-[6px] text-[10px] text-ink-muted">
        <Legend color={OK} label="Ready" />
        <Legend color={WARN} label="Needs attention" />
        <Legend color={IDLE} label="Unavailable" />
        <Legend color={AI} label="External AI" />
        <DemoNote className="ml-auto" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }): JSX.Element {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-[5px] w-[5px] rounded-full" style={{ background: color }} aria-hidden />
      {label}
    </span>
  );
}
