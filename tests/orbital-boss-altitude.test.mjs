import test from 'node:test';
import assert from 'node:assert/strict';
import { orbitalBossPosition } from '../src/boss-departure.js';
import { harness } from './harness.mjs';
import { bossMeleeHit } from '../src/boss-combat-ai.js';

const launch = { x: 0, y: 57 };
const approach = { x: 0, y: 10, state: 'approach' };
test('orbital boss starts at hangar and arrives in front of pilot at all initial altitudes', () => {
  for (const y of [0, 92, 184])
    for (const x of [-72, 0, 72]) {
      const player = { x, y };
      const start = orbitalBossPosition(launch, approach, player, 0);
      assert.deepEqual({ x: start.x, y: start.y }, launch);
      const end = orbitalBossPosition(launch, approach, player, 3);
      assert.deepEqual({ x: end.x, y: end.y }, player);
    }
});
test('committed Rok attacks are independent of instant pilot movement', () => {
  const before = orbitalBossPosition(launch, approach, { x: 20, y: 100 }, 3);
  const intent = { targetX: 20, targetY: 100 };
  const pose = { x: 5, y: 14, state: 'attack' };
  const opts = { intent, track: 0.2, dt: 0.1 };
  const a = orbitalBossPosition(launch, pose, { x: -72, y: 0 }, 10, before, opts);
  const b = orbitalBossPosition(launch, pose, { x: 72, y: 184 }, 10, before, opts);
  assert.deepEqual(a, b);
  assert.deepEqual(a.anchor, before.anchor);
});
test('maneuver preserves a broad free corridor and pursues remote pilots with finite speed', () => {
  const before = orbitalBossPosition(launch, approach, { x: 0, y: 90 }, 3);
  const maneuver = { x: 0, y: 10, state: 'maneuver' };
  const nearby = orbitalBossPosition(launch, maneuver, { x: 25, y: 120 }, 15, before, { dt: 0.1 });
  assert.deepEqual(nearby.anchor, before.anchor);
  const remote = orbitalBossPosition(launch, maneuver, { x: 72, y: 184 }, 15, before, { dt: 0.1 });
  assert.ok(remote.anchor.x > 0 && remote.anchor.x <= 3.2);
  assert.ok(remote.anchor.y > 90 && remote.anchor.y <= 93.8);
  assert.ok(Math.abs(remote.x - 72) > 50);
});
test('Rok intercepts the pilot at the flight ceiling and latches a dodgeable attack there', (t) => {
  const h = harness({ hostname: 'dev.nova-wing-preview.pages.dev' });
  t.after(() => h.close());
  assert.equal(h.game.startDeveloperScenario(0, 'boss'), true);
  h.key('ArrowUp');
  h.key('ArrowRight');
  for (let i = 0; i < 70; i++) {
    h.game.collect('shield');
    h.advance(0.1);
  }
  h.key('ArrowUp', false);
  h.key('ArrowRight', false);
  h.advance(1.5);
  const incoming = h.game.snapshot();
  assert.equal(incoming.orbitalLaunch.phase, 'orbit');
  assert.equal(incoming.player.y, incoming.flightBounds.maxY);
  assert.equal(incoming.player.x, incoming.flightBounds.horizontal);
  const targets = incoming.bossTargets.map(({ position }) => position);
  assert.equal(targets.length, 2);
  assert.ok(Math.abs((targets[0][1] + targets[1][1]) / 2 - incoming.player.y) < 15);
  assert.ok(Math.abs((targets[0][0] + targets[1][0]) / 2 - incoming.player.x) < 15);
  assert.equal(incoming.tactics.state, 'windup');
  assert.equal(incoming.bossIntent.targetY, incoming.player.y);
  assert.equal(bossMeleeHit(incoming.bossIntent, incoming.player), true);
  h.key('ArrowDown');
  h.advance(0.9);
  h.key('ArrowDown', false);
  const dodged = h.game.snapshot();
  assert.equal(dodged.bossIntent.targetY, incoming.player.y, 'attack remains latched');
  assert.equal(bossMeleeHit(dodged.bossIntent, dodged.player), false);
  assert.ok(dodged.player.y < incoming.player.y - 15);
});

test('Rok emergence does not copy pilot movement during the first three seconds', () => {
  const initial = orbitalBossPosition(launch, approach, { x: 0, y: 90 }, 0);
  for (const age of [0.5, 1.5, 2.9]) {
    const a = orbitalBossPosition(launch, approach, { x: -60, y: 20 }, age, initial, { dt: 0.1 });
    const b = orbitalBossPosition(launch, approach, { x: 60, y: 160 }, age, initial, { dt: 0.1 });
    assert.deepEqual(a, b, 'emergence copies pilot movement');
  }
});
