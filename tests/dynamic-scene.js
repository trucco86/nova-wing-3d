import * as T from 'three';
import { createGame } from '../src/game.js';
import { installMobileRpgAccordion } from '../src/mobile-rpg.js';
import { installCompactMenu } from '../src/compact-menu.js';
import { defeatBoss } from './combat-helper.mjs';
import { SECTORS } from '../src/campaign.js';
const params = new URLSearchParams(location.search);
const sector = Number(params.get('sector') ?? 0);
const freshCampaign = params.get('freshCampaign') === '1';
if (freshCampaign) localStorage.removeItem('nova-wing-3d-v1');
else
  localStorage.setItem(
    'nova-wing-3d-v1',
    JSON.stringify({
      version: 1,
      sector,
      credits: 650,
      weapon: 0,
      armor: 0,
      pods: Number(params.get('pods') ?? 0),
      strategy: { xp: Number(params.get('xp') ?? 0), arsenal: 0, special: 0 },
    }),
  );
// Explicitly opt in to a reproducible city only in paired performance probes.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
let rendering = true,
  capture = true;
let lastRenderStats = null;
let lastScene = null;
let lastCamera = null;
let lastWorldRenderer = null;
let drawProfile = null;
const game = createGame({
  autoLoop: false,
  ...(params.has('seed') ? { random: seededRandom(Number(params.get('seed'))) } : {}),
  // Test the actual pre-mission flow without starting a requestAnimationFrame
  // loop or altering the other deterministic browser fixtures.
  preflightMap: params.get('preflight') === '1',
  // Existing gameplay probes skip the pre-mission film; opt in with ?intro=1
  // for dedicated browser assertions of the real Five Cats opening.
  enableSquadIntro: params.get('intro') === '1',
  enableAsteroidCourse: params.get('asteroidCourse') === '1' || params.get('encounters') === '1',
  spawnEncounters: params.get('arcade') === '1' || params.get('encounters') === '1',
  // Explicit opt-out keeps legacy encounter tests isolated. In ordinary
  // gameplay and encounter-enabled fixtures, the authored train/boost path remains on.
  enableCitySetpieces: params.has('citySetpieces')
    ? params.get('citySetpieces') === '1'
    : params.get('encounters') === '1',
  rendererFactory(options) {
    const renderer = new T.WebGLRenderer(options);
    const render = renderer.render.bind(renderer);
    renderer.render = (...args) => {
      if (!rendering) return;
      // A physically based reflection cubemap triggers internal PMREM renders.
      // They are NOT the game world, and must never replace the test's scene
      // reference or GPU counters. Postprocessing passes likewise do not
      // represent gameplay draw calls.
      const realWorld = Boolean(
        args[0]?.fog?.isFogExp2 || args[0]?.getObjectByName?.('launch-city'),
      );
      if (realWorld) {
        lastScene = args[0];
        lastCamera = args[1];
        lastWorldRenderer = renderer;
      }
      // Profile only an explicitly requested checkpoint, never every frame.
      // Actual renderBufferDirect counter deltas include instancing, material
      // groups and double-sided passes instead of estimating from scene nodes.
      const profile = realWorld ? drawProfile : null;
      if (profile) {
        profile.groups.clear();
        const draw = renderer.renderBufferDirect;
        renderer.renderBufferDirect = function (...drawArgs) {
          const [, drawScene, , material, object] = drawArgs;
          if (drawScene !== args[0]) return draw.apply(this, drawArgs);
          const before = renderer.info.render;
          const previousCalls = before.calls;
          const previousTriangles = before.triangles;
          const result = draw.apply(this, drawArgs);
          const calls = renderer.info.render.calls - previousCalls;
          const triangles = renderer.info.render.triangles - previousTriangles;
          if (calls > 0) {
            let root = object;
            let owner = object;
            while (owner.parent && owner.parent !== drawScene && !owner.name) owner = owner.parent;
            while (root.parent && root.parent !== drawScene) root = root.parent;
            // City tiles are nested inside the unnamed orbital frame. Resolve
            // their actual ancestors instead of grouping every draw as Group.
            let district, train;
            for (
              let ancestor = object.parent;
              ancestor && ancestor !== drawScene;
              ancestor = ancestor.parent
            ) {
              if (['launch-city', 'launch-city-far'].includes(ancestor.name))
                district = ancestor.name;
              if (['city-maglev-east', 'city-maglev-west'].includes(ancestor.name))
                train = ancestor.name;
            }
            const identity = [
              district || root.name || root.type,
              owner.name || owner.type,
              material.type,
              train,
            ];
            const key = JSON.stringify(identity);
            const entry = profile.groups.get(key) ?? {
              root: identity[0],
              owner: identity[1],
              material: identity[2],
              train: identity[3],
              calls: 0,
              triangles: 0,
            };
            entry.calls += calls;
            entry.triangles += triangles;
            profile.groups.set(key, entry);
          }
          return result;
        };
        try {
          render(...args);
        } finally {
          renderer.renderBufferDirect = draw;
        }
      } else render(...args);
      if (realWorld) {
        lastRenderStats = {
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          lines: renderer.info.render.lines,
          points: renderer.info.render.points,
        };
      }
    };
    return renderer;
  },
});
// The visual test server must install the same RPG controller as src/main.js.
// Otherwise the fixture silently exposes raw hidden markup instead of gameplay UX.
installCompactMenu();
installMobileRpgAccordion({ game });
function advance(seconds, { renderAfter = true } = {}) {
  // Fast deterministic simulation can postpone the expensive software-GPU
  // frame until a visual checkpoint, without skipping physics or game logic.
  rendering = false;
  for (let t = 0; t < seconds - 1e-8; t += 0.05) game.step(Math.min(0.05, seconds - t));
  rendering = capture && renderAfter;
  game.step(0);
  rendering = capture;
}
const originalFacadeGeometry = new WeakMap();
let legacyFacadeBox;
window.fixture = {
  game,
  advance,
  renderStats: () => (lastRenderStats ? { ...lastRenderStats } : null),
  facadeLegacyGeometry(enabled) {
    if (!lastScene) throw new Error('QA scene not rendered');
    let batches = 0;
    lastScene.traverse((node) => {
      if (
        ![
          'city34-detailed-window-frames',
          'city34-tempered-glass-panes',
          'city34-warm-occupied-windows',
        ].includes(node.name)
      )
        return;
      if (!originalFacadeGeometry.has(node)) originalFacadeGeometry.set(node, node.geometry);
      if (enabled) {
        legacyFacadeBox ??= new T.BoxGeometry(1, 1, 1);
        node.geometry = legacyFacadeBox;
      } else node.geometry = originalFacadeGeometry.get(node);
      batches++;
    });
    rendering = true;
    game.step(0);
    return { batches, stats: { ...lastRenderStats } };
  },
  cityWindowLegacyGeometry(enabled) {
    if (!lastScene) throw new Error('QA scene not rendered');
    let batches = 0;
    lastScene.traverse((node) => {
      if (
        ![
          'city-base-facade-windows',
          'city-facade-windows-cool',
          'city-facade-windows-amber',
        ].includes(node.name)
      )
        return;
      if (!originalFacadeGeometry.has(node)) originalFacadeGeometry.set(node, node.geometry);
      if (enabled) {
        legacyFacadeBox ??= new T.BoxGeometry(1, 1, 1);
        node.geometry = legacyFacadeBox;
      } else node.geometry = originalFacadeGeometry.get(node);
      batches++;
    });
    rendering = true;
    game.step(0);
    return { batches, stats: { ...lastRenderStats } };
  },
  cityMatrixWindowLegacyGeometry(enabled) {
    if (!lastScene) throw new Error('QA scene not rendered');
    let batches = 0;
    lastScene.traverse((node) => {
      if (!['city-matrix-dense-windows', 'city-matrix-warm-window-variation'].includes(node.name))
        return;
      if (!originalFacadeGeometry.has(node)) originalFacadeGeometry.set(node, node.geometry);
      if (enabled) {
        legacyFacadeBox ??= new T.BoxGeometry(1, 1, 1);
        node.geometry = legacyFacadeBox;
      } else node.geometry = originalFacadeGeometry.get(node);
      batches++;
    });
    rendering = true;
    game.step(0);
    return { batches, stats: { ...lastRenderStats } };
  },
  asteroidChamberShell(enabled) {
    const shell = lastScene?.getObjectByName('asteroid-arena-mineral-envelope');
    if (!shell || !shell.parent.visible) throw new Error('QA asteroid chamber not visible');
    shell.visible = enabled;
    rendering = true;
    game.step(0);
    return { stats: { ...lastRenderStats } };
  },
  asteroidChamberRenderProbe() {
    const gl = lastWorldRenderer?.getContext();
    if (!gl) throw new Error('QA WebGL renderer not available');
    const shell = lastScene?.getObjectByName('asteroid-arena-mineral-envelope');
    if (!shell || !shell.parent.visible) throw new Error('QA asteroid chamber not visible');
    const samples = { baseline: [], enclosed: [] };
    const stats = {};
    // One untimed frame per variant warms shaders, then interleave the states
    // at identical simulation time; finish is QA-only and never ships.
    for (const enabled of [false, true]) {
      shell.visible = enabled;
      rendering = true;
      game.step(0);
      gl.finish();
    }
    try {
      for (let i = 0; i < 10; i++) {
        for (const enabled of i % 2 ? [true, false] : [false, true]) {
          const label = enabled ? 'enclosed' : 'baseline';
          shell.visible = enabled;
          gl.finish();
          const start = performance.now();
          game.step(0);
          gl.finish();
          samples[label].push(performance.now() - start);
          stats[label] = { ...lastRenderStats };
        }
      }
    } finally {
      shell.visible = true;
      game.step(0);
    }
    const quantile = (a, q) => [...a].sort((x, y) => x - y)[Math.ceil(a.length * q) - 1];
    return {
      samples,
      stats,
      baseline: { p50: quantile(samples.baseline, 0.5), p95: quantile(samples.baseline, 0.95) },
      enclosed: { p50: quantile(samples.enclosed, 0.5), p95: quantile(samples.enclosed, 0.95) },
    };
  },
  profileWorldDraws() {
    if (!lastScene) throw new Error('QA scene not rendered');
    const profile = { groups: new Map() };
    const previousRendering = rendering;
    drawProfile = profile;
    rendering = true;
    try {
      game.step(0);
      const groups = Array.from(profile.groups.values()).sort(
        (a, b) => b.calls - a.calls || b.triangles - a.triangles,
      );
      const attributed = groups.reduce(
        (total, group) => ({
          calls: total.calls + group.calls,
          triangles: total.triangles + group.triangles,
        }),
        { calls: 0, triangles: 0 },
      );
      const stats = { ...lastRenderStats };
      return {
        stats,
        attributed,
        unattributed: {
          calls: stats.calls - attributed.calls,
          triangles: stats.triangles - attributed.triangles,
        },
        groups,
      };
    } finally {
      drawProfile = null;
      rendering = previousRendering;
    }
  },
  // QA151: prove the LIVE WebGL world actually uses the soft dust map, not
  // just a detached createMarsSandstorm() object in a unit test.
  marsDustVisualState() {
    const storm = lastScene?.getObjectByName('mars-sandstorm');
    const dots = storm?.getObjectByName('mars-sandstorm-particle-field');
    const map = dots?.material?.map;
    const data = map?.image?.data;
    const width = map?.image?.width ?? 0;
    const height = map?.image?.height ?? 0;
    return {
      stormVisible: storm?.visible ?? false,
      pointCount: dots?.geometry?.attributes?.position?.count ?? 0,
      isNativeMap: Boolean(map?.isDataTexture),
      textureWidth: width,
      textureHeight: height,
      cornerAlpha: data?.[3] ?? null,
      centerAlpha: data
        ? data[(Math.floor(height / 2) * width + Math.floor(width / 2)) * 4 + 3]
        : null,
    };
  },
  // QA122 visual proof: inspect real WebGL scene and static urban GPU batches,
  // never a mocked HUD or a separate synthetic moon.
  city122State() {
    if (!lastScene) throw new Error('QA122 real scene was not rendered');
    const moon = lastScene.getObjectByName('world-orbital-globe');
    const realMoon = lastScene.getObjectByName('launch-orbit-moon');
    const tiles = ['launch-city', 'launch-city-far'].map((name) => {
      const tile = lastScene.getObjectByName(name);
      const root = tile?.getObjectByName('city122-lived-in-street-blocks');
      if (!tile || !root) throw new Error('QA122 street or duplicated road tile is absent');
      return {
        name,
        visible: tile.visible && root.visible,
        mediumBatches: root.getObjectByName('city122-visible-street-life-medium').children.length,
        highBatches: root.getObjectByName('city122-extra-street-furniture-high').children.length,
        quality: root.userData.quality,
        lots: root.userData.sidewalkParcels.length,
        outerLots: root.userData.outerParcels.length,
        groundCells: root.userData.groundCells.length,
        groundKinds: [...new Set(root.userData.groundCells.map((lot) => lot.type))],
        vaporPlumes: root.userData.vaporSources.length,
        groundSignals: root.userData.groundSignalIndices.length,
        outerKinds: [...new Set(root.userData.outerParcels.map((lot) => lot.kind))],
        occupiedSidewalks: root.getObjectByName('city122-grounded-pedestrian-pavements').count,
        storefronts: root.getObjectByName('city122-real-ground-floor-storefront-glazing').count,
        trees: root.getObjectByName('city122-grounded-street-tree-canopies').count,
        pedestrians: root.userData.pedestrians?.length ?? 0,
        adScreens: tile.getObjectByName('city-premium-ad-inventory')?.userData.total ?? 0,
      };
    });
    return {
      tiles,
      moon: {
        visible: moon?.visible ?? false,
        fractured: moon?.material?.uniforms?.crackIntensity?.value === 1,
        x: moon?.position.x ?? null,
        y: moon?.position.y ?? null,
        z: moon?.position.z ?? null,
        backgroundDepth: moon?.material?.uniforms?.backgroundDepth?.value ?? null,
        orbitalFractured: realMoon?.material?.fragmentShader.includes('branchA') ?? false,
        realOrbitalMoonVisible: realMoon?.visible ?? false,
      },
      citySky: lastScene.getObjectByName('launch-sky-dome')?.material?.uniforms?.cityGlow?.value,
    };
  },
  cityMaglevProjection() {
    if (!lastScene || !lastCamera) throw new Error('City camera unavailable');
    lastScene.updateMatrixWorld(true);
    lastCamera.updateMatrixWorld(true);
    const train = lastScene.getObjectByName('launch-city').getObjectByName('city-maglev-east');
    const projected = train.getWorldPosition(new T.Vector3()).project(lastCamera);
    return { x: projected.x, y: projected.y, z: projected.z };
  },
  cityMaglevState() {
    if (!lastScene) throw new Error('City maglev scene was not rendered');
    return ['launch-city', 'launch-city-far'].map((name) => {
      const tile = lastScene.getObjectByName(name);
      const life = tile?.getObjectByName('city-urban-life');
      const east = life?.getObjectByName('city-maglev-east');
      const west = life?.getObjectByName('city-maglev-west');
      const guideway = tile?.getObjectByName('city-maglev-guideway-shell');
      const sleepers = tile?.getObjectByName('city-suspended-transit');
      const station = tile?.getObjectByName('city-maglev-market-station');
      const terminals = tile?.getObjectByName('city-maglev-covered-terminals');
      if (!tile || !life || !east || !west || !guideway || !sleepers || !station)
        throw new Error('Horizontal maglev route is incomplete in the live WebGL scene');
      return {
        name,
        visible: tile.visible,
        phase: life.userData.maglevPhase ?? 0,
        east: {
          x: east.position.x,
          y: east.position.y,
          z: east.position.z,
          rotationY: east.rotation.y,
          visible: east.visible,
          terminalHidden: east.userData.terminalHidden,
          visibleParts: east.children.filter((part) => part.visible).length,
        },
        west: {
          x: west.position.x,
          y: west.position.y,
          z: west.position.z,
          rotationY: west.rotation.y,
          visible: west.visible,
          terminalHidden: west.userData.terminalHidden,
          visibleParts: west.children.filter((part) => part.visible).length,
        },
        terminals: terminals?.children.map((mesh) => ({
          visible: mesh.visible,
          instances: mesh.count,
          parts: mesh.userData.parts,
        })),
        guideway: {
          count: guideway.count,
          orientation: guideway.userData.orientation,
          lanes: guideway.userData.lanes,
          terminalXs: guideway.userData.terminalXs,
        },
        sleepers: { count: sleepers.count, orientation: sleepers.userData.orientation },
        station: {
          x: station.position.x,
          z: station.position.z,
          routeAxis: station.userData.routeAxis,
          trackLanes: station.userData.trackLanes,
          platforms: station.children
            .filter((child) => child.name === 'city-maglev-platform')
            .map((platform) => ({
              x: platform.position.x,
              z: platform.position.z,
              length: platform.scale.x,
              width: platform.scale.z,
            })),
        },
      };
    });
  },
  // Private QA fixture only: render exact same camera and clock with and
  // without the new 285m architecture; production has no such debug switch.
  graphics40Horizon() {
    if (!lastScene) throw new Error('QA visual scene was not initialized');
    const landmark = lastScene.getObjectByName('city40-distant-signature');
    return landmark
      ? {
          visible: landmark.visible,
          metrics: { ...landmark.userData.metrics },
          localZ: landmark.userData.localZ,
          visualOnly: landmark.userData.visualOnly,
          aperture: landmark.userData.aperture ? { ...landmark.userData.aperture } : null,
        }
      : null;
  },
  graphics40Details() {
    const tiles = [];
    if (!lastScene) throw new Error('QA scene not rendered');
    lastScene.traverse((node) => {
      if (node.name !== 'city40-hero-architecture') return;
      const masonry = node.getObjectByName('city40-sculpted-masonry')?.material;
      const glass = node.getObjectByName('city40-deep-bay-glazing')?.material;
      tiles.push({
        variant: node.userData.variant,
        buildings: node.userData.buildings.length,
        supportedSideRibbons: node.userData.corridorFacades.reduce(
          (sum, facade) => sum + (facade.supportedRibbonCount ?? 0),
          0,
        ),
        metrics: { ...node.userData.metrics },
        reflectionFaces: masonry?.envMap?.images?.length ?? 0,
        reflectionsShared: Boolean(masonry?.envMap) && masonry.envMap === glass?.envMap,
        batches: node.children.flatMap((group) => group.children).length,
      });
    });
    return tiles;
  },
  graphics40Visible(enabled) {
    if (!lastScene) throw new Error('QA visual scene was not initialized');
    let roots = 0;
    lastScene.traverse((node) => {
      // The scenic landmark is non-playable and joins this comparison
      // without changing the two-tile public QA fixture contract.
      if (node.name === 'city40-distant-signature') {
        node.visible = !!enabled;
        return;
      }
      if (node.name !== 'city40-hero-architecture') return;
      node.visible = !!enabled;
      roots++;
    });
    rendering = true;
    game.step(0);
    return { roots, stats: lastRenderStats ? { ...lastRenderStats } : null };
  },
  hangar() {
    capture = false;
    // Exercise the first-sector launch with the same keyboard controls as the
    // player. A timed wait alone must never bypass BOOST exhaustion.
    if (sector === 0) {
      advance(23);
      window.dispatchEvent(
        new KeyboardEvent('keydown', {
          code: 'ShiftLeft',
          key: 'Shift',
          bubbles: true,
          cancelable: true,
        }),
      );
      advance(3.6);
      window.dispatchEvent(
        new KeyboardEvent('keyup', {
          code: 'ShiftLeft',
          key: 'Shift',
          bubbles: true,
          cancelable: true,
        }),
      );
      advance(38.3);
    }
    const duration = SECTORS[sector].duration;
    advance(Math.max(0, duration + 6 - game.snapshot().seconds));
    defeatBoss({ game, advance });
    capture = rendering = true;
    game.step(0);
  },
};
// QA encounter variants start from the same authorized developer path that
// players use, not from an artificial HUD mock or an incomplete wave timer.
// These URLs exist only on the localhost visual fixture server.
const qaSector = params.get('qaBoss');
const qaSubboss = params.get('qaSubboss');
const qaTunnel = params.get('qaTunnel');
if (qaTunnel !== null) {
  if (!game.startDeveloperScenario(Number(qaTunnel), 'tunnel'))
    throw new Error('Developer/QA Europa tunnel fixture unavailable');
} else if (qaSubboss !== null) {
  if (!game.startDeveloperScenario(Number(qaSubboss), 'subboss'))
    throw new Error('Developer/QA subboss fixture unavailable');
} else if (qaSector !== null) {
  if (!game.startDeveloperScenario(Number(qaSector), 'boss'))
    throw new Error('Developer/QA boss fixture unavailable');
} else game.start(!freshCampaign);
game.step(0);
document.body.dataset.ready = 'true';
