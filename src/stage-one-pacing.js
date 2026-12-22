import { ORBITAL_LAUNCH } from './orbital-launch.js';

// Stage-one scripted pacing. Keep launch physics untouched: this policy only
// decides when unrelated enemies may enter the authored city/train corridor
// and when orbital combat can start AFTER the player completed Super Boost.
export const STAGE_ONE_PACING = Object.freeze({
  trainWarningAt: 13,
  trainEscortAt: 18,
  ascentScoutAfterSeconds: 4,
  ascentCombatAfterSeconds: 8,
  orbitRecoverySeconds: 5,
  citySubbossAt: 24,
  rivalAfterOrbitSeconds: 14,
  subbossIntroductionSeconds: 8,
  baseAfterOrbitSeconds: 23,
});

export function stageOneEncounterWindows(
  seconds,
  launchPhase = 'city',
  orbitReachedAt = null,
  scripted = true,
  atmosphereSeconds = 0,
) {
  if (!Number.isFinite(seconds) || seconds < 0)
    throw new RangeError('Invalid stage-one elapsed seconds');
  if (!['city', 'boost', 'atmosphere', 'orbit'].includes(launchPhase))
    throw new RangeError('Invalid stage-one launch phase');
  const active = Boolean(scripted);
  const ready =
    active &&
    launchPhase === 'orbit' &&
    Number.isFinite(orbitReachedAt) &&
    orbitReachedAt >= 0 &&
    orbitReachedAt <= seconds;
  const orbitAge = ready ? Math.max(0, seconds - orbitReachedAt) : null;
  const cooldown =
    active &&
    seconds >= STAGE_ONE_PACING.trainWarningAt &&
    (orbitAge === null || orbitAge < STAGE_ONE_PACING.orbitRecoverySeconds);
  // The atmospheric climb used to have almost forty seconds without combat.
  // Keep train, mandatory BOOST and the first ascent seconds free of hazards;
  // then allow a bounded aerial escort/ambush with no new obstacle colliders.
  const inAtmosphere = active && launchPhase === 'atmosphere' && Number.isFinite(atmosphereSeconds);
  // One reconnaissance fighter can approach after the initial climb. It
  // does not unlock the regular ascent waves, hovering mechs or surface hazards.
  const ascentScout =
    inAtmosphere &&
    atmosphereSeconds >= STAGE_ONE_PACING.ascentScoutAfterSeconds &&
    atmosphereSeconds < STAGE_ONE_PACING.ascentCombatAfterSeconds;
  const ascentCombat =
    inAtmosphere &&
    atmosphereSeconds >= STAGE_ONE_PACING.ascentCombatAfterSeconds &&
    atmosphereSeconds < ORBITAL_LAUNCH.atmosphericSeconds - 3;
  const subbossIntro =
    active &&
    launchPhase === 'city' &&
    seconds >= STAGE_ONE_PACING.citySubbossAt &&
    seconds < STAGE_ONE_PACING.citySubbossAt + STAGE_ONE_PACING.subbossIntroductionSeconds;
  return {
    orbitAge,
    ascentScout,
    ascentCombat,
    // A single aerial contact after the train impact; leave the dodge window untouched.
    trainEscort:
      active &&
      launchPhase === 'city' &&
      seconds >= STAGE_ONE_PACING.trainEscortAt &&
      seconds < STAGE_ONE_PACING.citySubbossAt,
    // The hanging maglev is the ONLY authored obstacle during the ground
    // climax. Keep any later atmospheric climb free of random collisions.
    exclusiveTransit: cooldown,
    subbossIntroQuiet: subbossIntro,
    canSpawnGround:
      !active || (seconds < STAGE_ONE_PACING.trainWarningAt && launchPhase === 'city'),
    canSpawnSubboss:
      !active || (launchPhase === 'city' && seconds >= STAGE_ONE_PACING.citySubbossAt),
    canSpawnRival:
      !active || (orbitAge !== null && orbitAge >= STAGE_ONE_PACING.rivalAfterOrbitSeconds),
    canSpawnBase:
      !active || (orbitAge !== null && orbitAge >= STAGE_ONE_PACING.baseAfterOrbitSeconds),
  };
}

/**
 * Stage-one combat only. The train, BOOST and subboss gates remain owned by
 * stageOneEncounterWindows; denser formations are never permission to spawn
 * inside a scripted transit. Cap active fighters for WebGL/mobile performance.
 */
export function stageOneCombatDensity(
  mode = 'normal',
  orbit = false,
  activeFighters = 0,
  ascent = false,
) {
  const profiles = {
    easy: {
      city: 1,
      orbit: 2,
      ascent: 1,
      interval: 4.4,
      ascentInterval: 5.8,
      groundInterval: 5.2,
      maxActive: 4,
      ascentMax: 3,
    },
    normal: {
      city: 2,
      orbit: 3,
      ascent: 2,
      interval: 3.5,
      ascentInterval: 4.35,
      groundInterval: 4.3,
      maxActive: 6,
      ascentMax: 4,
    },
    hard: {
      city: 3,
      orbit: 4,
      ascent: 3,
      interval: 3.2,
      ascentInterval: 4.0,
      groundInterval: 4.0,
      maxActive: 8,
      ascentMax: 5,
    },
  };
  if (!Number.isInteger(activeFighters) || activeFighters < 0)
    throw new RangeError('Active fighter count must be non-negative');
  const profile = profiles[mode] ?? profiles.normal;
  const maxActive = ascent ? profile.ascentMax : profile.maxActive;
  return {
    count: Math.max(
      0,
      Math.min(
        ascent ? profile.ascent : orbit ? profile.orbit : profile.city,
        maxActive - activeFighters,
      ),
    ),
    interval: ascent ? profile.ascentInterval : profile.interval,
    groundInterval: profile.groundInterval,
    maxActive,
  };
}

/** Fit a whole local formation into a flight lane rather than clipping every
 * member on the pilot's boundary. The anchor follows the player, not the
 * center of the map; only its small formation margin is reserved. */
export function fitOrbitalFormationLane(anchor, offset, minimum, maximum, spread) {
  const margin = Math.min(spread, (maximum - minimum) / 2);
  const center = Math.max(minimum + margin, Math.min(maximum - margin, anchor));
  return center + Math.max(-margin, Math.min(margin, offset));
}
