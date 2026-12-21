import { test, expect } from '@playwright/test';
import { openMenu } from './menu-navigation.mjs';

test('Five Cats helmets and earned-grade preview render distinct geometry in the real hangar', async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await openMenu(page, 'hangar');
  await page.locator('#hangarPilot').click();
  const canvas = page.locator('#hangarCanvas');
  const selection = page.locator('#squadSelection');
  await expect(canvas).toBeVisible();
  const models = [];
  for (const id of ['bia', 'bob', 'christopher', 'calvin', 'jenifer']) {
    await page.locator('#pilot-' + id).click();
    await expect(canvas).toHaveAttribute('data-model', id);
    await expect(selection).toHaveAttribute('data-uniform-grade', '0');
    const image = await canvas.screenshot({ path: info.outputPath('helmet-' + id + '-mk1.png') });
    assertUnique(image, models);
    models.push(image);
  }
  const rookie = models.at(-1);
  for (let i = 0; i < 4; i++) await page.locator('#pilotUniformPreview').click();
  await expect(selection).toHaveAttribute('data-uniform-grade', '4');
  await expect(page.locator('#hangarKind')).toContainText('CAPACETE');
  await expect(page.locator('#pilotRankProgress')).toContainText('0 / 120 PS');
  const elite = await canvas.screenshot({ path: info.outputPath('helmet-jenifer-mk5.png') });
  expect(rookie.equals(elite)).toBe(false);
});

function assertUnique(image, previous) {
  expect(image.length).toBeGreaterThan(1000);
  for (const other of previous) expect(image.equals(other)).toBe(false);
}
