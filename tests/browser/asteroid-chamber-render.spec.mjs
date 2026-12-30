import { test, expect } from '@playwright/test';

test('asteroid boss chamber closes visible gaps with one bounded WebGL draw', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      /WebGLProgram|Shader Error|VALIDATE_STATUS false|shader compilation/i.test(message.text())
    )
      errors.push(message.text());
  });
  const mobile = info.project.name === 'mobile';
  await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 });
  await page.goto('/__dynamic.html?sector=2&seed=203');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const state = await page.evaluate(() => {
    window.fixture.advance(88);
    return window.fixture.game.snapshot();
  });
  expect(state.journey.phase).toBe('boss');
  expect(state.boss).toBe(true);
  await page.evaluate(() => window.fixture.asteroidChamberShell(false));
  const baseline = await page
    .locator('#game')
    .screenshot({ path: info.outputPath('chamber-open-before.png') });
  await page.evaluate(() => window.fixture.asteroidChamberShell(true));
  const enclosed = await page
    .locator('#game')
    .screenshot({ path: info.outputPath('chamber-enclosed-after.png') });
  const changedFraction = await page.evaluate(
    async ([a, b]) => {
      const load = (value) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = 'data:image/png;base64,' + value;
        });
      const [before, after] = await Promise.all([load(a), load(b)]);
      const canvas = document.createElement('canvas');
      canvas.width = before.width;
      canvas.height = before.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(before, 0, 0);
      const first = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(after, 0, 0);
      const second = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let changed = 0,
        total = 0;
      for (let y = Math.floor(canvas.height * 0.1); y < canvas.height * 0.86; y += 3) {
        for (let x = 0; x < canvas.width; x += 3) {
          const i = (y * canvas.width + x) * 4;
          if (
            Math.max(
              Math.abs(first[i] - second[i]),
              Math.abs(first[i + 1] - second[i + 1]),
              Math.abs(first[i + 2] - second[i + 2]),
            ) >= 10
          )
            changed++;
          total++;
        }
      }
      return changed / total;
    },
    [baseline.toString('base64'), enclosed.toString('base64')],
  );
  const evidence = await page.evaluate(() => window.fixture.asteroidChamberRenderProbe());
  const callDelta = evidence.stats.enclosed.calls - evidence.stats.baseline.calls;
  const triangleDelta = evidence.stats.enclosed.triangles - evidence.stats.baseline.triangles;
  const report = {
    platform: info.project.name,
    viewport: page.viewportSize(),
    changedFraction,
    callDelta,
    triangleDelta,
    ...evidence,
  };
  console.info('ASTEROID_CHAMBER_RENDER=' + JSON.stringify(report));
  await info.attach('asteroid-render-budget', {
    body: JSON.stringify(report),
    contentType: 'application/json',
  });
  expect(changedFraction).toBeGreaterThan(0.002);
  expect(callDelta).toBe(1);
  expect(triangleDelta).toBeGreaterThan(0);
  expect(triangleDelta).toBeLessThanOrEqual(320);
  expect(errors).toEqual([]);
});
