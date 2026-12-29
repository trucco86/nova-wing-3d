import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createSpecialistFighter } from '../src/airborne-specialists.js';
import {
  FIGHTER_ROLES,
  fighterAdvance,
  fighterAimOffsets,
  fighterMotion,
  specialistFighterProfile,
} from '../src/enemy-roles.js';
import { fighterWaveAt } from '../src/sector-waves.js';
import { harness } from './harness.mjs';

test('specialists have materially distinct shareable hulls, bounded motion and firing profiles', () => {
  const sizes = {};
  for (const role of ['scout', 'gunship']) {
    const profile = specialistFighterProfile(role);
    const model = createSpecialistFighter(role);
    const clone = createSpecialistFighter(role);
    assert.notEqual(model, clone);
    assert.equal(model.children[0].geometry, clone.children[0].geometry);
    const box = new T.Box3().setFromObject(model);
    sizes[role] = box.getSize(new T.Vector3());
    for (let axis = 0; axis < 3; axis++) {
      assert.ok(
        Math.max(Math.abs(box.min.getComponent(axis)), Math.abs(box.max.getComponent(axis))) <=
          profile.half[axis] + 0.01,
        role + ' hull stays within hit volume',
      );
    }
    for (let age = 0; age < 5; age += 0.05) {
      const pose = fighterMotion(role, age, 0, 15, 40, 0, 20);
      assert.ok(Math.abs(pose.x) <= 16);
      assert.ok(Object.values(pose).every(Number.isFinite));
    }
    assert.ok(fighterAimOffsets(role).length <= 2);
    assert.ok(profile.firstShot >= 1);
  }
  assert.ok(sizes.gunship.x > sizes.scout.x * 2);
  assert.ok(specialistFighterProfile('gunship').life > specialistFighterProfile('scout').life);
  assert.ok(
    fighterAdvance(-200, 1, 0.1, 50, 'scout') > fighterAdvance(-200, 1, 0.1, 50, 'gunship'),
  );
  assert.ok(
    fighterAdvance(-90, 3.5, 0.1, 50, 'scout') > fighterAdvance(-90, 3.5, 0.1, 50, 'gunship'),
  );
});

test('specialists replace one wingman only, not the opening, solo patrol or lead', () => {
  for (let sector = 0; sector < 10; sector++) {
    for (let cycle = 0; cycle < 8; cycle++) {
      for (const count of [1, 2, 6, 12]) {
        const { slots } = fighterWaveAt(sector, cycle, count);
        assert.equal(slots[0].role, FIGHTER_ROLES[cycle % 3]);
        assert.equal(
          slots.filter(({ role }) => specialistFighterProfile(role)).length,
          cycle >= 2 && count >= 2 ? 1 : 0,
        );
      }
    }
    assert.equal(fighterWaveAt(sector, 2, 2).slots[1].role, 'scout');
    assert.equal(fighterWaveAt(sector, 4, 2).slots[1].role, 'gunship');
  }
});

test('regular sector nine route brings both specialist types into firing range with warning and real shots', (t) => {
  let scene;
  const h = harness({
    hostname: 'dev.nova-wing-preview.pages.dev',
    spawnEncounters: true,
    observeScene: (s, camera) => {
      if (camera.isPerspectiveCamera) scene = s;
    },
  });
  t.after(() => h.close());
  assert.equal(h.game.startDeveloperScenario(8, 'stage'), true);
  const charged = new Set(),
    fired = new Set(),
    rendered = new Set();
  for (let i = 0; i < 340; i++) {
    h.game.collect('shield');
    h.advance(0.1, 0.05);
    const state = h.game.snapshot();
    assert.ok(state.targets.filter((e) => e.kind === 'fighter').length <= 8);
    for (const target of state.targets.filter((e) => specialistFighterProfile(e.role))) {
      const model = scene?.getObjectByName('enemy-airborne-' + target.role);
      assert.ok(model?.getObjectByName('enemy-muzzle-left'));
      assert.ok(model?.getObjectByName('enemy-muzzle-right'));
      rendered.add(target.role);
      if (target.charging && target.z > -155) charged.add(target.role);
      if (target.volley > 0 && state.entities.hostile > 0) fired.add(target.role);
    }
    if (fired.size === 2) break;
  }
  const roles = ['gunship', 'scout'];
  assert.deepEqual([...rendered].sort(), roles);
  assert.deepEqual([...charged].sort(), roles);
  assert.deepEqual([...fired].sort(), roles);
  h.game.pause();
  const paused = h.game.snapshot();
  h.advance(1);
  assert.deepEqual(h.game.snapshot(), paused);
  h.game.pause();
  assert.equal(h.game.startDeveloperScenario(8, 'stage', true), true);
  assert.ok(!h.game.snapshot().targets.some((e) => specialistFighterProfile(e.role)));
});
