import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {
  createEvolution,
  createFlightEvolution,
  disposeFlightEvolution,
} from '../src/evolution.js';
import { measurePilotHull } from '../src/asteroid-course.js';
import { harness } from './harness.mjs';
import { xpForStage } from '../src/strategy.js';

test('flight batches preserve every transformed vertex, normal, UV and triangle per material', () => {
  for (let stage = 0; stage <= 18; stage++) {
    const source = createEvolution(stage);
    const live = createFlightEvolution(stage);
    assert.equal(live.userData.visualOnlyHull, true);
    assert.equal(live.userData.visualStage, stage);
    assert.ok(live.children.length <= 3);
    const compareBounds = (object) => new T.Box3().setFromObject(object, true);
    const a = compareBounds(source);
    const b = compareBounds(live);
    if (!a.isEmpty()) {
      assert.ok(a.min.distanceTo(b.min) < 0.00001);
      assert.ok(a.max.distanceTo(b.max) < 0.00001);
    } else assert.ok(b.isEmpty());
    for (const batch of live.children) {
      const parts = source.children.filter((part) => part.material === batch.material);
      let offset = 0;
      let vertexOffset = 0;
      for (const part of parts) {
        part.updateMatrix();
        const expected = part.geometry.clone().applyMatrix4(part.matrix);
        for (const name of ['position', 'normal', 'uv']) {
          const attr = expected.getAttribute(name);
          const actual = batch.geometry.getAttribute(name);
          const start = vertexOffset * attr.itemSize;
          assert.deepEqual(actual.array.slice(start, start + attr.array.length), attr.array);
        }
        for (let i = 0; i < expected.index.count; i++)
          assert.equal(
            batch.geometry.index.array[offset + i],
            expected.index.array[i] + vertexOffset,
          );
        offset += expected.index.count;
        vertexOffset += expected.getAttribute('position').count;
        expected.dispose();
      }
      assert.equal(batch.geometry.index.count, offset);
      assert.equal(batch.geometry.getAttribute('position').count, vertexOffset);
    }
    disposeFlightEvolution(live);
  }
  const source = createEvolution(18);
  const live = createFlightEvolution(18);
  assert.equal(source.children.length, 72);
  assert.equal(live.children.length, 3);
  disposeFlightEvolution(live);
});

test('replacing a live evolution releases only its own merged geometry', () => {
  const source = createEvolution(18);
  const live = createFlightEvolution(18);
  const next = createFlightEvolution(18);
  let sharedDisposals = 0;
  for (const part of source.children) {
    part.geometry.addEventListener('dispose', () => sharedDisposals++);
    part.material.addEventListener('dispose', () => sharedDisposals++);
  }
  let liveDisposals = 0;
  for (const mesh of live.children) {
    mesh.geometry.addEventListener('dispose', () => liveDisposals++);
    assert.ok(!next.children.some((child) => child.geometry === mesh.geometry));
  }
  disposeFlightEvolution(live);
  assert.equal(liveDisposals, 3);
  assert.equal(sharedDisposals, 0);
  disposeFlightEvolution(next);
});

test('live geometry follows ship/robot transforms, leaves the collision hull intact, and disposes on restart', (t) => {
  let scene;
  const h = harness({
    observeScene(value) {
      if (value.getObjectByName('five-cats-flight-mech')) scene = value;
    },
  });
  t.after(() => h.close());
  h.game.start();
  h.game.collect('blue');
  h.game.collect('blue');
  h.advance(0.05);
  const armor = scene.getObjectByName('fighter-evolution-mk-2');
  assert.ok(armor?.visible);
  assert.equal(armor.children.length, 2);
  const chassis = armor.parent;
  const robot = scene.getObjectByName('five-cats-flight-mech');
  const before = measurePilotHull(chassis, robot);
  chassis.remove(armor);
  assert.deepEqual(measurePilotHull(chassis, robot), before);
  chassis.add(armor);
  h.key('KeyT');
  h.advance(0.1);
  assert.equal(robot.visible, true);
  assert.equal(armor.visible, false);
  h.advance(3);
  h.key('KeyT');
  h.advance(0.1);
  assert.equal(robot.visible, false);
  assert.equal(armor.visible, true);
  let releases = 0;
  for (const mesh of armor.children) mesh.geometry.addEventListener('dispose', () => releases++);
  h.game.start();
  assert.equal(releases, 2);
  assert.equal(scene.getObjectByName('fighter-evolution-mk-2'), undefined);
});

test('XP above the visual cap retains the same live geometry while gameplay level progresses', (t) => {
  let scene;
  const h = harness({
    storage: {
      getItem: () =>
        JSON.stringify({
          version: 1,
          sector: 0,
          credits: 0,
          weapon: 0,
          armor: 0,
          pods: 0,
          strategy: { xp: xpForStage(19) - 4 },
        }),
      setItem() {},
    },
    observeScene(value) {
      if (value.getObjectByName('five-cats-flight-mech')) scene = value;
    },
  });
  t.after(() => h.close());
  h.game.start(true);
  h.advance(0.05);
  assert.equal(h.game.snapshot().strategy.stage, 18);
  const original = scene.getObjectByName('fighter-evolution-mk-19');
  assert.equal(original.children.length, 3);
  h.game.collect('blue');
  h.advance(0.05);
  assert.equal(h.game.snapshot().strategy.stage, 19);
  assert.equal(scene.getObjectByName('fighter-evolution-mk-19'), original);
});
