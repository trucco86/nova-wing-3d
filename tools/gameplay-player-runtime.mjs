import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const allowedKeys = new Set([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ShiftLeft',
  'KeyQ',
  'KeyE',
  'KeyZ',
  'KeyB',
  'KeyX',
  'KeyV',
  'Escape',
  'KeyP',
]);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function safeSessionId(value) {
  return String(value || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '-');
}

export function createPlayerContextOptions({ device = 'desktop', viewport, sessionDir } = {}) {
  if (!['desktop', 'mobile'].includes(device)) throw new Error('Device must be desktop or mobile');
  const selectedViewport =
    viewport || (device === 'mobile' ? { width: 390, height: 844 } : { width: 1366, height: 768 });
  return {
    viewport: selectedViewport,
    recordVideo: { dir: sessionDir, size: selectedViewport },
    ...(device === 'mobile' ? { isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : {}),
  };
}

export async function observePlayerSurface(page, step, outputDir) {
  const visible = await page.evaluate(() => {
    const isVisible = (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.visibility !== 'hidden' &&
        style.display !== 'none' &&
        rect.width > 0 &&
        rect.height > 0
      );
    };
    const controls = [...document.querySelectorAll('button,[role="button"],input,select')]
      .filter(isVisible)
      .slice(0, 80)
      .map((element) => ({
        role: element.getAttribute('role') || element.tagName.toLowerCase(),
        name: (
          element.getAttribute('aria-label') ||
          element.getAttribute('title') ||
          element.innerText ||
          element.value ||
          ''
        )
          .trim()
          .replace(/\s+/g, ' ')
          .slice(0, 120),
        disabled: Boolean(element.disabled),
      }));
    return {
      title: document.title,
      text: (document.body?.innerText || '').slice(0, 12000),
      controls,
      canvasCount: document.querySelectorAll('canvas').length,
      viewport: { width: innerWidth, height: innerHeight },
    };
  });
  const screenshot = join(outputDir, 'step-' + String(step).padStart(3, '0') + '.png');
  await page.screenshot({ path: screenshot, fullPage: false });
  return { step, observedAt: new Date().toISOString(), url: page.url(), ...visible, screenshot };
}

export async function executePlayerAction(page, action, viewport = { width: 1366, height: 768 }) {
  if (!action || typeof action !== 'object') throw new Error('Policy returned no action');
  if (action.type === 'stop') return { type: 'stop', reason: action.reason || 'policy-stop' };
  if (action.type === 'click') {
    if (!action.name || typeof action.name !== 'string')
      throw new Error('Click action requires an accessible name');
    const button = page.getByRole('button', { name: action.name, exact: true }).first();
    if (!(await button.isVisible().catch(() => false)))
      throw new Error('Visible button not found: ' + action.name);
    await button.click({ timeout: 5000 });
    return { type: 'click', name: action.name };
  }
  if (action.type === 'tap') {
    const x = action.x;
    const y = action.y;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
      throw new Error('Tap action requires normalized x and y coordinates between 0 and 1');
    }
    if (!page.touchscreen || typeof page.touchscreen.tap !== 'function')
      throw new Error('Touch input is unavailable in this browser context');
    const point = {
      x: Math.round(x * Math.max(0, viewport.width - 1)),
      y: Math.round(y * Math.max(0, viewport.height - 1)),
    };
    await page.touchscreen.tap(point.x, point.y);
    return { type: 'tap', ...point, normalized: { x, y } };
  }
  if (action.type === 'key') {
    if (!allowedKeys.has(action.key)) throw new Error('Unsupported gameplay key: ' + action.key);
    const durationMs = Math.max(50, Math.min(2000, Number(action.durationMs) || 250));
    await page.keyboard.down(action.key);
    try {
      await sleep(durationMs);
    } finally {
      await page.keyboard.up(action.key);
    }
    return { type: 'key', key: action.key, durationMs };
  }
  if (action.type === 'wait') {
    const durationMs = Math.max(100, Math.min(3000, Number(action.durationMs) || 500));
    await sleep(durationMs);
    return { type: 'wait', durationMs };
  }
  throw new Error('Unsupported policy action: ' + action.type);
}

export async function runPlayerSession({
  browser,
  url,
  decide,
  profile = 'casual',
  device = 'desktop',
  outputDir = 'artifacts/gameplay-player',
  maxSteps = 24,
  viewport,
  sessionId = Date.now(),
}) {
  if (!browser) throw new Error('A Playwright browser instance is required');
  if (typeof decide !== 'function') throw new Error('A player policy adapter is required');
  if (!/^https?:\/\//.test(url || '')) throw new Error('Provide an absolute DEV or PR-preview URL');
  const parsed = new URL(url);
  if (/__dynamic|qa[A-Z_-]?/i.test(parsed.pathname + parsed.search))
    throw new Error('Player Runtime refuses QA fixture and diagnostic routes');
  const id = safeSessionId(sessionId);
  const sessionDir = join(outputDir, id);
  await mkdir(sessionDir, { recursive: true });
  const selectedViewport =
    viewport || (device === 'mobile' ? { width: 390, height: 844 } : { width: 1366, height: 768 });
  const context = await browser.newContext(
    createPlayerContextOptions({ device, viewport: selectedViewport, sessionDir }),
  );
  const page = await context.newPage();
  const actions = [];
  const observations = [];
  const errors = [];
  page.on('pageerror', (error) =>
    errors.push({ at: new Date().toISOString(), message: error.message }),
  );
  const startedAt = new Date().toISOString();
  let status = 'REVIEW_REQUIRED';
  let stopReason = 'step-limit';
  let videoPath = null;
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    for (let step = 0; step < maxSteps; step += 1) {
      const observation = await observePlayerSurface(page, step, sessionDir);
      observations.push(observation);
      const decision = await decide(observation, actions.slice(-8), { profile, device, step });
      const result = await executePlayerAction(page, decision, selectedViewport);
      actions.push({
        at: new Date().toISOString(),
        decision: { ...decision },
        executed: result,
        rationale: String(decision.rationale || '').slice(0, 500),
      });
      if (result.type === 'stop') {
        stopReason = result.reason;
        break;
      }
    }
  } catch (error) {
    status = 'BLOCKED';
    stopReason = error.message;
    errors.push({ at: new Date().toISOString(), message: error.message });
  } finally {
    const video = page.video();
    await context.close();
    if (video) videoPath = await video.path().catch(() => null);
  }
  const report = {
    schemaVersion: 1,
    runtime: 'browser-player',
    sessionId: id,
    profile,
    device,
    url,
    viewport: selectedViewport,
    startedAt,
    finishedAt: new Date().toISOString(),
    status,
    stopReason,
    observationCount: observations.length,
    actionCount: actions.length,
    observations,
    actions,
    browserErrors: errors,
    videoPath,
    limitations: [
      'Gameplay decision quality depends on the injected policy adapter.',
      'Mobile mode emulates viewport and touch input; it is not a physical-device test.',
      'No game fixture, snapshot, or internal gameplay state is exposed to the policy.',
    ],
  };
  const reportPath = join(sessionDir, 'session.json');
  await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
  return { ...report, reportPath };
}
