import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createCityCommerce, createCityHorizonMegastructure } from '../src/city-commerce.js';
import { createLaunchCelestials } from '../src/launch-celestials.js';
import { createWorld } from '../src/visuals.js';
import { SECTORS } from '../src/campaign.js';

test('City 2.7 has varied real shops, plazas and three mall buildings outside the flight lane', () => {
  const retail = createCityCommerce();
  assert.equal(retail.name, 'city-commerce-streets');
  assert.equal(retail.userData.shops, 16);
  assert.deepEqual(retail.userData.malls, ['ORBITAL PLAZA', 'NOVA MARKET', 'SKYLINE MALL']);
  const tags = retail.children.filter((c) => c.name.startsWith('city-shopping-center-'));
  assert.equal(tags.length, 3);
  assert.ok(tags.every((c) => Math.abs(c.position.x) >= 140 && c.userData.visualOnly));
  assert.ok(retail.getObjectByName('city-mall-glass-dome')?.isMesh);
  assert.equal(
    retail.children.filter((c) => c.name.startsWith('city-mall-signature-')).length,
    3,
    'three shopping centers must have visibly differentiated 3D rooflines',
  );
  assert.equal(
    retail
      .getObjectByName('city-mall-signature-1')
      .children.filter((c) => c.name === 'city-mall-roof-fin').length,
    2,
  );
  assert.ok(retail.getObjectByName('city-mall-sky-arch')?.isMesh);
  const station = retail.getObjectByName('city-maglev-market-station');
  assert.ok(station?.isGroup);
  assert.equal(
    station.position.x,
    0,
    'maglev station is centered across the paired horizontal train lines',
  );
  assert.equal(station.position.z, -365, 'station aligns with both horizontal guideways');
  assert.equal(station.userData.routeAxis, 'x');
  assert.deepEqual(station.userData.trackLanes, [-345, -385]);
  assert.equal(station.children.filter((c) => c.name === 'city-maglev-platform').length, 2);
  assert.equal(station.children.filter((c) => c.name === 'city-maglev-station-canopy').length, 2);
  assert.ok(station.getObjectByName('city-maglev-station-sign')?.material.map?.isTexture);
  const signs = retail.children.filter((c) => c.name === 'city-mall-advertising-sign');
  assert.equal(signs.length, 3);
  assert.ok(signs.every((c) => c.material.map?.isTexture));
  const glazing = retail.getObjectByName('city-commerce-base-glazing');
  const lights = retail.getObjectByName('city-commerce-base-retail');
  assert.ok(glazing?.isInstancedMesh && glazing.count >= 15);
  assert.ok(lights?.isInstancedMesh && lights.count >= 15);
  const hi = retail.getObjectByName('city-commerce-high-detail');
  assert.equal(hi.visible, false);
  assert.ok(hi.getObjectByName('city-commerce-high-window')?.count > 20);
  retail.traverse((o) => {
    assert.notEqual(o.userData.hitbox, true, 'retail is cosmetic and never changes collisions');
    if (o.isInstancedMesh) {
      const matrix = new T.Matrix4();
      const position = new T.Vector3();
      const rotation = new T.Quaternion();
      const scale = new T.Vector3();
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, matrix);
        matrix.decompose(position, rotation, scale);
        assert.ok(Math.abs(position.x) > 90, 'retail remains outside maglev and flight corridor');
        assert.ok(Number.isFinite(position.z));
      }
    }
  });
});

test('City 2.7 citadel is a prominent distant visual anchor above the flying lane', () => {
  const citadel = createCityHorizonMegastructure();
  assert.equal(citadel.name, 'city-horizon-megastructure');
  assert.ok(citadel.getObjectByName('citadel-orbital-ring')?.isMesh);
  // The pylon and central spire are now individually positioned instances of
  // one structural draw, not separate Mesh nodes. Validate real matrices.
  const mass = citadel.getObjectByName('citadel-architectural-massing-batched');
  assert.ok(mass?.isInstancedMesh);
  const m = new T.Matrix4();
  let spire = false;
  let safePylons = 0;
  for (let i = 0; i < mass.count; i++) {
    mass.getMatrixAt(i, m);
    const x = m.elements[12];
    const y = m.elements[13];
    const h = m.elements[5];
    if (Math.abs(x) < 0.01 && y > 300 && h > 200) spire = true;
    if (Math.abs(Math.abs(x) - 104) < 0.01 && h === 260) {
      assert.ok(y - h / 2 > 20, 'supported pylon remains clear of the flying lane');
      safePylons++;
    }
  }
  assert.ok(spire, 'central spire occupies its original skyline position');
  assert.equal(safePylons, 2, 'both load-bearing pylons remain at their original positions');
  assert.ok(citadel.getObjectByName('city-megastructure-high-detail'));
  citadel.traverse((o) => assert.notEqual(o.userData.hitbox, true));
});

test('City 2.7 Earth has procedural clouds, a separate Moon and a distant Sun with halo', () => {
  const scene = new T.Scene();
  const sky = createLaunchCelestials(scene);
  for (const name of [
    'launch-earth-horizon',
    'launch-earth-clouds',
    'launch-earth-atmospheric-limb',
    'launch-orbit-moon',
    'launch-orbit-sun',
    'launch-sun-halo-0',
    'launch-sun-halo-1',
  ])
    assert.ok(scene.getObjectByName(name), name);
  sky.setGraphicsQuality('medium');
  sky.update(0.5);
  assert.equal(sky.earth.visible, false, 'no Earth until the last city frame is gone');
  assert.equal(sky.sun.visible, false);
  assert.equal(sky.moon.visible, false, 'lunar reveal follows planetary reveal');
  assert.equal(sky.clouds.visible, false, 'cloud-shell draw cost is High-only');
  const partial = sky.earth.material.uniforms.fade.value;
  sky.setGraphicsQuality('high');
  sky.update(0.97);
  assert.equal(sky.clouds.visible, true);
  assert.equal(sky.limb.visible, true);
  assert.equal(sky.moon.visible, true);
  assert.ok(sky.earth.material.uniforms.fade.value > partial);
  assert.ok(sky.sun.getObjectByName('launch-sun-halo-0').material.opacity > 0);
  assert.ok(sky.sun.getObjectByName('launch-sun-anamorphic-streak').material.opacity > 0);
  const convoy = scene.getObjectByName('launch-evacuation-convoy');
  assert.ok(convoy?.isGroup, 'orbital evacuation ships must outlive the city tile');
  assert.equal(convoy.children.length, 4);
  assert.ok(convoy.children.every((ship) => ship.getObjectByName('launch-escaping-ship-thruster')));
  const startAltitude = convoy.children[0].position.y;
  sky.update(0.99);
  assert.ok(convoy.visible, 'ships are visible during the final atmospheric climb');
  assert.ok(convoy.children[0].position.y > startAltitude, 'ships flee towards space');
  assert.ok(convoy.children[0].scale.x < 0.4, 'ships shrink into the far horizon');
  const ghost = sky.sun.getObjectByName('launch-sun-lens-ghost-0');
  assert.ok(ghost?.isSprite && ghost.visible, 'cinematic lens ghosts belong only to High');
  sky.setGraphicsQuality('medium');
  sky.update(0.97);
  assert.equal(ghost.visible, false, 'medium hides secondary lens ghosts');
  assert.ok(sky.sun.getObjectByName('launch-sun-anamorphic-streak').material.opacity > 0);
  sky.reset();
  assert.equal(convoy.visible, false, 'evacuation ships reset outside opening sector');
  assert.equal(sky.earth.visible, false);
  assert.equal(sky.sun.visible, false);
  assert.equal(sky.moon.visible, false);
});

test('City 2.7 transition is continuous, leaves architecture below the player and preserves other sectors', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.5, true);
  world.setSector(SECTORS[0]);
  world.setGraphicsQuality('medium');
  const city = scene.getObjectByName('launch-city');
  const far = scene.getObjectByName('launch-city-far');
  const horizon = scene.getObjectByName('city-distant-horizon');
  const earth = scene.getObjectByName('launch-earth-horizon');
  const moon = scene.getObjectByName('launch-orbit-moon');
  const sun = scene.getObjectByName('launch-orbit-sun');
  assert.ok(city.getObjectByName('city-commerce-streets'));
  assert.ok(far.getObjectByName('city-commerce-streets'));
  assert.ok(horizon.getObjectByName('city-horizon-megastructure'));
  world.setGraphicsQuality('high');
  assert.equal(city.getObjectByName('city-commerce-high-detail').visible, true);
  assert.equal(horizon.getObjectByName('city-megastructure-high-detail').visible, true);
  world.setLaunchAscent(0.44, true);
  const early = earth.material.uniforms.fade.value;
  assert.equal(city.visible, true, 'the city must exist alone, before Earth');
  assert.equal(early, 0);
  assert.equal(sun.visible, false);
  world.setLaunchAscent(0.7, true);
  assert.ok(city.position.y < -300, 'city physically drops away during ascent');
  assert.equal(city.visible, true);
  assert.equal(earth.visible, false);
  assert.equal(moon.visible, false);
  world.setLaunchAscent(0.78, true);
  assert.equal(city.visible, false, 'sky-only period begins after buildings disappear');
  assert.equal(horizon.visible, false);
  assert.equal(earth.visible, false, 'no globe during the atmospheric mist');
  assert.ok(scene.getObjectByName('launch-sky-dome').material.uniforms.launchHaze.value > 0);
  world.setLaunchAscent(0.9, true);
  const middle = earth.material.uniforms.fade.value;
  assert.ok(middle > early && middle < 1, 'Earth fades in only after the sky clears');
  assert.equal(earth.visible, true);
  assert.equal(city.visible, false);
  world.setLaunchAscent(1, true);
  assert.ok(earth.material.uniforms.fade.value > 0.9);
  world.setSector(SECTORS[1]);
  assert.equal(earth.visible, false, 'Earth launch objects do not leak into ocean sector');
  assert.equal(moon.visible, false);
  assert.equal(sun.visible, false);
  assert.equal(city.getObjectByName('city-commerce-streets').visible, false);
  world.setSector(SECTORS[0]);
  world.reset();
  assert.equal(earth.visible, false, 'restart returns to city view');
  assert.equal(city.position.y, 0);
});
