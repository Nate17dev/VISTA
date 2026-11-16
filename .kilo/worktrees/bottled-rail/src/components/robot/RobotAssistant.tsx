import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { prefersReducedMotion, hasFinePointer } from '@/utils/pointer';
import { useAppState } from '@/hooks/useAppState';
import { useIsCompact, useIsMobile } from '@/hooks/useMediaQuery';
import { useRobotFlight, ROBOT_TRAIL_LENGTH } from '@/hooks/useRobotFlight';
import { useVistaAssistant } from '@/hooks/useVistaAssistant';
import { VistaRobot } from './VistaRobot';
import type { RobotExpression } from './VistaRobot';
import { AssistantChat } from './AssistantChat';
import { screenContextFor } from './context';
import { onAssistantSummon } from '@/services/assistant-bus';
import { snapshot as findingSnapshot } from '@/services/vulnerabilities.service';

/** Quiet for this long with no pointer, key or route activity and the robot dozes. */
const SLEEP_AFTER_MS = 45_000;

type Phase = 'idle' | 'launching' | 'open' | 'closing';

/**
 * VISTA AI — the flying assistant.
 *
 * The robot is the launcher: there is no chat bubble button anywhere in the
 * product. It holds station in the lower right, notices the cursor, and when
 * you call it, it flies into the header of the panel it just opened and
 * becomes the assistant's avatar. One robot, one continuous object.
 *
 * Everything that moves per-frame is handled by `useRobotFlight`, which writes
 * transforms straight to the DOM. This component only re-renders when
 * something genuinely changes state — a phase, an expression, a message.
 */
export function RobotAssistant(): JSX.Element | null {
  const { motion, assistantEnabled } = useAppState();
  const location = useLocation();
  const isMobile = useIsMobile();
  const isCompact = useIsCompact();

  const [phase, setPhase] = useState<Phase>('idle');
  const [expanded, setExpanded] = useState(false);
  const [expression, setExpression] = useState<RobotExpression>('idle');
  const [hovered, setHovered] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [dictating, setDictating] = useState(false);

  const slotRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);

  const screen = useMemo(() => screenContextFor(location.pathname), [location.pathname]);

  /* ── Real posture drives the warning state ────────────────────────────
   * Amber means this workspace actually holds open critical findings. It
   * stands down on the screens where you are already looking at them, so it
   * stays a signal rather than permanent decoration. */
  const criticalOpen = useMemo(
    () => findingSnapshot().filter((f) => f.severity === 'critical' && !['resolved', 'false-positive'].includes(f.status)).length,
    [location.pathname],
  );
  const onTriageScreen = location.pathname.startsWith('/vulnerabilities');
  const reduced = motion === 'reduced' || prefersReducedMotion();

  const chat = useVistaAssistant(screen, setExpression);

  const size = isMobile ? 44 : isCompact ? 54 : 64;
  const radius = size * 0.62;
  const docked = phase === 'open' || phase === 'closing';

  const flight = useRobotFlight({
    enabled: assistantEnabled,
    reduced,
    radius,
    docked,
    dockRef: slotRef,
    follow: docked ? { dx: 0, dy: 0 } : screen.follow,
    bottomInset: isMobile ? 64 : 0,
  });

  /* ── Any modal, drawer or palette takes precedence over the robot ── */
  useEffect(() => {
    const check = (): void => {
      setOverlayOpen(document.querySelector('[aria-modal="true"]') !== null);
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: false });
    return () => observer.disconnect();
  }, []);

  /* ── Toasts move aside while the panel is up ──────────────────────── */
  useEffect(() => {
    const root = document.documentElement;
    if (docked) root.dataset.assistant = 'open';
    else delete root.dataset.assistant;
    return () => {
      delete root.dataset.assistant;
    };
  }, [docked]);

  const open = useCallback(() => {
    if (phase !== 'idle') return;
    setPhase('launching');
    setExpression('listening');
    setPulseKey((k) => k + 1);
    // Long enough for the activation pulse to read before the glass arrives.
    window.setTimeout(
      () => {
        setPhase('open');
        setExpression('idle');
      },
      reduced ? 0 : 260,
    );
  }, [phase, reduced]);

  const close = useCallback(() => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setPhase('closing');
    setExpression('idle');
    closeTimer.current = window.setTimeout(() => setPhase('idle'), reduced ? 0 : 190);
  }, [reduced]);

  useEffect(
    () => () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  /* ── Summoned from elsewhere: the command bar, palette, empty states ─ */
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const chatRef = useRef(chat);
  chatRef.current = chat;
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(
    () =>
      onAssistantSummon(({ prompt }) => {
        if (phaseRef.current === 'idle') openRef.current();
        if (!prompt) return;
        // Let the panel finish materialising before the answer starts landing.
        window.setTimeout(() => void chatRef.current.ask(prompt), reduced ? 40 : 460);
      }),
    [reduced],
  );

  /* ── Dozing after a long quiet spell ──────────────────────────────── */
  useEffect(() => {
    if (!assistantEnabled) return;
    let timer = window.setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
    const wake = (): void => {
      setAsleep((sleeping) => (sleeping ? false : sleeping));
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
    };
    const events: (keyof WindowEventMap)[] = ['pointerdown', 'pointermove', 'keydown', 'wheel'];
    events.forEach((event) => window.addEventListener(event, wake, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((event) => window.removeEventListener(event, wake));
    };
  }, [assistantEnabled]);

  // Opening the panel, changing screen or a reply arriving all count as life.
  useEffect(() => {
    setAsleep(false);
  }, [location.pathname, phase, chat.busy]);

  /* ── Escape closes the panel, wherever focus is ───────────────────── */
  useEffect(() => {
    if (phase !== 'open') return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
        window.setTimeout(() => buttonRef.current?.focus(), 220);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, close]);

  if (!assistantEnabled) return null;

  // Hover only means something with a real pointer.
  const fine = hasFinePointer();
  const resting: RobotExpression =
    asleep && !docked
      ? 'sleep'
      : criticalOpen > 0 && !onTriageScreen && !docked
        ? 'warning'
        : screen.attentive
          ? 'listening'
          : 'idle';
  const current: RobotExpression = dictating
    ? 'listening'
    : expression !== 'idle'
      ? expression
      : hovered && fine
        ? 'hover'
        : resting;

  return (
    <>
      {/* ── Flight layer: never intercepts a click except on the robot ── */}
      <div
        className={cn('vista-robot-layer pointer-events-none fixed inset-0 z-[1260]', overlayOpen && 'vista-robot-layer--recede')}
        aria-hidden={overlayOpen ? 'true' : undefined}
      >
        {/* Propulsion trail */}
        {!reduced
          ? Array.from({ length: ROBOT_TRAIL_LENGTH }, (_, i) => (
              <span
                key={i}
                ref={(el) => {
                  flight.trailRef.current[i] = el;
                }}
                className="vista-robot-trail"
                style={{ width: size * 0.3, height: size * 0.3 }}
                aria-hidden="true"
              />
            ))
          : null}

        {/* The robot itself */}
        <div
          ref={flight.bodyRef}
          className="vista-robot-body"
          data-phase={phase}
          data-docked={docked ? 'true' : undefined}
          data-reduced={reduced ? 'true' : undefined}
        >
          {/* Activation pulse, replayed by remounting on each click */}
          {phase !== 'idle' && !reduced ? <span key={pulseKey} className="vista-robot-pulse" aria-hidden="true" /> : null}

          <button
            ref={buttonRef}
            type="button"
            aria-label={docked ? 'Close VISTA AI Assistant' : 'Open VISTA AI Assistant'}
            aria-expanded={docked}
            data-cursor="target"
            onClick={() => (docked ? close() : open())}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            className="vista-robot-button pointer-events-auto"
          >
            {/* Constant size; docking scales it with a transition instead,
                so the robot shrinks into the header rather than snapping. */}
            <VistaRobot expression={current} size={size} still={reduced} />
          </button>

          {/* A quiet nudge the first time, then never again */}
          {!docked && hovered && fine ? (
            <span className="vista-robot-hint">
              {criticalOpen > 0 && !onTriageScreen ? `${criticalOpen} critical open — ask VISTA AI` : 'Ask VISTA AI'}
            </span>
          ) : null}
        </div>
      </div>

      {/* ── The panel ──────────────────────────────────────────────────── */}
      {docked ? (
        <AssistantChat
          closing={phase === 'closing'}
          expanded={expanded && !isMobile}
          robotSlotRef={slotRef}
          context={screen}
          reduced={reduced}
          chat={chat}
          onClose={close}
          onMinimize={close}
          onToggleExpand={() => setExpanded((v) => !v)}
          onVoiceState={setDictating}
        />
      ) : null}
    </>
  );
}
