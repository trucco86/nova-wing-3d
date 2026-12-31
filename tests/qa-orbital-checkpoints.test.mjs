import test from 'node:test';
import assert from 'node:assert/strict';
import { harness } from './harness.mjs';
import { parseDeveloperScenario } from '../src/developer-mode.js';

const entries = [
  ['orbital-boost', 'boost'],
  ['orbital-ascent', 'atmosphere'],
  ['orbital-patrol', 'orbit'],
];

test('orbital QA moments are exact Stage 1 entries and cannot launch in production', (t) => {
  const prod = harness({ hostname: 'trucco86.github.io' });
  t.after(() => prod.close());
  for (const [entry] of entries) {
    assert.deepEqual(parseDeveloperScenario(0, entry, 10), { sector: 0, encounter: entry });
    assert.equal(parseDeveloperScenario(1, entry, 10), null);
    assert.equal(prod.game.startDeveloperScenario(0, entry), false);
  }
});

for (const [entry, phase] of entries) {
  test('HML real orbital moment starts and restarts: ' + entry, (t) => {
    let writes = 0;
    const h = harness({
      hostname: 'hml.nova-wing-preview.pages.dev',
      spawnEncounters: true,
      storage: { getItem: () => null, setItem: () => writes++ },
    });
    t.after(() => h.close());
    const before = writes;
    assert.equal(h.game.startDeveloperScenario(0, entry), true);
    let snap = h.game.snapshot();
    assert.equal(snap.orbitalLaunch.phase, phase);
    assert.equal(snap.developerSession, true);
    assert.equal(snap.boss, false);
    if (phase !== 'boost') {
      assert.ok(
        Math.abs(snap.camera.y - snap.player.y) < 20,
        'camera must start at checkpoint altitude',
      );
    }
    h.advance(0.1, 0.05);
    if (phase === 'boost') {
      assert.equal(h.elements.get('launchBoostNotice').hidden, false);
      h.key('ShiftLeft');
      h.advance(4, 0.05);
      h.key('ShiftLeft', false);
      assert.equal(h.game.snapshot().orbitalLaunch.phase, 'atmosphere');
    } else if (phase === 'atmosphere') {
      assert.ok(snap.orbitalLaunch.atmosphereSeconds >= 8);
      h.advance(1, 0.1);
      assert.ok(h.game.snapshot().orbitalLaunch.amount > snap.orbitalLaunch.amount);
    } else {
      let contacts = 0;
      let pickups = 0;
      for (let second = 0; second < 10; second++) {
        h.game.collect('shield');
        h.advance(1, 0.1);
        snap = h.game.snapshot();
        if (snap.targets.some((target) => target.kind === 'fighter')) contacts++;
        if (snap.pickups.length) pickups++;
      }
      assert.ok(contacts > 0, 'checkpoint retains real patrol spawns');
      assert.ok(pickups > 0, 'checkpoint retains actual pickup spawns');
    }
    h.game.pause();
    h.elements.get('pauseRestart').onclick();
    h.elements.get('pauseConfirmOk').onclick();
    snap = h.game.snapshot();
    assert.equal(snap.orbitalLaunch.phase, phase);
    assert.deepEqual(snap.developerScenario, { sector: 0, encounter: entry });
    assert.equal(writes, before, 'disposable QA must not persist campaign');
  });
}
