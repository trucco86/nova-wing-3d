import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createWorld } from '../src/visuals.js';
import { SECTORS } from '../src/campaign.js';

const names = ['city-matrix-dense-windows', 'city-matrix-warm-window-variation'];
const matrix = new T.Matrix4();
function frontVertices(geometry) {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  const result = [];
  for (let i = 0; i < position.count; i++) {
    if (normal.getZ(i) === 1 && position.getZ(i) === 0.5) {
      result.push(
        [position.getX(i), position.getY(i), position.getZ(i), uv.getX(i), uv.getY(i)].join(','),
      );
    }
  }
  return result.sort();
}
test('Graphics 5.0 retains exact front face and window inventory in both city districts', (t) => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.5, true);
  world.setSector(SECTORS[0]);
  world.setGraphicsQuality('high');
  const tiles = ['launch-city', 'launch-city-far'].map((name) => scene.getObjectByName(name));
  const windows = tiles.flatMap((tile) => names.map((name) => tile.getObjectByName(name)));
  const oldBox = new T.BoxGeometry(1, 1, 1);
  assert.equal(new Set(windows.map((mesh) => mesh.geometry)).size, 1, 'one shared front geometry');
  assert.notEqual(
    windows[0].instanceMatrix,
    windows[2].instanceMatrix,
    'district transforms stay independent',
  );
  let count = 0;
  for (const mesh of windows) {
    assert.ok(mesh.isInstancedMesh && mesh.userData.visualOnly);
    assert.ok(mesh.count > 0);
    assert.equal(mesh.geometry.index.count / 3, 2);
    assert.deepEqual(frontVertices(mesh.geometry), frontVertices(oldBox));
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      assert.ok(matrix.elements.every(Number.isFinite));
      const scale = new T.Vector3().setFromMatrixScale(matrix);
      assert.ok(Math.abs(scale.z - 0.15) < 1e-6, 'original shallow window depth retained');
    }
    count += mesh.count;
  }
  assert.equal(count, 20352, 'deterministic original window count remains intact');
  let triangles = 0;
  scene.traverseVisible((node) => {
    if (node.isMesh)
      triangles +=
        ((node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3) *
        (node.isInstancedMesh ? node.count : 1);
  });
  const avoided = count * (12 - 2);
  const legacy = triangles + avoided;
  assert.equal(avoided, 203520);
  assert.ok(
    1 - triangles / legacy >= 0.15,
    'reduce full scene potential triangles by at least 15%',
  );
  for (const tile of tiles) {
    assert.equal(
      tile.getObjectByName('city-matrix-structural-frames-and-skybridges').geometry.index.count / 3,
      12,
    );
    assert.equal(tile.getObjectByName('city-matrix-broken-facades').geometry.index.count / 3, 12);
    assert.equal(tile.getObjectByName('city-facade-side-windows').geometry.index.count / 3, 12);
    assert.ok(tile.getObjectByName('city-maglev-east').visible);
  }
  world.setGraphicsQuality('medium');
  for (const tile of tiles)
    assert.equal(tile.getObjectByName('city-matrix-high-detail').visible, false);
  world.setGraphicsQuality('high');
  for (const tile of tiles)
    assert.equal(tile.getObjectByName('city-matrix-high-detail').visible, true);
  oldBox.dispose();
  t.diagnostic(
    JSON.stringify({
      windows: count,
      oldTriangles: legacy,
      optimizedTriangles: triangles,
      avoided,
      reduction: avoided / legacy,
    }),
  );
});
