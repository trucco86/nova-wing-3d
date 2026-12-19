import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTORS } from '../src/campaign.js';
import { harness } from './harness.mjs';

// Start a stage from the beginning rather than invoking the lab's direct
// subboss shortcut. Heal the test pilot to isolate encounter scheduling;
// the scripted traversal still uses real keyboard input and collision checks.
for (let sector = 0; sector < SECTORS.length; sector++) {
  test(`sector ${sector + 1}: regular route introduces the subboss after bounded fighter waves`, (t) => {
    const h = harness({ hostname: 'dev.nova-wing-preview.pages.dev', spawnEncounters: true });
    t.after(() => h.close());
    if (sector === 0) h.game.start(true);
    else assert.equal(h.game.startDeveloperScenario(sector, 'stage'), true);

    let firstFighterInRange = null;
    let maxFighters = 0;
    let maxArrivalFighters = 0;
    let reachedSubboss = false;
    const counts = new Set();
    // The asteroid fissure and rock fragment need finer steering updates.
    const step = sector === 2 ? 0.2 : 0.5;
    const limit = Math.ceil((SECTORS[sector].duration + 25) / step);
    for (let i = 0; i < limit; i++) {
      const before = h.game.snapshot();
      if (sector === 0) h.key('ShiftLeft', before.orbitalLaunch.phase === 'boost');
      if (sector === 2) {
        const offset = before.asteroidInterior.course.offset;
        const goalY = offset >= 1000 && offset < 1225 ? 29 : 10;
        h.key('ArrowUp', before.player.y < goalY - 2);
        h.key('ArrowDown', before.player.y > goalY + 2);
        h.key('ArrowRight', before.player.x < -2);
        h.key('ArrowLeft', before.player.x > 2);
      }
      h.game.collect('shield');
      h.advance(step, sector === 2 ? 0.05 : 0.1);
      const state = h.game.snapshot();
      assert.equal(state.boss, false, 'main boss cannot bypass the regular subboss encounter');
      const fighters = state.targets.filter((target) => target.kind === 'fighter');
      maxFighters = Math.max(maxFighters, fighters.length);
      if (sector >= 3 && sector !== 7 && state.seconds < 25)
        maxArrivalFighters = Math.max(maxArrivalFighters, fighters.length);
      if (state.fighterWave) counts.add(state.fighterWave.count);
      // A deterministic depth proxy for combat approach, not a rendered
      // visibility or frame-rate claim.
      if (
        firstFighterInRange === null &&
        fighters.some((target) => target.z >= -200 && target.z < 0)
      )
        firstFighterInRange = state.seconds;

      const subbosses = state.targets.filter((target) => target.kind === 'subboss');
      assert.ok(subbosses.length <= 1, 'no duplicate subboss');
      if (subbosses.some((target) => target.z >= -120 && target.z < 0)) {
        assert.equal(h.elements.get('subHUD').hidden, false);
        if (sector === 0) assert.equal(state.orbitalLaunch.phase, 'orbit');
        if (sector === 2) assert.equal(state.asteroidInterior.course.complete, true);
        reachedSubboss = true;
        break;
      }
    }

    assert.ok(reachedSubboss, 'regular stage must reach a subboss');
    assert.ok(firstFighterInRange !== null, 'a fighter reaches combat depth');
    assert.ok(maxFighters <= (sector === 0 ? 6 : 8), 'normal difficulty active fighter budget');
    assert.ok(counts.size >= 2, 'at least two distinct formation sizes before subboss');
    if (sector >= 3 && sector !== 7) {
      assert.ok(firstFighterInRange >= 9, 'orbital opening remains readable');
      assert.ok(firstFighterInRange <= 14, 'an approach patrol reaches combat depth before 14s');
      assert.ok(maxArrivalFighters <= 4, 'approach patrols use a smaller active budget');
    }
  });
}
