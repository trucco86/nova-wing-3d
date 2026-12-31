import { chromium, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { openMenu } from '../tests/browser/menu-navigation.mjs';

const base = new URL(process.env.NOVA_QA_URL || 'https://hml.nova-wing-preview.pages.dev/');
if (
  base.protocol !== 'https:' ||
  (base.hostname !== 'hml.nova-wing-preview.pages.dev' &&
    !/^pr-[0-9]+\.nova-wing-preview\.pages\.dev$/.test(base.hostname))
)
  throw new Error('QA host not allowed');
const sha = process.env.GITHUB_SHA;
const ref = process.env.GITHUB_REF;
if (!/^[a-f0-9]{40}$/.test(sha || '') || !ref) throw new Error('Missing expected SHA/ref');
const version = process.env.NOVA_EXPECTED_VERSION;
if (!version) throw new Error('Missing expected version');
let matched = false;
for (let n = 0; n < 18; n++) {
  try {
    const url = new URL('/BUILD.txt', base);
    url.searchParams.set('smoke', String(Date.now()));
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    const lines = (await response.text()).split(/\r?\n/);
    if (response.ok && lines.includes('sha=' + sha) && lines.includes('ref=' + ref)) {
      matched = true;
      break;
    }
  } catch {
    // Propagation may be delayed; bounded retry still requires exact identity.
  }
  await delay(5000);
}
if (!matched) throw new Error('Hosted QA did not match SHA/ref: ' + sha + ' ' + ref);
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const dir = 'artifacts/hml-lab-smoke';
mkdirSync(dir, { recursive: true });
try {
  for (const mobile of [false, true]) {
    const context = await browser.newContext(
      mobile
        ? {
            viewport: { width: 390, height: 844 },
            isMobile: true,
            hasTouch: true,
            deviceScaleFactor: 2,
          }
        : { viewport: { width: 1366, height: 768 } },
    );
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const device = mobile ? 'mobile' : 'desktop';
    for (const encounter of ['stage', 'subboss', 'boss']) {
      const url = new URL('/', base);
      url.searchParams.set('smoke', String(Date.now()));
      const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      if (!response?.ok()) throw new Error('QA page unavailable: ' + response?.status());
      await expect(page.locator('#gameVersion')).toHaveText('v' + version);
      await openMenu(page, 'home');
      const qa = page.locator('#menuQA');
      await expect(qa).toBeVisible();
      await qa.click();
      const panel = page.locator('#developerPanel');
      await expect(panel).toBeVisible();
      await panel.locator(':scope > summary').click();
      await expect(page.locator('#developerSector option')).toHaveCount(10);
      await expect(page.locator('#developerLabLoadout')).toBeVisible();
      const sector = encounter === 'boss' ? '1' : '0';
      await page.locator('#developerSector').selectOption(sector);
      await page.locator('#developerEncounter').selectOption(encounter);
      await page.locator('#developerTier').selectOption('12');
      await page.locator('#developerArsenal').selectOption('2');
      await page.locator('#developerSpecial').selectOption('3');
      if (encounter === 'stage') await page.screenshot({ path: dir + '/' + device + '-setup.png' });
      await page
        .locator(encounter === 'boss' ? '#developerBerserkLaunch' : '#developerLaunch')
        .click();
      await expect(page.locator('#menu')).toBeHidden();
      await expect(page.locator('#developerSessionTag')).toContainText('SEM RANK');
      await expect(page.locator('#developerSessionTag')).toContainText(
        sector === '1' ? 'SETOR 02' : 'SETOR 01',
      );
      if (encounter === 'boss') {
        await expect(page.locator('#bossHUD')).toBeVisible();
        const drawer = page.locator('#strategyDrawer');
        await drawer.locator('summary').click();
        if (mobile) {
          await expect(page.locator('#rpgRadialMenu')).toBeVisible();
          for (const category of ['weapons', 'specials', 'berserk', 'utilities'])
            await expect(page.locator('[data-rpg-category="' + category + '"]')).toBeVisible();
          await page.locator('[data-rpg-category="berserk"]').click();
        }
        await expect(page.locator('#qaBerserkAction')).toBeVisible();
        await page.locator('#qaBerserkAction').click();
        await expect(page.locator('body')).toHaveClass(/berserk-active/);
      }
      await page.screenshot({ path: dir + '/' + device + '-' + encounter + '.png' });
    }
    await context.close();
    if (errors.length) throw new Error(device + ' page errors: ' + errors.slice(0, 5).join(' | '));
  }
  console.log('QA live smoke passed: ' + base.origin + ' ' + sha + ' v' + version);
} finally {
  await browser.close();
}
