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

// Keep the orbital boss near the pilot's combat corridor without snapping.
// The departure animation remains untouched; the pilot is never repositioned.
export function orbitalBossAltitude(currentY, desiredY, playerY, age, dt) {
  if (age <= BOSS_DEPARTURE_SECONDS) return desiredY;
  const target = Math.max(playerY - 18, Math.min(playerY + 18, desiredY));
  const maxStep = 32 * Math.max(0, dt);
  return currentY + Math.max(-maxStep, Math.min(maxStep, target - currentY));
}
