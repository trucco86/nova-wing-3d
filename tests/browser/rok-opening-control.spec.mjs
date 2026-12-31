import { expect, test } from '@playwright/test';

test('Rok opening accepts opposing input for 4.5 seconds', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  if (mobile) await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/__dynamic.html?sector=0&qaBoss=0&seed=42');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const advance = (seconds) =>
    page.evaluate((duration) => {
      const { game, advance } = window.fixture;
      for (let i = 0; i < duration - 1e-8; i += 0.05) {
        advance(Math.min(0.05, duration - i), { renderAfter: false });
      }
      advance(0);
      return game.snapshot();
    }, seconds);
  const start = await advance(0);
  const move = async (direction) => {
    if (!mobile) {
      const key = direction > 0 ? 'ArrowRight' : 'ArrowLeft';
      await page.keyboard.down(key);
      try {
        return await advance(0.75);
      } finally {
        await page.keyboard.up(key);
      }
    }
    const stick = await page.locator('#stick').boundingBox();
    expect(stick).not.toBeNull();
    const cdp = await page.context().newCDPSession(page);
    const point = { x: stick.x + stick.width / 2, y: stick.y + stick.height / 2, id: 1 };
    try {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ ...point, x: stick.x + stick.width * (direction > 0 ? 0.9 : 0.1) }],
      });
      return await advance(0.75);
    } finally {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
    }
  };
  const right = await move(1);
  const left = await move(-1);
  const again = await move(1);
  const afterThree = await move(-1);
  await page.screenshot({ path: info.outputPath('rok-opening-3s.png') });
  const afterFour = await move(1);
  const afterTransition = await move(-1);
  await page.screenshot({ path: info.outputPath('rok-opening-4-5s.png') });
  const summarize = (state) => ({
    player: state.player,
    targets: state.bossTargets,
    tactics: state.tactics,
  });
  const samples = [start, right, left, again, afterThree, afterFour, afterTransition];
  const telemetry = samples.map(summarize);
  const { writeFile } = await import('node:fs/promises');
  await writeFile(info.outputPath('rok-opening-control.json'), JSON.stringify(telemetry, null, 2));
  await info.attach('rok-opening-control', {
    body: JSON.stringify(telemetry),
    contentType: 'application/json',
  });
  await page.screenshot({ path: info.outputPath('rok-opening-control.png') });
  expect(right.player.x).toBeGreaterThan(start.player.x + 1);
  expect(left.player.x).toBeLessThan(right.player.x - 1);
  expect(again.player.x).toBeGreaterThan(left.player.x + 1);
  expect(afterThree.player.x).toBeLessThan(again.player.x - 1);
  expect(afterFour.player.x).toBeGreaterThan(afterThree.player.x + 1);
  expect(afterTransition.player.x).toBeLessThan(afterFour.player.x - 1);
  // Verify the rendered target center, not the autonomous tactics offset.
  // After the cinematic, Rok must leave lateral space rather than shadow a dodge.
  const centerX = (state) =>
    (state.bossTargets[0].position[0] + state.bossTargets[1].position[0]) / 2;
  expect(Math.abs(centerX(afterFour) - centerX(afterThree))).toBeLessThan(15);
  expect(Math.abs(centerX(afterTransition) - centerX(afterFour))).toBeLessThan(15);
});
