import * as T from 'three';

// Ordered beats deliberately end before the pre-existing mandatory Super Boost.
// The launch/orbit state machine remains the authority over flight progression.
export const CITY_DESTRUCTION_BEATS = Object.freeze([
  { id: 'billboard', at: 5.4, message: null },
  { id: 'billboardImpact', at: 7.1, message: null },
  { id: 'vehicle', at: 8.5, message: null },
  { id: 'vehicleImpact', at: 10.05, message: null },
  { id: 'facade', at: 11.1, message: null },
  { id: 'facadeImpact', at: 12.0, message: null },
  { id: 'facadeDebrisImpact', at: 12.95, message: null },
  { id: 'trainWarning', at: 13.3, message: 'TREM AVARIADO · EVITE OS DESTROÇOS' },
  { id: 'trainSpawn', at: 14.2, message: null },
  { id: 'trainImpact', at: 16.2, message: null },
]);

// Each landmark has a distinct physical signature, not the same generic
// explosion layered 7 times. Triggers are one-shot and time-ordered.
export const CITY_STAGE_AUDIO = Object.freeze({
  billboardImpact: 'cityMetalDrop',
  vehicleImpact: 'cityVehicleCrash',
  facadeImpact: 'cityFacadeCollapse',
  facadeDebrisImpact: 'cityConcreteDebris',
  trainWarning: 'cityTrainAlarm',
  trainSpawn: 'cityRailTear',
  trainImpact: 'cityTrainCrash',
});

const CITY_WARNING = Object.freeze({
  pt: 'TREM AVARIADO · EVITE OS DESTROÇOS',
  en: 'DAMAGED TRAIN · AVOID THE WRECKAGE',
  es: 'TREN AVERIADO · EVITA LOS RESTOS',
});
export function cityWarningText(language = 'pt') {
  return CITY_WARNING[language] ?? CITY_WARNING.pt;
}

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => {
  const v = clamp01(x);
  return v * v * (3 - 2 * v);
};

export function cityDestructionAt(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0)
    throw new RangeError('Invalid stage-1 destruction time');
  return Object.freeze({
    seconds,
    phase:
      seconds < 5.4
        ? 'city-calm'
        : seconds < 11.1
          ? 'city-under-fire'
          : seconds < 13.3
            ? 'facade-collapse'
            : seconds < 16.2
              ? 'train-failing'
              : seconds < 22
                ? 'train-obstacle'
                : 'orbital-handoff',
    billboard: smooth((seconds - 5.4) / 1.7),
    vehicle: smooth((seconds - 8.5) / 1.6),
    facade: smooth((seconds - 11.1) / 2.8),
    train: smooth((seconds - 14.2) / 2),
    trainSolid: seconds >= 16.2 && seconds < 22,
    safeLane: 'right',
  });
}

// The road plate top is approximately -6.815 (city-premium.js); keep
// wreckage a hair above it to prevent coplanar shimmer and buried meshes.
export const CITY_STREET_TOP_Y = -6.7;
const boxGeo = new T.BoxGeometry(1, 1, 1);

// Exact rotated OBB bottom for authored unit-box pieces. Uses existing mesh
// world matrices, avoiding per-frame Box3/Vector3 allocations on mobile.
// This is an explicit ground constraint, not an approximate center-Y clamp.
export function cityBoxBottomY(mesh) {
  if (!mesh?.isMesh || mesh.geometry !== boxGeo)
    throw new TypeError('City debris contact requires an authored rigid box');
  mesh.updateWorldMatrix(true, false);
  const m = mesh.matrixWorld.elements;
  return m[13] - 0.5 * (Math.abs(m[1]) + Math.abs(m[5]) + Math.abs(m[9]));
}

function cityRigidBottomY(group) {
  group.updateWorldMatrix(true, true);
  let bottom = Infinity;
  group.traverse((node) => {
    if (node.isMesh && node.geometry === boxGeo) bottom = Math.min(bottom, cityBoxBottomY(node));
  });
  return bottom;
}

export function keepCityDebrisAboveGround(group, groundY = CITY_STREET_TOP_Y) {
  if (!group?.isObject3D || !Number.isFinite(groundY))
    throw new TypeError('Invalid city debris floor constraint');
  const bottom = cityRigidBottomY(group);
  if (!Number.isFinite(bottom)) return false;
  if (bottom < groundY) {
    // This effect layer is scene-rooted with no rotating parents; every
    // centimeter lifted here is in world-space Y, not a local tilted axis.
    group.position.y += groundY - bottom;
    group.updateWorldMatrix(true, true);
    return true;
  }
  return false;
}

const steel = () =>
  new T.MeshStandardMaterial({ color: '#45677f', metalness: 0.8, roughness: 0.37 });
const glass = () =>
  new T.MeshStandardMaterial({ color: '#11384e', metalness: 0.45, roughness: 0.23 });
const glow = (color) => new T.MeshBasicMaterial({ color, toneMapped: false });
const char = () =>
  new T.MeshStandardMaterial({ color: '#26313a', roughness: 0.87, metalness: 0.2 });
function block(parent, material, name, x, y, z, w, h, d) {
  const mesh = new T.Mesh(boxGeo, material);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.userData.visualOnly = true;
  parent.add(mesh);
  return mesh;
}

// Cinematic evidence of an actual street impact: one ring, three bounded
// dust volumes and one spark batch per event. Effects are deterministic and
// reused; no spawning dozens of transparent sprites every frame.
export function createCityRoadImpact(name, tint = '#d7b9a4') {
  const root = new T.Group();
  root.name = name;
  root.userData.visualOnly = true;
  root.userData.active = false;
  root.visible = false;
  const ring = new T.Mesh(
    new T.RingGeometry(0.87, 1, 24),
    new T.MeshBasicMaterial({
      color: '#f3c197',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  ring.name = 'city-ground-impact-shock-ring';
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = CITY_STREET_TOP_Y + 0.18;
  ring.userData.visualOnly = true;
  root.add(ring);
  const cloudGeometry = new T.IcosahedronGeometry(1, 0);
  const dust = [];
  for (let i = 0; i < 4; i++) {
    const cloud = new T.Mesh(
      cloudGeometry,
      new T.MeshBasicMaterial({
        color: i === 3 ? '#343d3c' : tint,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    cloud.name = 'city-ground-impact-rising-dust';
    cloud.userData.visualOnly = true;
    root.add(cloud);
    dust.push(cloud);
  }
  const vertices = [];
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    vertices.push(
      Math.cos(angle) * (1.5 + (i % 3)),
      1 + (i % 10) * 0.45,
      Math.sin(angle) * (1.5 + (i % 3)),
    );
  }
  const sparkGeometry = new T.BufferGeometry();
  sparkGeometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  const sparks = new T.Points(
    sparkGeometry,
    new T.PointsMaterial({
      color: '#ffce80',
      transparent: true,
      opacity: 0,
      size: 2.6,
      sizeAttenuation: false,
      depthWrite: false,
    }),
  );
  sparks.name = 'city-ground-impact-sparks';
  sparks.userData.visualOnly = true;
  root.add(sparks);
  // Short thermal bloom, fading scorched pavement and one instanced batch
  // of shards. Constructed once for each authored impact, not every frame.
  const core = new T.Mesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({
      color: '#ffbb71',
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  core.name = 'city-impact-thermal-core';
  core.userData.visualOnly = true;
  root.add(core);
  const scorch = new T.Mesh(
    new T.RingGeometry(0.6, 1, 22),
    new T.MeshBasicMaterial({
      color: '#29231e',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  scorch.name = 'city-impact-ground-scorch';
  scorch.rotation.x = -Math.PI / 2;
  scorch.position.y = CITY_STREET_TOP_Y + 0.06;
  scorch.userData.visualOnly = true;
  root.add(scorch);
  const fragments = new T.InstancedMesh(
    new T.TetrahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ color: '#5e5951', roughness: 0.82, metalness: 0.28 }),
    12,
  );
  fragments.name = 'city-impact-batched-debris';
  fragments.userData.visualOnly = true;
  fragments.frustumCulled = false;
  fragments.castShadow = false;
  fragments.receiveShadow = false;
  const transform = new T.Object3D();
  for (let i = 0; i < fragments.count; i++) {
    transform.position.set(0, CITY_STREET_TOP_Y + 0.5, 0);
    transform.rotation.set(0, 0, 0);
    transform.scale.setScalar(0.05);
    transform.updateMatrix();
    fragments.setMatrixAt(i, transform.matrix);
  }
  fragments.instanceMatrix.needsUpdate = true;
  root.add(fragments);
  root.userData.nodes = { ring, dust, sparks, core, scorch, fragments, transform };
  return root;
}

export function updateCityRoadImpact(root, time, started, x, z, strength = 1) {
  if (!root?.userData?.nodes) return false;
  const age = time - started;
  const active = age >= 0 && age < 2.25;
  root.visible = active;
  root.userData.active = active;
  if (!active) return false;
  const phase = clamp01(age / 2.25);
  const blastPhase = clamp01(age / 0.94);
  const fade = (1 - phase) ** 2;
  const blastFade = (1 - blastPhase) ** 2;
  root.position.set(x, 0, z);
  const { ring, dust, sparks, core, scorch, fragments, transform } = root.userData.nodes;
  ring.scale.setScalar(strength * (2 + 17 * smooth(blastPhase)));
  ring.material.opacity = 0.7 * blastFade;
  for (let i = 0; i < dust.length; i++) {
    const cloud = dust[i];
    const radius = strength * (1.6 + phase * (3.2 + i * 0.65));
    const spread = phase * (3.3 + strength * 2);
    cloud.position.set(
      (i - 1.5) * spread,
      CITY_STREET_TOP_Y + radius * 0.82 + phase * (4 + i),
      (i - 1.5) * spread * 0.42,
    );
    cloud.scale.set(radius, radius * 0.82, radius * 1.15);
    cloud.material.opacity = (i === 3 ? 0.26 : 0.35) * fade;
  }
  sparks.position.y = CITY_STREET_TOP_Y + 0.4 + 8 * blastPhase;
  sparks.scale.setScalar(strength * (0.85 + 1.4 * blastPhase));
  sparks.material.opacity = blastFade;
  const heat = clamp01(age / 0.52);
  core.position.set(0, CITY_STREET_TOP_Y + 3.3 * strength, 0);
  core.scale.setScalar(strength * (2.2 + 6.5 * smooth(heat)));
  core.material.opacity = 0.9 * (1 - heat) ** 2;
  scorch.scale.setScalar(strength * (3 + 7 * smooth(phase)));
  scorch.material.opacity = 0.22 * fade;
  for (let i = 0; i < fragments.count; i++) {
    const angle = (i / fragments.count) * Math.PI * 2;
    const reach = strength * (1.3 + (i % 4) * 1.2) * Math.min(1, age * 2.1);
    const height = Math.max(0.65, 3 + (i % 3) * 2.5 + age * (5 - 12 * age));
    transform.position.set(
      Math.cos(angle) * reach,
      CITY_STREET_TOP_Y + height,
      Math.sin(angle) * reach,
    );
    transform.rotation.set(age * (2 + i * 0.1), angle, age * (3 + i * 0.12));
    transform.scale.setScalar(strength * (0.7 + (i % 3) * 0.2) * (1 - 0.58 * phase));
    transform.updateMatrix();
    fragments.setMatrixAt(i, transform.matrix);
  }
  fragments.instanceMatrix.needsUpdate = true;
  return true;
}

export function createCityDestructionScene() {
  const root = new T.Group();
  root.name = 'city-scripted-destruction';
  root.userData.visualOnly = true;
  root.visible = false;
  const armor = steel(),
    dark = char(),
    lit = glow('#69efff'),
    orange = glow('#ffb367'),
    windowMat = glass(),
    porcelain = new T.MeshStandardMaterial({ color: '#c4c9bd', metalness: 0.42, roughness: 0.34 }),
    vehiclePaint = new T.MeshStandardMaterial({
      color: '#b95825',
      metalness: 0.62,
      roughness: 0.34,
    }),
    tailLight = glow('#ff492f');

  const billboard = new T.Group();
  billboard.name = 'city-falling-advertisement';
  block(billboard, armor, 'city-sign-frame', 0, 0, 0, 26, 13, 1.7);
  block(billboard, dark, 'city-sign-panel', 0, 0, 1.1, 23, 10.2, 0.3);
  // Modular display panels and the broken mounting truss remain readable
  // when the advertising face rotates away from the flight camera.
  for (const side of [-1, 1]) {
    block(billboard, porcelain, 'city-sign-side-frame', side * 12.3, 0, 0.3, 0.7, 12.5, 2.1);
    block(billboard, armor, 'city-sign-mounting-bracket', side * 8.5, -7, -0.8, 2, 3, 2.1);
    const brace = block(
      billboard,
      dark,
      'city-sign-back-truss',
      side * 5.8,
      0,
      -1.1,
      0.65,
      12,
      0.75,
    );
    brace.rotation.z = side * 0.8;
  }
  for (let i = 0; i < 6; i++) {
    block(
      billboard,
      i % 2 ? lit : orange,
      'city-sign-display-module',
      -8.5 + i * 3.4,
      1.5,
      1.45,
      2.7,
      3.2,
      0.12,
    );
  }
  block(billboard, orange, 'city-sign-lower-illumination', 0, -3.5, 1.42, 16, 0.7, 0.14);
  const signRoot = new T.Group();
  signRoot.name = 'city-sign-structure';
  signRoot.add(billboard);
  root.add(signRoot);

  // A recognizable section of elevated maglev guideway falls alongside the
  // billboard: paired rails, sleepers, deck beam, torn support and cable.
  // Shared box geometry keeps this set piece cheap on mobile GPUs.
  const guideway = new T.Group();
  guideway.name = 'city-falling-guideway';
  block(guideway, armor, 'city-guideway-deck-beam', 0, 0, 0, 18, 3.2, 34);
  for (const side of [-1, 1]) {
    block(guideway, orange, 'city-guideway-running-rail', side * 6.2, 2.1, 0, 0.85, 1.05, 34);
    block(guideway, dark, 'city-guideway-power-rail', side * 8.1, 1.3, 0, 0.55, 0.7, 34);
  }
  for (let i = 0; i < 9; i++) {
    block(
      guideway,
      armor,
      'city-guideway-cross-sleeper',
      0,
      1.55,
      -15 + i * 3.75,
      17.5,
      0.65,
      1.15,
    );
  }
  for (const side of [-1, 1]) {
    const cable = block(
      guideway,
      orange,
      'city-guideway-torn-power-cable',
      side * 8.8,
      3.8,
      3,
      0.28,
      0.28,
      14,
    );
    cable.rotation.x = side * 0.18;
  }
  guideway.userData.visualOnly = true;
  root.add(guideway);

  const car = new T.Group();
  car.name = 'city-falling-hovercar';
  block(car, vehiclePaint, 'city-hovercar-hull', 0, 0, 0, 10.5, 2.8, 18);
  block(car, porcelain, 'city-hovercar-front-hood', 0, 0.5, 7.5, 8.8, 1.9, 5.8);
  block(car, windowMat, 'city-hovercar-canopy', 0, 2.15, -1.2, 8.2, 2.5, 10.3);
  block(car, porcelain, 'city-hovercar-roof', 0, 3.55, -1.2, 7.8, 0.42, 7.3);
  block(car, dark, 'city-hovercar-front-bumper', 0, -0.75, 10.5, 9.6, 0.8, 1.1);
  block(car, dark, 'city-hovercar-rear-bumper', 0, -0.75, -9.4, 9.7, 0.75, 1.05);
  for (const side of [-1, 1]) {
    block(car, armor, 'city-hovercar-levitation-housing', side * 4.65, -1.45, 0.5, 2.9, 1.35, 14);
    block(car, lit, 'city-hovercar-thruster', side * 5.5, -1.9, 4, 1.2, 0.9, 5);
    block(car, porcelain, 'city-hovercar-door', side * 5.4, 0.25, -1.5, 0.42, 2.55, 7.2);
    block(car, dark, 'city-hovercar-window-pillar', side * 4.15, 2.1, -1.4, 0.42, 2.65, 0.45);
    block(car, dark, 'city-hovercar-side-intake', side * 5.5, 0.3, -6.5, 0.4, 1.05, 2.8);
    block(car, lit, 'city-hovercar-headlight', side * 3.2, 0.6, 10.4, 2.2, 0.72, 0.3);
    block(car, tailLight, 'city-hovercar-warning-light', side * 3.8, 0.3, -9.9, 1.75, 0.7, 0.3);
  }
  const damagedPanel = block(
    car,
    vehiclePaint,
    'city-hovercar-torn-panel',
    -5.2,
    0.45,
    -5.5,
    0.5,
    2.25,
    5.2,
  );
  damagedPanel.rotation.z = -0.26;
  const carBurst = new T.Mesh(
    new T.IcosahedronGeometry(6, 1),
    new T.MeshBasicMaterial({
      color: '#ffab5e',
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    }),
  );
  carBurst.name = 'city-hovercar-impact-fireball';
  carBurst.userData.visualOnly = true;
  // Keep the shockwave in world space: the car rotates, but the blast
  // must rest on the street, not spin or tunnel into the terrain with it.
  root.add(car, carBurst);

  const facade = new T.Group();
  facade.name = 'city-collapsing-facade';
  // The static tower itself must rest on the elevated road plane, too.
  block(facade, steel(), 'city-tower-surviving-shell', 0, 57.5, 0, 30, 114, 32);
  for (let level = 0; level < 9; level++) {
    block(facade, glass(), 'city-tower-lit-windows', 0, 12 + level * 10.5, 16.4, 24, 5.7, 0.55);
  }
  const collapse = new T.Group();
  collapse.name = 'city-tower-damaged-crown';
  for (let i = 0; i < 7; i++) {
    const piece = new T.Group();
    piece.name = 'city-tower-falling-facade-fragment';
    piece.position.set(((i % 3) - 1) * 9, 70 + Math.floor(i / 3) * 10, 17.5 + (i % 2) * 2);
    collapse.add(piece);
    const height = 6 + (i % 2) * 6;
    block(piece, i % 2 ? armor : porcelain, 'city-facade-fragment-wall', 0, 0, 0, 7.5, height, 3.1);
    for (const x of [-1.8, 1.8]) {
      block(piece, windowMat, 'city-facade-fragment-window', x, 0.55, 1.62, 2.8, 2.6, 0.16);
      if (height > 6)
        block(piece, windowMat, 'city-facade-fragment-window', x, 4, 1.62, 2.8, 2.4, 0.16);
    }
    block(piece, dark, 'city-facade-fragment-floor-slab', 0, -height / 2 + 0.35, 0, 7.8, 0.7, 3.35);
    block(piece, armor, 'city-facade-fragment-exposed-rib', -3.35, 0, 0.2, 0.55, height, 3.35);
    block(
      piece,
      orange,
      'city-facade-fragment-exposed-conduit',
      3.45,
      -0.8,
      1.65,
      0.24,
      height - 2,
      0.2,
    );
    piece.userData.origin = piece.position.clone();
    piece.userData.fall = (i % 3) * 5 + 12;
    piece.userData.fallIndex = i;
  }
  facade.add(collapse);
  const collapseFlash = new T.Mesh(
    new T.SphereGeometry(13, 8, 6),
    new T.MeshBasicMaterial({
      color: '#ffa65c',
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    }),
  );
  collapseFlash.name = 'city-tower-impact-flash';
  collapseFlash.position.set(0, 92, 20);
  collapseFlash.userData.visualOnly = true;
  facade.add(collapseFlash);
  root.add(facade);

  root.userData.nodes = {
    signRoot,
    billboard,
    guideway,
    car,
    carBurst,
    facade,
    collapse,
    collapseFlash,
  };
  const impacts = {
    billboard: createCityRoadImpact('city-billboard-road-impact', '#6b97a6'),
    vehicle: createCityRoadImpact('city-hovercar-road-impact', '#a39d97'),
    facade: createCityRoadImpact('city-facade-road-impact', '#9aabb4'),
  };
  root.add(impacts.billboard, impacts.vehicle, impacts.facade);
  root.userData.impacts = impacts;
  updateCityDestructionScene(root, 0);
  return root;
}

export function updateCityDestructionScene(root, seconds, visible = true) {
  if (!root) return null;
  const state = cityDestructionAt(seconds);
  root.visible = Boolean(visible) && seconds < 23.5;
  const { signRoot, billboard, guideway, car, carBurst, facade, collapse, collapseFlash } =
    root.userData.nodes;
  signRoot.visible = seconds >= 4.8 && seconds < 10.3;
  // Move across the real central flight lane rather than falling exclusively
  // outside the playable road. Both flanks remain available for avoidance.
  signRoot.position.set(
    -32 + state.billboard * 27,
    47 - state.billboard * 44,
    -195 + Math.max(0, seconds - 5.4) * 48,
  );
  billboard.rotation.z = -state.billboard * 1.15;
  billboard.rotation.x = state.billboard * 0.4;
  keepCityDebrisAboveGround(signRoot);

  guideway.visible = seconds >= 5.35 && seconds < 10.1;
  const railFall = smooth((seconds - 5.4) / 2.25);
  guideway.position.set(
    43 - railFall * 24,
    58 - railFall * 61,
    -215 + Math.max(0, seconds - 5.4) * 48,
  );
  guideway.rotation.set(railFall * 0.24, 0.08, -railFall * 0.72);
  keepCityDebrisAboveGround(guideway);

  // Previously the falling car reached player depth only as it vanished
  // at 12.3s. Move the same rendered vehicle into the play lane earlier so
  // a real visible obstacle persists long enough to dodge.
  car.visible = seconds >= 8.2 && seconds < 12.8;
  car.position.set(
    35 - state.vehicle * 28,
    48 - state.vehicle * 56,
    -140 + Math.max(0, seconds - 8.5) * 48,
  );
  car.rotation.set(state.vehicle * 0.72, 0.14, -state.vehicle * 1.25);
  keepCityDebrisAboveGround(car);
  carBurst.visible = seconds >= 10.05 && seconds <= 10.65;
  carBurst.scale.setScalar(0.25 + smooth((seconds - 10.05) / 0.55) * 3.4);
  carBurst.position.set(car.position.x, CITY_STREET_TOP_Y + 6 * carBurst.scale.x, car.position.z);

  facade.visible = seconds >= 10.2 && seconds < 20.5;
  facade.position.set(-68, -7, -255 + Math.max(0, seconds - 11.1) * 48);
  for (const fragment of collapse.children) {
    const i = fragment.userData.fallIndex;
    // The large pieces tumble from the façade on slightly staggered arcs.
    // Every shard physically reaches the road instead of hanging in the air
    // and then penetrating the global ground plane.
    const p = smooth((seconds - 11.1 - i * 0.035) / 1.7);
    fragment.position.copy(fragment.userData.origin);
    fragment.position.x -= p * (5 + i * 0.3);
    fragment.rotation.z = -p * (0.2 + fragment.userData.fall * 0.01);
    fragment.rotation.x = p * 0.36;
    fragment.updateWorldMatrix(true, false);
    const currentBottom = cityRigidBottomY(fragment);
    const distanceToRoad = Math.max(0, currentBottom - CITY_STREET_TOP_Y);
    fragment.position.y -= distanceToRoad * p;
    keepCityDebrisAboveGround(fragment);
  }
  // The structural blast happens first; the falling pieces land a moment
  // later. The flash remains on the tower and never becomes a hidden collider.
  collapseFlash.visible = seconds >= 12.0 && seconds < 12.75;
  collapseFlash.scale.setScalar(0.4 + 2.4 * smooth((seconds - 12) / 0.5));
  const { impacts } = root.userData;
  updateCityRoadImpact(
    impacts.billboard,
    seconds,
    7.1,
    signRoot.position.x,
    signRoot.position.z,
    1.0,
  );
  updateCityRoadImpact(impacts.vehicle, seconds, 10.05, car.position.x, car.position.z, 1.4);
  updateCityRoadImpact(
    impacts.facade,
    seconds,
    12.95,
    facade.position.x - 8,
    facade.position.z + 18,
    1.5,
  );
  return state;
}

export function cityDestructionImpactState(root) {
  if (!root?.userData?.impacts) return null;
  return Object.fromEntries(
    Object.entries(root.userData.impacts).map(([key, effect]) => [
      key,
      {
        visible: effect.visible,
        groundY: effect.userData.nodes.ring.position.y,
        dustCount: effect.userData.nodes.dust.length,
        drawCount: effect.children.length,
        z: effect.position.z,
      },
    ]),
  );
}

export function cityDestructionGroundState(root) {
  if (!root?.userData?.nodes) return null;
  const { signRoot, guideway, car, facade, collapse } = root.userData.nodes;
  return {
    floorY: CITY_STREET_TOP_Y,
    billboardBottomY: cityRigidBottomY(signRoot),
    guidewayBottomY: cityRigidBottomY(guideway),
    vehicleBottomY: cityRigidBottomY(car),
    towerBottomY: cityBoxBottomY(facade.getObjectByName('city-tower-surviving-shell')),
    facadeFragmentBottoms: collapse.children.map(cityRigidBottomY),
  };
}

export function createCityHangingTrainObstacle() {
  const root = new T.Group();
  root.name = 'city-hanging-maglev-obstacle';
  root.userData.kind = 'city-hanging-train';
  root.userData.length = 55;
  root.userData.solids = [];
  root.userData.solidOn = false;
  root.userData.safeLane = 'right';

  const armor = steel(),
    windowMat = glass(),
    neon = glow('#51f6eb'),
    warning = glow('#ffca55');
  const tornGuideway = new T.Group();
  tornGuideway.name = 'city-broken-guideway';
  block(tornGuideway, armor, 'city-twisted-track-section', -11, 11, 0, 39, 3.6, 25);
  block(tornGuideway, neon, 'city-track-sparking-rail', -10, 13, 6, 34, 0.6, 2);
  block(tornGuideway, steel(), 'city-broken-rail-pylon', -29, 20, -11, 4.5, 32, 5);
  root.add(tornGuideway);

  const pivot = new T.Group();
  pivot.name = 'city-derailed-hanging-maglev';
  const train = new T.Group();
  train.name = 'city-maglev-damaged-carriages';
  for (const car of [-1, 1]) {
    const z = car * 18;
    block(train, armor, 'city-wreck-maglev-shell', 0, 0, z, 16, 7, 32);
    block(train, windowMat, 'city-wreck-maglev-windows', 0, 2.8, z, 14.3, 3, 29);
    block(train, neon, 'city-wreck-maglev-light-rail', 0, -2.4, z, 14.8, 0.8, 31);
    block(train, steel(), 'city-wreck-maglev-roof', 0, 4.1, z, 12.8, 0.65, 30);
    // Passenger doors and lower skirt make each carriage read as a vehicle,
    // while the levitation pods explain how it rides the elevated guideway.
    for (const flank of [-1, 1]) {
      block(train, armor, 'city-wreck-maglev-door-frame', flank * 8.12, -0.2, z, 0.42, 4.9, 5.2);
      block(train, neon, 'city-wreck-maglev-door-indicator', flank * 8.36, 0.1, z, 0.12, 2.8, 0.28);
      block(train, char(), 'city-wreck-maglev-underbody-skirt', flank * 6.9, -3.1, z, 1.2, 1.5, 27);
      for (let j = 0; j < 2; j++) {
        const pod = block(
          train,
          warning,
          'city-wreck-maglev-levitation-pod',
          flank * 6.4,
          -4.15,
          z - 9 + j * 18,
          2.4,
          1.1,
          5.8,
        );
        pod.rotation.z = flank * 0.08;
      }
      for (let j = 0; j < 4; j++) {
        block(
          train,
          warning,
          'city-wreck-maglev-broken-window',
          flank * 8.05,
          1.4,
          z - 10.5 + j * 7,
          0.4,
          2.7,
          0.4,
        );
      }
    }
    block(
      train,
      warning,
      'city-wreck-maglev-coupler',
      0,
      -0.2,
      z + (car > 0 ? -16.5 : 16.5),
      3.4,
      2.2,
      2.1,
    );
  }
  for (const z of [-36, 36]) {
    const nose = new T.Mesh(new T.ConeGeometry(7, 17, 5), armor);
    nose.name = 'city-wreck-maglev-pointed-nose';
    nose.rotation.x = z < 0 ? -Math.PI / 2 : Math.PI / 2;
    nose.position.z = z;
    nose.userData.visualOnly = true;
    train.add(nose);
  }
  pivot.add(train);
  root.add(pivot);

  // Emergency lamps are physically attached to the broken guideway.
  // No floating arrow, chevrons or phantom lane border. The open passage
  // itself is the visual route; the original hitboxes stay on the wreck.
  const hazardLights = new T.Group();
  hazardLights.name = 'city-train-attached-emergency-lights';
  for (const x of [-28, -17, -6, 5]) {
    block(hazardLights, warning, 'city-train-emergency-lamp', x, 12.9, 12.65, 1.6, 0.75, 0.4);
    const stripe = block(
      hazardLights,
      char(),
      'city-train-hazard-stripe',
      x,
      11,
      12.8,
      0.65,
      2.8,
      0.2,
    );
    stripe.rotation.z = -0.45;
  }
  tornGuideway.add(hazardLights);
  const sparks = new T.Group();
  sparks.name = 'city-train-torn-powerline-sparks';
  const sparkColor = glow('#ffc36b');
  for (let i = 0; i < 4; i++) {
    const spark = block(
      sparks,
      sparkColor,
      'city-train-electrical-discharge',
      -31 + i * 1.3,
      29 - i * 2.1,
      -9 + i * 3.5,
      0.4,
      3.8,
      0.35,
    );
    spark.rotation.z = i % 2 ? -0.4 : 0.5;
  }
  root.add(sparks);
  root.userData.nodes = { pivot, train, tornGuideway, hazardLights, sparks };
  animateCityHangingTrainObstacle(root, 14.2);
  return root;
}

export function animateCityHangingTrainObstacle(root, seconds) {
  if (!root?.userData?.nodes) return null;
  const state = cityDestructionAt(seconds);
  const { pivot, tornGuideway, hazardLights, sparks } = root.userData.nodes;
  pivot.position.set(-42, 34 - state.train * 8, 0);
  pivot.rotation.z = -state.train * 0.5;
  pivot.rotation.x = state.train * 0.16;
  pivot.children[0].position.x = 29;
  tornGuideway.rotation.z = -state.train * 0.22;
  tornGuideway.position.y = 18 * (1 - state.train);
  hazardLights.visible = seconds < 21.8;
  for (const lamp of hazardLights.children)
    if (lamp.name === 'city-train-emergency-lamp') lamp.visible = Math.sin(seconds * 7) > -0.45;
  sparks.visible = seconds >= 14.4 && seconds < 21.8;
  if (sparks.visible)
    for (let i = 0; i < sparks.children.length; i++)
      sparks.children[i].scale.y = 0.45 + Math.abs(Math.sin(seconds * 20 + i * 1.6)) * 1.4;
  if (state.trainSolid && !root.userData.solidOn) {
    // Visual carriage and torn support become the ACTUAL collision hull.
    // The right-most safe lane (x>=19) is never obstructed.
    root.userData.solids = [
      { center: new T.Vector3(-18, 12, 0), half: new T.Vector3(12, 9, 43) },
      { center: new T.Vector3(-10, 10, 0), half: new T.Vector3(17, 8, 13) },
    ];
    root.userData.solidOn = true;
  }
  return { ...state, collisionActive: root.userData.solidOn };
}
