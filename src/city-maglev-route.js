export const CITY_MAGLEV_ROUTE = Object.freeze({
  // Portals sit at ±520; route endpoints leave the complete 108-unit train
  // beyond the portal before wrapping, with a visible clearance margin.
  trackHalfLength: 520,
  trainHalfLength: 54,
  startX: -590,
  endX: 590,
  length: 1180,
  speed: 0.46,
  height: 67,
  eastTrackZ: -345,
  westTrackZ: -385,
  trackSegments: 46,
  lanes: Object.freeze([-345, -385]),
});

export function cityMaglevRouteX(travel, direction = 1, phase = 0) {
  const start = direction >= 0 ? CITY_MAGLEV_ROUTE.startX : CITY_MAGLEV_ROUTE.endX;
  if (!Number.isFinite(travel) || !Number.isFinite(phase)) return start;
  const distance = travel * CITY_MAGLEV_ROUTE.speed + phase;
  const progress =
    ((distance % CITY_MAGLEV_ROUTE.length) + CITY_MAGLEV_ROUTE.length) % CITY_MAGLEV_ROUTE.length;
  return direction >= 0 ? CITY_MAGLEV_ROUTE.startX + progress : CITY_MAGLEV_ROUTE.endX - progress;
}

export function cityMaglevOnGuideway(x) {
  return (
    Number.isFinite(x) &&
    Math.abs(x) < CITY_MAGLEV_ROUTE.trackHalfLength + CITY_MAGLEV_ROUTE.trainHalfLength - 0.01
  );
}
