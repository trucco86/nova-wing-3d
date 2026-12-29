import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createWorld } from '../src/visuals.js';
import { createCityPremiumInfrastructure, createMaglevTrain } from '../src/city-premium.js';
import { SECTORS } from '../src/campaign.js';
import { CITY_MAGLEV_ROUTE } from '../src/city-maglev-route.js';

test('City 2.5 keeps premium physical road panels, futuristic guideway and illuminated ads in Medium', () => {
  const infrastructure = createCityPremiumInfrastructure();
  assert.equal(infrastructure.name, 'city-premium-infrastructure');
  const expectations = [
    ['city-premium-road-plates', 760],
    ['city-premium-road-lights', 380],
    ['city-maglev-guideway-shell', 208],
    ['city-maglev-guideway-lights', 210],
    ['city-maglev-supports', 90],
  ];
  for (const [name, count] of expectations) {
    const mesh = infrastructure.getObjectByName(name);
    assert.ok(mesh?.isInstancedMesh, name);
    assert.equal(mesh.count, count, name + ' instance budget');
  }
  const road = infrastructure.getObjectByName('city-premium-road-plates');
  const matrix = new T.Matrix4();
  const position = new T.Vector3();
  const q = new T.Quaternion();
  const scale = new T.Vector3();
  road.getMatrixAt(0, matrix);
  matrix.decompose(position, q, scale);
  assert.ok(position.y > -7 && position.y < -6.7);
  assert.ok(scale.z > 19 && scale.z < 20, 'visible plate seams every 20 units');

  const track = infrastructure.getObjectByName('city-maglev-guideway-shell');
  track.getMatrixAt(0, matrix);
  matrix.decompose(position, q, scale);
  assert.ok(position.x < -440, 'horizontal guideway begins beyond the visible city edge');
  assert.equal(position.y, 59);
  assert.ok(CITY_MAGLEV_ROUTE.lanes.includes(position.z), 'both horizontal lanes are present');
  assert.ok(scale.x > 20 && scale.z > 18, 'track segments overlap into a continuous deck');
  assert.deepEqual(track.userData.terminalXs, [-520, 520]);
  assert.equal(track.userData.orientation, 'horizontal');
  assert.equal(infrastructure.getObjectByName('city-maglev-supports').count, 90);
  const premium = infrastructure.getObjectByName('city-premium-high-details');
  assert.equal(premium.visible, false);
  assert.ok(premium.getObjectByName('city-premium-road-detail').count > 100);
  const signs = infrastructure.getObjectByName('city-commercial-billboards');
  assert.equal(signs.children.length, 6);
  const brands = signs.children.map((sign) => sign.name);
  assert.ok(brands.includes('city-billboard-aerorail'));
  assert.ok(brands.includes('city-billboard-nova-wing'));
  assert.ok(signs.children.every((sign) => Math.abs(sign.position.x) >= 100));
  for (const sign of signs.children) {
    const panel = sign.getObjectByName('advertising-panel');
    assert.ok(panel?.material.map?.isTexture, 'billboard texture exists without external assets');
    assert.equal(panel.material.side, T.DoubleSide);
  }
});

test('City 2.5 maglev is an articulated multi-car train with headlights rather than an empty rail', () => {
  const east = createMaglevTrain(1);
  const west = createMaglevTrain(-1);
  assert.equal(east.name, 'city-maglev-east');
  assert.equal(east.userData.highOnly, false);
  assert.equal(west.userData.highOnly, true);
  assert.ok(east.userData.instancedBoxCount > 55, 'three complete carriages retain their details');
  assert.ok(
    east.children.filter((child) => child.isInstancedMesh).length <= 7,
    'many windows and rails are batched into a few GPU draw calls',
  );
  assert.equal(east.userData.visualOnly, true);
  assert.equal(east.position.x, 80);
  assert.ok(east.position.z > -350, 'train is close enough for an opening cinematic pass');
  const bounds = new T.Box3().setFromObject(east);
  assert.ok(bounds.max.z - bounds.min.z > 85, 'long train silhouette is visible');
  assert.ok(bounds.max.x - bounds.min.x >= 12);
  assert.ok(east.children.every((child) => !child.userData.hitbox));
});

test('City 2.5 renders in both modes, animates first visible pass, and leaves no ads on ocean or orbit', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.5, true);
  const city = scene.getObjectByName('launch-city');
  const far = scene.getObjectByName('launch-city-far');
  const infrastructure = city.getObjectByName('city-premium-infrastructure');
  const high = city.getObjectByName('city-premium-high-details');
  assert.ok(infrastructure);
  assert.ok(far.getObjectByName('city-premium-infrastructure'));
  world.setGraphicsQuality('medium');
  assert.equal(infrastructure.visible, true);
  assert.equal(high.visible, false);
  const train = city.getObjectByName('city-maglev-east');
  const opposing = city.getObjectByName('city-maglev-west');
  assert.ok(train.visible, 'eastbound opening train is enabled in Medium');
  assert.equal(train.position.x, CITY_MAGLEV_ROUTE.startX + CITY_MAGLEV_ROUTE.civicPhase);
  assert.equal(train.position.y, CITY_MAGLEV_ROUTE.height);
  assert.equal(train.position.z, CITY_MAGLEV_ROUTE.eastTrackZ);
  assert.equal(train.rotation.y, -Math.PI / 2, 'nose faces the eastbound direction');
  assert.equal(opposing.position.x, CITY_MAGLEV_ROUTE.endX - CITY_MAGLEV_ROUTE.civicPhase);
  const eastStart = train.position.x;
  const westStart = opposing.position.x;
  world.update(1, 1, 48, true);
  assert.ok(train.position.x > eastStart, 'eastbound train travels horizontally to the right');
  assert.ok(opposing.position.x < westStart, 'westbound train travels horizontally to the left');
  assert.equal(opposing.visible, false);
  world.setGraphicsQuality('high');
  assert.equal(high.visible, true);
  assert.equal(far.getObjectByName('city-premium-high-details').visible, true);
  assert.equal(city.getObjectByName('city-maglev-west').visible, true);
  world.setSector(SECTORS[0]);
  assert.equal(infrastructure.visible, true);
  world.setLaunchAscent(0.85, true);
  assert.equal(city.visible, false, 'ads and premium rail leave view with city on orbital ascent');
  world.setSector(SECTORS[1]);
  assert.equal(infrastructure.visible, false, 'ads and plates do not appear over ocean');
  world.reset();
  assert.equal(city.position.z, 0);
});
