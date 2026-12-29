import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createWorld } from '../src/visuals.js';
import { SECTORS } from '../src/campaign.js';
import { CITY_MAGLEV_ROUTE } from '../src/city-maglev-route.js';

test('City 2.3 has a frontal three-tier skyline and elevated monument without gameplay colliders', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.5, true);
  const skyline = scene.getObjectByName('city-distant-horizon');
  assert.ok(skyline, 'independent forward-facing urban skyline');
  const towers = skyline.getObjectByName('city-horizon-tower-mass');
  assert.ok(towers?.isInstancedMesh);
  assert.ok(towers.count > 60 && towers.count <= 110);
  const monument = skyline.getObjectByName('city-horizon-monument');
  assert.ok(monument?.isGroup, 'central architectural destination');
  const centralSpan = monument.children[0];
  assert.ok(centralSpan.position.y - centralSpan.geometry.parameters.height / 2 > 100);
  assert.ok(monument.children.every((part) => !part.userData.hitbox));
  const high = skyline.getObjectByName('city-horizon-high-details');
  const windowBands = skyline.getObjectByName('city-horizon-window-bands');
  assert.ok(windowBands?.isInstancedMesh && windowBands.count > 140);
  assert.equal(windowBands.parent, skyline, 'window light must not be gated by High');
  world.setGraphicsQuality('medium');
  assert.equal(high.visible, false);
  assert.equal(windowBands.visible, true, 'Medium must keep the urban skyline illuminated');
  assert.equal(towers.visible, true, 'Medium retains frontal city, not empty horizon');
  world.setGraphicsQuality('high');
  assert.equal(high.visible, true);
});

test('maglev and evac shuttles animate independently and honor graphics, phases and pause', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.5, true);
  const near = scene.getObjectByName('launch-city');
  const far = scene.getObjectByName('launch-city-far');
  const horizon = scene.getObjectByName('city-distant-horizon');
  const life = near.getObjectByName('city-urban-life');
  assert.ok(life);
  assert.equal(
    life.children.length,
    10,
    '2 horizontal maglevs, 7 craft proxies and 1 3-draw fleet',
  );
  assert.equal(far.getObjectByName('city-urban-life').children.length, 10);
  const west = near.getObjectByName('city-maglev-west');
  const east = near.getObjectByName('city-maglev-east');
  const craft = near.getObjectByName('city-evacuation-craft-0');
  assert.ok(west && east && craft);
  assert.equal(east.position.x, CITY_MAGLEV_ROUTE.startX + CITY_MAGLEV_ROUTE.civicPhase);
  assert.equal(west.position.x, CITY_MAGLEV_ROUTE.endX - CITY_MAGLEV_ROUTE.civicPhase);
  assert.equal(east.position.z, CITY_MAGLEV_ROUTE.eastTrackZ);
  assert.equal(west.position.z, CITY_MAGLEV_ROUTE.westTrackZ);
  assert.equal(east.rotation.y, -Math.PI / 2);
  assert.equal(west.rotation.y, Math.PI / 2);
  const guideway = near.getObjectByName('city-maglev-guideway-shell');
  assert.ok(guideway?.isInstancedMesh);
  assert.equal(guideway.userData.orientation, 'horizontal');
  assert.deepEqual(guideway.userData.terminalXs, [-520, 520]);
  const sleepers = near.getObjectByName('city-suspended-transit');
  assert.ok(sleepers?.isInstancedMesh);
  assert.equal(sleepers.userData.orientation, 'horizontal');
  world.setGraphicsQuality('medium');
  assert.equal(west.visible, false);
  assert.equal(
    east.visible,
    true,
    'eastbound train is enabled on the approaching bridge in Medium',
  );
  assert.equal(craft.visible, true);
  assert.equal(near.getObjectByName('city-evacuation-craft-6').visible, false);
  const eastStart = east.position.x;
  const westStart = west.position.x;
  world.update(1, 2, 48, true);
  assert.ok(east.position.x > eastStart, 'eastbound train advances to the right');
  assert.ok(west.position.x < westStart, 'westbound train advances to the left');
  assert.notEqual(craft.position.y, 38);
  assert.equal(guideway.visible, true, 'horizontal maglev route remains in Medium');
  const snapshot = [west.position.x, east.position.x, craft.position.y];
  world.update(2, 4, 48, false);
  assert.deepEqual(
    [west.position.x, east.position.x, craft.position.y],
    snapshot,
    'pause stops all urban motion',
  );
  world.setGraphicsQuality('high');
  assert.equal(west.visible, true);
  assert.equal(east.visible, true);
  assert.equal(near.getObjectByName('city-evacuation-craft-6').visible, true);
  world.setSector(SECTORS[0]);
  assert.equal(horizon.visible, true);
  world.setLaunchAscent(0.85, true);
  assert.equal(horizon.visible, false, 'skyline disappears when Earth horizon takes over');
  world.setSector(SECTORS[1]);
  assert.equal(horizon.visible, false, 'no Earth skyline in ocean stage');
  assert.equal(life.visible, false, 'city evacuation is exclusive to the first urban sector');
  world.reset();
  assert.equal(horizon.position.z, 0);
  assert.equal(
    east.position.x,
    CITY_MAGLEV_ROUTE.startX + CITY_MAGLEV_ROUTE.civicPhase,
    'reset restores the visible eastbound crossing',
  );
  assert.equal(
    west.position.x,
    CITY_MAGLEV_ROUTE.endX - CITY_MAGLEV_ROUTE.civicPhase,
    'reset restores the west portal',
  );
  assert.ok(Number.isFinite(far.position.z));
});
