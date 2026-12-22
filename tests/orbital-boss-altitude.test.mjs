import test from 'node:test';
import assert from 'node:assert/strict';
import { orbitalBossAltitude } from '../src/boss-departure.js';

test('orbital boss preserves cinematic departure', () => {
  assert.equal(orbitalBossAltitude(57, 10, 184, 3, 1 / 60), 10);
});

test('orbital boss converges at low, middle and high flight altitudes', () => {
  for (const playerY of [0, 92, 184]) {
    let y = 10;
    for (let frame = 0; frame < 600; frame++) {
      const next = orbitalBossAltitude(y, 10, playerY, 4, 1 / 60);
      assert.ok(Math.abs(next - y) <= 32 / 60 + 1e-9);
      y = next;
    }
    assert.ok(Math.abs(y - playerY) <= 18 + 1e-9);
  }
});

test('orbital boss retains tactical movement inside the corridor', () => {
  assert.equal(orbitalBossAltitude(90, 100, 92, 4, 1), 100);
  assert.equal(orbitalBossAltitude(90, 100, 92, 4, 0), 90);
});
