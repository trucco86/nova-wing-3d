import { test, expect } from '@playwright/test';
import { clickMenu } from './menu-navigation.mjs';

test('story skip and launch skip cannot return the player to the menu or reload the page', async ({
  page,
}, info) => {
  test.setTimeout(120000);
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 390, height: 844 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const url = page.url();
  await page.evaluate(() => {
    document.body.dataset.qaHandoff = 'same-document';
  });
  await clickMenu(page, '#start');
  await expect(page.locator('#cinematicSkip')).toBeVisible();
  // Dispatch the same late menu and duplicate skip clicks in a single event
  // turn: under software WebGL the synchronous startup may consume the whole
  // touch debounce window between separate Playwright commands.
  await page.evaluate(() => {
    const skip = document.getElementById('cinematicSkip');
    const rect = skip.getBoundingClientRect();
    const at = {
      bubbles: true,
      cancelable: true,
      detail: 1,
      clientX: rect.x + rect.width / 2,
      clientY: rect.y + rect.height / 2,
    };
    document.getElementById('watchIntro').click();
    skip.dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'touch' }));
    skip.dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'touch' }));
    document
      .getElementById('mapBack')
      .dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'touch' }));
  });
  await expect(page.locator('#campaignMap')).toBeVisible();
  await expect(page.locator('#menu')).toBeHidden();
  await page.locator('#mapLaunch').click();
  const skip = page.locator('#launchSkip');
  await expect(skip).toBeVisible();
  const handoff = await page.evaluate(() => {
    const button = document.getElementById('launchSkip');
    const rect = button.getBoundingClientRect();
    const at = {
      bubbles: true,
      cancelable: true,
      detail: 1,
      clientX: rect.x + rect.width / 2,
      clientY: rect.y + rect.height / 2,
    };
    button.dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'touch' }));
    button.dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'touch' }));
    const pause = document.getElementById('pause');
    const menu = document.getElementById('pauseMenu');
    pause.dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'touch' }));
    const ignoredTouch = menu.hidden;
    pause.dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'mouse', detail: 2 }));
    const ignoredDoubleClick = menu.hidden;
    pause.dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'mouse' }));
    const acceptedMouse = !menu.hidden;
    const care = document.getElementById('pauseCare').textContent;
    if (acceptedMouse) document.getElementById('pauseResume').click();
    return { ignoredTouch, ignoredDoubleClick, acceptedMouse, care };
  });
  expect(handoff).toMatchObject({
    ignoredTouch: true,
    ignoredDoubleClick: true,
    acceptedMouse: true,
  });
  expect(handoff.care).toContain('ATUM 0');
  await expect(page.locator('body')).toHaveClass(/in-mission/);
  await expect(page.locator('body')).not.toHaveClass(/launch-cinematic/);
  await expect(page.locator('#cinematic')).toBeHidden();
  await expect(page.locator('#menu')).toBeHidden();
  await expect(page.locator('#pauseMenu')).toBeHidden();
  await expect(page.locator('#stage')).toContainText('CIDADE DAS MÁQUINAS');
  await expect(page.locator('body')).toHaveAttribute('data-qa-handoff', 'same-document');
  expect(page.url()).toBe(url);
  await page.screenshot({ path: info.outputPath('intro-to-city-same-document.png') });
  expect(errors).toEqual([]);
});
