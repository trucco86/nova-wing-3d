import { expect, test } from '@playwright/test';

test('Rok intercepts orbital flight and telegraphs a dodgeable attack at the ceiling', async ({
  page,
}, info) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const mobile = info.project.name === 'mobile';
  if (mobile) await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/__dynamic.html?sector=0&qaBoss=0&seed=42');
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
  await page.keyboard.down('ArrowUp');
  await page.keyboard.down('ArrowRight');
  await advance(7);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.up('ArrowRight');
  const incoming = await advance(1.5);
  expect(incoming.orbitalLaunch.phase).toBe('orbit');
  expect(incoming.player.y).toBe(incoming.flightBounds.maxY);
  expect(incoming.player.x).toBe(incoming.flightBounds.horizontal);
  expect(incoming.tactics.state).toBe('windup');
  const [left, right] = incoming.bossTargets.map((target) => target.position);
  expect(Math.abs((left[1] + right[1]) / 2 - incoming.player.y)).toBeLessThan(15);
  expect(Math.abs((left[0] + right[0]) / 2 - incoming.player.x)).toBeLessThan(15);
  expect(incoming.bossIntent.targetY).toBe(incoming.player.y);
  await expect(page.locator('#radarGuide')).toHaveAttribute('data-danger', 'true');
  await page.screenshot({ path: info.outputPath('rok-at-flight-ceiling.png') });
  let dodged;
  if (mobile) {
    const stick = await page.locator('#stick').boundingBox();
    expect(stick).not.toBeNull();
    const cdp = await page.context().newCDPSession(page);
    const point = { x: stick.x + stick.width / 2, y: stick.y + stick.height / 2, id: 1 };
    try {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ ...point, y: stick.y + stick.height * 0.9 }],
      });
      dodged = await advance(0.9);
    } finally {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
    }
  } else {
    await page.keyboard.down('ArrowDown');
    dodged = await advance(0.9);
    await page.keyboard.up('ArrowDown');
  }
  expect(dodged.bossIntent.targetY).toBe(incoming.player.y);
  expect(dodged.player.y).toBeLessThan(incoming.player.y - 15);
  const center = (state, axis) =>
    state.bossTargets.reduce((total, target) => total + target.position[axis], 0) / 2;
  expect(Math.abs(center(dodged, 1) - center(incoming, 1))).toBeLessThan(15);
  expect(Math.abs(center(dodged, 1) - dodged.player.y)).toBeGreaterThan(15);
  await expect(page.locator('#radarGuide')).toHaveAttribute('data-danger', 'false');
  await page.screenshot({ path: info.outputPath('rok-escaped-telegraph.png') });
  let flanked;
  if (mobile) {
    const stick = await page.locator('#stick').boundingBox();
    expect(stick).not.toBeNull();
    const cdp = await page.context().newCDPSession(page);
    const point = { x: stick.x + stick.width / 2, y: stick.y + stick.height / 2, id: 1 };
    try {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ ...point, x: stick.x + stick.width * 0.1 }],
      });
      flanked = await advance(1.1);
    } finally {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
    }
  } else {
    await page.keyboard.down('ArrowLeft');
    flanked = await advance(1.1);
    await page.keyboard.up('ArrowLeft');
  }
  expect(flanked.player.x).toBeLessThan(dodged.player.x - 15);
  expect(Math.abs(center(flanked, 0) - center(dodged, 0))).toBeLessThan(15);
  expect(Math.abs(center(flanked, 0) - flanked.player.x)).toBeGreaterThan(15);
  await page.screenshot({ path: info.outputPath('rok-free-flank.png') });
  await info.attach('orbit-free-flight', {
    body: JSON.stringify({
      incoming: { player: incoming.player, center: [center(incoming, 0), center(incoming, 1)] },
      dodged: { player: dodged.player, center: [center(dodged, 0), center(dodged, 1)] },
      flanked: { player: flanked.player, center: [center(flanked, 0), center(flanked, 1)] },
    }),
    contentType: 'application/json',
  });
  expect(errors).toEqual([]);
});
