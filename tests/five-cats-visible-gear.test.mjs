import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { harness } from './harness.mjs';
import { PILOT_PROFILES } from '../src/pilots.js';
import { createEvolution } from '../src/evolution.js';
import { measurePilotHull } from '../src/asteroid-course.js';
import { weaponVisualScale } from '../src/combat-progression.js';
import {
  createShowroomPilot,
  createShowroomShip,
  disposeShowroomModel,
} from '../src/showroom-models.js';

test('web awards a real docked pod on the third blue ring, never a green pickup', (t) => {
  const h = harness();
  t.after(() => h.close());
  h.game.start();
  h.game.collect('blue');
  h.game.collect('shield');
  h.game.collect('blue');
  assert.equal(h.game.snapshot().pods, 0);
  assert.equal(h.game.snapshot().strategy.xp, 8);
  h.game.pause();
  h.game.collect('blue');
  assert.equal(h.game.snapshot().pods, 0);
  h.game.pause();
  h.game.collect('blue');
  assert.equal(h.game.snapshot().pods, 1);
  assert.deepEqual(h.game.snapshot().podLevels, [1]);
  assert.match(h.elements.get('message').textContent, /POD 1 ACOPLADO/);
  for (let ring = 4; ring <= 8; ring++) h.game.collect('blue');
  assert.equal(h.game.snapshot().pods, 1);
  h.game.collect('blue');
  assert.equal(h.game.snapshot().pods, 2);
  for (let ring = 10; ring <= 15; ring++) h.game.collect('blue');
  assert.equal(h.game.snapshot().pods, 3);
  for (let ring = 16; ring <= 24; ring++) h.game.collect('blue');
  assert.equal(h.game.snapshot().pods, 3);
  h.game.start();
  assert.equal(h.game.snapshot().pods, 0);
  assert.equal(h.game.snapshot().strategy.xp, 0);
});

test('native preserves the existing three-ring cadence and saved pods survive loading', (t) => {
  const native = harness({ nativeLifecycle: true });
  t.after(() => native.close());
  native.game.start();
  for (let ring = 1; ring <= 6; ring++) {
    native.game.collect('blue');
    assert.equal(native.game.snapshot().pods, Math.floor(ring / 3));
  }
  const storage = {
    getItem: () =>
      JSON.stringify({ version: 1, sector: 1, credits: 0, weapon: 0, armor: 0, pods: 2 }),
    setItem() {},
  };
  const saved = harness({ storage });
  t.after(() => saved.close());
  saved.game.start(true);
  assert.equal(saved.game.snapshot().pods, 2);
  saved.game.collect('blue');
  saved.game.collect('blue');
  assert.equal(saved.game.snapshot().pods, 2);
  saved.game.collect('blue');
  assert.equal(saved.game.snapshot().pods, 3);
});

test('early upgrades give visible armor and raised weapon assemblies and a bounded shot scale', () => {
  const base = createEvolution(0);
  const mk2 = createEvolution(1);
  const mk3 = createEvolution(2);
  assert.equal(base.children.length, 0);
  assert.ok(mk2.getObjectByName('upgrade-armored-hardpoint-1-1'));
  const gun = mk3.getObjectByName('upgrade-cannon-2-1');
  assert.ok(gun.position.y > 0.4);
  assert.ok(weaponVisualScale(1) >= 1.1);
  assert.ok(weaponVisualScale(18) > weaponVisualScale(1));
  assert.equal(weaponVisualScale(1000), weaponVisualScale(18));
  assert.equal(weaponVisualScale(0), 1);
  const preview = createShowroomShip('nova7', 'polar', 2);
  assert.ok(preview.getObjectByName('upgrade-cannon-2-1'));
  disposeShowroomModel(preview);
  assert.ok(mk3.getObjectByName('upgrade-cannon-2-1').geometry.attributes.position.count > 0);
});

test('each cat has a distinct physical helmet; grade adds parts and preserves the face', () => {
  const styles = new Set();
  for (const { id, color } of PILOT_PROFILES) {
    const rookie = createShowroomPilot(id, 0);
    const elite = createShowroomPilot(id, 4);
    const a = rookie.getObjectByName('pilot-helmet-' + id);
    const b = elite.getObjectByName('pilot-helmet-' + id);
    assert.ok(a && b);
    styles.add(a.userData.helmetStyle);
    assert.equal(
      a.getObjectByName('helmet-identity-color').material.color.getHexString(),
      color.slice(1),
    );
    assert.equal(a.userData.helmetGrade, 0);
    assert.equal(b.userData.helmetGrade, 4);
    assert.ok(b.children.length > a.children.length);
    assert.ok(b.getObjectByName('helmet-mk5-crest'));
    for (const name of ['eye-white', 'iris', 'nose', 'ear']) {
      assert.ok(elite.getObjectByName(name), name);
      assert.deepEqual(
        elite.getObjectByName(name).position.toArray(),
        rookie.getObjectByName(name).position.toArray(),
      );
    }
    b.traverse((node) => {
      const positions = node.geometry?.attributes.position?.array ?? [];
      assert.ok(Array.from(positions).every(Number.isFinite));
      const bounds = new T.Box3().setFromObject(node);
      assert.ok(!node.isMesh || Number.isFinite(bounds.max.x));
    });
    disposeShowroomModel(rookie);
    disposeShowroomModel(elite);
  }
  assert.equal(styles.size, 5);
});

test('cosmetic upgrade geometry does not enlarge the asteroid collision hull', () => {
  const ship = new T.Group();
  const chassis = new T.Mesh(new T.BoxGeometry(4, 1, 4), new T.MeshBasicMaterial());
  ship.add(chassis);
  const before = measurePilotHull(ship);
  ship.add(createEvolution(18));
  assert.deepEqual(measurePilotHull(ship), before);
});
