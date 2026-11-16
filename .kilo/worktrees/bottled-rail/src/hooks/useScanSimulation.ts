import { useCallback, useEffect, useRef, useState } from 'react';
import type { ScanLogLine, ScanPhase, ScannerId } from '@/types';
import { LIVE_LOG_SCRIPT, PHASE_SEQUENCE } from '@/services/scans.service';

export interface SimulationState {
  running: boolean;
  elapsedSec: number;
  progress: number;
  phases: ScanPhase[];
  currentPhaseIndex: number;
  logs: ScanLogLine[];
  scanners: Record<ScannerId, 'idle' | 'running' | 'done' | 'failed' | 'skipped'>;
  findings: { critical: number; high: number; medium: number; low: number };
}

const SCANNER_IDS: ScannerId[] = ['nmap', 'nuclei', 'nikto', 'zap', 'ai-engine'];

/** Which phase each scripted log line belongs to, so the pipeline and the
 *  terminal stay in step rather than drifting apart. */
const LINE_PHASE: number[] = [0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 6, 6, 7];

const MAX_LOGS = 400;

/**
 * Drives the live scan monitor.
 *
 * This is a scripted rehearsal of a scan, not a scan: it replays a fixed
 * sequence of descriptive log lines on a timer and advances the pipeline
 * alongside them. Nothing here contacts a target.
 */
export function useScanSimulation(
  autoStart = true,
  startAtLine = 0,
): SimulationState & {
  start: () => void;
  pause: () => void;
  reset: () => void;
} {
  const [running, setRunning] = useState(autoStart);
  const [lineIndex, setLineIndex] = useState(startAtLine);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [logs, setLogs] = useState<ScanLogLine[]>([]);
  const timerRef = useRef<number | null>(null);
  const seededRef = useRef(false);

  // Seed the transcript so the monitor never opens on an empty terminal.
  useEffect(() => {
    if (seededRef.current) return;
    seededRef.current = true;
    const seeded = LIVE_LOG_SCRIPT.slice(0, startAtLine).map((line, i) => ({
      id: `seed-${i}`,
      ts: new Date(Date.now() - (startAtLine - i) * 1_800).toISOString(),
      level: line.level,
      scanner: line.scanner as ScannerId | undefined,
      message: line.message,
    }));
    setLogs(seeded);
  }, [startAtLine]);

  useEffect(() => {
    if (!running) return;
    const tick = window.setInterval(() => setElapsedSec((s) => s + 1), 1_000);
    return () => window.clearInterval(tick);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    if (lineIndex >= LIVE_LOG_SCRIPT.length) return;

    const line = LIVE_LOG_SCRIPT[lineIndex];
    timerRef.current = window.setTimeout(() => {
      setLogs((current) => {
        const next: ScanLogLine = {
          id: `log-${lineIndex}-${Date.now()}`,
          ts: new Date().toISOString(),
          level: line.level,
          scanner: line.scanner as ScannerId | undefined,
          message: line.message,
        };
        const appended = [...current, next];
        return appended.length > MAX_LOGS ? appended.slice(-MAX_LOGS) : appended;
      });
      setLineIndex((i) => i + 1);
    }, line.delay);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [running, lineIndex]);

  const currentPhaseIndex = Math.min(LINE_PHASE[Math.min(lineIndex, LINE_PHASE.length - 1)], PHASE_SEQUENCE.length - 1);
  const finished = lineIndex >= LIVE_LOG_SCRIPT.length;

  const linesInPhase = LINE_PHASE.filter((p) => p === currentPhaseIndex).length;
  const linesDoneInPhase = LINE_PHASE.slice(0, lineIndex).filter((p) => p === currentPhaseIndex).length;
  const phaseProgress = finished ? 100 : Math.min(100, Math.round((linesDoneInPhase / Math.max(1, linesInPhase)) * 100));

  const phases: ScanPhase[] = PHASE_SEQUENCE.map((p, i) => ({
    id: p.id,
    label: p.label,
    status: finished ? 'complete' : i < currentPhaseIndex ? 'complete' : i === currentPhaseIndex ? 'active' : 'pending',
    progress: finished ? 100 : i < currentPhaseIndex ? 100 : i === currentPhaseIndex ? phaseProgress : 0,
  }));

  const progress = finished ? 100 : Math.round(((currentPhaseIndex + phaseProgress / 100) / PHASE_SEQUENCE.length) * 100);

  const scanners = SCANNER_IDS.reduce(
    (acc, id) => {
      const mentioned = LIVE_LOG_SCRIPT.slice(0, lineIndex).some((l) => l.scanner === id);
      const stillToCome = LIVE_LOG_SCRIPT.slice(lineIndex).some((l) => l.scanner === id);
      const aiActive = id === 'ai-engine' && currentPhaseIndex >= 5;
      const aiDone = id === 'ai-engine' && currentPhaseIndex > 5;
      if (id === 'ai-engine') {
        acc[id] = finished || aiDone ? 'done' : aiActive ? 'running' : 'idle';
      } else if (finished) {
        acc[id] = 'done';
      } else if (mentioned && stillToCome) {
        acc[id] = 'running';
      } else if (mentioned) {
        acc[id] = 'done';
      } else {
        acc[id] = 'idle';
      }
      return acc;
    },
    {} as Record<ScannerId, 'idle' | 'running' | 'done' | 'failed' | 'skipped'>,
  );

  const warnCount = logs.filter((l) => l.level === 'warn').length;
  const findings = {
    critical: Math.min(1, Math.floor(warnCount / 3)),
    high: Math.min(2, Math.floor(warnCount / 2)),
    medium: Math.min(2, Math.max(0, warnCount - 3)),
    low: Math.min(1, Math.max(0, warnCount - 4)),
  };

  const reset = useCallback(() => {
    setLineIndex(0);
    setLogs([]);
    setElapsedSec(0);
    setRunning(true);
  }, []);

  return {
    running: running && !finished,
    elapsedSec,
    progress,
    phases,
    currentPhaseIndex,
    logs,
    scanners,
    findings,
    start: () => setRunning(true),
    pause: () => setRunning(false),
    reset,
  };
}
