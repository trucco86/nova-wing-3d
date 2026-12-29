import { test, expect } from '@playwright/test';
test('Mars emerges through the terrain without tethering the pilot', async ({ page }, info) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/__dynamic.html?sector=1&qaBoss=1&seed=42');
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
  const start = await advance(0.1);
  expect(start.bossY).toBeLessThan(-8);
  await page.screenshot({ path: info.outputPath('mars-buried.png') });
  await page.keyboard.down('ArrowRight');
  const emerging = await advance(1.4);
  await page.keyboard.up('ArrowRight');
  expect(emerging.bossY).toBeGreaterThan(start.bossY);
  expect(emerging.player.x).toBeGreaterThan(start.player.x + 10);
  await page.screenshot({ path: info.outputPath('mars-emerging.png') });
  const end = await advance(1.7);
  expect(end.bossAge).toBeGreaterThanOrEqual(3);
  expect(end.bossY).toBeGreaterThan(-8);
  await page.screenshot({ path: info.outputPath('mars-emerged.png') });
  expect(errors).toEqual([]);
});
