import test from 'node:test';
import assert from 'node:assert/strict';
import { harness } from './harness.mjs';

const center = (state) => {
  const [a, b] = state.bossTargets.map(({ position }) => position);
  return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
};

test('Rok does not pull the arena with the pilot during a committed attack', (t) => {
  const h = harness({ hostname: 'dev.nova-wing-preview.pages.dev' });
  t.after(() => h.close());
  assert.equal(h.game.startDeveloperScenario(0, 'boss'), true);
  const advance = (seconds) => {
    for (let i = 0; i < seconds - 1e-8; i += 0.1) {
      h.game.collect('shield');
      h.advance(Math.min(0.1, seconds - i));
    }
    return h.game.snapshot();
  };
  h.key('ArrowUp');
  h.key('ArrowRight');
  advance(7);
  h.key('ArrowUp', false);
  h.key('ArrowRight', false);
  const first = advance(1.5);
  assert.equal(first.tactics.state, 'windup');
  assert.equal(first.player.y, first.flightBounds.maxY);
  assert.equal(first.player.x, first.flightBounds.horizontal);
  const origin = center(first);
  assert.ok(
    Math.abs(origin.x - first.player.x) < 15,
    'first approach reaches pilot at lateral edge',
  );
  assert.ok(Math.abs(origin.y - first.player.y) < 15, 'first approach reaches pilot at altitude');
  h.key('ArrowLeft');
  h.key('ArrowDown');
  const dodge = advance(1.1);
  h.key('ArrowLeft', false);
  h.key('ArrowDown', false);
  const after = center(dodge);
  assert.ok(first.player.x - dodge.player.x > 15, 'pilot steers laterally');
  assert.ok(first.player.y - dodge.player.y > 15, 'pilot changes altitude');
  assert.equal(dodge.bossIntent.targetX, first.bossIntent.targetX);
  assert.equal(dodge.bossIntent.targetY, first.bossIntent.targetY);
  assert.ok(
    Math.abs(after.x - origin.x) < 15,
    'Rok copied lateral dodge instead of preserving arena',
  );
  assert.ok(
    Math.abs(after.y - origin.y) < 15,
    'Rok copied vertical dodge instead of preserving arena',
  );
  assert.ok(
    Math.abs(after.x - dodge.player.x) > 15,
    'lateral exploration opens actual relative space',
  );
  assert.ok(
    Math.abs(after.y - dodge.player.y) > 15,
    'vertical exploration opens actual relative space',
  );
  h.key('ArrowLeft');
  h.key('ArrowDown');
  advance(5);
  h.key('ArrowLeft', false);
  h.key('ArrowDown', false);
  const edge = h.game.snapshot();
  assert.equal(edge.player.x, -edge.flightBounds.horizontal);
  assert.ok(edge.player.y < first.player.y - 80, 'pilot traverses orbital altitude');
  h.key('KeyJ');
  const orbit = advance(2);
  h.key('KeyJ', false);
  assert.ok(
    Math.abs(orbit.strategy.orbitAngle - edge.strategy.orbitAngle) > 0.8,
    'orbit stays controllable',
  );
  const reunion = advance(5);
  const final = center(reunion);
  assert.ok(
    Math.abs(final.x - reunion.player.x) < 50,
    'Rok reacquires remote flank without pilot returning',
  );
  assert.ok(
    Math.abs(final.y - reunion.player.y) < 65,
    'Rok reacquires remote altitude without pilot descending',
  );
});
