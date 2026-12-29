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

test('orbital patrols remain reachable after aggressive fire at the flight limits', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/__dynamic.html?sector=0&encounters=1&citySetpieces=1&seed=7');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('ArrowUp');
  let gap = 0;
  let maxGap = 0;
  let contacts = 0;
  let warning = false;
  let screenshotTaken = false;
  const cycles = new Set();
  for (let i = 0; i < 310; i++) {
    if (i === 20) await page.keyboard.up('ArrowRight');
    if (i === 24) await page.keyboard.up('ArrowUp');
    if (i % 10 === 0) await page.keyboard.down('Space');
    if (i % 10 === 8) await page.keyboard.up('Space');
    const sample = await page.evaluate(() => {
      const { game, advance } = window.fixture;
      game.collect('shield');
      advance(0.5, { renderAfter: false });
      const state = game.snapshot();
      return {
        warning: !document.getElementById('bossIncoming').hidden,
        combat: state.orbitalLaunch.phase === 'orbit' && state.cityDestruction.pacing.orbitAge >= 5,
        count: state.targets.filter((e) => e.kind === 'fighter').length,
        cycle: state.fighterWave?.cycle,
        reachable: state.targets.some(
          (e) =>
            e.kind === 'fighter' && e.z < -15 && e.z > -160 && Math.abs(e.y - state.player.y) < 28,
        ),
      };
    });
    if (sample.warning) {
      warning = true;
      break;
    }
    if (!sample.combat) continue;
    expect(sample.count).toBeLessThanOrEqual(6);
    if (sample.cycle !== undefined) cycles.add(sample.cycle);
    if (sample.reachable) {
      contacts++;
      gap = 0;
      if (!screenshotTaken && contacts >= 5) {
        await page.evaluate(() => window.fixture.advance(0));
        await page.screenshot({ path: info.outputPath('orbital-patrol-at-flight-limits.png') });
        screenshotTaken = true;
      }
    } else {
      gap += 0.5;
      maxGap = Math.max(maxGap, gap);
    }
  }
  await page.keyboard.up('Space');
  expect(warning).toBe(true);
  expect(contacts).toBeGreaterThanOrEqual(20);
  expect(cycles.size).toBeGreaterThanOrEqual(10);
  expect(maxGap).toBeLessThanOrEqual(6);
  expect(screenshotTaken).toBe(true);
  expect(errors).toEqual([]);
});

test('electric overcharge creates a real chained hit and visible world-space lightning', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/__dynamic.html?sector=0&encounters=1&citySetpieces=1&seed=7');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  let chained = null;
  for (let attempt = 0; attempt < 10 && !chained; attempt++) {
    await page.keyboard.down('Space');
    await page.evaluate(() => {
      const { game, advance } = window.fixture;
      for (let i = 0; i < 20; i++) {
        game.collect('shield');
        advance(0.5, { renderAfter: false });
      }
      advance(0.1, { renderAfter: false });
    });
    await page.keyboard.up('Space');
    chained = await page.evaluate(() => {
      const { game, advance } = window.fixture;
      for (let i = 0; i < 80; i++) {
        game.collect('shield');
        advance(0.05, { renderAfter: false });
        const state = game.snapshot();
        if (state.plasmaChain.hits > 0 && state.plasmaChain.activeArcs > 0) {
          advance(0);
          return state.plasmaChain;
        }
      }
      return null;
    });
  }
  expect(chained, 'the released overcharge must actually damage nearby enemies').not.toBeNull();
  expect(chained.hits).toBeLessThanOrEqual(3);
  expect(chained.damage).toBeGreaterThan(0);
  expect(chained.activeArcs).toBeGreaterThan(0);
  await page.screenshot({ path: info.outputPath('overcharge-chain-lightning.png') });
  await page.keyboard.press('KeyP');
  await page.evaluate(() => window.fixture.advance(1));
  expect((await page.evaluate(() => window.fixture.game.snapshot())).plasmaChain).toEqual(chained);
  await page.evaluate(() => {
    window.fixture.game.start(true);
    window.fixture.advance(0);
  });
  expect((await page.evaluate(() => window.fixture.game.snapshot())).plasmaChain).toEqual({
    hits: 0,
    damage: 0,
    activeArcs: 0,
  });
  expect(errors).toEqual([]);
});
