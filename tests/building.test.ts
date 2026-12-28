/* The Blind Spots building: it can be turned to any side, and every room stays
 * visible, clickable and honestly lit. */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { farToNear, fitScale, floorOf, HOME, nearestTurn, nearness, PITCH_MAX, PITCH_MIN, plan, project, roomAt, STUB, WALL, wallHeight, type View } from '../src/lib/building';
import { readyAreas, ROOM_LIGHT, roomStatus } from '../src/lib/coverage';
import type { CoverageArea, CoverageState } from '../src/lib/types';

const W = 1000;
const H = 620;
const view = (n: number, yaw: number, pitch = HOME.pitch): View => ({ yaw, pitch, scale: fitScale(n, W, H), cx: W / 2, cy: H / 2 });
const turns = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12);

describe('turning the building', () => {
  test('every room can be clicked from every side', () => {
    for (const n of [1, 2, 4, 6])
      for (const yaw of turns)
        for (const pitch of [PITCH_MIN, HOME.pitch, PITCH_MAX]) {
          const { rooms } = plan(n);
          const v = view(n, yaw, pitch);
          rooms.forEach((r, i) => assert.equal(roomAt(project([r.x, r.y, 0], v), rooms, v), i, `${n} rooms, yaw ${yaw}`));
        }
    const v = view(6, HOME.yaw);
    assert.equal(roomAt({ x: 2, y: 2 }, plan(6).rooms, v), -1);
  });

  test('it never leaves the picture', () => {
    for (const n of [1, 6]) for (const yaw of turns) for (const r of plan(n).rooms) for (const p of floorOf(r, view(n, yaw))) assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${n} rooms, yaw ${yaw}`);
  });

  test('walls in front fold down and walls behind stand, so no room is hidden', () => {
    for (const yaw of turns)
      for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const near = nearness(nx, ny, yaw);
        const h = wallHeight(nx, ny, yaw);
        if (near > 0.2) assert.equal(h, STUB);
        if (near < -0.2) assert.equal(h, WALL);
      }
  });

  test('rooms are painted from the farthest to the nearest', () => {
    const { rooms } = plan(6);
    for (const yaw of turns) {
      const depth = farToNear(rooms, yaw).map((i) => nearness(rooms[i].x, rooms[i].y, yaw));
      assert.deepEqual(depth, [...depth].sort((a, b) => a - b));
    }
  });

  test('reset takes the short way round', () => {
    for (const yaw of [-20, -3, 0, 4, 31]) {
      const to = nearestTurn(yaw, HOME.yaw);
      assert.ok(Math.abs(to - yaw) <= Math.PI + 1e-9);
      assert.ok(Math.abs(Math.sin(to) - Math.sin(HOME.yaw)) < 1e-9);
    }
  });
});

describe('what a room shows', () => {
  const area = (state: CoverageState): CoverageArea => ({ id: 'web_app', label: 'Web application', scanner: 'zap', state, gaps: [], notes: [], checked_at: null, scan_id: null, fix: null });
  const scan = { label: 'Scan this', to: '/scans?new=1' };
  const setup = { label: 'Set up Nikto', to: '/settings/scanners' };

  test('only a full, recent check is fully lit', () => {
    for (const [state, light] of Object.entries(ROOM_LIGHT)) assert.equal(light === 1, state === 'checked', state);
    assert.equal(ROOM_LIGHT.not_checked, 0);
    assert.equal(ROOM_LIGHT.unknown, 0);
  });

  test('dark rooms say whether they can be scanned now', () => {
    assert.equal(roomStatus(area('checked'), null), 'lit');
    assert.equal(roomStatus(area('not_checked'), scan), 'ready');
    assert.equal(roomStatus(area('not_checked'), setup), 'setup');
    assert.equal(roomStatus(area('unknown'), scan), 'unknown');
    assert.equal(roomStatus(area('not_applicable'), null), 'none');
  });

  test('the preview only lights rooms that one scan would look at', () => {
    const areas = [area('not_checked'), area('outdated'), area('partial'), area('checked'), area('unknown')];
    assert.deepEqual(readyAreas(areas, (a) => roomStatus(a, scan)).map((a) => a.state), ['not_checked', 'outdated']);
    assert.equal(readyAreas(areas, (a) => roomStatus(a, setup)).length, 0);
  });
});
