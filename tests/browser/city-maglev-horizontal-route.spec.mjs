import { test, expect } from '@playwright/test';
import { CITY_MAGLEV_ROUTE, cityMaglevFullyInsideTerminal } from '../../src/city-maglev-route.js';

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
      const assertOcclusion = (tile) => {
        expect(tile.terminals).toHaveLength(3);
        expect(tile.terminals.every((mesh) => mesh.visible && mesh.instances > 0)).toBe(true);
        expect(
          tile.terminals.flatMap((mesh) => mesh.parts).filter((part) => part === 'roof'),
        ).toHaveLength(4);
        for (const train of [tile.east, tile.west]) {
          expect(train.terminalHidden).toBe(cityMaglevFullyInsideTerminal(train.x));
          expect(train.visibleParts === 0).toBe(train.terminalHidden);
        }
      };
      assertOcclusion(initial);
      expect(initial.east.terminalHidden).toBe(false);
      expect(initial.west.terminalHidden).toBe(false);
      const farInitial = await page.evaluate(() => window.fixture.cityMaglevState()[1]);
      assertOcclusion(farInitial);
      expect(farInitial.east.terminalHidden).toBe(false);
      expect(initial.east.x).toBe(CITY_MAGLEV_ROUTE.startX + CITY_MAGLEV_ROUTE.civicPhase);
      expect(initial.west.x).toBe(CITY_MAGLEV_ROUTE.endX - CITY_MAGLEV_ROUTE.civicPhase);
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

      await page.evaluate(() => window.fixture.advance(2));
      const crossing = await page.evaluate(() => window.fixture.cityMaglevProjection());
      expect(Math.abs(crossing.x)).toBeLessThan(0.9);
      expect(Math.abs(crossing.y)).toBeLessThan(0.85);
      expect(Math.abs(crossing.z)).toBeLessThan(1);
      const trainDraws = await page.evaluate(() =>
        window.fixture
          .profileWorldDraws()
          .groups.filter(
            (group) =>
              group.root === 'launch-city' &&
              group.train === 'city-maglev-east' &&
              group.owner === 'city-maglev-instanced-livery',
          ),
      );
      expect(trainDraws.reduce((sum, entry) => sum + entry.calls, 0)).toBeGreaterThan(0);
      await page.screenshot({ path: info.outputPath('maglev-visible-near-crossing.png') });
      await page.evaluate(() => window.fixture.advance(6));
      const entering = await state();
      assertOcclusion(entering);
      expect(entering.east.terminalHidden).toBe(false);
      expect(entering.east.x).toBeGreaterThan(initial.east.x);
      expect(entering.west.x).toBeLessThan(initial.west.x);
      await page.screenshot({ path: info.outputPath('maglev-horizontal-entry.png') });

      const samples = await page.evaluate(() => {
        const values = [];
        const farWraps = [];
        let previousFar = window.fixture.cityMaglevState()[1];
        const sampleFar = () => {
          const far = window.fixture.cityMaglevState()[1];
          for (const direction of ['east', 'west']) {
            const before = previousFar[direction];
            const after = far[direction];
            if (Math.abs(before.x - after.x) > 590) farWraps.push({ direction, before, after });
          }
          previousFar = far;
        };
        for (let index = 0; index < 80; index++) {
          window.fixture.advance(0.25, { renderAfter: false });
          const current = window.fixture.cityMaglevState()[0];
          values.push([current.east.x, current.west.x]);
          sampleFar();
        }
        window.fixture.advance(0);
        return { values, farWraps, lastFar: previousFar };
      });
      for (let index = 1; index < samples.values.length; index++) {
        for (let train = 0; train < 2; train++) {
          const previous = samples.values[index - 1][train];
          const current = samples.values[index][train];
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
      // Mid-route can occur after a covered wrap: compare signed periodic
      // progress, not the raw coordinate across an intentionally hidden reset.
      const progress = (delta) => (delta + CITY_MAGLEV_ROUTE.length) % CITY_MAGLEV_ROUTE.length;
      expect(progress(middle.east.x - entering.east.x)).toBeGreaterThan(300);
      expect(progress(entering.west.x - middle.west.x)).toBeGreaterThan(300);
      await page.screenshot({ path: info.outputPath('maglev-horizontal-mid-crossing.png') });
      // The distant tile begins phase-shifted. Catch its next hidden reset
      // even if the current craft's speed postpones it past the 28-second sample.
      const wrapEvidence = samples.farWraps.length
        ? samples.farWraps
        : await page.evaluate(() => {
            let previous = window.fixture.cityMaglevState()[1];
            for (let i = 0; i < 120; i++) {
              window.fixture.advance(0.25, { renderAfter: false });
              const current = window.fixture.cityMaglevState()[1];
              const wraps = ['east', 'west'].flatMap((direction) =>
                Math.abs(current[direction].x - previous[direction].x) > 590
                  ? [{ direction, before: previous[direction], after: current[direction] }]
                  : [],
              );
              if (wraps.length) {
                window.fixture.advance(0);
                return wraps;
              }
              previous = current;
            }
            return [];
          });
      expect(wrapEvidence.map((wrap) => wrap.direction).sort()).toEqual(['east', 'west']);
      for (const { before, after } of wrapEvidence) {
        expect(before.terminalHidden && after.terminalHidden).toBe(true);
        expect(before.visibleParts).toBe(0);
        expect(after.visibleParts).toBe(0);
      }
      await page.screenshot({ path: info.outputPath('maglev-covered-terminal-wrap.png') });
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
              crossing,
              trainDraws,
              farInitial,
              wrapEvidence,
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
