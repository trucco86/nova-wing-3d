import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CITY_MAGLEV_ROUTE,
  cityMaglevOnGuideway,
  cityMaglevRouteX,
} from '../src/city-maglev-route.js';

test('two horizontal maglevs start beyond opposite portals and travel in opposite directions', () => {
  assert.equal(cityMaglevRouteX(0, 1), CITY_MAGLEV_ROUTE.startX);
  assert.equal(cityMaglevRouteX(0, -1), CITY_MAGLEV_ROUTE.endX);
  const east = cityMaglevRouteX(12, 1);
  const west = cityMaglevRouteX(12, -1);
  assert.ok(east > CITY_MAGLEV_ROUTE.startX);
  assert.ok(west < CITY_MAGLEV_ROUTE.endX);
  assert.equal(east - CITY_MAGLEV_ROUTE.startX, CITY_MAGLEV_ROUTE.endX - west);
  assert.equal(cityMaglevRouteX(0, 1, 590), 0);
});

test('route wrap occurs only after the full train clears the guideway and camera view', () => {
  const cameraDistance = 377;
  const desktopHalfWidth = Math.tan((64 * Math.PI) / 360) * cameraDistance * (1366 / 768);
  const nearestTrainEdge = Math.abs(CITY_MAGLEV_ROUTE.startX) - CITY_MAGLEV_ROUTE.trainHalfLength;
  const portalClearance =
    Math.abs(CITY_MAGLEV_ROUTE.startX) -
    CITY_MAGLEV_ROUTE.trainHalfLength -
    CITY_MAGLEV_ROUTE.trackHalfLength;
  assert.ok(nearestTrainEdge > desktopHalfWidth + 20);
  assert.ok(CITY_MAGLEV_ROUTE.startX < -CITY_MAGLEV_ROUTE.trackHalfLength);
  assert.ok(CITY_MAGLEV_ROUTE.endX > CITY_MAGLEV_ROUTE.trackHalfLength);
  assert.ok(portalClearance >= 12, 'the complete train must clear the portal before route wrap');
  assert.equal(cityMaglevOnGuideway(CITY_MAGLEV_ROUTE.startX), false);
  assert.equal(cityMaglevOnGuideway(CITY_MAGLEV_ROUTE.endX), false);

  const step = 0.5;
  const period = CITY_MAGLEV_ROUTE.length / CITY_MAGLEV_ROUTE.speed;
  let previous = cityMaglevRouteX(0, 1);
  for (let travel = step; travel <= period + step; travel += step) {
    const current = cityMaglevRouteX(travel, 1);
    if (cityMaglevOnGuideway(previous) && cityMaglevOnGuideway(current)) {
      assert.ok(
        Math.abs(current - previous) <= CITY_MAGLEV_ROUTE.speed * step + 1e-8,
        'train cannot jump while any part of it occupies the visible guideway',
      );
    }
    previous = current;
  }
});

test('route helpers remain deterministic for pause, reset and invalid clock values', () => {
  const a = cityMaglevRouteX(125.5, 1, 518);
  assert.equal(cityMaglevRouteX(125.5, 1, 518), a);
  assert.equal(cityMaglevRouteX(0, 1), CITY_MAGLEV_ROUTE.startX);
  assert.equal(cityMaglevRouteX(Number.NaN, 1), CITY_MAGLEV_ROUTE.startX);
  assert.equal(cityMaglevRouteX(Number.NaN, -1), CITY_MAGLEV_ROUTE.endX);
  assert.equal(cityMaglevOnGuideway(Number.NaN), false);
});
