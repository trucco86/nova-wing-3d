import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createWorld } from '../src/visuals.js';

test('front city windows share two-triangle surfaces while side windows keep depth', () => {
  const scene = new THREE.Scene();
  createWorld(scene, () => 0.5, true);
  const names = [
    'city-base-facade-windows',
    'city-facade-windows-cool',
    'city-facade-windows-amber',
  ];
  const front = names.map((name) => scene.getObjectByName(name));
  front.forEach((mesh) => assert.ok(mesh, 'missing front window batch'));
  assert.equal(new Set(front.map((mesh) => mesh.geometry)).size, 1);
  front.forEach((mesh) => {
    assert.equal(mesh.geometry.index.count / 3, 2);
    assert.equal(mesh.userData.collider, undefined);
    const normal = mesh.geometry.getAttribute('normal');
    for (let i = 0; i < normal.count; i++) assert.equal(normal.getZ(i), 1);
    const position = mesh.geometry.getAttribute('position');
    for (let i = 0; i < position.count; i++) assert.equal(position.getZ(i), 0.5);
  });
  const side = scene.getObjectByName('city-facade-side-windows');
  assert.ok(side);
  assert.equal(side.geometry.index.count / 3, 12);
  assert.equal(side.userData.collider, undefined);
});
