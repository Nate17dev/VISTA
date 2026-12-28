/* The Blind Spots building: where each room stands and how it lands on the
 * screen. Pure geometry, so it can be tested without a canvas. */

export type V3 = [x: number, y: number, z: number];
export interface Pt {
  x: number;
  y: number;
}

/** Yaw turns the building, pitch tips it towards you (radians). */
export interface View {
  yaw: number;
  pitch: number;
  scale: number;
  cx: number;
  cy: number;
}

export const CELL = 200;
export const GAP = 24;
export const WALL = 64;
/** What is left of a wall that would stand between you and the room. */
export const STUB = 9;
export const THICK = 7;
const STEP = CELL + GAP;
const LENS = 2600;

export const HOME = { yaw: Math.PI / 4, pitch: 0.64, zoom: 1 };
export const PITCH_MIN = 0.42;
export const PITCH_MAX = 1.3;
export const ZOOM_MIN = 0.7;
export const ZOOM_MAX = 1.6;

/** The floor plan: at most three rooms side by side, centred on the origin. */
export function plan(count: number): { rooms: Pt[]; width: number; depth: number } {
  const cols = count === 4 ? 2 : Math.min(3, Math.max(1, count));
  const rows = Math.max(1, Math.ceil(count / cols));
  const rooms = Array.from({ length: count }, (_, i) => ({
    x: ((i % cols) - (cols - 1) / 2) * STEP,
    y: (Math.floor(i / cols) - (rows - 1) / 2) * STEP,
  }));
  return { rooms, width: cols * STEP - GAP, depth: rows * STEP - GAP };
}

/** How near a point on the ground is to you; larger is nearer. */
export const nearness = (x: number, y: number, yaw: number): number => x * Math.sin(yaw) + y * Math.cos(yaw);

export function project([x, y, z]: V3, v: View): Pt {
  const side = x * Math.cos(v.yaw) - y * Math.sin(v.yaw);
  const near = nearness(x, y, v.yaw);
  const k = (v.scale * LENS) / (LENS - near * Math.cos(v.pitch) - z * Math.sin(v.pitch));
  return { x: v.cx + side * k, y: v.cy + (near * Math.sin(v.pitch) - z * Math.cos(v.pitch)) * k };
}

/** Room numbers, farthest first: the order they have to be painted in. */
export const farToNear = (rooms: Pt[], yaw: number): number[] =>
  rooms.map((_, i) => i).sort((a, b) => nearness(rooms[a].x, rooms[a].y, yaw) - nearness(rooms[b].x, rooms[b].y, yaw));

/** Walls facing you fold down, so every room can be seen into from any side. */
export function wallHeight(nx: number, ny: number, yaw: number): number {
  const t = Math.min(1, Math.max(0, (0.2 - nearness(nx, ny, yaw)) / 0.4));
  return STUB + (WALL - STUB) * t * t * (3 - 2 * t);
}

/** Large enough to fill the space, small enough to turn without leaving it. */
export function fitScale(count: number, width: number, height: number): number {
  const p = plan(count);
  const r = Math.hypot(p.width, p.depth) / 2 + 34;
  return Math.max(0.1, Math.min(width / (2 * r + 30), height / (2 * r * Math.sin(HOME.pitch) + 120)));
}

export function inside(p: Pt, shape: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const a = shape[i];
    const b = shape[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}

export function floorOf(room: Pt, v: View): Pt[] {
  const h = CELL / 2;
  return [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, y]) => project([room.x + x, room.y + y, 0], v));
}

/** The room under the pointer, or -1. */
export function roomAt(p: Pt, rooms: Pt[], v: View): number {
  return farToNear(rooms, v.yaw).reverse().find((i) => inside(p, floorOf(rooms[i], v))) ?? -1;
}

/** The same direction as `home`, reached by the shortest turn from `yaw`. */
export const nearestTurn = (yaw: number, home: number): number => home + Math.round((yaw - home) / (2 * Math.PI)) * 2 * Math.PI;
