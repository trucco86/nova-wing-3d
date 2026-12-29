// A single arrival gate for actual fighter combat.
// The first three established missions retain their authored entry rules.
// Late-sector scouts begin after the orbital establishing shot, before the
// generic 25s transit ends. They approach from deep space, not via a pop-in.
export const LATE_ARRIVAL_WAVE_SECONDS = 6;
const SATURN_ARRIVAL_WAVE_SECONDS = 9;
export const LATE_ARRIVAL_FIGHTER_CAP = 4;

export function fighterAllowedDuringArrival(sectorIndex, elapsed, arrivalTransit) {
  if (!arrivalTransit) return true;
  // Mars opens with two intercept formations while its planet is still
  // distant. Stop spawning once atmospheric entry begins at 13 seconds;
  // the scripted descent and its sand curtains remain legible.
  if (sectorIndex === 1) return elapsed >= 3 && elapsed < 13;
  // Saturn uses its own eight-second orbital reveal; keep its existing gate.
  const opening = sectorIndex === 7 ? SATURN_ARRIVAL_WAVE_SECONDS : LATE_ARRIVAL_WAVE_SECONDS;
  return sectorIndex >= 3 && elapsed >= opening;
}

export function arrivalFighterDepth(sectorIndex, slotIndex = 0) {
  if (sectorIndex < 3) return -200;
  return -365 - Math.max(0, slotIndex) * 36;
}

export function shouldKeepArrivalCooldown(sectorIndex, elapsed, arrivalTransit) {
  return arrivalTransit && !fighterAllowedDuringArrival(sectorIndex, elapsed, arrivalTransit);
}

/** Explicitly stagger late-stage formations, not just their start distance.
 * Their authored wing order remains visible instead of collapsing into one Z
 * position after the first 3.2 seconds of fighterAdvance().
 */
export function fighterArrivalAge(sectorIndex, elapsed, arrivalIndex = 0) {
  if (!Number.isFinite(elapsed) || elapsed < 0) return 0;
  if (sectorIndex < 3) return elapsed;
  return Math.max(0, elapsed - Math.min(3, Math.max(0, arrivalIndex)) * 0.75);
}

export function fighterMayFireAtDepth(sectorIndex, z) {
  return Number.isFinite(z) && z < -15 && (sectorIndex < 3 || z > -155);
}
