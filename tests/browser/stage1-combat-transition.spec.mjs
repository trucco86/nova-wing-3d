import { expect, test } from '@playwright/test';

test('visible bombs and 10-second plasma readiness use real keyboard or mobile controls', async ({
  page,
}, info) => {
  test.setTimeout(90000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/__dynamic.html?sector=0&seed=42');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const advance = (seconds) => page.evaluate((time) => window.fixture.advance(time), seconds);
  const mobile = info.project.name === 'mobile';
  const count = page.locator('#bombTouchCount');
  const bomb = page.locator('#bombTouch');
  if (mobile) {
    await expect(count).toBeVisible();
    const outer = await bomb.boundingBox();
    const inner = await count.boundingBox();
    expect(inner.x).toBeGreaterThanOrEqual(outer.x);
    expect(inner.y).toBeGreaterThanOrEqual(outer.y);
    expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width);
    expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height);
  }
  for (const remaining of [2, 1, 0]) {
    if (mobile) await bomb.tap();
    else await page.keyboard.press('KeyB');
    await expect(count).toHaveText(String(remaining));
    await expect(bomb).toHaveAttribute('data-count', String(remaining));
    await expect(page.locator('#bombs')).toHaveText('◆ '.repeat(remaining).trim() || '—');
  }
  await page.screenshot({ path: info.outputPath('bombs-empty.png') });
  const fire = page.locator('#fireTouch');
  if (mobile) {
    const bounds = await fire.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.down();
  } else await page.keyboard.down('Space');
  await advance(9.9);
  await expect(fire).toHaveAttribute('data-overcharge', 'false');
  await advance(0.15);
  await expect(fire).toHaveAttribute('data-overcharge', 'true');
  await page.screenshot({ path: info.outputPath('plasma-ready.png') });
  if (mobile) await page.mouse.up();
  else await page.keyboard.up('Space');
  await advance(0.05);
  const released = await page.evaluate(() => window.fixture.game.snapshot());
  expect(released.overchargedShots).toBe(1);
  expect(released.chargedPower).toBeGreaterThan(100);
  await expect(fire).toHaveAttribute('data-overcharge', 'false');
  await page.screenshot({ path: info.outputPath('plasma-released.png') });
  expect(errors).toEqual([]);
});
