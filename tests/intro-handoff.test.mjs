import test from 'node:test';
import assert from 'node:assert/strict';
import { harness } from './harness.mjs';
import { createCinematicStage } from '../src/cinematic-stage.js';

const tap = (x = 100, y = 380) => ({
  detail: 1,
  pointerType: 'touch',
  clientX: x,
  clientY: y,
  preventDefault() {},
  stopPropagation() {},
});
function setup(t, { brokenCleanup = false, ...options } = {}) {
  let created = 0,
    disposed = 0,
    started = 0;
  const h = harness({
    enableSquadIntro: true,
    preflightMap: true,
    cinematicStageFactory: () => {
      created++;
      return {
        update() {},
        destroy() {
          disposed++;
          if (brokenCleanup) throw new Error('optional context lost');
        },
      };
    },
    onStageStarted: () => started++,
    ...options,
  });
  t.after(() => h.close());
  return {
    h,
    counters: () => ({ created, disposed, started }),
    click: (id, event) => h.elements.get(id).onclick(event),
  };
}

test('stale watch-intro click cannot turn a new campaign into a preview that returns to menu', (t) => {
  const { h, click, counters } = setup(t);
  click('start');
  assert.ok(h.game.snapshot().cinematic);
  click('watchIntro'); // already queued event from the now hidden menu
  click('continue');
  click('cinematicSkip', tap());
  assert.equal(h.game.snapshot().state, 'map');
  assert.equal(h.elements.get('menu').hidden, true);
  assert.deepEqual(counters(), { created: 1, disposed: 1, started: 0 });
  // A repeated tap on the same spot cannot activate the underlying preflight Back.
  click('mapBack', tap(106, 381));
  assert.equal(h.game.snapshot().state, 'map');
  click('mapLaunch', tap(280, 410));
  assert.equal(h.game.snapshot().state, 'playing');
  assert.equal(counters().started, 1);
  click('launchSkip', tap(360, 22));
  click('launchSkip', tap(360, 22));
  click('pause', tap(360, 22));
  assert.equal(h.game.snapshot().state, 'playing');
  h.advance(1);
  assert.ok(h.game.snapshot().seconds >= 0.95);
  assert.equal(counters().started, 1);
  assert.equal(h.elements.get('menu').hidden, true);
  assert.equal(h.elements.get('launchSkip').hidden, true);
  assert.equal(h.elements.get('campaignMap').hidden, true);
  // A later, intentional action remains available.
  click('pause', tap(360, 22));
  assert.equal(h.game.snapshot().state, 'paused');
});

test('a fresh mouse click pauses immediately after launch skip without accepting duplicate taps', (t) => {
  const { h, click } = setup(t);
  const mouse = (detail = 1) => ({ ...tap(360, 22), pointerType: 'mouse', detail });
  click('start');
  click('cinematicSkip');
  click('mapLaunch');
  click('launchSkip', mouse());
  click('pause', mouse(2));
  assert.equal(h.game.snapshot().state, 'playing');
  click('pause', { ...mouse(), sourceCapabilities: { firesTouchEvents: true } });
  assert.equal(h.game.snapshot().state, 'playing');
  click('pause', mouse());
  assert.equal(h.game.snapshot().state, 'paused');
  assert.match(h.elements.get('pauseCare').textContent, /ATUM 0/);
  click('pause', mouse());
  assert.equal(h.game.snapshot().state, 'playing');
});

test('watch-only intro labels its actual return action, while the campaign launches normally', (t) => {
  const { h, click, counters } = setup(t);
  click('watchIntro');
  assert.equal(h.elements.get('cinematicSkip').textContent, 'VOLTAR AO MENU');
  click('cinematicSkip', tap());
  assert.equal(h.game.snapshot().state, 'menu');
  assert.equal(h.elements.get('menu').hidden, false);
  assert.deepEqual(counters(), { created: 1, disposed: 1, started: 0 });
  click('start');
  assert.equal(h.elements.get('cinematicSkip').textContent, 'PULAR / INICIAR VOO ↗');
  click('cinematicSkip');
  assert.equal(h.game.snapshot().state, 'map');
});

test('skip received while backgrounded preserves the pending campaign for the next active tap', (t) => {
  const { h, click, counters } = setup(t);
  click('start');
  h.game.setActive(false);
  click('cinematicSkip', tap());
  assert.ok(h.game.snapshot().cinematic);
  assert.equal(h.elements.get('cinematic').hidden, false);
  assert.equal(counters().disposed, 0);
  h.game.setActive(true);
  click('cinematicSkip', tap());
  assert.equal(h.game.snapshot().state, 'map');
  assert.equal(counters().disposed, 1);
});

test('failure to dispose optional cinematic renderer cannot leave a blank menu or cancel the mission', (t) => {
  const { h, click, counters } = setup(t, { brokenCleanup: true });
  click('start');
  click('cinematicSkip', tap());
  assert.equal(h.game.snapshot().state, 'map');
  click('mapLaunch', tap(280, 410));
  assert.equal(h.game.snapshot().state, 'playing');
  assert.equal(counters().started, 1);
});

test('automatic intro and launch finish once; keyboard skip cannot retrigger a menu action', (t) => {
  const { h, click, counters } = setup(t);
  click('start');
  h.advance(30, 0.5);
  assert.equal(h.game.snapshot().state, 'map');
  click('cinematicSkip');
  click('mapLaunch');
  h.advance(8, 0.1);
  assert.equal(h.game.snapshot().state, 'playing');
  assert.ok(h.game.snapshot().seconds > 0);
  click('launchSkip');
  assert.equal(counters().started, 1);
  assert.equal(h.elements.get('menu').hidden, true);
});

test('cinematic WebGL backing buffer changes only on resize and isolated context is released', () => {
  const calls = { ratios: 0, sizes: 0, renders: 0, dispose: 0, lose: 0 };
  const listeners = new Map();
  let replacement;
  const canvas = {
    hidden: true,
    addEventListener(name, fn) {
      listeners.set(name, fn);
    },
    removeEventListener(name) {
      listeners.delete(name);
    },
    cloneNode() {
      return {};
    },
    replaceWith(node) {
      replacement = node;
    },
  };
  const renderer = {
    setPixelRatio() {
      calls.ratios++;
    },
    setSize() {
      calls.sizes++;
    },
    render() {
      calls.renders++;
    },
    dispose() {
      calls.dispose++;
    },
    forceContextLoss() {
      calls.lose++;
    },
  };
  const stage = createCinematicStage(canvas, { rendererFactory: () => renderer });
  for (let frame = 0; frame < 60; frame++) stage.update(frame / 30, 390, 844);
  assert.deepEqual(calls, { ratios: 1, sizes: 1, renders: 60, dispose: 0, lose: 0 });
  stage.update(2, 844, 390);
  assert.equal(calls.sizes, 2);
  listeners.get('webglcontextlost')();
  stage.update(3, 844, 390);
  assert.equal(canvas.hidden, true);
  assert.equal(calls.renders, 61);
  stage.destroy();
  stage.destroy();
  assert.equal(calls.dispose, 1);
  assert.equal(calls.lose, 1);
  assert.deepEqual(replacement, { width: 1, height: 1, hidden: true });
});
