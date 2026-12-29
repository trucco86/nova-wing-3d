import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { marsBossBuriedCenterY, marsBossEmergenceAt } from '../src/mars-boss-ground.js';
import { bossDepartureAt } from '../src/boss-departure.js';
import { harness } from './harness.mjs';

test('Mars emerges from below the entire silhouette to the existing combat path', () => {
  const boss = new T.Group();
  boss.add(new T.Mesh(new T.BoxGeometry(12, 42, 16)));
  const initial = marsBossBuriedCenterY(boss);
  const tactics = { x: 15, y: 10, z: -180 };
  const start = marsBossEmergenceAt(0, tactics, initial);
  boss.position.y = start.y;
  boss.updateMatrixWorld(true);
  assert.ok(new T.Box3().setFromObject(boss).max.y < -8);
  let prior = start.y;
  for (const age of [0.3, 1, 1.5, 2, 2.9, 3]) {
    const pose = marsBossEmergenceAt(age, tactics, initial);
    assert.ok(pose.y > prior);
    prior = pose.y;
  }
  const end = bossDepartureAt(3, tactics, 1);
  assert.deepEqual(marsBossEmergenceAt(3, tactics, initial), { x: end.x, y: end.y, z: end.z });
});

test('Mars QA boss starts below terrain and emerges while the pilot moves', (t) => {
  const h = harness({ hostname: 'dev.nova-wing-preview.pages.dev' });
  t.after(() => h.close());
  assert.equal(h.game.startDeveloperScenario(1, 'boss'), true);
  const start = h.game.snapshot();
  assert.ok(start.bossY < -8);
  assert.ok(start.bossTargets.every((target) => target.position[1] < -8));
  h.key('ArrowRight');
  for (let i = 0; i < 15; i++) h.advance(0.1);
  h.key('ArrowRight', false);
  const middle = h.game.snapshot();
  assert.ok(middle.bossY > start.bossY);
  assert.ok(middle.player.x > start.player.x + 10);
  for (let i = 0; i < 20; i++) h.advance(0.1);
  const end = h.game.snapshot();
  assert.ok(end.bossAge >= 3);
  assert.ok(end.bossY > -8);
});
