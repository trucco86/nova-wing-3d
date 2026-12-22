import test from 'node:test';
import assert from 'node:assert/strict';
import { orbitalBossPosition } from '../src/boss-departure.js';

const launch = { x: 0, y: 57 };
test('orbital boss starts at hangar and arrives in front of pilot', () => {
  const player = { x: 25, y: 184 };
  assert.deepEqual(orbitalBossPosition(launch, { x: 0, y: 10 }, player, 0), launch);
  assert.deepEqual(orbitalBossPosition(launch, { x: 0, y: 10 }, player, 3), player);
});
test('orbital boss stays in pilot corridor at all flight altitudes', () => {
  for (const y of [0, 92, 184])
    for (const x of [-29, 0, 29]) {
      const pose = orbitalBossPosition(launch, { x: -100, y: -100 }, { x, y }, 4);
      assert.ok(Math.abs(pose.x - x) <= 12);
      assert.ok(Math.abs(pose.y - y) <= 8);
    }
});
test('orbital boss retains bounded tactical movement without altitude lag', () => {
  assert.deepEqual(orbitalBossPosition(launch, { x: 5, y: 14 }, { x: 20, y: 184 }, 4), {
    x: 25,
    y: 188,
  });
});
