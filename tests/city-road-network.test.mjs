import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {
  createCityTraffic,
  animateCityTraffic,
  setCityTrafficQuality,
} from '../src/city-traffic.js';
import { CITY_TILE_LENGTH, cityTilePositions } from '../src/city-tile-scroll.js';
import { createObstacle } from '../src/encounters.js';
import { CITY_ROAD_OBSTACLE_KINDS } from '../src/city-road-obstacles.js';

function pose(mesh, i) {
  const m = new T.Matrix4();
  mesh.getMatrixAt(i, m);
  return m;
}
function bounds(group, i) {
  const result = new T.Box3();
  for (const mesh of group.children) {
    mesh.geometry.computeBoundingBox();
    result.union(mesh.geometry.boundingBox.clone().applyMatrix4(pose(mesh, i)));
  }
  return result;
}
function rootMesh(root, role) {
  return root.getObjectByName('city-traffic-' + role + '-merged-detail');
}
const position = (mesh, i) => new T.Vector3().setFromMatrixPosition(pose(mesh, i));
const mod = (value, period) => ((value % period) + period) % period;

test('road vehicles rest on real wheel geometry and remain clear of service obstacles in both lanes', () => {
  const city = createCityTraffic();
  const hazards = CITY_ROAD_OBSTACLE_KINDS.map((kind) => {
    const obstacle = createObstacle(kind);
    obstacle.updateMatrixWorld(true);
    return new T.Box3().setFromObject(obstacle);
  });
  for (const quality of ['medium', 'high']) {
    setCityTrafficQuality(city, quality);
    for (const travel of [0, 190, 1899, 2679, 5700, 17142]) {
      animateCityTraffic(city, travel);
      const all = [];
      for (const role of ['road', 'bus']) {
        const group = city.getObjectByName('city-traffic-' + role);
        const mesh = rootMesh(city, role);
        for (let i = 0; i < mesh.count; i++) {
          const box = bounds(group, i);
          assert.ok(Math.abs(box.min.y + 7) < 0.00002, role + ': tires must touch asphalt');
          assert.ok(box.max.x < 46 && box.min.x > -46, 'clear safety rails');
          for (const hazard of hazards) {
            for (const x of [-18, 18]) {
              const envelope = hazard.clone().translate(new T.Vector3(x, 0, 0));
              assert.ok(
                box.max.x < envelope.min.x || box.min.x > envelope.max.x,
                'clear service lane',
              );
            }
          }
          for (const other of all)
            assert.equal(box.intersectsBox(other), false, 'vehicles do not overlap');
          all.push(box);
        }
      }
    }
  }
});

test('right-hand lane direction, spacing and seamless ground flow persist across scrolling tiles', () => {
  const civic = createCityTraffic();
  const industrial = civic.clone(true);
  industrial.userData.trafficPhase = 870;
  for (const quality of ['medium', 'high']) {
    for (const root of [civic, industrial]) setCityTrafficQuality(root, quality);
    for (const travel of [0, 263, 1899.99, 1900.01, 3799.99, 3800.01, 1e5]) {
      const scroll = cityTilePositions(travel);
      for (const root of [civic, industrial]) animateCityTraffic(root, travel);
      for (const role of ['road', 'bus']) {
        const a = rootMesh(civic, role);
        const b = rootMesh(industrial, role);
        const byLane = new Map();
        for (let i = 0; i < a.count; i++) {
          const from = position(a, i);
          assert.deepEqual(
            position(b, i).toArray(),
            from.toArray(),
            'identical terrestrial phase at seams',
          );
          const heading = new T.Vector3(0, 0, -1).transformDirection(pose(a, i));
          assert.equal(Math.sign(heading.z), -Math.sign(from.x), 'correct direction for lane');
          const lane = from.x.toFixed(2);
          const entries = byLane.get(lane) ?? [];
          entries.push(from.z + scroll.civic, from.z + scroll.industrial);
          byLane.set(lane, entries);
        }
        for (const positions of byLane.values()) {
          positions.sort((a, b) => a - b);
          for (let i = 1; i < positions.length; i++) {
            assert.ok(
              positions[i] - positions[i - 1] > (role === 'bus' ? 900 : 600),
              'no bunching at tile seams',
            );
          }
        }
        // Travel increments advance every vehicle in its heading direction
        // after accounting for the tile-local wrap.
        const before = Array.from({ length: a.count }, (_, i) => position(a, i));
        animateCityTraffic(civic, travel + 1);
        for (let i = 0; i < a.count; i++) {
          const after = position(a, i);
          const delta =
            mod(after.z - before[i].z + CITY_TILE_LENGTH / 2, CITY_TILE_LENGTH) -
            CITY_TILE_LENGTH / 2;
          assert.equal(Math.sign(delta), -Math.sign(before[i].x));
          assert.ok(Math.abs(delta) < 0.5);
        }
        animateCityTraffic(civic, travel);
      }
    }
  }
});

test('paint variation uses the existing draw batches and preserves distinct civilian types', () => {
  const traffic = createCityTraffic();
  for (const [role, name] of [
    ['road', 'hull'],
    ['flycar', 'taxi'],
  ]) {
    const mesh = traffic.getObjectByName('city-traffic-' + role + '-' + name);
    const hood = traffic.getObjectByName('city-traffic-' + role + '-prow');
    const colors = new Set();
    for (let i = 0; i < mesh.count; i++) {
      const bodyColor = new T.Color(),
        hoodColor = new T.Color();
      mesh.getColorAt(i, bodyColor);
      hood.getColorAt(i, hoodColor);
      assert.equal(bodyColor.getHex(), hoodColor.getHex());
      colors.add(bodyColor.getHex());
    }
    assert.ok(colors.size >= 4);
  }
  assert.equal(
    traffic.children.reduce((n, group) => n + group.children.length, 0),
    22,
  );
});
