import { test, expect } from '@playwright/test';

test('specialist aircraft enter genuine campaign combat and fire after warning', async ({
  page,
}, info) => {
  test.setTimeout(120000);
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 390, height: 844 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/__dynamic.html?sector=8&encounters=1&seed=42');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  for (const role of ['scout', 'gunship']) {
    const state = await page.evaluate((role) => {
      const { game, advance } = window.fixture;
      let charged = false;
      for (let i = 0; i < 350; i++) {
        game.collect('shield');
        advance(0.1, { renderAfter: false });
        const s = game.snapshot();
        if (s.targets.some((e) => e.role === role && e.charging && e.z > -155)) {
          charged = true;
          game.step(0);
          return { charged, seconds: s.seconds, targets: s.targets };
        }
        if (s.seconds > 36) break;
      }
      return { charged };
    }, role);
    expect(state.charged).toBe(true);
    await page.screenshot({ path: info.outputPath(role + '-attack-charge.png') });
    const firing = await page.evaluate((role) => {
      const { game, advance } = window.fixture;
      advance(0.7);
      return game.snapshot().targets.some((e) => e.role === role && e.volley > 0);
    }, role);
    expect(firing).toBe(true);
  }
  expect(errors).toEqual([]);
});
