import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIGHTER_ROLES, fighterAimOffsets } from '../src/enemy-roles.js';

test('roles vary their aim in three salvos without exceeding their previous projectile budget', () => {
  const original = { pursuer: [0], interceptor: [-5, 5], bomber: [-12, 0, 12] };
  for (const role of FIGHTER_ROLES) {
    const salvos = Array.from({ length: 3 }, (_, i) => fighterAimOffsets(role, i));
    assert.deepEqual(fighterAimOffsets(role), original[role]);
    assert.equal(new Set(salvos.map((p) => JSON.stringify(p))).size, 3);
    for (const salvo of salvos) {
      assert.equal(salvo.length, original[role].length);
      assert.ok(salvo.every((offset) => Number.isFinite(offset) && Math.abs(offset) <= 16));
    }
    assert.deepEqual(fighterAimOffsets(role, 3), original[role]);
  }
  assert.deepEqual(fighterAimOffsets('unknown'), [0]);
});
