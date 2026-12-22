import test from 'node:test';
import assert from 'node:assert/strict';
import { orbitalBossPosition } from '../src/boss-departure.js';
import { harness } from './harness.mjs';
import { bossMeleeHit } from '../src/boss-combat-ai.js';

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
