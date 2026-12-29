import { CITY_TILE_LENGTH } from './city-tile-scroll.js';

export const CITY_MAGLEV_ROUTE = Object.freeze({
  // Portals sit at ±520; route endpoints leave the complete 108-unit train
  // beyond the portal before wrapping, with a visible clearance margin.
  trackHalfLength: 520,
  trainHalfLength: 54,
  terminalOuterX: 656,
  terminalOcclusionInset: 6,
  startX: -590,
  endX: 590,
  length: 1180,
  // One complete train route per district length keeps each crossing in the
  // approaching district, rather than drifting out of view on the next lap.
  speed: 1180 / CITY_TILE_LENGTH,
  civicPhase: 500,
  industrialPhase: 520,
  height: 67,
  eastTrackZ: -345,
  westTrackZ: -385,
  trackSegments: 52,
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

// Reserve half a unit for the protruding lamps, not only the nominal nose.
// Reset remains invisible even on the distant tile, where x=590 can be in
// the camera frustum. Never hide a train while it reaches the open track.
export function cityMaglevFullyInsideTerminal(x) {
  if (!Number.isFinite(x)) return false;
  const edge = CITY_MAGLEV_ROUTE.trainHalfLength + 0.5;
  const distance = Math.abs(x);
  return (
    distance - edge >=
      CITY_MAGLEV_ROUTE.trackHalfLength + CITY_MAGLEV_ROUTE.terminalOcclusionInset &&
    distance + edge <= CITY_MAGLEV_ROUTE.terminalOuterX - 1
  );
}
