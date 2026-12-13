import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPlayerContextOptions,
  executePlayerAction,
  runPlayerSession,
} from '../tools/gameplay-player-runtime.mjs';

test('player runtime refuses QA fixture routes before opening a browser', async () => {
  await assert.rejects(
    runPlayerSession({
      browser: {},
      url: 'http://127.0.0.1:4173/__dynamic.html?sector=0',
      decide: async () => ({ type: 'stop' }),
    }),
    /refuses QA fixture/,
  );
});

test('player runtime requires an injected decision policy', async () => {
  await assert.rejects(
    runPlayerSession({ browser: {}, url: 'http://127.0.0.1:4173/' }),
    /policy adapter/,
  );
});

test('player runtime only sends allowlisted game keys', async () => {
  const calls = [];
  const page = {
    keyboard: {
      down: async (key) => calls.push(['down', key]),
      up: async (key) => calls.push(['up', key]),
    },
  };
  await assert.rejects(
    executePlayerAction(page, { type: 'key', key: 'KeyT', durationMs: 50 }),
    /Unsupported gameplay key/,
  );
  assert.deepEqual(calls, []);
});

test('player runtime releases a key after the requested bounded duration', async () => {
  const calls = [];
  const page = {
    keyboard: {
      down: async (key) => calls.push(['down', key]),
      up: async (key) => calls.push(['up', key]),
    },
  };
  const result = await executePlayerAction(page, { type: 'key', key: 'Space', durationMs: 50 });
  assert.deepEqual(calls, [
    ['down', 'Space'],
    ['up', 'Space'],
  ]);
  assert.equal(result.durationMs, 50);
});

test('player runtime maps normalized touch coordinates to viewport pixels', async () => {
  const calls = [];
  const page = { touchscreen: { tap: async (x, y) => calls.push([x, y]) } };
  const result = await executePlayerAction(
    page,
    { type: 'tap', x: 0.5, y: 0.25 },
    { width: 390, height: 844 },
  );
  assert.deepEqual(calls, [[195, 211]]);
  assert.deepEqual(result.normalized, { x: 0.5, y: 0.25 });
});

test('player runtime rejects out-of-range touch coordinates before input', async () => {
  let called = false;
  const page = {
    touchscreen: {
      tap: async () => {
        called = true;
      },
    },
  };
  await assert.rejects(
    executePlayerAction(page, { type: 'tap', x: 1.1, y: 0.5 }, { width: 390, height: 844 }),
    /normalized x and y/,
  );
  assert.equal(called, false);
});

test('player runtime rejects touch when the context has no touchscreen', async () => {
  await assert.rejects(
    executePlayerAction({}, { type: 'tap', x: 0.5, y: 0.5 }),
    /Touch input is unavailable/,
  );
});

test('mobile context enables touch and uses a phone viewport', () => {
  const options = createPlayerContextOptions({ device: 'mobile', sessionDir: 'artifacts/session' });
  assert.deepEqual(options.viewport, { width: 390, height: 844 });
  assert.equal(options.isMobile, true);
  assert.equal(options.hasTouch, true);
  assert.equal(options.deviceScaleFactor, 1);
});

test('desktop context does not enable mobile emulation', () => {
  const options = createPlayerContextOptions({
    device: 'desktop',
    sessionDir: 'artifacts/session',
  });
  assert.deepEqual(options.viewport, { width: 1366, height: 768 });
  assert.equal(options.hasTouch, undefined);
  assert.equal(options.isMobile, undefined);
});

test('player runtime can stop with an explicit reason', async () => {
  const result = await executePlayerAction({}, { type: 'stop', reason: 'no-safe-action' });
  assert.deepEqual(result, { type: 'stop', reason: 'no-safe-action' });
});
