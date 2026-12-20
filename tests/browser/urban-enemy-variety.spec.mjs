import { test, expect } from '@playwright/test';

test('urban ground patrols render in real WebGL before the train', async ({ page }, info) => {
  test.setTimeout(120000);
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 390, height: 844 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/__dynamic.html?sector=0&encounters=1&citySetpieces=1&seed=42');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const first = await page.evaluate(() => {
    window.fixture.advance(5.8);
    return window.fixture.game.snapshot();
  });
  expect(first.targets.map((target) => target.kind)).toContain('motorcycle');
  expect(first.targets.map((target) => target.kind)).toContain('tank');
  await page.screenshot({ path: info.outputPath('urban-tank-motorcycle.png') });
  const second = await page.evaluate(() => {
    window.fixture.advance(5.8);
    return window.fixture.game.snapshot();
  });
  expect(second.targets.map((target) => target.kind)).toContain('armored-car');
  expect(second.targets.map((target) => target.kind)).toContain('walker');
  await page.screenshot({ path: info.outputPath('urban-walker-armored-car.png') });
  expect(second.orbitalLaunch.phase).toBe('city');
  expect(errors).toEqual([]);
});
