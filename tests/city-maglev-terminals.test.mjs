import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {
  CITY_MAGLEV_ROUTE as route,
  cityMaglevRouteX,
  cityMaglevFullyInsideTerminal,
} from '../src/city-maglev-route.js';
import {
  createCityPremiumInfrastructure,
  createCityMaglevTrains,
  animateCityMaglevTrains,
} from '../src/city-premium.js';
import { createWorld } from '../src/visuals.js';
import { SECTORS } from '../src/campaign.js';

function boxes(mesh, filter = () => true) {
  const matrix = new T.Matrix4();
  const items = [];
  for (let i = 0; i < mesh.count; i++) {
    const kind = mesh.userData.parts?.[i];
    if (!filter(kind)) continue;
    mesh.getMatrixAt(i, matrix);
    const box = new T.Box3(
      new T.Vector3(-0.5, -0.5, -0.5),
      new T.Vector3(0.5, 0.5, 0.5),
    ).applyMatrix4(matrix);
    items.push({ kind, box });
  }
  return items;
}

test('each real elevated guideway extends continuously into an opaque, grounded depot', () => {
  const infrastructure = createCityPremiumInfrastructure();
  const terminals = infrastructure.getObjectByName('city-maglev-covered-terminals');
  assert.equal(terminals.children.length, 3, 'three batched draws per tile');
  assert.ok(terminals.children.every((mesh) => mesh.isInstancedMesh && mesh.userData.visualOnly));
  const parts = terminals.children.flatMap((mesh) => boxes(mesh));
  const original = boxes(infrastructure.getObjectByName('city-maglev-guideway-shell'), () => true);
  for (const side of [-1, 1])
    for (const z of route.lanes) {
      const has = (kind) =>
        parts.filter(
          (part) =>
            part.kind === kind &&
            Math.sign(part.box.getCenter(new T.Vector3()).x) === side &&
            Math.abs(part.box.getCenter(new T.Vector3()).z - z) <= 12,
        );
      const deck = has('deck')[0].box;
      const joint = new T.Vector3(side * route.trackHalfLength, 59, z);
      assert.ok(
        deck.containsPoint(joint) && original.some(({ box }) => box.containsPoint(joint)),
        'no gap at portal',
      );
      assert.ok(deck.containsPoint(new T.Vector3(side * route.terminalOuterX, 59, z)));
      const roof = has('roof')[0].box;
      assert.ok(roof.containsPoint(new T.Vector3(side * route.endX, 75, z)));
      assert.equal(has('wall').length, 2);
      assert.ok(has('wall').every(({ box }) => box.min.y < 61 && box.max.y > 74));
      assert.ok(
        has('rear')[0].box.containsPoint(new T.Vector3(side * route.terminalOuterX, 67, z)),
      );
      assert.ok(has('pier').every(({ box }) => box.min.y <= -7 && box.max.y >= 58));
      assert.ok(has('pier').length >= 4);
    }
});

test('both trains hide their render parts only inside covered terminals across a complete route', () => {
  for (const phase of [0, 518]) {
    const life = new T.Group();
    life.userData.maglevPhase = phase;
    life.add(...createCityMaglevTrains());
    let wraps = 0;
    const previous = [null, null];
    const period = route.length / route.speed;
    for (let travel = 0; travel <= period + 1; travel += 0.5) {
      animateCityMaglevTrains(life, travel);
      life.children.forEach((train, i) => {
        const x = train.position.x;
        const hidden = train.userData.terminalHidden;
        assert.equal(x, cityMaglevRouteX(travel, train.userData.routeDirection, phase));
        assert.equal(hidden, cityMaglevFullyInsideTerminal(x));
        assert.ok(train.children.every((part) => part.visible === !hidden));
        if (Math.abs(x - previous[i]?.x) > route.length / 2) {
          wraps++;
          assert.ok(
            previous[i].hidden && hidden,
            'both ends of every wrap are completely occluded',
          );
        }
        if (Math.abs(x) < route.trackHalfLength + route.trainHalfLength)
          assert.equal(hidden, false);
        previous[i] = { x, hidden };
      });
    }
    assert.ok(wraps >= 2);
  }
});

test('live city retains both technical depots through quality changes and reset', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.53, true);
  world.setSector(SECTORS[0]);
  for (const quality of ['medium', 'high']) {
    world.setGraphicsQuality(quality);
    for (const name of ['launch-city', 'launch-city-far']) {
      const tile = scene.getObjectByName(name);
      const depot = tile.getObjectByName('city-maglev-covered-terminals');
      assert.ok(depot.visible && depot.children.every((mesh) => mesh.visible));
      assert.equal(tile.getObjectByName('city-maglev-west').visible, quality === 'high');
    }
  }
  world.update(1, 1, 48, true);
  const east = scene.getObjectByName('launch-city').getObjectByName('city-maglev-east');
  const x = east.position.x;
  world.update(2, 3, 48, false);
  assert.equal(east.position.x, x);
  world.reset();
  assert.equal(east.position.x, route.startX + route.civicPhase);
  assert.ok(east.visible && !east.userData.terminalHidden);
  assert.ok(east.children.every((part) => part.visible));
});
