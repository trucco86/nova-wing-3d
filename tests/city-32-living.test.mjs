import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createWorld } from '../src/visuals.js';
import { SECTORS } from '../src/campaign.js';
import { CITY_MAGLEV_ROUTE as route } from '../src/city-maglev-route.js';
import {
  createCity32Living,
  createCity32Skyline,
  updateCity32Living,
  setCity32Quality,
  CITY32_ADS,
} from '../src/city-32-living.js';

const anchors = Array.from({ length: 200 }, (_, i) => ({
  x: (i % 2 ? 1 : -1) * (110 + (i % 8) * 13),
  z: -35 - Math.floor(i / 2) * 19,
  h: 45 + (i % 8) * 10,
  w: 12 + (i % 5),
  depth: 14,
}));

const firstMatrix = (mesh) => {
  const m = new T.Matrix4();
  mesh.getMatrixAt(0, m);
  return [...m.elements];
};

test('City 3.2 puts original branded signs on actual facade anchors with a fixed draw budget', () => {
  const group = createCity32Living(anchors);
  assert.equal(group.userData.visualOnly, true);
  const sign = group.getObjectByName('city32-facade-advertisements');
  assert.ok(sign.children.length >= 12);
  assert.ok(sign.children.length <= 18);
  assert.ok(CITY32_ADS.length >= 10);
  const names = new Set(sign.children.map((o) => o.userData.brand));
  assert.ok(names.size >= 10, 'ten independent fictional advertisers');
  for (const s of sign.children) {
    assert.ok(Math.abs(s.position.x) >= 94);
    assert.ok(s.getObjectByName('city32-advertisement-panel').material.map?.isTexture);
    assert.equal(s.userData.visualOnly, true);
  }
  const backplates = group.getObjectByName('city32-advertising-backplates');
  assert.ok(backplates?.isInstancedMesh);
  assert.equal(backplates.count, sign.children.length, 'billboard frames use one GPU batch');
  const lights = group.getObjectByName('city32-neon-billboard-frames');
  assert.ok(lights.isInstancedMesh);
  assert.ok(lights.instanceColor);
  assert.ok(lights.count >= 24);
  group.traverse((o) => assert.notEqual(o.userData.hitbox, true));
});

test('City 3.2 moving searchlights and aircraft are deterministic, quality-aware and collision-free', () => {
  const root = createCity32Living(anchors);
  const sweep = root
    .getObjectByName('city32-searchlight-0')
    .getObjectByName('city32-searchlight-pivot');
  const aircraft = root.getObjectByName('city32-civilian-aircraft');
  const lights = root.getObjectByName('city32-aircraft-navigation-lights');
  const original = firstMatrix(aircraft);
  setCity32Quality(root, 'high');
  assert.equal(aircraft.count, 18);
  assert.equal(lights.count, 18);
  updateCity32Living(root, 375);
  assert.notDeepEqual(firstMatrix(aircraft), original);
  const p = [sweep.rotation.x, sweep.rotation.z];
  const at = firstMatrix(aircraft);
  updateCity32Living(root, 375);
  assert.deepEqual([sweep.rotation.x, sweep.rotation.z], p);
  assert.deepEqual(firstMatrix(aircraft), at, 'animation must stop when travel pauses');
  setCity32Quality(root, 'medium');
  assert.equal(aircraft.count, 9);
  assert.equal(root.getObjectByName('city32-searchlight-5').visible, false);
  assert.equal(root.getObjectByName('city32-searchlight-0').visible, true);
  assert.equal(root.getObjectByName('city32-hologram-3').visible, false);
  root.traverse((o) => assert.notEqual(o.userData.hitbox, true));
});

test('City 3.2 distant skyline uses instancing and city scenery does not leak into orbit/ocean', () => {
  const horizon = createCity32Skyline();
  const mass = horizon.getObjectByName('city32-skyline-secondary-towers');
  const windows = horizon.getObjectByName('city32-skyline-illuminated-bands');
  assert.ok(mass.isInstancedMesh && windows.isInstancedMesh);
  assert.ok(mass.count >= 40);
  assert.ok(windows.instanceColor);
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.5, true);
  world.setSector(SECTORS[0]);
  world.setGraphicsQuality('medium');
  const city = scene.getObjectByName('launch-city');
  const far = scene.getObjectByName('launch-city-far');
  const scenery = city.getObjectByName('city32-living-metropolis');
  assert.ok(scenery.visible);
  assert.ok(far.getObjectByName('city32-living-metropolis'));
  assert.ok(
    scene.getObjectByName('city-distant-horizon').getObjectByName('city32-distant-city-lights'),
  );
  world.update(0.1, 0.1, 60, true);
  const moved = firstMatrix(scenery.getObjectByName('city32-civilian-aircraft'));
  world.update(0.1, 0.2, 60, false);
  assert.deepEqual(firstMatrix(scenery.getObjectByName('city32-civilian-aircraft')), moved);
  world.setSector(SECTORS[1]);
  assert.equal(scenery.visible, false);
  world.setSector(SECTORS[0]);
  world.setLaunchAscent(0.78, true);
  assert.equal(city.visible, false);
  assert.equal(scene.getObjectByName('city-distant-horizon').visible, false);
});

test('City 3.2 fictional advertising spans the full route and commercial districts are visually distinct', () => {
  const living = createCity32Living(anchors);
  const signage = living.getObjectByName('city32-facade-advertisements').children;
  const depths = signage.map((sign) => sign.position.z);
  assert.ok(
    Math.max(...depths) - Math.min(...depths) > 1350,
    'ads remain visible beyond the opening district',
  );
  const zones = living.getObjectByName('city32-commercial-districts');
  assert.ok(zones);
  assert.deepEqual(
    zones.children.filter((zone) => zone.isGroup).map((zone) => zone.userData.district),
    ['corporate', 'entertainment', 'transport'],
  );
  for (const zone of zones.children.filter((node) => node.isGroup)) {
    assert.ok(zone.children.length >= 2, 'each district has actual branded signs');
    assert.ok(zone.children.every((p) => p.material?.map?.isTexture));
  }
  for (const name of [
    'city32-district-horizontal-neons',
    'city32-district-lit-shopfronts',
    'city32-district-vertical-signs',
  ]) {
    const batch = zones.getObjectByName(name);
    assert.ok(batch?.isInstancedMesh, name);
    assert.ok(batch.instanceColor, name + ' has different colors');
    assert.ok(batch.count >= 30);
  }
});

test('horizontal maglevs begin on the approaching track and freeze on pause', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.5, true);
  world.setSector(SECTORS[0]);
  world.setGraphicsQuality('medium');
  const near = scene.getObjectByName('launch-city');
  const main = near.getObjectByName('city-maglev-east');
  const opposing = near.getObjectByName('city-maglev-west');
  const guideway = near.getObjectByName('city-maglev-guideway-shell');
  const station = near.getObjectByName('city-maglev-market-station');
  assert.ok(station?.isGroup);
  assert.equal(station.position.x, 0);
  assert.equal(station.position.z, -365);
  assert.equal(station.userData.routeAxis, 'x');
  assert.deepEqual(station.userData.trackLanes, [-345, -385]);
  const platform = station.getObjectByName('city-maglev-platform');
  assert.ok(platform?.isMesh);
  assert.ok(platform.scale.x > 90 && platform.scale.z < 20);
  assert.ok(main?.visible, 'eastbound train stays visible in Medium');
  assert.equal(opposing?.visible, false, 'opposing train remains High-only');
  assert.ok(main.getObjectByName('city-maglev-campaign-side-panel')?.material.map?.isTexture);
  assert.ok(guideway?.isInstancedMesh);
  assert.equal(guideway.userData.orientation, 'horizontal');
  assert.deepEqual(guideway.userData.terminalXs, [-520, 520]);
  assert.equal(
    main.position.x,
    route.startX + route.civicPhase,
    'eastbound train begins in circulation',
  );
  assert.equal(
    opposing.position.x,
    route.endX - route.civicPhase,
    'westbound train begins in circulation',
  );
  assert.equal(main.position.z, -345);
  assert.equal(opposing.position.z, -385);
  assert.equal(main.rotation.y, -Math.PI / 2, 'eastbound nose faces right');
  assert.equal(opposing.rotation.y, Math.PI / 2, 'westbound nose faces left');
  assert.ok(main.position.y > 60, 'maglev remains above the playable flight corridor');
  assert.ok(main.userData.visualOnly && guideway.userData.visualOnly);
  assert.ok(near.getObjectByName('city-maglev-terminal-advertisement')?.material.map?.isTexture);

  const firstEast = main.position.x;
  const firstWest = opposing.position.x;
  world.update(1, 1, 48, true);
  assert.ok(main.position.x > firstEast, 'eastbound train moves horizontally to the right');
  assert.ok(opposing.position.x < firstWest, 'westbound train moves horizontally to the left');
  const stopped = [main.position.x, opposing.position.x];
  world.update(1, 2, 48, false);
  assert.deepEqual([main.position.x, opposing.position.x], stopped, 'pause freezes both trains');
  world.reset();
  assert.equal(main.position.x, route.startX + route.civicPhase);
  assert.equal(opposing.position.x, route.endX - route.civicPhase);
  world.setSector(SECTORS[1]);
  assert.equal(
    near.getObjectByName('city-urban-life').visible,
    false,
    'city train group is invisible over ocean',
  );
});
