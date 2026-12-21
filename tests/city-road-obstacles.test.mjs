import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createObstacle } from '../src/encounters.js';
import { CITY_ROAD_OBSTACLE_KINDS, cityRoadObstacleAt } from '../src/city-road-obstacles.js';
import { projectileHitsObstacle } from '../src/flight.js';
import { createWorld } from '../src/visuals.js';
import { createCityLocalSolids } from '../src/city-local-solids.js';
import { SECTORS } from '../src/campaign.js';
import { harness } from './harness.mjs';

test('civic obstacles touch the asphalt, fit a single lane, and have actual solid geometry', () => {
  for (const kind of CITY_ROAD_OBSTACLE_KINDS) {
    const root = createObstacle(kind);
    root.updateMatrixWorld(true);
    const bbox = new T.Box3().setFromObject(root);
    assert.ok(Math.abs(bbox.min.y + 7) < 0.01, kind + ': ground contact');
    assert.ok(bbox.max.x - bbox.min.x < 16, kind + ': no entire-road barrier');
    assert.ok(root.children.every((child) => child.isInstancedMesh));
    for (const { center, half } of root.userData.solids) {
      const solid = new T.Box3(center.clone().sub(half), center.clone().add(half));
      assert.ok(bbox.containsBox(solid), kind + ': no collision outside visible bounds');
      assert.equal(
        projectileHitsObstacle(
          new T.Vector3(center.x, center.y, bbox.max.z + 5),
          new T.Vector3(center.x, center.y, bbox.min.z - 5),
          root,
          0,
        ),
        true,
      );
    }
    for (const [x, y] of [
      [20, 0],
      [0, 15],
    ])
      assert.equal(
        projectileHitsObstacle(new T.Vector3(x, y, 25), new T.Vector3(x, y, -25), root, 0),
        false,
      );
  }
  const coach = createObstacle('city-transit-wreck');
  assert.equal(coach.getObjectByName('coach-tires').count, 4);
  assert.equal(coach.getObjectByName('coach-side-windows').count, 10);
  assert.ok(coach.getObjectByName('coach-windshield'));
  assert.equal(
    createObstacle('city-road-checkpoint').getObjectByName('roadworks-footings').count,
    2,
  );
  assert.equal(cityRoadObstacleAt(9, 0.2).kind, 'city-transit-wreck');
  assert.equal(cityRoadObstacleAt(9, 0.8).kind, 'city-road-checkpoint');
});

test('removed avenue slabs and pillars have no ghost collider in either scrolling city tile', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.51, true);
  try {
    world.setSector(SECTORS[0], 0);
    world.setGraphicsQuality('high');
    const tiles = ['launch-city', 'launch-city-far'].map((name) => scene.getObjectByName(name));
    for (const tile of tiles) {
      assert.equal(tile.getObjectByName('city-elevated-crossings'), undefined);
      assert.ok(tile.getObjectByName('city-upper-skybridge-solids'));
    }
    const physics = createCityLocalSolids(tiles);
    physics.update(true);
    assert.ok(physics.snapshot().every((solid) => !solid.kind.startsWith('overpass-')));
    assert.equal(
      physics.snapshot().filter((solid) => solid.kind === 'upper-bridge-deck').length,
      6,
    );
  } finally {
    world.destroy?.();
  }
});

test('actual urban spawner can vary the civic equipment across runs without old generic obstacles', () => {
  const seen = new Set();
  for (const seed of [1, 2]) {
    const h = harness({ spawnEncounters: true, seed });
    try {
      h.game.start();
      for (let i = 0; i < 12; i++) {
        h.game.collect('shield');
        h.advance(1);
        for (const kind of h.game.snapshot().obstacleKinds) {
          assert.notEqual(kind, 'gantry');
          assert.notEqual(kind, 'reactor');
          if (CITY_ROAD_OBSTACLE_KINDS.includes(kind)) seen.add(kind);
        }
      }
    } finally {
      h.close();
    }
  }
  assert.deepEqual([...seen].sort(), [...CITY_ROAD_OBSTACLE_KINDS].sort());
});
