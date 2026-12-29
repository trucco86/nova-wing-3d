import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { asteroidImpactPose, createAsteroidInterior } from '../src/asteroid-interior.js';
import { harness } from './harness.mjs';
import { createWorld } from '../src/visuals.js';
import { SECTORS } from '../src/campaign.js';

test('rock pair touches at the sum of its radii and rebounds with bounded fragments', () => {
  assert.ok(asteroidImpactPose(1).separation > 34);
  const contact = asteroidImpactPose(2.7);
  assert.equal(contact.separation, 34);
  assert.equal(contact.fragments, 12);
  assert.ok(asteroidImpactPose(3.5).separation > 34);
  assert.equal(asteroidImpactPose(5).fragments, 0);
  assert.notEqual(asteroidImpactPose(6).side, contact.side);
});

test('impact event occurs once per contact, resets and is hidden indoors', () => {
  const scene = new T.Scene();
  const field = createAsteroidInterior(scene);
  try {
    field.reset(true);
    assert.equal(field.snapshot().impactVisible, true);
    assert.equal(field.update(2.6, 48).backgroundImpact, false);
    assert.equal(field.update(0.2, 48).backgroundImpact, true);
    assert.equal(field.update(0.1, 48).backgroundImpact, false);
    assert.equal(field.snapshot().impactCount, 1);
    assert.equal(field.snapshot().impactFragments, 12);
    field.setPhase('transition');
    assert.equal(field.snapshot().impactVisible, false);
    assert.equal(field.snapshot().impactFragments, 0);
    field.reset(true);
    assert.equal(field.snapshot().impactCount, 0);
  } finally {
    field.destroy();
  }
});

test('stage 3 space and arena never show the generic celestial globe', (t) => {
  const h = harness({ hostname: 'dev.nova-wing-preview.pages.dev' });
  t.after(() => h.close());
  assert.equal(h.game.startDeveloperScenario(2, 'boss'), true);
  for (let i = 0; i < 10; i++) h.advance(0.1);
  const state = h.game.snapshot();
  assert.equal(state.asteroidBackdrop.globeVisible, false);
  assert.equal(state.asteroidBackdrop.atmosphereVisible, false);
  assert.equal(state.asteroidInterior.impactVisible, false);
});

test('asteroid far field recycles individual rocks instead of clearing the entire view', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.5, true);
  world.setSector(SECTORS[2], 2);
  const field = scene.getObjectByName('premium-instanced-asteroids-far-field');
  assert.ok(field?.isInstancedMesh);
  const visibleCount = () => {
    let count = 0;
    for (let i = 0; i < field.count; i++) {
      const z = field.position.z + field.instanceMatrix.array[i * 16 + 14];
      if (z >= -750 && z <= -80) count++;
    }
    return count;
  };
  assert.ok(visibleCount() > 20);
  for (let i = 0; i < 30; i++) {
    world.update(0.5, 0.5 * i, 48, true, i * 0.5);
    assert.ok(visibleCount() > 20, 'stream disappears when whole batch recycles');
  }
  assert.equal(field.count, 60);
  world.reset();
  assert.equal(field.instanceMatrix.array[14], 0);
  assert.equal(field.instanceMatrix.array[30], -22);
});
