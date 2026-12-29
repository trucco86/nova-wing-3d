import { test, expect } from '@playwright/test';

// A real pixel-difference gate prevents invisible mesh additions from being
// accepted solely because a triangle counter increased.
async function scenePixelDelta(page, basePng, premiumPng) {
  return page.evaluate(
    async ([base64Before, base64After]) => {
      const load = (data) =>
        new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = 'data:image/png;base64,' + data;
        });
      const [before, after] = await Promise.all([load(base64Before), load(base64After)]);
      const canvas = document.createElement('canvas');
      canvas.width = before.width;
      canvas.height = before.height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) throw new Error('No QA canvas pixel reader');
      context.drawImage(before, 0, 0);
      const a = context.getImageData(0, 0, canvas.width, canvas.height).data;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(after, 0, 0);
      const b = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let visible = 0,
        sampled = 0;
      for (let y = Math.floor(canvas.height * 0.1); y < canvas.height * 0.86; y += 3)
        for (let x = 0; x < canvas.width; x += 3) {
          const i = (y * canvas.width + x) * 4;
          sampled++;
          if (
            Math.max(
              Math.abs(a[i] - b[i]),
              Math.abs(a[i + 1] - b[i + 1]),
              Math.abs(a[i + 2] - b[i + 2]),
            ) >= 10
          )
            visible++;
        }
      return visible / sampled;
    },
    [basePng.toString('base64'), premiumPng.toString('base64')],
  );
}

test('QA113: detailed PBR city and a single shared reflection probe stay within WebGL budget', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const problems = [];
  page.on('pageerror', (err) => problems.push(err.message));
  page.on('console', (msg) => {
    if (
      msg.type() === 'error' &&
      /WebGLProgram|Shader Error|VALIDATE_STATUS false|shader compilation|WebGL: INVALID/i.test(
        msg.text(),
      )
    )
      problems.push(msg.text());
  });
  const mobile = info.project.name === 'mobile';
  await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 });
  await page.goto('/__dynamic.html?sector=0');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const details = await page.evaluate(() => window.fixture.graphics40Details());
  expect(details).toHaveLength(2);
  expect(details.map((x) => x.variant).sort()).toEqual(['civic', 'industrial']);
  // The number of eligible footprints depends on physical-ad exclusions
  // and actual lot spacing. Check total coverage and the visible image rather
  // than requiring 4 hosts on both tiles for every generated layout.
  expect(details.reduce((sum, tile) => sum + tile.buildings, 0)).toBeGreaterThanOrEqual(8);
  for (const tile of details) {
    expect(
      tile.reflectionFaces,
      'one locally generated cubemap with six low-resolution faces',
    ).toBe(6);
    expect(tile.reflectionsShared, 'reuse one reflection map for PBR glass and masonry').toBe(true);
    expect(tile.batches, 'four merged materials, no mesh per window').toBe(4);
    expect(tile.metrics.bytes, 'bounded buffer memory').toBeLessThan(3 * 1024 * 1024);
    expect(tile.buildings).toBeGreaterThanOrEqual(3);
  }
  const skyline = await page.evaluate(() => window.fixture.graphics40Horizon());
  expect(skyline).toBeTruthy();
  expect(skyline.visualOnly).toBe(true);
  expect(
    skyline.metrics.drawUnits,
    'non-physical portrait focal landmark is merged by material',
  ).toBe(3);
  expect(skyline.metrics.bytes).toBeLessThan(256 * 1024);
  await page.evaluate(() => window.fixture.advance(6));
  const original = await page.evaluate(() => window.fixture.graphics40Visible(false));
  const previousCanvas = await page.locator('#game').screenshot({
    path: info.outputPath('qa113-before-architecture.png'),
  });
  const premium = await page.evaluate(() => window.fixture.graphics40Visible(true));
  const updatedCanvas = await page.locator('#game').screenshot({
    path: info.outputPath('qa113-premium-reflective-architecture.png'),
  });
  const changedFraction = await scenePixelDelta(page, previousCanvas, updatedCanvas);
  expect(
    changedFraction,
    "premium geometry must visibly change the pilot's city view",
  ).toBeGreaterThan(0.002);
  expect(premium.stats.calls).toBeGreaterThanOrEqual(original.stats.calls);
  expect(premium.stats.calls - original.stats.calls).toBeLessThanOrEqual(10);
  expect(premium.stats.triangles).toBeGreaterThan(original.stats.triangles);
  // Attribution is opt-in and runs at the same deterministic gameplay checkpoint.
  // Validate against real renderer counters; do not time SwiftShader as device FPS.
  const profile = await page.evaluate(() => window.fixture.profileWorldDraws());
  expect(profile.groups.length).toBeGreaterThan(0);
  expect(profile.attributed.calls).toBeGreaterThan(0);
  expect(profile.attributed.triangles).toBeGreaterThan(0);
  expect(profile.unattributed.calls).toBeGreaterThanOrEqual(0);
  expect(profile.unattributed.triangles).toBeGreaterThanOrEqual(0);
  expect(profile.attributed.calls / profile.stats.calls).toBeGreaterThan(0.8);
  console.info(
    'QA113_DRAW_ATTRIBUTION=' +
      JSON.stringify({
        platform: info.project.name,
        stats: profile.stats,
        attributed: profile.attributed,
        unattributed: profile.unattributed,
        topCalls: profile.groups.slice(0, 12),
        topTriangles: [...profile.groups].sort((a, b) => b.triangles - a.triangles).slice(0, 12),
      }),
  );
  await info.attach('qa113-draw-attribution', {
    body: JSON.stringify(profile),
    contentType: 'application/json',
  });
  expect(problems).toEqual([]);
  // Log compact evidence; screenshot attachments remain the visual record.
  console.info(
    'QA113_RENDER_COST=' +
      JSON.stringify({
        platform: info.project.name,
        original: original.stats,
        premium: premium.stats,
        changedFraction,
        details,
      }),
  );
  await info.attach('qa113-gpu-and-material-profile', {
    body: JSON.stringify({
      platform: info.project.name,
      original: original.stats,
      premium: premium.stats,
      changedFraction,
      details,
    }),
    contentType: 'application/json',
  });
});

// Keep the original city40 visibility and draw increment gate unchanged. The
// seeded comparison isolates the city34 geometry and does not toggle city40.
test('QA113: seeded facade geometry lowers submitted triangles without visual loss', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const problems = [];
  page.on('pageerror', (err) => problems.push(err.message));
  page.on('console', (msg) => {
    if (
      msg.type() === 'error' &&
      /WebGLProgram|Shader Error|VALIDATE_STATUS false|shader compilation|WebGL: INVALID/i.test(
        msg.text(),
      )
    )
      problems.push(msg.text());
  });
  const mobile = info.project.name === 'mobile';
  await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 });
  await page.goto('/__dynamic.html?sector=0&seed=113');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.evaluate(() => window.fixture.advance(6));
  // Restore the exact old cuboids in the private harness. Compare on the same
  // paused flight checkpoint; the production path has no benchmark toggle.
  const legacy = await page.evaluate(() => window.fixture.facadeLegacyGeometry(true));
  const legacyCanvas = await page.locator('#game').screenshot({
    path: info.outputPath('qa113-legacy-facade.png'),
  });
  const optimized = await page.evaluate(() => window.fixture.facadeLegacyGeometry(false));
  const optimizedCanvas = await page.locator('#game').screenshot({
    path: info.outputPath('qa113-optimized-facade.png'),
  });
  const facadePixelDelta = await scenePixelDelta(page, legacyCanvas, optimizedCanvas);
  const reduction = 1 - optimized.stats.triangles / legacy.stats.triangles;
  const facadeEvidence = {
    platform: info.project.name,
    seed: 113,
    legacy,
    optimized,
    reduction,
    facadePixelDelta,
  };
  console.info('QA113_FACADE_BUDGET=' + JSON.stringify(facadeEvidence));
  await info.attach('qa113-facade-budget', {
    body: JSON.stringify(facadeEvidence),
    contentType: 'application/json',
  });
  expect(legacy.batches).toBe(6);
  expect(optimized.batches).toBe(legacy.batches);
  expect(optimized.stats.calls).toBeLessThanOrEqual(legacy.stats.calls);
  expect(reduction).toBeGreaterThanOrEqual(0.15);
  expect(facadePixelDelta).toBeLessThan(0.02);
  expect(problems).toEqual([]);
});

test('QA113: front window surfaces lower submitted triangles without visual loss', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const problems = [];
  page.on('pageerror', (err) => problems.push(err.message));
  page.on('console', (msg) => {
    if (
      msg.type() === 'error' &&
      /WebGLProgram|Shader Error|VALIDATE_STATUS false|shader compilation|WebGL: INVALID/i.test(
        msg.text(),
      )
    )
      problems.push(msg.text());
  });
  const mobile = info.project.name === 'mobile';
  await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 });
  await page.goto('/__dynamic.html?sector=0&seed=113');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.evaluate(() => {
    const select = document.querySelector('#settingGraphics');
    select.value = 'high';
    select.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('body')).toHaveAttribute('data-graphics-quality', 'high');
  await page.evaluate(() => window.fixture.advance(6));
  const legacy = await page.evaluate(() => window.fixture.cityWindowLegacyGeometry(true));
  const legacyCanvas = await page.locator('#game').screenshot({
    path: info.outputPath('qa113-legacy-city-windows.png'),
  });
  const optimized = await page.evaluate(() => window.fixture.cityWindowLegacyGeometry(false));
  const optimizedCanvas = await page.locator('#game').screenshot({
    path: info.outputPath('qa113-optimized-city-windows.png'),
  });
  const pixelDelta = await scenePixelDelta(page, legacyCanvas, optimizedCanvas);
  const reduction = 1 - optimized.stats.triangles / legacy.stats.triangles;
  const evidence = {
    platform: info.project.name,
    seed: 113,
    legacy,
    optimized,
    reduction,
    pixelDelta,
  };
  console.info('QA113_CITY_WINDOW_BUDGET=' + JSON.stringify(evidence));
  await info.attach('qa113-city-window-budget', {
    body: JSON.stringify(evidence),
    contentType: 'application/json',
  });
  expect(legacy.batches).toBe(6);
  expect(optimized.batches).toBe(legacy.batches);
  expect(optimized.stats.calls).toBeLessThanOrEqual(legacy.stats.calls);
  expect(reduction).toBeGreaterThanOrEqual(0.15);
  expect(pixelDelta).toBeLessThan(0.02);
  expect(problems).toEqual([]);
});

test('Graphics 5.0: Matrix facade surfaces keep the visible city while reducing GPU triangle submissions', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (msg) => {
    if (
      msg.type() === 'error' &&
      /WebGLProgram|Shader Error|VALIDATE_STATUS false|shader compilation|WebGL: INVALID/i.test(
        msg.text(),
      )
    )
      problems.push(msg.text());
  });
  await page.setViewportSize(
    info.project.name === 'mobile' ? { width: 390, height: 844 } : { width: 1366, height: 768 },
  );
  await page.goto('/__dynamic.html?sector=0&seed=113');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.evaluate(() => {
    const select = document.querySelector('#settingGraphics');
    select.value = 'high';
    select.dispatchEvent(new Event('input', { bubbles: true }));
    window.fixture.advance(2);
  });
  await expect(page.locator('body')).toHaveAttribute('data-graphics-quality', 'high');
  const legacy = await page.evaluate(() => window.fixture.cityMatrixWindowLegacyGeometry(true));
  const legacyCanvas = await page
    .locator('#game')
    .screenshot({ path: info.outputPath('graphics50-legacy-matrix.png') });
  const optimized = await page.evaluate(() => window.fixture.cityMatrixWindowLegacyGeometry(false));
  const optimizedCanvas = await page
    .locator('#game')
    .screenshot({ path: info.outputPath('graphics50-optimized-matrix.png') });
  const pixelDelta = await scenePixelDelta(page, legacyCanvas, optimizedCanvas);
  const reduction = 1 - optimized.stats.triangles / legacy.stats.triangles;
  const evidence = {
    platform: info.project.name,
    seed: 113,
    legacy,
    optimized,
    reduction,
    pixelDelta,
  };
  console.info('GRAPHICS50_MATRIX_BUDGET=' + JSON.stringify(evidence));
  await info.attach('graphics50-matrix-budget', {
    body: JSON.stringify(evidence),
    contentType: 'application/json',
  });
  expect(legacy.batches).toBe(4);
  expect(optimized.batches).toBe(4);
  expect(optimized.stats.calls).toBeLessThanOrEqual(legacy.stats.calls);
  expect(reduction).toBeGreaterThanOrEqual(0.1);
  expect(pixelDelta).toBeLessThan(0.02);
  expect(problems).toEqual([]);
});
