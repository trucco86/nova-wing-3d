import { test, expect } from '@playwright/test';
import { openMenu } from './menu-navigation.mjs';

for (const [entry, label] of [
  ['orbital-boost', 'SUPER BOOST'],
  ['orbital-ascent', 'TRAVESSIA ATMOSFÉRICA'],
  ['orbital-patrol', 'PATRULHA ORBITAL'],
]) {
  test('QA menu launches the real City-to-Space moment ' + entry, async ({ page }, info) => {
    test.setTimeout(120000);
    await page.goto('/');
    await openMenu(page, 'home');
    await page.locator('#menuQA').click();
    await page.locator('#developerPanel summary').click();
    await page.locator('#developerSector').selectOption('1');
    await expect(page.locator('#developerEncounter option[value="' + entry + '"]')).toBeDisabled();
    await page.locator('#developerSector').selectOption('0');
    await page.locator('#developerEncounter').selectOption(entry);
    await page.locator('#developerLaunch').click();
    await expect(page.locator('#menu')).toBeHidden();
    await expect(page.locator('#developerSessionTag')).toContainText(label);
    await expect(page.locator('#developerSessionTag')).toContainText('SEM RANK');
    if (entry !== 'orbital-patrol') {
      await expect(page.locator('#launchBoostNotice')).toBeVisible();
      await expect(page.locator('#launchBoostTitle')).toContainText(
        entry === 'orbital-boost' ? 'ROTA ORBITAL' : 'SUBIDA ORBITAL',
      );
    } else await expect(page.locator('#launchBoostNotice')).toBeHidden();
    await page.screenshot({ path: info.outputPath(entry + '-' + info.project.name + '.png') });
    await page.waitForTimeout(3000);
    await page.screenshot({
      path: info.outputPath(entry + '-' + info.project.name + '-after-3s.png'),
    });
  });
}
