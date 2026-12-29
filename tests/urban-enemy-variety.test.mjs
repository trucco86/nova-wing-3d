import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { harness } from './harness.mjs';
import {
  urbanVehicleProfile,
  createUrbanEnemyVehicle,
  urbanVehiclePose,
  urbanFighterSize,
} from '../src/urban-enemy-vehicles.js';

test('each street attacker has a bounded physical hull, distinct tactics and shared immutable meshes', () => {
  for (const kind of ['motorcycle', 'armored-car']) {
    const profile = urbanVehicleProfile(kind);
    const a = createUrbanEnemyVehicle(kind);
    const b = createUrbanEnemyVehicle(kind);
    assert.notEqual(a.userData.turret, b.userData.turret);
    assert.equal(a.children[0].geometry, b.children[0].geometry);
    const bounds = new T.Box3().setFromObject(a);
    assert.ok(bounds.min.y >= -0.01);
    assert.ok(bounds.max.y <= profile.hitY + profile.half[1] + 0.01);
    assert.ok(bounds.max.x <= profile.half[0] && bounds.max.z <= profile.half[2]);
    for (let age = 0; age < 5; age += 0.05) {
      const pose = urbanVehiclePose(kind, -17, age);
      assert.ok(pose.x > -20 && pose.x < -14);
      assert.ok(Number.isFinite(pose.bank));
    }
  }
  assert.ok(urbanVehicleProfile('motorcycle').life < urbanVehicleProfile('armored-car').life);
  assert.equal(urbanVehicleProfile('motorcycle').offsets.length, 1);
  assert.equal(urbanVehicleProfile('armored-car').offsets.length, 2);
  assert.ok(urbanFighterSize('interceptor') < urbanFighterSize('pursuer'));
  assert.ok(urbanFighterSize('pursuer') < urbanFighterSize('bomber'));
});

test('real city opening contains four street enemy types, preserves budget, pause, bomb and reset', (t) => {
  const h = harness({ spawnEncounters: true, enableCitySetpieces: true, enableSquadIntro: false });
  t.after(() => h.close());
  const kinds = new Set();
  const groundKinds = ['tank', 'walker', 'motorcycle', 'armored-car'];
  h.game.start(true);
  let vehicleSeen = false;
  let firedWhileVehiclePresent = false;
  for (let i = 0; i < 29; i++) {
    h.game.collect('shield');
    h.advance(0.5, 0.05);
    const s = h.game.snapshot();
    const ground = s.targets.filter((entity) => groundKinds.includes(entity.kind));
    assert.ok(ground.length <= 2);
    for (const target of ground) {
      if (!kinds.has(target.kind)) {
        assert.ok(s.seconds < 13, 'new ground spawns must precede train warning');
        kinds.add(target.kind);
      }
    }
    if (ground.some((entity) => entity.kind === 'motorcycle' || entity.kind === 'armored-car')) {
      vehicleSeen = true;
      if (s.entities.hostile > 0) firedWhileVehiclePresent = true;
    }
  }
  assert.deepEqual([...kinds].sort(), groundKinds.sort());
  assert.ok(vehicleSeen && firedWhileVehiclePresent);
  h.game.start(true);
  h.advance(4.2, 0.05);
  assert.ok(h.game.snapshot().targets.some((entity) => entity.kind === 'motorcycle'));
  h.game.pause();
  const paused = h.game.snapshot();
  h.advance(1, 0.05);
  assert.deepEqual(h.game.snapshot(), paused);
  h.game.pause();
  const credits = h.game.snapshot().credits;
  h.game.bomb();
  assert.ok(!h.game.snapshot().targets.some((entity) => entity.kind === 'motorcycle'));
  assert.ok(h.game.snapshot().credits > credits);
});
