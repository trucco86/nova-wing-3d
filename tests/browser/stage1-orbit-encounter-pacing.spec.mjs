import { test, expect } from '@playwright/test';

test('stage 1 does not insert new combat during hanging train, mandatory Super Boost and atmospheric climb', async ({
  page,
}, info) => {
  test.setTimeout(160000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/__dynamic.html?sector=0&citySetpieces=1');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  const warning = await page.evaluate(() => {
    window.fixture.advance(18.3);
    return window.fixture.game.snapshot();
  });
  expect(warning.orbitalLaunch.phase).toBe('city');
  expect(warning.cityDestruction.pacing.exclusiveTransit).toBe(true);
  expect(warning.cityDestruction.pacing.canSpawnSubboss).toBe(false);
  expect(warning.cityDestruction.pacing.canSpawnBase).toBe(false);
  expect(warning.cityDestruction.wrecks[0].collisionActive).toBe(true);
  await page.screenshot({
    path: info.outputPath('stage1-maglev-exclusive-' + info.project.name + '.png'),
  });

  const boost = await page.evaluate(() => {
    window.fixture.advance(4.05);
    return window.fixture.game.snapshot();
  });
  expect(boost.orbitalLaunch.phase).toBe('boost');
  expect(boost.cityDestruction.pacing.exclusiveTransit).toBe(true);
  expect(boost.cityDestruction.pacing.canSpawnGround).toBe(false);
  await page.screenshot({
    path: info.outputPath('stage1-boost-gate-' + info.project.name + '.png'),
  });

  await page.keyboard.down('ShiftLeft');
  const climb = await page.evaluate(() => {
    window.fixture.advance(3.8);
    return window.fixture.game.snapshot();
  });
  await page.keyboard.up('ShiftLeft');
  expect(climb.orbitalLaunch.phase).toBe('atmosphere');
  expect(climb.cityDestruction.pacing.exclusiveTransit).toBe(true);
  expect(climb.cityDestruction.pacing.canSpawnSubboss).toBe(false);

  const orbit = await page.evaluate(() => {
    window.fixture.advance(22.1);
    return window.fixture.game.snapshot();
  });
  expect(orbit.orbitalLaunch.phase).toBe('orbit');
  expect(orbit.cityDestruction.pacing.exclusiveTransit).toBe(true);
  expect(orbit.cityDestruction.pacing.canSpawnBase).toBe(false);
  await page.screenshot({
    path: info.outputPath('stage1-earth-orbit-recovery-' + info.project.name + '.png'),
  });

  const reenter = await page.evaluate(() => {
    window.fixture.advance(5.1);
    return window.fixture.game.snapshot();
  });
  expect(reenter.cityDestruction.pacing.exclusiveTransit).toBe(false);
  expect(reenter.cityDestruction.pacing.canSpawnSubboss).toBe(false);
  const rivalWindow = await page.evaluate(() => {
    window.fixture.advance(9.0);
    return window.fixture.game.snapshot();
  });
  expect(rivalWindow.cityDestruction.pacing.canSpawnSubboss).toBe(false);
  expect(rivalWindow.cityDestruction.pacing.canSpawnRival).toBe(true);
  expect(rivalWindow.cityDestruction.pacing.subbossIntroQuiet).toBe(false);
  expect(rivalWindow.cityDestruction.pacing.canSpawnBase).toBe(false);
  expect(errors).toEqual([]);
});

test('regular stage one introduces the subboss in the city before mandatory boost', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  await page.goto('/__dynamic.html?sector=0&encounters=1&citySetpieces=1');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  // A stationary pilot hides the portrait bug. Fly to the edge and high above the street
  // before the normal encounter begins; no direct QA subboss shortcut.
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('ArrowUp');
  await page.evaluate(() => {
    const { game, advance } = window.fixture;
    for (let i = 0; i < 16; i++) {
      game.collect('shield');
      advance(0.5, { renderAfter: false });
    }
    advance(0);
  });
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('ArrowUp');
  const engaged = await page.evaluate(() => {
    const { game, advance } = window.fixture;
    for (let i = 0; i < 80; i++) {
      game.collect('shield');
      advance(0.5, { renderAfter: false });
      const snap = game.snapshot();
      if (snap.targets.some((t) => t.kind === 'subboss' && t.z >= -110 && t.z < 0)) {
        advance(0);
        return game.snapshot();
      }
    }
    throw new Error('City subboss did not enter combat within forty seconds');
  });
  expect(engaged.orbitalLaunch.phase).toBe('city');
  expect(engaged.orbitalLaunch.amount).toBe(0);
  expect(engaged.targets.filter((t) => t.kind === 'subboss')).toHaveLength(1);
  expect(engaged.player.x).toBeGreaterThan(30);
  expect(engaged.player.y).toBeGreaterThan(50);
  const subboss = engaged.targets.find((t) => t.kind === 'subboss');
  expect(Math.abs(subboss.x - engaged.player.x)).toBeLessThanOrEqual(26);
  expect(Math.abs(subboss.y - engaged.player.y)).toBeLessThanOrEqual(15);
  await expect(page.locator('#subHUD')).toBeVisible();
  await expect(page.locator('#urbanSubbossMarker')).toBeVisible();
  const marker = await page.locator('#urbanSubbossMarker').boundingBox();
  const viewport = page.viewportSize();
  expect(marker.x + marker.width / 2).toBeGreaterThan(0);
  expect(marker.x + marker.width / 2).toBeLessThan(viewport.width);
  expect(marker.y + marker.height / 2).toBeGreaterThan(0);
  expect(marker.y + marker.height / 2).toBeLessThan(viewport.height);
  await page.screenshot({ path: info.outputPath('urban-subboss-before-launch.png') });
  await page.keyboard.down('ShiftLeft');
  await page.evaluate(() => window.fixture.advance(2));
  await page.keyboard.up('ShiftLeft');
  expect((await page.evaluate(() => window.fixture.game.snapshot())).orbitalLaunch.phase).toBe(
    'city',
  );
  const released = await page.evaluate(() => {
    const { game, advance } = window.fixture;
    for (let i = 0; i < 70; i++) {
      game.collect('shield');
      advance(0.5, { renderAfter: false });
      const snap = game.snapshot();
      if (snap.orbitalLaunch.phase === 'boost') {
        advance(0);
        return game.snapshot();
      }
    }
    throw new Error('Super Boost did not unlock after city encounter');
  });
  expect(released.encounterKinds).not.toContain('subboss');
  await expect(page.locator('#urbanSubbossMarker')).toBeHidden();
  await expect(page.locator('#boostTouch')).toHaveText('SUPER BOOST');
});
