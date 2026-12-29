import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseBossIntent, bossMeleeHit } from '../src/boss-combat-ai.js';
import { bossRadarPlan } from '../src/boss-radar.js';

test('radar warning uses the exact latched collision area, not the legacy angle sector', () => {
  for (const sector of [0, 2, 5, 6, 9]) {
    const intent = chooseBossIntent({ sector, cycle: 1, playerX: 0, playerY: 10 });
    const plan = bossRadarPlan(intent, { x: 0, y: 10, originX: 12, originY: 24 });
    assert.equal(plan.threatened, bossMeleeHit(intent, { x: 0, y: 10 }));
    assert.ok(plan.dangerActive);
    assert.equal(plan.shape.center.x >= 0 && plan.shape.center.x <= 100, true);
    assert.equal(plan.origin.x > plan.player.x, true);
    assert.match(plan.guide, /ZONA SEGURA/);
    assert.ok(plan.exit);
    // The indicated green safe spot must pass the real hit predicate.
    const bounds = { left: Math.max(-72, Math.min(72 - 80, intent.targetX - 40)), maxY: 46 };
    const x = bounds.left + ((plan.exit.x - 6) / 88) * 80;
    const y = bounds.maxY - ((plan.exit.y - 6) / 88) * 47;
    assert.equal(bossMeleeHit(intent, { x, y }), false);
  }
});

test('Marvin claw becomes safe after moving into a protected orbital flank', () => {
  const intent = chooseBossIntent({ sector: 9, cycle: 2, playerX: 5, playerY: 10, orbit: 1.2 });
  assert.equal(intent.kind, 'claw-swipe');
  const danger = bossRadarPlan(intent, { x: 5, y: 10, orbit: 1.2, originX: 3, originY: 14 });
  assert.equal(danger.threatened, true);
  assert.equal(danger.dangerActive, true);
  const safe = bossRadarPlan(intent, { x: 5, y: 10, orbit: 0, originX: 3, originY: 14 });
  assert.equal(safe.threatened, false);
  assert.equal(safe.dangerActive, false);
  assert.equal(safe.guide, 'SEGURO · MANTENHA');
});

test('radar has no phantom safe-zone for ranged barrages or missing intent', () => {
  assert.equal(bossRadarPlan(null, { x: 0, y: 10 }), null);
  assert.equal(bossRadarPlan(chooseBossIntent({ sector: 9, cycle: 4 }), { x: 0, y: 10 }), null);
});

test('a distant player is shown safe even if the boss aims at the original location', () => {
  const intent = chooseBossIntent({ sector: 9, cycle: 1, playerX: 10, playerY: 8 });
  const plan = bossRadarPlan(intent, { x: 40, y: 28, originX: 0, originY: 12 });
  assert.equal(plan.threatened, false);
  assert.equal(plan.guide, 'SEGURO · MANTENHA');
});

test('Phoenix solar attacks share their exact damage footprint with the readable radar', () => {
  for (const [cycle, playerY, expected, dodgeX, dodgeY] of [
    [1, 10, 'solar-sweep', 0, 23],
    [2, 30, 'plasma-dive', 25, 30],
  ]) {
    const intent = chooseBossIntent({ sector: 4, cycle, playerX: 0, playerY });
    assert.equal(intent.kind, expected);
    const shown = bossRadarPlan(intent, { x: 0, y: playerY });
    assert.equal(shown.threatened, true);
    assert.equal(shown.shape.type, expected === 'solar-sweep' ? 'rect' : 'ellipse');
    assert.ok(shown.exit, 'danger radar shows a reachable safe direction');
    const escaped = bossRadarPlan(intent, { x: dodgeX, y: dodgeY });
    assert.equal(escaped.threatened, bossMeleeHit(intent, { x: dodgeX, y: dodgeY }));
    assert.equal(escaped.threatened, false);
  }
});

test('Europa ice quake and cryo pincer radar geometry follows real damage', () => {
  for (const [cycle, y, kind, safeX, safeY] of [
    [1, 10, 'ice-quake', 0, 22],
    [2, 30, 'cryo-pincer', 28, 30],
  ]) {
    const intent = chooseBossIntent({ sector: 5, cycle, playerX: 0, playerY: y });
    assert.equal(intent.kind, kind);
    const plan = bossRadarPlan(intent, { x: 0, y });
    assert.equal(plan.shape.type, 'rect');
    assert.equal(plan.threatened, true);
    assert.ok(plan.exit);
    const escaped = bossRadarPlan(intent, { x: safeX, y: safeY });
    assert.equal(escaped.threatened, false);
    assert.equal(escaped.threatened, bossMeleeHit(intent, { x: safeX, y: safeY }));
    if (kind === 'ice-quake') assert.ok(plan.shape.rx > plan.shape.ry);
    else assert.ok(plan.shape.ry > plan.shape.rx);
  }
});

test('orbital radar shows an actual reachable escape at Rok’s flight ceiling', () => {
  const intent = chooseBossIntent({
    sector: 0,
    cycle: 1,
    playerX: 72,
    playerY: 184,
    flightCeiling: 184,
  });
  const plan = bossRadarPlan(intent, { x: 72, y: 184, originY: 180, flightCeiling: 184 });
  assert.equal(intent.targetY, 184);
  assert.equal(plan.threatened, true);
  assert.deepEqual(plan.player, plan.shape.center);
  assert.ok(plan.exit);
  // At the edge, local view spans x=-8..72 and y=137..184.
  const safe = {
    x: -8 + ((plan.exit.x - 6) / 88) * 80,
    y: 184 - ((plan.exit.y - 6) / 88) * 47,
  };
  assert.ok(safe.y >= 137 && safe.y <= 184);
  assert.equal(bossMeleeHit(intent, safe), false);
  assert.ok(Math.hypot(safe.x - 72, safe.y - 184) < 30);
});
