import test from 'node:test';
import assert from 'node:assert/strict';
import { harness } from './harness.mjs';
import { createBossCombat } from '../src/combat.js';
import { reachSectorBoss, aimAtFirstGenerator } from './mission-scenarios.mjs';

function setup(t, options = {}) {
  const h = harness(options);
  t.after(() => h.close());
  h.game.start(true);
  return h;
}

test('touch button contains a real ammunition count immediately, including zero and restart', (t) => {
  const h = setup(t, { coarsePointer: true });
  h.advance(0.1);
  for (const count of [3, 2, 1, 0]) {
    assert.equal(h.game.snapshot().bombs, count);
    assert.equal(h.elements.get('bombTouchCount').textContent, String(count));
    if (count > 0) h.elements.get('bombTouch').onpointerdown({ preventDefault() {} });
  }
  h.game.bomb();
  assert.equal(h.game.snapshot().bombs, 0);
  h.game.start(true);
  h.advance(0.1);
  assert.equal(h.elements.get('bombTouchCount').textContent, '3');
});

test('finite bombs preserve arrival protection but are not consumed by primary damage budget', () => {
  const combat = createBossCombat(0, 1);
  assert.equal(combat.spendBomb(175), 0);
  for (let i = 0; i < 100; i++) {
    combat.update(0.1);
    combat.spend(1000);
  }
  assert.equal(combat.spend(175), 0);
  assert.ok(combat.spendBomb(175) >= 100);
  assert.ok(combat.spendOvercharge(300) > 150);
  assert.equal(combat.spendOvercharge(300), 0);
});

test('a real bomb damages an exposed generator, but does not skip the protected core', (t) => {
  const h = setup(t);
  reachSectorBoss(h, { bossAge: 4 });
  const armed = aimAtFirstGenerator(h);
  const before = armed.bossTargets[0].hp;
  h.game.damageBoss(1e6);
  const primed = h.game.snapshot();
  const afterPrimary = primed.bossTargets[0].hp;
  assert.ok(afterPrimary < before && afterPrimary > 0);
  h.game.bomb();
  const after = h.game.snapshot();
  assert.ok(
    afterPrimary - after.bossTargets[0].hp >= 100,
    'limited bomb still has substantial damage after normal shot',
  );
  assert.equal(after.bossHp, primed.bossHp);
  assert.equal(after.bombs, primed.bombs - 1);
});

test('10 simulated seconds unlock only the electric homing plasma; pause cancels charge', (t) => {
  const h = setup(t);
  h.key('Space');
  h.advance(1.5, 0.05);
  h.key('Space', false);
  h.advance(0.05);
  const normal = h.game.snapshot().chargedPower;
  assert.ok(normal > 40);
  assert.equal(h.game.snapshot().overchargedShots, 0);
  h.key('Space');
  h.advance(9.9, 0.1);
  assert.equal(h.elements.get('fireTouch')['data-overcharge'], 'false');
  h.advance(0.15, 0.05);
  assert.equal(h.elements.get('fireTouch')['data-overcharge'], 'true');
  h.key('Space', false);
  h.advance(0.05);
  const strong = h.game.snapshot();
  assert.equal(strong.overchargedShots, 1);
  assert.ok(strong.chargedPower > normal * 2);
  assert.ok(strong.shotDirections.some((v) => v[2] < 0));
  assert.equal(h.elements.get('fireTouch')['data-overcharge'], 'false');
  h.key('Space');
  h.advance(10.1, 0.1);
  h.game.pause();
  assert.equal(h.game.snapshot().chargeHeldSeconds, 0);
  assert.equal(h.elements.get('fireTouch')['data-overcharge'], 'false');
  h.game.pause();
  h.advance(0.1);
  assert.equal(h.game.snapshot().overchargedShots, 0);
});

test('assisted Super Boost still leads to populated high-altitude ascent and orbit', (t) => {
  const h = setup(t, { spawnEncounters: true, coarsePointer: true });
  h.window.innerWidth = 390;
  h.window.innerHeight = 844;
  h.window.emit('resize');
  // Let the authored city subboss retreat, then wait for assisted ignition.
  // Keep the pilot alive, never mutate time.
  const advance = (seconds) => {
    for (let i = 0; i < seconds; i++) {
      h.game.collect('shield');
      h.advance(1, 0.1);
    }
  };
  for (let i = 0; i < 60 && h.game.snapshot().orbitalLaunch.phase === 'city'; i++) advance(1);
  assert.equal(h.game.snapshot().orbitalLaunch.phase, 'boost');
  h.key('ArrowUp');
  for (let i = 0; i < 12 && h.game.snapshot().orbitalLaunch.phase === 'boost'; i++) advance(1);
  h.key('ArrowUp', false);
  assert.equal(h.game.snapshot().orbitalLaunch.phase, 'atmosphere');
  assert.ok(h.game.snapshot().player.y > 70);
  let ascentContacts = 0;
  let orbitContacts = 0;
  let highPickups = 0;
  let maxGap = 0;
  let gap = 0;
  for (let i = 0; i < 67; i++) {
    advance(1);
    const state = h.game.snapshot();
    const fighters = state.targets.filter((e) => e.kind === 'fighter' && e.z < -15 && e.z > -160);
    assert.ok(state.targets.filter((e) => e.kind === 'fighter').length <= 6);
    const reachable = fighters.some((e) => Math.abs(e.y - state.player.y) < 28);
    if (state.orbitalLaunch.phase === 'atmosphere' && reachable) ascentContacts++;
    if (state.orbitalLaunch.phase === 'orbit' && state.cityDestruction.pacing.orbitAge >= 6) {
      assert.equal(state.boss, false, 'minimum orbit approach survives assisted launch');
      if (reachable) {
        orbitContacts++;
        gap = 0;
      } else {
        gap++;
        maxGap = Math.max(gap, maxGap);
      }
    }
    if (state.pickups.some((p) => Math.abs(p.y - state.player.y) <= 15 && p.y > 60)) highPickups++;
  }
  assert.ok(ascentContacts >= 10, `ascent reachable samples: ${ascentContacts}`);
  assert.ok(orbitContacts >= 10, `orbital reachable samples: ${orbitContacts}`);
  assert.ok(maxGap <= 5, `orbital gap: ${maxGap}`);
  assert.ok(highPickups >= 8, `reachable pickups: ${highPickups}`);
  t.diagnostic(
    `ascent ${ascentContacts}, orbit ${orbitContacts}, pickups ${highPickups}, max gap ${maxGap}s`,
  );
});
