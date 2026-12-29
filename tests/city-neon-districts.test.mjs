import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createWorld } from '../src/visuals.js';
import { SECTORS } from '../src/campaign.js';
import {
  createCity122StreetInfill,
  animateCity122StreetLife,
} from '../src/city-122-street-infill.js';
import { WebGLAttributes } from 'three/src/renderers/webgl/WebGLAttributes.js';

function distinctColors(mesh, start, end) {
  const color = new T.Color();
  const colors = new Set();
  for (let index = start; index < end; index++) {
    mesh.getColorAt(index, color);
    color.multiply(mesh.material.color);
    const hsl = color.getHSL({}, T.SRGBColorSpace);
    if (hsl.s >= 0.48 && hsl.l >= 0.44) colors.add(color.getHexString());
  }
  return colors;
}

test('Stage 1: architectural neon is visible in Medium on both continuous city tiles, with distinct districts', () => {
  const scene = new T.Scene();
  const world = createWorld(scene, () => 0.45, true);
  try {
    world.setSector(SECTORS[0]);
    world.setGraphicsQuality('medium');
    const fog = scene.fog.color.clone();
    assert.ok(fog.getHSL({}, T.SRGBColorSpace).s > 0.18, 'colored twilight haze, not neutral gray');
    for (const tileName of ['launch-city', 'launch-city-far']) {
      const tile = scene.getObjectByName(tileName);
      const lights = tile.getObjectByName('city-base-facade-neon-edges');
      assert.ok(lights?.isInstancedMesh && lights.visible && lights.instanceColor);
      assert.equal(lights.count, 400, 'reuse two existing edges per building');
      assert.ok(lights.material.isMeshBasicMaterial && !lights.material.toneMapped);
      const districts = [
        distinctColors(lights, 0, 128),
        distinctColors(lights, 136, 262),
        distinctColors(lights, 272, 400),
      ];
      for (const swatches of districts)
        assert.ok(swatches.size >= 2, 'each district has chromatic signs');
      assert.notDeepEqual(districts[0], districts[1]);
      assert.notDeepEqual(districts[1], districts[2]);
      const matrix = new T.Matrix4();
      const position = new T.Vector3(),
        scale = new T.Vector3(),
        rotation = new T.Quaternion();
      for (let index = 0; index < lights.count; index++) {
        lights.getMatrixAt(index, matrix);
        matrix.decompose(position, rotation, scale);
        const host = tile.userData.buildingFootprints[Math.floor(index / 2)];
        assert.ok(
          scale.x >= 0.35 && scale.x <= 0.75,
          'readable trim without glowing building mass',
        );
        assert.ok(Math.abs(Math.abs(host.x - position.x) - host.w / 2) < 0.001);
        assert.ok(Math.abs(position.z - (host.z + host.depth / 2)) <= 0.5);
      }
      const signs = tile.getObjectByName('city122-subtle-amber-street-wayfinding');
      assert.ok(
        signs.material.isMeshBasicMaterial && signs.instanceColor,
        'neon is self-lit at street level',
      );
      assert.ok(distinctColors(signs, 0, signs.count).size >= 4);
    }
    world.setGraphicsQuality('high');
    assert.ok(scene.getObjectByName('city-base-facade-neon-edges').visible);
    world.setSector(SECTORS[1]);
    assert.notDeepEqual(scene.fog.color, fog, 'other sectors do not inherit city grading');
    assert.equal(scene.getObjectByName('launch-city').visible, false);
  } finally {
    world.destroy?.();
  }
});

test('Pedestrian buffer uploads only animated tail and matches exact CPU transforms after delayed render', () => {
  const root = createCity122StreetInfill();
  const mesh = root.getObjectByName('city122-service-entries-and-transit-shelters');
  const attr = mesh.instanceMatrix;
  const pedestrians = root.userData.pedestrians;
  assert.ok(pedestrians.length > 0 && pedestrians.length * 2 < mesh.count);
  let mirror,
    uploadedBytes = 0;
  const gl = {
    ARRAY_BUFFER: 34962,
    FLOAT: 5126,
    createBuffer: () => ({}),
    bindBuffer() {},
    bufferData(_target, data) {
      mirror = data.slice();
    },
    bufferSubData(_target, offset, data, start = 0, count = data.length) {
      mirror.set(data.subarray(start, start + count), offset / data.BYTES_PER_ELEMENT);
      uploadedBytes += count * data.BYTES_PER_ELEMENT;
    },
  };
  const buffers = WebGLAttributes(gl);
  buffers.update(attr, gl.ARRAY_BUFFER);
  animateCity122StreetLife(root, 22);
  animateCity122StreetLife(root, 44);
  buffers.update(attr, gl.ARRAY_BUFFER);
  assert.deepEqual(
    mirror,
    attr.array,
    'all pending GPU transforms match CPU data, including static entries',
  );
  const full = attr.array.byteLength;
  assert.equal(uploadedBytes, pedestrians.length * 2 * 16 * 4);
  assert.ok(uploadedBytes < full / 2);
  console.log(
    'Street-life matrix upload: ' +
      full +
      ' -> ' +
      uploadedBytes +
      ' bytes (deterministic fixture)',
  );
  const prior = uploadedBytes;
  animateCity122StreetLife(root, 45);
  buffers.update(attr, gl.ARRAY_BUFFER);
  assert.equal(uploadedBytes, prior, 'same travel bucket has no additional upload');
});
