import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRAPHICS_OPTIONS,
  createAdaptiveGraphics,
  resolveGraphicsQuality,
  graphicsPixelRatioLimit,
} from '../src/graphics-quality.js';
import { readSettings, loadSettings, storeSettings, UI_COPY } from '../src/ui-preferences.js';

test('graphics mode resolves conservatively on mobile and honors explicit choices', () => {
  assert.deepEqual(GRAPHICS_OPTIONS, ['auto', 'medium', 'high']);
  assert.equal(resolveGraphicsQuality('auto', { coarsePointer: true }), 'medium');
  assert.equal(resolveGraphicsQuality('auto', { deviceMemory: 4 }), 'medium');
  assert.equal(resolveGraphicsQuality('auto', { coarsePointer: false, deviceMemory: 8 }), 'high');
  assert.equal(resolveGraphicsQuality('high', { coarsePointer: true }), 'high');
  assert.equal(resolveGraphicsQuality('medium'), 'medium');
  assert.equal(graphicsPixelRatioLimit('medium', { coarsePointer: true }), 1.1);
  assert.equal(graphicsPixelRatioLimit('high', { coarsePointer: true }), 1.35);
  assert.ok(
    graphicsPixelRatioLimit('medium', { coarsePointer: true }) > 1,
    'mobile uses native antialiasing with enough resolution for architectural edges',
  );
  assert.ok(graphicsPixelRatioLimit('high') > graphicsPixelRatioLimit('medium'));
});

test('graphics settings persist without changing save progress and are translated', () => {
  let value = '';
  const storage = { getItem: () => value, setItem: (_, text) => (value = text) };
  assert.equal(readSettings({ graphics: 'ultra' }).graphics, 'auto');
  assert.equal(storeSettings(storage, { graphics: 'high', language: 'es' }), true);
  assert.equal(loadSettings(storage).graphics, 'high');
  assert.equal(loadSettings(storage).language, 'es');
  for (const language of ['pt', 'en', 'es'])
    for (const key of ['graphics', 'graphicsAuto', 'graphicsHigh', 'graphicsMedium'])
      assert.ok(UI_COPY[language][key]);
});

test('adaptive graphics reacts to sustained foreground stalls below eight FPS', () => {
  for (const delta of [150, 300, 500]) {
    const quality = createAdaptiveGraphics({ mode: 'high', coarsePointer: true });
    quality.sample(0, true);
    let adjustment = null;
    for (let now = delta; now <= 6500; now += delta) {
      adjustment = quality.sample(now, true) ?? adjustment;
    }
    assert.ok(adjustment, 'foreground frame interval ' + delta + 'ms must trigger adaptation');
    assert.ok(adjustment.resolutionScale < 1);
    assert.equal(adjustment.quality, 'high', 'manual high retains geometry');
  }
});

test('isolated stall and inactive tab do not lower graphics', () => {
  const quality = createAdaptiveGraphics({ mode: 'high' });
  let now = 0;
  quality.sample(now, true);
  for (let i = 0; i < 600; i++) {
    now += i === 100 ? 500 : 16;
    assert.equal(quality.sample(now, true), null);
  }
  quality.sample(now + 20000, false);
  quality.sample(now + 40000, true);
  assert.equal(quality.current().resolutionScale, 1);
});
