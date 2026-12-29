import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { harness } from './harness.mjs';

for (const [name, xKey, yKey, width, height] of [
  ['portrait center', null, null, 390, 844],
  ['portrait right', 'ArrowRight', null, 390, 844],
  ['portrait left and high', 'ArrowLeft', 'ArrowUp', 390, 844],
  ['portrait right and high', 'ArrowRight', 'ArrowUp', 390, 844],
  ['landscape left', 'ArrowLeft', null, 844, 390],
]) {
  test('city combat stays in the actual camera frustum: ' + name, (t) => {
    let camera;
    const h = harness({
      spawnEncounters: true,
      coarsePointer: true,
      observeScene: (_, c) => {
        if (c.isPerspectiveCamera) camera = c;
      },
    });
    t.after(() => h.close());
    h.window.innerWidth = width;
    h.window.innerHeight = height;
    h.window.emit('resize');
    h.game.start(true);
    const point = new T.Vector3();
    let gap = 0,
      longestGap = 0,
      first = null,
      samples = 0,
      visibleBoss = 0;
    let escortSeen = false;
    let bossSeen = false;
    const counts = new Set();
    for (let i = 0; i < 112; i++) {
      const time = i * 0.5;
      if (xKey) h.key(xKey, time < 12);
      if (yKey) h.key(yKey, time < 12);
      h.game.collect('shield');
      h.advance(0.5, 0.05);
      const state = h.game.snapshot();
      if (state.orbitalLaunch.phase !== 'city') break;
      assert.ok(camera, 'actual perspective camera captured by renderer boundary');
      camera.updateMatrixWorld();
      if (state.fighterWave) counts.add(state.fighterWave.count);
      if (
        state.cityDestruction.pacing.trainEscort &&
        state.targets.some((e) => e.kind === 'fighter')
      )
        escortSeen = true;
      const projected = state.targets
        .filter((e) => ['fighter', 'subboss'].includes(e.kind) && e.z < -15 && e.z > -160)
        .map((e) => {
          // Same world-space curve as the route vertex shader, followed by the real camera.
          const depth = -e.z;
          const curve = (depth * depth) / (1 + depth * 0.002);
          point
            .set(
              e.x + state.route.turn * 0.0012 * curve,
              e.y + state.route.ascent * 0.001 * curve,
              e.z,
            )
            .project(camera);
          return {
            kind: e.kind,
            visible:
              Math.abs(point.x) < 0.9 && Math.abs(point.y) < 0.85 && point.z >= -1 && point.z <= 1,
          };
        });
      if (projected.some((p) => p.visible)) {
        first ??= state.seconds;
        gap = 0;
      } else if (first !== null && !bossSeen) {
        gap += 0.5;
        longestGap = Math.max(longestGap, gap);
      }
      const subboss = projected.find((e) => e.kind === 'subboss');
      if (subboss && state.targets.some((e) => e.kind === 'subboss' && e.z >= -110)) {
        bossSeen = true;
        samples++;
        if (subboss.visible) visibleBoss++;
        assert.equal(h.elements.get('urbanSubbossMarker').hidden, !subboss.visible);
      }
    }
    assert.ok(first !== null && first <= 4, 'first ship reaches camera');
    assert.ok(longestGap <= 5, 'no long opening gap before elite: ' + longestGap);
    assert.ok(escortSeen, 'light train aftermath escort must appear');
    assert.ok(counts.size >= 2, 'vary wave counts before launch');
    assert.ok(samples >= 30, 'real urban encounter lasts long enough to see');
    assert.ok(
      visibleBoss / samples >= 0.95,
      'elite stays inside viewport: ' + visibleBoss + '/' + samples,
    );
    h.game.pause();
    h.advance(0.1);
    assert.equal(h.elements.get('urbanSubbossMarker').hidden, true);
    t.diagnostic(
      'first contact ' +
        first.toFixed(1) +
        's, largest opening gap ' +
        longestGap +
        's; elite camera samples ' +
        visibleBoss +
        '/' +
        samples,
    );
  });
}
