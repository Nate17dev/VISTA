import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Minus, Plus, RotateCcw, RotateCw, Undo2 } from 'lucide-react';
import { fitScale, HOME, nearestTurn, nearness, PITCH_MAX, PITCH_MIN, plan, project, roomAt, ZOOM_MAX, ZOOM_MIN, type View } from '@/lib/building';
import type { RoomStatus } from '@/lib/coverage';
import { cn } from '@/lib/format';
import { IconButton } from '@/ui';
import { drawBuilding, readPalette, type RoomLook } from './drawBuilding';

export interface Room {
  id: string;
  status: RoomStatus;
  /** How brightly the room is lit, 0 to 1. */
  light: number;
}

interface Angles {
  yaw: number;
  pitch: number;
  zoom: number;
}

/** Where the building is seen from. Shared, so the small preview turns along with the large one. */
export interface Camera {
  now: Angles;
  want: Angles;
  watchers: Set<() => void>;
}

export const newCamera = (): Camera => ({ now: { ...HOME, yaw: HOME.yaw - 0.7 }, want: { ...HOME }, watchers: new Set() });

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

/** The building, drawn in 3D. With `onPick` it can be turned, zoomed and clicked. */
export function Building({ rooms, camera, selected, onPick, label, children, className }: {
  rooms: Room[];
  camera: Camera;
  selected?: string | null;
  onPick?: (id: string) => void;
  /** Said by screen readers in place of the picture. */
  label: string;
  /** What stands in each room, by room number; `compact` when there is no space for every name. */
  children?: (index: number, compact: boolean) => ReactNode;
  className?: string;
}): JSX.Element {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();
  const floor = useMemo(() => plan(rooms.length), [rooms.length]);
  const [grabbing, setGrabbing] = useState(false);
  const [compact, setCompact] = useState(false);

  // What the drawing loop reads; React only tells it that something changed.
  const live = useRef({ rooms, selected, hover: null as string | null, view: null as View | null, looks: new Map<string, { light: number; lift: number }>() });
  live.current.rooms = rooms;
  live.current.selected = selected;
  const wake = useRef<() => void>(() => undefined);
  const drives = Boolean(onPick);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    let palette = readPalette();
    let raf = 0;
    let last = 0;
    let W = 0;
    let H = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const frame = (t: number): void => {
      raf = 0;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
      last = t;
      let moving = false;
      /** Eases a value to its goal and keeps the loop going until it arrives. */
      const ease = (from: number, to: number, rate: number): number => {
        if (reduced || Math.abs(to - from) < 0.0008) return to;
        moving = true;
        return from + (to - from) * (1 - Math.exp(-dt * rate));
      };
      if (drives) {
        const { now, want } = camera;
        const was = `${now.yaw} ${now.pitch} ${now.zoom}`;
        now.yaw = ease(now.yaw, want.yaw, 9);
        now.pitch = ease(now.pitch, want.pitch, 9);
        now.zoom = ease(now.zoom, want.zoom, 9);
        if (was !== `${now.yaw} ${now.pitch} ${now.zoom}`) camera.watchers.forEach((w) => w !== request && w());
      }
      const s = live.current;
      const looks: RoomLook[] = s.rooms.map((r) => {
        const old = s.looks.get(r.id) ?? { light: 0, lift: 0 };
        const next = { light: ease(old.light, r.light, 3.5), lift: ease(old.lift, r.id === s.selected ? 1 : r.id === s.hover ? 0.5 : 0, 12) };
        s.looks.set(r.id, next);
        return { id: r.id, status: r.status, ...next, hover: r.id === s.hover, selected: r.id === s.selected };
      });
      const { yaw, pitch, zoom } = camera.now;
      const v: View = { yaw, pitch, scale: fitScale(s.rooms.length, W, H) * (drives ? zoom : 1), cx: W / 2, cy: H / 2 + (drives ? 0 : H * 0.03) };
      s.view = v;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      drawBuilding(ctx, v, looks, palette);
      floor.rooms.forEach((r, i) => {
        const tag = tags.current[i];
        if (!tag) return;
        const p = project([r.x, r.y, 16 * looks[i].lift + 14], v);
        tag.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`;
        tag.style.zIndex = String(500 + Math.round(nearness(r.x, r.y, yaw)));
        tag.style.visibility = 'visible';
      });
      if (moving) request();
      else last = 0;
    };
    const request = (): void => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    wake.current = request;
    camera.watchers.add(request);

    const size = new ResizeObserver(() => {
      W = el.clientWidth;
      H = el.clientHeight;
      setCompact(W < 640);
      el.width = Math.max(1, Math.round(W * dpr));
      el.height = Math.max(1, Math.round(H * dpr));
      request();
    });
    size.observe(el);
    const theme = new MutationObserver(() => {
      palette = readPalette();
      request();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      cancelAnimationFrame(raf);
      camera.watchers.delete(request);
      size.disconnect();
      theme.disconnect();
    };
  }, [camera, drives, floor, reduced]);

  useEffect(() => wake.current(), [rooms, selected]);

  const turn = (by: Partial<Angles>): void => {
    const w = camera.want;
    w.yaw += by.yaw ?? 0;
    w.pitch = clamp(w.pitch + (by.pitch ?? 0), PITCH_MIN, PITCH_MAX);
    w.zoom = clamp(w.zoom + (by.zoom ?? 0), ZOOM_MIN, ZOOM_MAX);
    wake.current();
  };
  const home = (): void => {
    camera.want = { ...HOME, yaw: nearestTurn(camera.want.yaw, HOME.yaw) };
    wake.current();
  };

  const drag = useRef<{ x: number; y: number; t: number; vx: number; moved: number } | null>(null);
  const under = (e: PointerEvent): string | null => {
    const box = e.currentTarget.getBoundingClientRect();
    const v = live.current.view;
    return (v && rooms[roomAt({ x: e.clientX - box.left, y: e.clientY - box.top }, floor.rooms, v)]?.id) || null;
  };
  const hover = (id: string | null): void => {
    if (live.current.hover === id) return;
    live.current.hover = id;
    wake.current();
  };

  if (!onPick) return <canvas ref={canvas} role="img" aria-label={label} className={cn('block w-full', className)} />;

  const onKey = (e: KeyboardEvent): void => {
    if (e.target !== e.currentTarget) return;
    const step: Record<string, () => void> = {
      ArrowLeft: () => turn({ yaw: 0.26 }),
      ArrowRight: () => turn({ yaw: -0.26 }),
      ArrowUp: () => turn({ pitch: -0.12 }),
      ArrowDown: () => turn({ pitch: 0.12 }),
      '+': () => turn({ zoom: 0.15 }),
      '=': () => turn({ zoom: 0.15 }),
      '-': () => turn({ zoom: -0.15 }),
      Home: home,
    };
    if (!step[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    step[e.key]();
  };

  return (
    <div
      role="group"
      aria-label={label}
      aria-describedby="building-help"
      tabIndex={0}
      onKeyDown={onKey}
      className={cn('relative isolate overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/60', className)}
    >
      <canvas
        ref={canvas}
        aria-hidden
        className={cn('block h-full w-full touch-pan-y select-none', grabbing ? 'cursor-grabbing' : 'cursor-grab')}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, moved: 0 };
          setGrabbing(true);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return hover(under(e));
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          d.moved += Math.abs(dx) + Math.abs(dy);
          d.vx = dx / Math.max(8, e.timeStamp - d.t);
          Object.assign(d, { x: e.clientX, y: e.clientY, t: e.timeStamp });
          if (d.moved > 5) turn({ yaw: -dx * 0.008, pitch: dy * 0.005 });
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          setGrabbing(false);
          if (!d) return;
          if (d.moved <= 5) {
            const id = under(e);
            if (id) onPick(id);
          } else if (!reduced && e.timeStamp - d.t < 60) turn({ yaw: clamp(-d.vx * 0.9, -1.4, 1.4) }); // a flick keeps turning
        }}
        onPointerCancel={() => {
          drag.current = null;
          setGrabbing(false);
        }}
        onPointerLeave={() => hover(null)}
      />
      {rooms.map((r, i) => (
        <div
          key={r.id}
          ref={(el) => (tags.current[i] = el)}
          className="invisible absolute left-0 top-0"
          onMouseEnter={() => hover(r.id)}
          onMouseLeave={() => hover(null)}
        >
          {children?.(i, compact)}
        </div>
      ))}
      <div className="absolute bottom-3 right-3 z-[1000] flex gap-1 rounded-xl border border-line bg-panel/85 p-1">
        <IconButton label="Turn left" onClick={() => turn({ yaw: Math.PI / 4 })}><RotateCw className="h-4 w-4" /></IconButton>
        <IconButton label="Turn right" onClick={() => turn({ yaw: -Math.PI / 4 })}><RotateCcw className="h-4 w-4" /></IconButton>
        <IconButton label="Zoom in" onClick={() => turn({ zoom: 0.15 })}><Plus className="h-4 w-4" /></IconButton>
        <IconButton label="Zoom out" onClick={() => turn({ zoom: -0.15 })}><Minus className="h-4 w-4" /></IconButton>
        <IconButton label="Reset the view" onClick={home}><Undo2 className="h-4 w-4" /></IconButton>
      </div>
      <p id="building-help" className={cn('pointer-events-none absolute bottom-5 left-5 text-xs text-ink-faint', compact && 'sr-only')}>
        Drag to turn, click a room to see more
        <span className="sr-only">. With the keyboard, use the arrow keys to turn, plus and minus to zoom, and Home to reset.</span>
      </p>
    </div>
  );
}
