import { test, expect } from '@playwright/test';

async function seekOffset(page, target) {
  const reached = await page.evaluate((distance) => {
    for (let i = 0; i < 1800; i++) {
      if (window.fixture.game.snapshot().asteroidInterior.course.offset >= distance) {
        window.fixture.advance(0);
        return true;
      }
      window.fixture.advance(0.05, { renderAfter: false });
    }
    window.fixture.advance(0);
    return false;
  }, target);
  expect(reached, 'pilot must reach the requested course checkpoint').toBe(true);
}

async function steerUntil(page, key, condition, seconds = 4) {
  await page.keyboard.down(key);
  try {
    const reached = await page.evaluate(
      ({ condition, seconds }) => {
        const steps = Math.ceil(seconds / 0.05);
        for (let i = 0; i < steps; i++) {
          if (condition === 'right' && window.fixture.game.snapshot().player.x >= 15) return true;
          if (condition === 'center' && window.fixture.game.snapshot().player.x <= 1) return true;
          window.fixture.advance(0.05, { renderAfter: false });
        }
        return condition === 'right'
          ? window.fixture.game.snapshot().player.x >= 15
          : window.fixture.game.snapshot().player.x <= 1;
      },
      { condition, seconds },
    );
    expect(reached, 'pilot must steer through the authored fragment lane').toBe(true);
  } finally {
    await page.keyboard.up(key);
  }
}

test('ship and mecha traverse the authored fissure opening without false collision', async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 390, height: 844 });

  await page.goto('/__dynamic.html?sector=2&asteroidCourse=1');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await seekOffset(page, 650);
  await page.screenshot({ path: info.outputPath('course-fissure-approach.png') });

  await seekOffset(page, 920);
  const traversed = await page.evaluate(() => window.fixture.game.snapshot());
  expect(traversed.asteroidInterior.course.blocked).toBe(false);
  expect(traversed.asteroidCourseContacts).toBe(0);
  await page.screenshot({ path: info.outputPath('course-fissure-cleared.png') });

  await page.keyboard.press('KeyT');
  await page.evaluate(() => window.fixture.advance(0.2));
  const mecha = await page.evaluate(() => window.fixture.game.snapshot());
  expect(mecha.mecha.active).toBe(true);

  // The center fragment at offset 1170 is intentionally not part of the
  // fissure opening. Reproduce the real lateral maneuver used by the Node
  // physics contract instead of flying straight into that authored obstacle.
  await steerUntil(page, 'KeyD', 'right');
  await seekOffset(page, 1220);
  await steerUntil(page, 'KeyA', 'center');
  const fragment = await page.evaluate(() => window.fixture.game.snapshot());
  expect(fragment.asteroidInterior.course.blocked).toBe(false);
  await seekOffset(page, 2010);
  await page.evaluate(() => window.fixture.advance(30));
  const arena = await page.evaluate(() => window.fixture.game.snapshot());
  expect(arena.asteroidInterior.course.complete).toBe(true);
  expect(arena.journey.phase).toBe('boss');
  expect(errors).toEqual([]);
});
