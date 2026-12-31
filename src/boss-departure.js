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

// Rok has its own combat anchor. Only the arrival intersects the pilot's
// trajectory; the pilot remains free to travel through the whole arena.
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
function approachAxis(value, target, deadzone, speed, response, dt) {
  const gap = target - value;
  const excess = Math.max(0, Math.abs(gap) - deadzone);
  return value + Math.sign(gap) * Math.min(speed * dt, excess * (1 - Math.exp(-response * dt)));
}

export function orbitalBossPosition(
  launchPose,
  tactics,
  player,
  age,
  previous,
  { dt = 0, intent = null, track = 0, horizontal = 72, ceiling = 184 } = {},
) {
  const seconds = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.25);
  const t = clamp(age / BOSS_DEPARTURE_SECONDS, 0, 1);
  const blend = t * t * (3 - 2 * t);
  let x = previous?.anchor.x ?? player.x;
  let y = previous?.anchor.y ?? player.y;
  const state = tactics.state;
  if (t >= 1 && state === 'approach') {
    // Preserve the opening interception anchor until the first telegraphed attack.
    // Reacquisition belongs to maneuver, not the initial approach.
    x = approachAxis(x, player.x, 30, 18, 2.6, seconds);
    y = approachAxis(y, player.y, 34, 20, 2.6, seconds);
  } else if (t >= 1 && state === 'windup' && intent) {
    // Seek the announced coordinate, never the moving pilot during a strike.
    x = approachAxis(x, intent.targetX, 14, 36, 4, seconds);
    y = approachAxis(y, intent.targetY, 16, 38, 4, seconds);
  } else if (t >= 1 && state === 'maneuver') {
    // A broad neutral corridor. The boss only repositions for a distant
    // pilot, with finite pursuit speed and no influence on pilot movement.
    x = approachAxis(x, player.x, 30, 32, 2.6, seconds);
    y = approachAxis(y, player.y, 34, 38, 2.6, seconds);
  }
  // During attack/recovery the anchor stays put. Local strafe and bank are
  // independent of pilot input; the physical lunge uses the latched intent.
  const anchor = { x: clamp(x, -horizontal, horizontal), y: clamp(y, -1, ceiling) };
  let px = anchor.x + tactics.x;
  let py = anchor.y + tactics.y - 10;
  if (state === 'attack' && intent) {
    px += (intent.targetX - px) * track;
    py += (intent.targetY - py) * track;
  }
  return {
    x: launchPose.x + (clamp(px, -horizontal, horizontal) - launchPose.x) * blend,
    y: launchPose.y + (clamp(py, -1, ceiling) - launchPose.y) * blend,
    anchor,
  };
}
