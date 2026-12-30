import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {
  constrainCavernPosition,
  crossesCavernWall,
  createAsteroidInterior,
} from '../src/asteroid-interior.js';

test('cavern walls clamp the player to the open tunnel and leave safe flying untouched', () => {
  assert.deepEqual(constrainCavernPosition({ x: 0, y: 10 }), {
    collided: false,
    x: 0,
    y: 10,
  });
  const wall = constrainCavernPosition({ x: 90, y: 10 });
  assert.equal(wall.collided, true);
  assert.equal(wall.x, 27);
  assert.equal(wall.y, 10);
  const vertical = constrainCavernPosition({ x: 0, y: 100 });
  assert.equal(vertical.collided, true);
  assert.equal(vertical.y, 37);
});

test('projectiles remain playable in the cavern opening but cannot pass through rock walls', () => {
  assert.equal(crossesCavernWall({ x: 0, y: 10, z: 0 }, { x: 0, y: 10, z: -200 }), false);
  assert.equal(crossesCavernWall({ x: 0, y: 10, z: 0 }, { x: 43, y: 10, z: -200 }), true);
  assert.equal(crossesCavernWall({ x: 43, y: 10, z: 80 }, { x: 43, y: 10, z: 70 }), false);
});

test('instanced asteroid scenery transitions approach, tunnel, boss arena and escape', () => {
  const scene = new T.Scene();
  const asteroid = createAsteroidInterior(scene);
  asteroid.reset(true);
  assert.equal(asteroid.snapshot().entranceVisible, true);
  asteroid.setPhase('transition');
  assert.equal(asteroid.snapshot().cavernVisible, true);
  assert.equal(asteroid.constrain({ x: 60, y: 10 }).collided, true);
  asteroid.update(0.05, 50);
  asteroid.setPhase('boss');
  assert.equal(asteroid.snapshot().arenaVisible, true);
  assert.equal(asteroid.snapshot().cavernVisible, false);
  assert.equal(asteroid.constrain({ x: 60, y: 10 }).collided, false);
  asteroid.setPhase('escape');
  assert.equal(asteroid.snapshot().cavernVisible, true);
  asteroid.setPhase('complete');
  assert.equal(asteroid.snapshot().cavernVisible, false);
  asteroid.destroy();
  assert.equal(scene.children.length, 0);
});

test('boss chamber uses bounded mineral rock walls and preserves open combat', () => {
  const scene = new T.Scene();
  const field = createAsteroidInterior(scene);
  try {
    const chamber = scene.getObjectByName('asteroid-core-arena');
    const walls = chamber.getObjectByName('asteroid-arena-rock-walls');
    const faults = chamber.getObjectByName('asteroid-arena-mineral-faults');
    assert.equal(chamber.children.length, 3);
    assert.equal(walls.count, 36);
    assert.equal(faults.count, 12);
    const matrix = new T.Matrix4();
    const position = new T.Vector3();
    const rotation = new T.Quaternion();
    const scale = new T.Vector3();
    for (const batch of [walls, faults]) {
      assert.ok(batch.isInstancedMesh && batch.userData.visualOnly);
      batch.geometry.computeBoundingSphere();
      for (let i = 0; i < batch.count; i++) {
        batch.getMatrixAt(i, matrix);
        matrix.decompose(position, rotation, scale);
        const radialBound = batch.geometry.boundingSphere.radius * Math.max(scale.x, scale.y);
        assert.ok(Math.hypot(position.x, position.y - 10) - radialBound >= 60);
        assert.ok(position.z < -140);
      }
    }
    field.reset(true);
    assert.equal(chamber.visible, false);
    field.setPhase('boss');
    assert.equal(chamber.visible, true);
    assert.equal(field.constrain({ x: 60, y: 10 }).collided, false);
    assert.equal(field.projectileBlocked({ x: 0, y: 10, z: 0 }, { x: 0, y: 10, z: -250 }), false);
    field.setPhase('escape');
    assert.equal(chamber.visible, false);
  } finally {
    field.destroy();
  }
  assert.equal(scene.children.length, 0);
});

test('the arena is enclosed from the pilot and orbit cameras without a physical wall', () => {
  const scene = new T.Scene();
  const field = createAsteroidInterior(scene);
  try {
    field.reset(true);
    const chamber = scene.getObjectByName('asteroid-core-arena');
    const shell = chamber.getObjectByName('asteroid-arena-mineral-envelope');
    assert.ok(shell?.isMesh && shell.userData.visualOnly);
    assert.equal(shell.material.side, T.BackSide);
    assert.equal(chamber.visible, false);
    field.setPhase('boss');
    scene.updateMatrixWorld(true);
    const position = shell.geometry.attributes.position;
    assert.ok(position.count / 3 <= 320);
    for (const value of position.array) assert.ok(Number.isFinite(value));
    const ray = new T.Raycaster();
    for (const start of [
      [0, 10, 45],
      [55, 20, -180],
      [-55, -15, -315],
    ]) {
      for (const direction of [
        [0, 0, -1],
        [0, 0, 1],
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [1, 1, -1],
        [-1, -1, 1],
      ]) {
        ray.set(new T.Vector3(...start), new T.Vector3(...direction).normalize());
        const hits = ray.intersectObject(shell, false);
        assert.ok(hits.length > 0, 'sky hole from ' + start + ' toward ' + direction);
        assert.ok(hits[0].distance > 60, 'visual wall intrudes near camera');
      }
    }
    assert.equal(field.projectileBlocked({ x: 0, y: 10, z: 0 }, { x: 0, y: 10, z: -440 }), false);
    field.setPhase('escape');
    assert.equal(chamber.visible, false);
  } finally {
    field.destroy();
  }
  assert.equal(scene.children.length, 0);
});
