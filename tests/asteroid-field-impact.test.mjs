import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { asteroidImpactPose, createAsteroidInterior } from '../src/asteroid-interior.js';
import { harness } from './harness.mjs';

test('rock pair touches at the sum of its radii and rebounds with bounded fragments', () => {
  assert.ok(asteroidImpactPose(1).separation > 24);
  const contact = asteroidImpactPose(2.7);
  assert.equal(contact.separation, 24);
  assert.equal(contact.fragments, 12);
  assert.ok(asteroidImpactPose(3.5).separation > 24);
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
