import { test, expect } from '@playwright/test';
import { CITY_MAGLEV_ROUTE } from '../../src/city-maglev-route.js';

for (const project of ['desktop', 'mobile']) {
  test(
    'horizontal maglev route enters and crosses the real city in ' + project,
    async ({ page }, info) => {
      test.skip(info.project.name !== project);
      test.setTimeout(120000);
      await page.setViewportSize(
        project === 'mobile' ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      );
      const runtimeErrors = [];
      page.on('pageerror', (error) => runtimeErrors.push(error.message));
      await page.goto('/__dynamic.html?sector=0');
      await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

      const state = async () => page.evaluate(() => window.fixture.cityMaglevState()[0]);
      const initial = await state();
      expect(initial.east.x).toBe(CITY_MAGLEV_ROUTE.startX);
      expect(initial.west.x).toBe(CITY_MAGLEV_ROUTE.endX);
      expect(initial.east.rotationY).toBe(-Math.PI / 2);
      expect(initial.west.rotationY).toBe(Math.PI / 2);
      expect(initial.guideway.orientation).toBe('horizontal');
      expect(initial.guideway.lanes).toEqual([...CITY_MAGLEV_ROUTE.lanes]);
      expect(initial.guideway.terminalXs).toEqual([
        -CITY_MAGLEV_ROUTE.trackHalfLength,
        CITY_MAGLEV_ROUTE.trackHalfLength,
      ]);
      expect(initial.sleepers.orientation).toBe('horizontal');
      expect(initial.station.x).toBe(0);
      expect(initial.station.z).toBe(-365);
      expect(initial.station.routeAxis).toBe('x');
      expect(initial.station.trackLanes).toEqual([...CITY_MAGLEV_ROUTE.lanes]);
      expect(initial.station.platforms).toHaveLength(2);
      expect(initial.station.platforms.every((platform) => platform.length > 90)).toBe(true);
      await page.screenshot({ path: info.outputPath('maglev-horizontal-portals.png') });

      await page.evaluate(() => window.fixture.advance(8));
      const entering = await state();
      expect(entering.east.x).toBeGreaterThan(initial.east.x);
      expect(entering.west.x).toBeLessThan(initial.west.x);
      await page.screenshot({ path: info.outputPath('maglev-horizontal-entry.png') });

      const samples = await page.evaluate(() => {
        const values = [];
        for (let index = 0; index < 80; index++) {
          window.fixture.advance(0.25, { renderAfter: false });
          const current = window.fixture.cityMaglevState()[0];
          values.push([current.east.x, current.west.x]);
        }
        window.fixture.advance(0);
        return values;
      });
      for (let index = 1; index < samples.length; index++) {
        for (let train = 0; train < 2; train++) {
          const previous = samples[index - 1][train];
          const current = samples[index][train];
          if (
            Math.abs(previous) <
              CITY_MAGLEV_ROUTE.trackHalfLength + CITY_MAGLEV_ROUTE.trainHalfLength - 0.01 &&
            Math.abs(current) <
              CITY_MAGLEV_ROUTE.trackHalfLength + CITY_MAGLEV_ROUTE.trainHalfLength - 0.01
          ) {
            expect(Math.abs(current - previous)).toBeLessThan(50);
          }
        }
      }
      const middle = await state();
      expect(middle.east.x).toBeGreaterThan(entering.east.x);
      expect(middle.west.x).toBeLessThan(entering.west.x);
      await page.screenshot({ path: info.outputPath('maglev-horizontal-mid-crossing.png') });
      const stats = await page.evaluate(() => window.fixture.renderStats());
      expect(stats?.calls).toBeGreaterThan(0);
      expect(stats.calls).toBeLessThan(1000);
      expect(stats.triangles).toBeGreaterThan(0);
      expect(runtimeErrors).toEqual([]);
      await info.attach('horizontal-maglev-webgl.json', {
        body: Buffer.from(
          JSON.stringify(
            {
              project,
              viewport: page.viewportSize(),
              initial,
              entering,
              middle,
              stats,
              maxVisibleStep: 50,
              note: 'Real WebGL scene. FPS on physical devices still requires manual measurement.',
            },
            null,
            2,
          ),
        ),
        contentType: 'application/json',
      });
    },
  );
}
