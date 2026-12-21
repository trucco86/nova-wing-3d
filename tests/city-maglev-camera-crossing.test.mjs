import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { harness } from './harness.mjs';
import { CITY_MAGLEV_ROUTE as route, cityMaglevRouteX } from '../src/city-maglev-route.js';
import { CITY_TILE_LENGTH, cityTilePositions } from '../src/city-tile-scroll.js';

for (const [width, height] of [
  [390, 844],
  [1366, 768],
]) {
  test(
    'stage 1 approaching maglev is on-screen and not behind city geometry at ' +
      width +
      'x' +
      height,
    (t) => {
      let scene, camera;
      const h = harness({
        coarsePointer: width === 390,
        spawnEncounters: true,
        observeScene: (s, c) => {
          if (c.isPerspectiveCamera && s.getObjectByName('launch-city')) {
            scene = s;
            camera = c;
          }
        },
      });
      t.after(() => h.close());
      h.window.innerWidth = width;
      h.window.innerHeight = height;
      h.window.emit('resize');
      h.game.start(true);
      let samples = 0;
      let firstX = null;
      let lastX = null;
      for (let i = 0; i < 8; i++) {
        h.advance(0.5, 0.05);
        scene.updateMatrixWorld(true);
        camera.updateMatrixWorld(true);
        const tile = scene.getObjectByName('launch-city');
        const train = tile.getObjectByName('city-maglev-east');
        const center = train.getWorldPosition(new T.Vector3());
        const projected = center.clone().project(camera);
        assert.ok(tile.visible && train.visible && !train.userData.terminalHidden);
        assert.ok(train.children.every((part) => part.visible));
        firstX ??= center.x;
        lastX = center.x;
        if (
          Math.abs(projected.x) < 0.95 &&
          Math.abs(projected.y) < 0.85 &&
          Math.abs(projected.z) < 1
        )
          samples++;
        if (i === 3) {
          // The central projection alone is not enough: assert that the actual
          // three carriage meshes are the first opaque intersections from the
          // real chase camera. Detect a bridge/building/depot that hides them.
          const opaque = [];
          tile.traverseVisible((node) => {
            if (node.isMesh && node.material?.visible !== false && !node.material?.transparent)
              opaque.push(node);
          });
          for (const dx of [-34, 0, 34]) {
            const point = center.clone().add(new T.Vector3(dx, 1, 4));
            const ray = new T.Raycaster(
              camera.position,
              point.clone().sub(camera.position).normalize(),
              0,
              point.distanceTo(camera.position) + 5,
            );
            const hit = ray.intersectObjects(opaque, false)[0];
            assert.equal(hit?.object.parent, train, 'no opaque city mesh hides this carriage');
          }
        }
      }
      assert.ok(
        samples >= 7,
        'near train must stay visible for at least 3.5 seconds, observed: ' + samples * 0.5,
      );
      assert.ok(firstX < 0 && lastX > 0, 'train crosses from left to right on the visible bridge');
      t.diagnostic(
        'near train visible in ' + samples + '/8 camera samples; three carriage sightlines clear',
      );
    },
  );
}

test('each approaching district retains its opening crossing every time the city tiles loop', () => {
  for (let lap = 0; lap < 8; lap++) {
    const travel = lap * CITY_TILE_LENGTH;
    const tiles = cityTilePositions(travel);
    const phase = tiles.approaching === 'civic' ? route.civicPhase : route.industrialPhase;
    assert.equal(tiles[tiles.approaching], 0);
    const start = cityMaglevRouteX(travel, 1, phase);
    const mid = cityMaglevRouteX(travel + 180, 1, phase);
    assert.ok(start > -110 && start < -40);
    assert.ok(mid > 0 && mid < 50, 'train crosses the centre before the bridge passes');
  }
});
