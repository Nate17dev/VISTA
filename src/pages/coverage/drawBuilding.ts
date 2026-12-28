import { CELL, floorOf, farToNear, plan, project, THICK, WALL, wallHeight, type Pt, type V3, type View } from '@/lib/building';
import type { RoomStatus } from '@/lib/coverage';

/** One room as it should look in this frame. `light` and `lift` run from 0 to 1. */
export interface RoomLook {
  id: string;
  status: RoomStatus;
  light: number;
  lift: number;
  hover: boolean;
  selected: boolean;
}

type RGB = [number, number, number];
export interface Palette {
  tone: Record<RoomStatus, RGB>;
  floor: RGB;
  wall: RGB;
  slab: RGB;
  lamp: RGB;
  glass: RGB;
  fog: RGB;
}

const LIME: RGB = [190, 242, 100];
const BRIGHT: RGB = [247, 255, 217];
const LIT_WALL: RGB = [205, 240, 140];

export function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: RGB): RGB => {
    const n = cs.getPropertyValue(name).trim().split(/\s+/).map(Number);
    return n.length === 3 && n.every(Number.isFinite) ? (n as RGB) : fallback;
  };
  const light = document.documentElement.dataset.theme === 'light';
  const faint = light ? ([148, 153, 166] as RGB) : v('--c-ink-faint', [113, 113, 122]);
  return {
    // On the light theme the rooms stay dark, so the line colours are the bright ones in both.
    tone: { lit: LIME, ready: LIME, setup: [251, 191, 36], unknown: [161, 161, 172], none: faint },
    floor: light ? [66, 70, 82] : [25, 25, 30],
    wall: light ? [96, 101, 116] : [46, 46, 55],
    slab: light ? [214, 218, 226] : [30, 30, 35],
    lamp: light ? [140, 145, 158] : [98, 98, 107],
    glass: light ? [44, 47, 57] : [13, 13, 16],
    fog: [168, 168, 182],
  };
}

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, alpha = 1): string => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;
const shade = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];

function trace(ctx: CanvasRenderingContext2D, pts: Pt[]): void {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
}

/** Seen from its front? Shapes are listed clockwise as seen from the front. */
const facing = (p: Pt[]): boolean => {
  let area = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length];
    area += p[i].x * q.y - q.x * p[i].y;
  }
  return area > 0;
};

/** Icon outlines on a 24 x 24 grid (Lucide, ISC licence). */
const box = (x: number, y: number, w: number, h: number): string => `M${x + 1} ${y}h${w - 2}a1 1 0 0 1 1 1v${h - 2}a1 1 0 0 1-1 1h${2 - w}a1 1 0 0 1-1-1v${2 - h}a1 1 0 0 1 1-1z`;
const ICONS: Record<string, string> = {
  services: box(16, 16, 6, 6) + box(2, 16, 6, 6) + box(9, 2, 6, 6) + 'M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8',
  vulnerabilities:
    'm8 2 1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3 3 0 1 1 6 0v1M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4',
  web_server: box(2, 2, 20, 8) + box(2, 14, 20, 8) + 'M6 6h.01M6 18h.01',
  web_app: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20',
  encryption: box(3, 11, 18, 11) + 'M7 11V7a5 5 0 0 1 10 0v4',
  signed_in: 'M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4zM16.5 7.5h.01',
  dependencies: 'm7.5 4.27 9 5.15M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16ZM3.3 7l8.7 5 8.7-5M12 22V12',
  secrets: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM8 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 10l-4.5 4.5M15 11l1 1',
  settings: 'M20 7h-9M14 17H5M14 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
};
const paths = new Map<string, Path2D>();
const iconPath = (id: string): Path2D | null => {
  if (!ICONS[id]) return null;
  if (!paths.has(id)) paths.set(id, new Path2D(ICONS[id]));
  return paths.get(id)!;
};

/** A solid block, drawing only the sides that face you. */
function block(ctx: CanvasRenderingContext2D, v: View, [x0, y0, z0]: V3, [x1, y1, z1]: V3, fill: (side: 'n' | 's' | 'e' | 'w' | 'top') => string, edge?: string, width = 1): void {
  const p = (x: number, y: number, z: number): Pt => project([x, y, z], v);
  const sides: [Parameters<typeof fill>[0], Pt[]][] = [
    ['s', [p(x0, y1, z1), p(x1, y1, z1), p(x1, y1, z0), p(x0, y1, z0)]],
    ['n', [p(x1, y0, z1), p(x0, y0, z1), p(x0, y0, z0), p(x1, y0, z0)]],
    ['e', [p(x1, y1, z1), p(x1, y0, z1), p(x1, y0, z0), p(x1, y1, z0)]],
    ['w', [p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0), p(x0, y0, z0)]],
    ['top', [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)]],
  ];
  for (const [name, pts] of sides) {
    if (!facing(pts)) continue;
    trace(ctx, pts);
    ctx.fillStyle = fill(name);
    ctx.fill();
    if (edge && name === 'top') {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
}

const WALLS = [
  { nx: 0, ny: -1, side: 's', icon: true },
  { nx: 0, ny: 1, side: 'n', icon: true },
  { nx: -1, ny: 0, side: 'e', icon: false },
  { nx: 1, ny: 0, side: 'w', icon: false },
] as const;

function drawRoom(ctx: CanvasRenderingContext2D, v: View, at: Pt, room: RoomLook, pal: Palette): void {
  const h = CELL / 2;
  const base = room.lift * 16;
  const l = room.light;
  const tone = pal.tone[room.status];
  const off = room.status === 'none';
  const strong = room.selected || room.hover;
  const edge = css(mix(tone, BRIGHT, l * 0.7), off ? 0.35 : strong ? 1 : 0.55);
  const line = (room.selected ? 2.4 : 1.3) * Math.max(0.6, v.scale);
  const k = project([at.x + 1, at.y, base], { ...v, yaw: 0 }).x - project([at.x, at.y, base], { ...v, yaw: 0 }).x;
  const mid = project([at.x, at.y, base], v);
  const glow = (radius: number, stops: [number, string][]): CanvasGradient => {
    const g = ctx.createRadialGradient(mid.x, mid.y, 0, mid.x, mid.y, radius * k);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  };

  // light spilling onto the ground around a lit room
  if (l > 0.02) {
    ctx.save();
    ctx.translate(mid.x, mid.y);
    ctx.scale(1, 0.62);
    ctx.translate(-mid.x, -mid.y);
    ctx.fillStyle = glow(CELL * 1.05, [[0, css(LIME, 0.5 * l)], [0.6, css(LIME, 0.22 * l)], [1, css(LIME, 0)]]);
    ctx.fillRect(mid.x - CELL * 1.1 * k, mid.y - CELL * 1.1 * k, CELL * 2.2 * k, CELL * 2.2 * k);
    ctx.restore();
  }

  // the floor, with its thickness
  block(ctx, v, [at.x - h, at.y - h, base - 6], [at.x + h, at.y + h, base], (s) => css(s === 'top' ? pal.floor : shade(pal.floor, 0.75)), edge, line);
  const floor = floorOf(at, v).map((p) => ({ x: p.x, y: p.y - (project([at.x, at.y, 0], v).y - mid.y) }));
  trace(ctx, floor);
  if (l > 0.02) {
    ctx.fillStyle = glow(CELL * 0.85, [[0, css(BRIGHT, l)], [0.45, css(LIME, 0.85 * l)], [1, css(LIME, 0.35 * l)]]);
    ctx.fill();
  } else if (strong && !off) {
    ctx.fillStyle = glow(CELL * 0.8, [[0, css(tone, 0.26)], [1, css(tone, 0.05)]]);
    ctx.fill();
  }

  const wall = (w: (typeof WALLS)[number]): void => {
    const top = base + wallHeight(w.nx, w.ny, v.yaw);
    const from: V3 = [at.x + (w.nx > 0 ? h - THICK : -h), at.y + (w.ny > 0 ? h - THICK : -h), base];
    const to: V3 = [at.x + (w.nx < 0 ? THICK - h : h), at.y + (w.ny < 0 ? THICK - h : h), top];
    const lit = w.icon ? LIT_WALL : shade(LIT_WALL, 0.86);
    const plain = w.icon ? pal.wall : shade(pal.wall, 0.8);
    block(ctx, v, from, to, (s) => css(s === 'top' ? mix(shade(pal.wall, 1.25), BRIGHT, l * 0.8) : s === w.side ? mix(plain, lit, l) : shade(plain, 0.72)), edge, line);
    const shown = (top - base) / WALL;
    if (shown < 0.5) return;
    decorate(w, (shown - 0.5) * 2);
  };

  /** What hangs on the inside of a standing wall: the room's sign, or its windows. */
  const decorate = (w: (typeof WALLS)[number], alpha: number): void => {
    const inset = h - THICK - 0.5;
    const spot = (along: number, z: number): Pt => project([at.x + (w.nx ? w.nx * inset : along), at.y + (w.ny ? w.ny * inset : along), base + z], v);
    const dir = spot(1, 0).x > spot(0, 0).x ? 1 : -1; // keeps signs readable from every side
    ctx.save();
    ctx.globalAlpha = alpha * (off ? 0.5 : 1);
    if (w.icon) {
      const path = iconPath(room.id);
      if (path) {
        const o = spot(-20 * dir, 54);
        const r = spot(20 * dir, 54);
        const d = spot(-20 * dir, 14);
        ctx.transform((r.x - o.x) / 24, (r.y - o.y) / 24, (d.x - o.x) / 24, (d.y - o.y) / 24, o.x, o.y);
        ctx.strokeStyle = css(mix(tone, [38, 53, 10], l));
        ctx.lineWidth = 1.7;
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.stroke(path);
      }
    } else {
      for (const x of [-62, 8]) {
        trace(ctx, [spot(x, 50), spot(x + 54, 50), spot(x + 54, 20), spot(x, 20)]);
        ctx.fillStyle = css(mix(pal.glass, BRIGHT, l));
        ctx.fill();
        ctx.strokeStyle = css(mix(pal.lamp, BRIGHT, l), 0.7);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  const nearFirst = (w: (typeof WALLS)[number]): number => w.nx * Math.sin(v.yaw) + w.ny * Math.cos(v.yaw);
  const order = [...WALLS].sort((a, b) => nearFirst(a) - nearFirst(b));
  order.slice(0, 2).forEach(wall);

  // the lamp and its cone of light
  if (!off) {
    const cord = project([at.x, at.y, base + 146], v);
    const bulb = project([at.x, at.y, base + 118], v);
    if (l > 0.02) {
      const g = ctx.createLinearGradient(0, bulb.y, 0, mid.y + 24 * k);
      g.addColorStop(0, css(BRIGHT, 0.6 * l));
      g.addColorStop(1, css(LIME, 0));
      trace(ctx, [{ x: bulb.x - 13 * k, y: bulb.y }, { x: bulb.x + 13 * k, y: bulb.y }, { x: mid.x + 84 * k, y: mid.y + 24 * k }, { x: mid.x - 84 * k, y: mid.y + 24 * k }]);
      ctx.fillStyle = g;
      ctx.fill();
    }
    ctx.strokeStyle = css(mix(pal.lamp, BRIGHT, l));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cord.x, cord.y);
    ctx.lineTo(bulb.x, bulb.y - 11 * k);
    ctx.stroke();
    const tip = Math.sin(v.pitch);
    trace(ctx, [{ x: bulb.x - 6 * k, y: bulb.y - 12 * k }, { x: bulb.x + 6 * k, y: bulb.y - 12 * k }, { x: bulb.x + 17 * k, y: bulb.y }, { x: bulb.x - 17 * k, y: bulb.y }]);
    ctx.fillStyle = css(mix(shade(pal.lamp, 0.7), LIT_WALL, l));
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bulb.x, bulb.y, 17 * k, 6 * k * tip, 0, 0, Math.PI * 2);
    ctx.fillStyle = css(mix(shade(pal.lamp, 0.55), BRIGHT, l));
    ctx.fill();
  }

  if (room.status === 'unknown') {
    for (const [dx, dy, r, a] of [[-46, -14, 82, 0.3], [44, 22, 92, 0.27], [4, -44, 64, 0.2]]) {
      const c = project([at.x + dx, at.y + dy, base + 22], v);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(1, 0.5);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * k);
      g.addColorStop(0, css(pal.fog, a));
      g.addColorStop(1, css(pal.fog, 0));
      ctx.fillStyle = g;
      ctx.fillRect(-r * k, -r * k, 2 * r * k, 2 * r * k);
      ctx.restore();
    }
  }
  order.slice(2).forEach(wall);
}

export function drawBuilding(ctx: CanvasRenderingContext2D, v: View, rooms: RoomLook[], pal: Palette): void {
  const p = plan(rooms.length);
  const x = p.width / 2 + 30;
  const y = p.depth / 2 + 30;
  block(ctx, v, [-x, -y, -32], [x, y, -8], (s) => css(s === 'top' ? pal.slab : shade(pal.slab, s === 'n' || s === 's' ? 0.72 : 0.58)), css(pal.lamp, 0.35));
  for (const i of farToNear(p.rooms, v.yaw)) drawRoom(ctx, v, p.rooms[i], rooms[i], pal);
}
