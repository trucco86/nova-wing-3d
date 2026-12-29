import { expect, test } from '@playwright/test';
test('asteroid passage has rock impacts but no celestial globe', async ({ page }, info) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/__dynamic.html?sector=2&seed=42');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const advance = (seconds) =>
    page.evaluate((duration) => {
      const { game, advance } = window.fixture;
      for (let i = 0; i < duration - 1e-8; i += 0.1) {
        game.collect('shield');
        advance(Math.min(0.1, duration - i), { renderAfter: false });
      }
      advance(0);
      return game.snapshot();
    }, seconds);
  const approach = await advance(1);
  expect(approach.asteroidBackdrop.globeVisible).toBe(false);
  expect(approach.asteroidBackdrop.atmosphereVisible).toBe(false);
  expect(approach.asteroidInterior.impactVisible).toBe(true);
  await page.screenshot({ path: info.outputPath('field-before-impact.png') });
  const impact = await advance(2);
  expect(impact.asteroidInterior.impactCount).toBe(1);
  expect(impact.asteroidInterior.impactFragments).toBe(12);
  expect(impact.asteroidBackdrop.globeVisible).toBe(false);
  await page.screenshot({ path: info.outputPath('field-rock-collision.png') });
  expect(errors).toEqual([]);
});
