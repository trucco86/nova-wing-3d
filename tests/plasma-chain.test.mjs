import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { PLASMA_CHAIN, plasmaChainTargets, createPlasmaChainEffects } from '../src/plasma-chain.js';
import { harness } from './harness.mjs';

const point = (x, y = 0, z = 0) => new T.Vector3(x, y, z);
const contact = (id, x, elite = false) => ({ id, position: point(x), elite });

test('chain follows distinct near targets with line of sight and decreasing capped damage', () => {
  const candidates = [
    contact('elite', 1, true),
    contact('wall', 5),
    contact('one', 12),
    contact('two', 32),
    contact('three', 53),
    contact('four', 61),
    contact('far', 100),
    contact('one', 13),
  ];
  const links = plasmaChainTargets(point(0), candidates, 300, (_, to) => to.x !== 5);
  assert.deepEqual(
    links.map((l) => l.id),
    ['one', 'two', 'three'],
  );
  assert.equal(links[0].damage, PLASMA_CHAIN.maxDamage);
  assert.ok(links[1].damage < links[0].damage);
  assert.ok(links[2].damage < links[1].damage);
  assert.ok(links.every((l) => l.from.distanceTo(l.to) <= PLASMA_CHAIN.radius));
  assert.deepEqual(plasmaChainTargets(point(0), [contact('far', 33)], 100), []);
  assert.deepEqual(
    plasmaChainTargets(point(0), candidates, 100, () => false),
    [],
  );
  assert.deepEqual(plasmaChainTargets(point(0), candidates, 0), []);
});

test('reused lightning is attached to physical endpoints and expires or resets', () => {
  const scene = new T.Scene();
  const effects = createPlasmaChainEffects(scene);
  try {
    const from = point(5, 7, -90);
    const to = point(11, 3, -120);
    for (let i = 0; i < 8; i++) effects.emit(from, to);
    assert.equal(effects.snapshot(), 3);
    assert.equal(scene.children.length, 3);
    assert.equal(scene.children[0].geometry, scene.children[1].geometry);
    assert.equal(scene.children[0].material, scene.children[1].material);
    const end = point(0, 0, 1).applyMatrix4(scene.children[0].matrixWorld);
    scene.updateMatrixWorld(true);
    end.set(0, 0, 1).applyMatrix4(scene.children[0].matrixWorld);
    assert.ok(end.distanceTo(to) < 1e-5);
    effects.update(0.1);
    assert.equal(effects.snapshot(), 3);
    effects.update(0.19);
    assert.equal(effects.snapshot(), 0);
    effects.emit(from, to);
    effects.clear();
    assert.equal(effects.snapshot(), 0);
  } finally {
    effects.destroy();
  }
  assert.equal(scene.children.length, 0);
});

test('normal charge cannot chain; full real orbital shots damage escorts and reset on restart', (t) => {
  const h = harness({ seed: 7, spawnEncounters: true, coarsePointer: true });
  t.after(() => h.close());
  h.game.start(true);
  function advance(seconds) {
    for (let remaining = seconds; remaining > 1e-8; remaining -= 0.5) {
      h.game.collect('shield');
      h.advance(Math.min(0.5, remaining), 0.05);
    }
  }
  // A normal 1.5s charged shot is not eligible for any lightning.
  h.key('Space');
  advance(1.5);
  h.key('Space', false);
  advance(3);
  assert.equal(h.game.snapshot().plasmaChain.hits, 0);
  h.game.start(true);
  let found = null;
  for (let attempt = 0; attempt < 10 && !found; attempt++) {
    h.key('Space');
    advance(10.1);
    h.key('Space', false);
    for (let i = 0; i < 80; i++) {
      h.game.collect('shield');
      h.advance(0.05);
      const state = h.game.snapshot();
      if (state.plasmaChain.hits > 0) {
        found = state;
        break;
      }
    }
  }
  assert.ok(found, 'a real homing shot must actually hit multiple enemies');
  assert.equal(found.orbitalLaunch.phase, 'orbit');
  assert.ok(found.plasmaChain.hits >= 1 && found.plasmaChain.hits <= 3);
  assert.ok(found.plasmaChain.damage > 0 && found.plasmaChain.damage <= 3 * PLASMA_CHAIN.maxDamage);
  assert.ok(found.plasmaChain.activeArcs >= 1 && found.plasmaChain.activeArcs <= 3);
  h.game.pause();
  h.advance(1);
  assert.deepEqual(h.game.snapshot().plasmaChain, found.plasmaChain);
  h.game.pause();
  advance(0.4);
  assert.equal(h.game.snapshot().plasmaChain.activeArcs, 0);
  h.game.start(true);
  assert.deepEqual(h.game.snapshot().plasmaChain, { hits: 0, damage: 0, activeArcs: 0 });
  t.diagnostic(`real discharge: ${found.plasmaChain.hits} arcs, ${found.plasmaChain.damage} HP`);
});
