import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAGE_ONE_PACING,
  stageOneCombatDensity,
  stageOneEncounterWindows,
} from '../src/stage-one-pacing.js';
import { harness } from './harness.mjs';

test('the train, mandatory Super Boost and atmospheric climb form an exclusive playable sequence', () => {
  assert.equal(STAGE_ONE_PACING.trainWarningAt, 13);
  const before = stageOneEncounterWindows(12.9, 'city', null);
  assert.equal(before.exclusiveTransit, false);
  assert.equal(before.canSpawnGround, true);
  const warning = stageOneEncounterWindows(13, 'city', null);
  assert.equal(warning.exclusiveTransit, true);
  assert.equal(warning.canSpawnGround, false);
  assert.equal(warning.canSpawnSubboss, false);
  assert.equal(warning.canSpawnBase, false);
  const train = stageOneEncounterWindows(18, 'city', null);
  assert.equal(train.exclusiveTransit, true);
  assert.equal(warning.trainEscort, false);
  assert.equal(train.trainEscort, true);
  assert.equal(stageOneEncounterWindows(24).trainEscort, false);
  for (const phase of ['boost', 'atmosphere']) {
    const state = stageOneEncounterWindows(38, phase, null);
    assert.equal(
      state.exclusiveTransit,
      true,
      phase + ' must not spawn a surprise enemy or obstacle',
    );
    assert.equal(state.canSpawnSubboss, false);
    assert.equal(state.canSpawnBase, false);
    assert.equal(state.canSpawnGround, false);
  }
  assert.equal(
    stageOneEncounterWindows(18, 'city', null, false).exclusiveTransit,
    false,
    'legacy/non-scripted stages retain existing spawning rules',
  );
  assert.equal(stageOneEncounterWindows(18, 'city', null, false).canSpawnSubboss, true);
  assert.throws(() => stageOneEncounterWindows(-0.1), RangeError);
  assert.throws(() => stageOneEncounterWindows(NaN), RangeError);
  assert.throws(() => stageOneEncounterWindows(30, 'invalid'), RangeError);
});

test('city subboss precedes launch; post-orbit rhythm stages fighters, rival and base', () => {
  assert.equal(stageOneEncounterWindows(23.99).canSpawnSubboss, false);
  assert.equal(stageOneEncounterWindows(24).canSpawnSubboss, true);
  assert.equal(stageOneEncounterWindows(24).subbossIntroQuiet, true);
  assert.equal(stageOneEncounterWindows(32).subbossIntroQuiet, false);
  const reachedAt = 61.4;
  const at = (age) => stageOneEncounterWindows(reachedAt + age, 'orbit', reachedAt);
  assert.equal(at(0).exclusiveTransit, true);
  assert.equal(at(4.99).exclusiveTransit, true);
  assert.equal(at(5).exclusiveTransit, false);
  assert.equal(at(5).canSpawnSubboss, false);
  assert.equal(at(13.99).canSpawnSubboss, false);
  assert.equal(at(14).canSpawnSubboss, false);
  assert.equal(at(14).canSpawnRival, true);
  assert.equal(at(14).subbossIntroQuiet, false);
  assert.equal(at(21.99).subbossIntroQuiet, false);
  assert.equal(at(22).subbossIntroQuiet, false);
  assert.equal(at(22.99).canSpawnBase, false);
  assert.equal(at(23).canSpawnBase, true);
  assert.equal(at(23).canSpawnGround, false, 'city tanks and walkers never float in orbit');
  assert.equal(
    stageOneEncounterWindows(100, 'boost', 61.4).exclusiveTransit,
    true,
    'a fake orbit timestamp cannot skip the real boost phase',
  );
  assert.equal(
    stageOneEncounterWindows(10, 'orbit', 100).orbitAge,
    null,
    'invalid future orbit timestamp never unlocks combat',
  );
});

test('real stage-1 gameplay waits for actual BOOST exhaustion then grants orbit encounter windows', (t) => {
  const h = harness({ spawnEncounters: false, enableCitySetpieces: true, enableSquadIntro: false });
  t.after(() => h.close());
  h.game.start(true);
  h.advance(22.4);
  let state = h.game.snapshot();
  assert.equal(state.orbitalLaunch.phase, 'boost');
  assert.equal(state.cityDestruction.pacing.exclusiveTransit, true);
  assert.equal(state.cityDestruction.pacing.canSpawnSubboss, false);
  assert.equal(state.cityDestruction.pacing.canSpawnBase, false);
  h.advance(2.2);
  state = h.game.snapshot();
  assert.equal(state.orbitalLaunch.phase, 'boost', 'waiting still cannot complete the mission');
  assert.equal(state.cityDestruction.pacing.exclusiveTransit, true);
  h.key('ShiftLeft');
  h.advance(3.8);
  h.key('ShiftLeft', false);
  state = h.game.snapshot();
  assert.equal(state.orbitalLaunch.phase, 'atmosphere');
  assert.equal(state.cityDestruction.pacing.exclusiveTransit, true);
  h.advance(22.2);
  state = h.game.snapshot();
  assert.equal(state.orbitalLaunch.phase, 'orbit');
  assert.ok(state.cityDestruction.pacing.orbitAge >= 0);
  assert.equal(state.cityDestruction.pacing.exclusiveTransit, true);
  h.advance(5.05);
  state = h.game.snapshot();
  assert.equal(state.cityDestruction.pacing.exclusiveTransit, false);
  assert.equal(state.cityDestruction.pacing.canSpawnSubboss, false);
  h.advance(9.05);
  state = h.game.snapshot();
  assert.equal(state.cityDestruction.pacing.canSpawnSubboss, false);
  assert.equal(state.cityDestruction.pacing.canSpawnRival, true);
  assert.equal(state.cityDestruction.pacing.subbossIntroQuiet, false);
  assert.equal(state.cityDestruction.pacing.canSpawnBase, false);
  h.advance(9.05);
  state = h.game.snapshot();
  assert.equal(state.cityDestruction.pacing.canSpawnBase, true);
  assert.equal(state.cityDestruction.pacing.canSpawnGround, false);
});

test('ascent opens combat between the protected launch and orbital approach', () => {
  const at = (age) => stageOneEncounterWindows(40 + age, 'atmosphere', null, true, age);
  assert.equal(at(3.99).ascentScout, false);
  assert.equal(at(4).ascentScout, true);
  assert.equal(at(7.99).ascentScout, true);
  assert.equal(at(8).ascentScout, false);
  assert.equal(stageOneEncounterWindows(60, 'boost', null, true, 5).ascentScout, false);
  assert.equal(stageOneEncounterWindows(60, 'atmosphere', null, false, 5).ascentScout, false);
  assert.equal(at(7.99).ascentCombat, false);
  assert.equal(at(8).ascentCombat, true);
  assert.equal(at(18).ascentCombat, true);
  assert.equal(at(18.99).ascentCombat, true);
  assert.equal(at(19).ascentCombat, false);
  assert.equal(stageOneEncounterWindows(60, 'boost', null, true, 20).ascentCombat, false);
  assert.equal(at(20).canSpawnSubboss, false);
  assert.equal(at(20).canSpawnGround, false);
});

test('city, ascent and orbit keep distinct difficulty budgets without overfilling', () => {
  for (const mode of ['easy', 'normal', 'hard']) {
    for (const [orbit, ascent] of [
      [false, false],
      [false, true],
      [true, false],
    ]) {
      const open = stageOneCombatDensity(mode, orbit, 0, ascent);
      assert.ok(open.count > 0);
      assert.ok(open.interval > 0 && open.interval <= 6);
      for (let active = 0; active <= open.maxActive + 2; active++) {
        const remaining = stageOneCombatDensity(mode, orbit, active, ascent);
        assert.ok(remaining.count >= 0);
        assert.ok(remaining.count <= Math.max(0, open.maxActive - active));
      }
      assert.equal(stageOneCombatDensity(mode, orbit, open.maxActive, ascent).count, 0);
    }
  }
  assert.ok(stageOneCombatDensity('normal', true).count > stageOneCombatDensity('normal').count);
  assert.ok(
    stageOneCombatDensity('normal', false, 0, true).maxActive <
      stageOneCombatDensity('normal', true).maxActive,
  );
  assert.ok(stageOneCombatDensity('hard', true).count > stageOneCombatDensity('easy', true).count);
});

test('the normal urban subboss enters near the player and gates orbital launch', (t) => {
  const h = harness({ spawnEncounters: true, enableCitySetpieces: true, enableSquadIntro: false });
  t.after(() => h.close());
  h.game.start(true);
  function advance(seconds) {
    for (let i = 0; i < seconds; i++) {
      h.game.collect('shield');
      h.advance(1, 0.1);
    }
  }
  advance(20);
  h.key('ArrowUp');
  advance(4);
  h.key('ArrowUp', false);
  for (
    let i = 0;
    i < 10 && !h.game.snapshot().targets.some((t) => t.kind === 'subboss' && t.z >= -110);
    i++
  )
    advance(1);
  const state = h.game.snapshot();
  assert.equal(state.state, 'playing');
  assert.equal(state.orbitalLaunch.phase, 'city');
  assert.ok(state.player.y > 70, 'pilot flies well above the legacy target height');
  const subboss = state.targets.filter((target) => target.kind === 'subboss');
  assert.equal(subboss.length, 1, 'normal flight must introduce exactly one subboss');
  assert.ok(
    Math.abs(subboss[0].y - state.player.y) <= 15,
    'subboss must enter the pilot attack lane',
  );
  assert.ok(subboss[0].z > -110 && subboss[0].z < -65);
  assert.equal(state.boss, false);
  assert.equal(h.elements.get('subHUD').hidden, false);
  h.key('ShiftLeft');
  advance(2);
  h.key('ShiftLeft', false);
  assert.equal(h.game.snapshot().orbitalLaunch.phase, 'city');
  for (let i = 0; i < 29 && h.game.snapshot().orbitalLaunch.phase === 'city'; i++) advance(1);
  assert.equal(h.game.snapshot().orbitalLaunch.phase, 'boost');
  assert.equal(
    h.game.snapshot().targets.some((t) => t.kind === 'subboss'),
    false,
  );
  h.key('ShiftLeft');
  advance(4);
  h.key('ShiftLeft', false);
  advance(55);
  assert.equal(h.game.snapshot().orbitalLaunch.phase, 'orbit');
  assert.equal(
    h.game.snapshot().targets.some((t) => t.kind === 'subboss'),
    false,
  );
});

test('one light scout reaches the ascent before normal waves without interrupting train or boost', (t) => {
  const h = harness({ spawnEncounters: true, enableCitySetpieces: true, enableSquadIntro: false });
  t.after(() => h.close());
  h.game.start(true);
  let cityCycle = null;
  let firstScout = null;
  let launchAt = null;
  for (let step = 0; step < 170; step++) {
    const before = h.game.snapshot();
    h.key('ShiftLeft', before.orbitalLaunch.phase === 'boost');
    h.game.collect('shield');
    h.advance(0.5, 0.1);
    const state = h.game.snapshot();
    const { phase, atmosphereSeconds } = state.orbitalLaunch;
    if (phase === 'city' && (state.seconds < 13 || state.cityDestruction.pacing.trainEscort)) {
      if (state.cityDestruction.pacing.trainEscort && cityCycle !== state.fighterWave?.cycle)
        assert.equal(state.fighterWave.count, 1, 'only a single scout after train impact');
      cityCycle = state.fighterWave?.cycle;
    }
    if (phase === 'atmosphere') launchAt ??= state.seconds;
    if (
      state.seconds >= 13 &&
      !state.cityDestruction.pacing.trainEscort &&
      phase !== 'orbit' &&
      atmosphereSeconds < 4
    ) {
      assert.equal(
        state.fighterWave?.cycle,
        cityCycle,
        'train, boost and initial climb stay protected',
      );
    }
    if (phase === 'atmosphere' && state.fighterWave?.cycle !== cityCycle) {
      firstScout = state;
      break;
    }
  }
  assert.ok(firstScout, 'the ascent must contain a new fighter wave');
  assert.ok(firstScout.orbitalLaunch.atmosphereSeconds >= 4);
  assert.ok(firstScout.orbitalLaunch.atmosphereSeconds <= 5, 'first scout approaches before 5s');
  assert.ok(firstScout.seconds - launchAt <= 5);
  assert.equal(firstScout.fighterWave.count, 1);
  assert.equal(firstScout.targets.filter((target) => target.kind === 'fighter').length, 1);
  assert.equal(
    firstScout.targets.some((target) => target.kind === 'hover-walker'),
    false,
  );
  assert.equal(firstScout.cityDestruction.pacing.ascentScout, true);
  assert.equal(firstScout.cityDestruction.pacing.ascentCombat, false);
  assert.equal(firstScout.cityDestruction.pacing.canSpawnGround, false);
  assert.equal(firstScout.cityDestruction.pacing.canSpawnSubboss, false);
  assert.equal(firstScout.cityDestruction.pacing.canSpawnBase, false);
  assert.equal(firstScout.boss, false);
});
