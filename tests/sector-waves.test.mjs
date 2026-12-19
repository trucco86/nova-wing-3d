import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fighterWaveAt, fighterWaveSize, SECTOR_WAVE_PROGRAMS } from '../src/sector-waves.js';
import { harness } from './harness.mjs';

test('ten sectors have distinctive, deterministic and bounded fighter formations', () => {
  assert.equal(SECTOR_WAVE_PROGRAMS.length, 10);
  assert.equal(new Set(SECTOR_WAVE_PROGRAMS.map((p) => p.name)).size, 10);
  for (let sector = 0; sector < 10; sector++) {
    for (let cycle = 0; cycle < 6; cycle++) {
      const wave = fighterWaveAt(sector, cycle, sector === 0 ? 1 : 3);
      assert.deepEqual(wave, fighterWaveAt(sector, cycle, wave.slots.length));
      assert.ok(wave.slots.every((slot) => Math.abs(slot.x) <= 40 && slot.y >= 8 && slot.y <= 36));
    }
    assert.notEqual(fighterWaveAt(sector, 0, 3).rhythm, fighterWaveAt(sector, 1, 3).rhythm);
  }
  assert.throws(() => fighterWaveAt(-1, 0, 3), RangeError);
  assert.throws(() => fighterWaveAt(0, -1, 3), RangeError);
  assert.throws(() => fighterWaveAt(0, 0, 13), RangeError);
  assert.equal(fighterWaveAt(0, 0, 1).slots.length, 1);
  assert.equal(fighterWaveAt(0, 0, 2).slots.length, 2);
  assert.deepEqual(
    [0, 1, 2].map((cycle) => fighterWaveAt(0, cycle, 1).slots[0].role),
    ['pursuer', 'interceptor', 'bomber'],
  );
});

test('a running mission spawns the authored fleet pattern while preserving the boss gate', (t) => {
  const h = harness({ hostname: 'dev.nova-wing-preview.pages.dev', spawnEncounters: true });
  t.after(() => h.close());
  assert.equal(h.game.startDeveloperScenario(7, 'stage'), true);
  h.advance(6.1, 0.1);
  assert.equal(h.game.snapshot().fighterWave, null, 'no fighter ambush during planetary approach');
  h.advance(20, 0.1);
  const state = h.game.snapshot();
  assert.equal(state.fighterWave?.name, 'BATALHA NOS ANÉIS');
  assert.ok(state.fighterWave?.cycle >= 0);
  assert.ok(state.targets.some((e) => e.kind === 'fighter' && e.role));
  assert.equal(state.boss, false);
});

test('expanded formations preserve unique slots and deterministic ordering', () => {
  for (let sector = 0; sector < 10; sector++) {
    for (let cycle = 0; cycle < 6; cycle++) {
      for (const count of [5, 8, 9, 12]) {
        const wave = fighterWaveAt(sector, cycle, count);
        assert.equal(wave.slots.length, count);
        assert.deepEqual(wave, fighterWaveAt(sector, cycle, count));
        assert.equal(new Set(wave.slots.map((slot) => slot.phase)).size, count);
        assert.equal(new Set(wave.slots.map((slot) => [slot.x, slot.y].join(','))).size, count);
      }
    }
  }
});

test('combat alternates patrols and larger formations with a bounded repeatable rhythm', () => {
  const sizes = Array.from({ length: 8 }, (_, cycle) => fighterWaveSize(cycle));
  assert.ok(sizes.includes(1));
  assert.ok(Math.max(...sizes) >= 6);
  assert.ok(new Set(sizes).size >= 5);
  assert.ok(sizes.every((count) => count >= 1 && count <= 8));
  assert.deepEqual(
    sizes,
    Array.from({ length: 8 }, (_, cycle) => fighterWaveSize(cycle + 8)),
  );
  assert.throws(() => fighterWaveSize(-1), RangeError);
});
