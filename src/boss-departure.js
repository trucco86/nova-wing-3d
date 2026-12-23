/** Deterministic emergence path: mothership hangar (-680) -> tactical boss arena. */
export const BOSS_DEPARTURE_SECONDS = 3;

export function bossDepartureAt(age, tactics, approach) {
  const t = Math.max(0, Math.min(1, Number.isFinite(age) ? age / BOSS_DEPARTURE_SECONDS : 0));
  const eased = t * t * (3 - 2 * t);
  const p = Math.max(0, Math.min(1, Number.isFinite(approach) ? approach : 0));
  return {
    x: tactics.x * eased,
    y: 57 + (10 + (tactics.y - 10) * p - 57) * eased,
    z: -680 + (-230 + (tactics.z + 230) * p + 680) * eased,
    departing: t < 1,
  };
}

// Blend from the hangar to a pilot-relative combat corridor during emergence.
export function orbitalBossPosition(launchPose, tactics, player, age) {
  const t = Math.max(0, Math.min(1, age / BOSS_DEPARTURE_SECONDS));
  const blend = t * t * (3 - 2 * t);
  const x = player.x + Math.max(-12, Math.min(12, tactics.x));
  const y = player.y + Math.max(-8, Math.min(8, tactics.y - 10));
  return {
    x: launchPose.x + (x - launchPose.x) * blend,
    y: launchPose.y + (y - launchPose.y) * blend,
  };
}
