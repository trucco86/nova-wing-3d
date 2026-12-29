import test from 'node:test';
import assert from 'node:assert/strict';
import { createCity34Concept, setCity34ConceptQuality } from '../src/city-34-concept.js';

test('phase 1 city lighting uses warm architectural light as the dominant window language', () => {
  const root = createCity34Concept();
  const warm = root.getObjectByName('city34-facade-amber-rooms');
  const neutral = root.getObjectByName('city34-facade-cyan-rooms');
  const occupiedWarm = root.getObjectByName('city34-facade-baseline-amber');
  const occupiedNeutral = root.getObjectByName('city34-facade-baseline-cool');
  const crowns = root.getObjectByName('city34-elevated-crown-lights');
  const ribs = root.getObjectByName('city34-tower-structural-ribs');

  assert.ok(warm.count > neutral.count, 'warm rooms should outnumber neutral rooms');
  assert.equal(warm.material.color.getHexString(), 'ffbd77');
  assert.equal(neutral.material.color.getHexString(), 'd8e0df');
  assert.equal(occupiedWarm.material.color.getHexString(), 'ffd3a0');
  assert.equal(occupiedNeutral.material.color.getHexString(), 'dce5e2');
  assert.equal(crowns.material.color.getHexString(), 'e6d2ad');
  assert.equal(ribs.count, 84);
  assert.equal(root.getObjectByName('city34-multilevel-skybridges'), undefined);
  assert.equal(root.getObjectByName('city34-bridge-wayfinding-lights'), undefined);

  setCity34ConceptQuality(root, 'medium');
  assert.equal(root.getObjectByName('city34-concept-high-detail').visible, false);
  setCity34ConceptQuality(root, 'high');
  assert.equal(root.getObjectByName('city34-concept-high-detail').visible, true);
  root.traverse((node) => assert.notEqual(node.userData.hitbox, true));
});
