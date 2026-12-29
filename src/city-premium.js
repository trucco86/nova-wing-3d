import * as T from 'three';
import {
  CITY_MAGLEV_ROUTE,
  cityMaglevRouteX,
  cityMaglevFullyInsideTerminal,
} from './city-maglev-route.js';

// City 2.5: premium, repeatable environment assets built without downloaded
// textures, collisions, network access or animation dependencies.
const darkMetal = (color, roughness = 0.37) =>
  new T.MeshStandardMaterial({ color, metalness: 0.79, roughness });
const illuminated = (color) => new T.MeshBasicMaterial({ color, toneMapped: false });
const unit = new T.BoxGeometry(1, 1, 1);
const railBody = darkMetal('#537e94', 0.28);
const railTrim = darkMetal('#8cbace', 0.19);
const cyan = illuminated('#4fe0ed');
const amber = illuminated('#ffbf78');

function addBlock(parent, material, x, y, z, w, h, d) {
  const m = new T.Mesh(unit, material);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}

function billboardTexture(brand, caption, color) {
  // Canvas text is generated at runtime and remains legible at several angles.
  // Node tests have no DOM, so use a valid 1-pixel GPU texture fallback.
  if (typeof document === 'undefined') {
    const t = new T.DataTexture(new Uint8Array([12, 38, 56, 255]), 1, 1);
    t.needsUpdate = true;
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = new T.DataTexture(new Uint8Array([12, 38, 56, 255]), 1, 1);
    fallback.needsUpdate = true;
    return fallback;
  }
  const backdrop = ctx.createLinearGradient(0, 0, 512, 768);
  backdrop.addColorStop(0, '#102f51');
  backdrop.addColorStop(0.58, '#20516c');
  backdrop.addColorStop(1, '#081b35');
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, 512, 768);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.strokeRect(17, 17, 478, 734);
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 9; i++) {
    ctx.strokeStyle = i % 2 ? '#ffffff' : color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, 110 + i * 67);
    ctx.lineTo(482, 74 + i * 63);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Stylised orbital emblem and bold headline; copy is intentionally fictional.
  ctx.strokeStyle = color;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(256, 277, 120, -0.8, 4.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(105, 295);
  ctx.lineTo(409, 242);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.shadowBlur = 18;
  ctx.shadowColor = color;
  ctx.fillStyle = '#e5f9ff';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(brand, 256, 505, 466);
  ctx.shadowBlur = 0;
  ctx.fillStyle = color;
  ctx.font = 'bold 27px sans-serif';
  ctx.fillText(caption, 256, 571, 460);
  ctx.fillStyle = '#e3f4fb';
  ctx.font = '20px sans-serif';
  ctx.fillText('CIDADE DAS MÁQUINAS', 256, 670, 448);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

// A tapered, faceted front is more legible from the chase camera than a boxy
// cuboid end. Two mirrored noses keep cloned west/east trains reversible.
function createAerodynamicNose(direction) {
  const rings = [
    { z: direction * 42.5, width: 6.2, floor: -2.7, roof: 3.4 },
    { z: direction * 48, width: 5.1, floor: -2.1, roof: 2.8 },
    { z: direction * 54, width: 2.3, floor: -1.0, roof: 1.25 },
  ];
  const positions = [];
  for (const ring of rings) {
    positions.push(
      -ring.width,
      ring.floor,
      ring.z,
      ring.width,
      ring.floor,
      ring.z,
      ring.width,
      ring.roof,
      ring.z,
      -ring.width,
      ring.roof,
      ring.z,
    );
  }
  const indices = [];
  for (let section = 0; section < rings.length - 1; section++) {
    const base = section * 4;
    for (let edge = 0; edge < 4; edge++) {
      const next = (edge + 1) % 4;
      indices.push(base + edge, base + next, base + 4 + next);
      indices.push(base + edge, base + 4 + next, base + 4 + edge);
    }
  }
  indices.push(0, 3, 2, 0, 2, 1, 8, 9, 10, 8, 10, 11);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const noseMaterial = railBody.clone();
  noseMaterial.side = T.DoubleSide;
  const nose = new T.Mesh(geometry, noseMaterial);
  nose.name =
    direction > 0 ? 'city-maglev-aerodynamic-nose-front' : 'city-maglev-aerodynamic-nose-rear';
  nose.userData.visualOnly = true;
  return nose;
}

export function createMaglevTrain(side) {
  const train = new T.Group();
  train.name = side < 0 ? 'city-maglev-west' : 'city-maglev-east';
  train.userData.role = 'maglev';
  train.userData.side = side;
  train.userData.highOnly = side < 0; // right-hand train is present in Medium.
  train.userData.visualOnly = true;
  const carriageShell = darkMetal('#b0c9d3', 0.24);
  const glass = darkMetal('#112e4b', 0.16);
  // City 2.6 performance: one GPU instanced batch per livery material.
  // Previous three-car trains spawned >80 standalone meshes each, multiplied
  // across the two scrolling city tiles. Keep every visible box and transform
  // while reducing the per-train box draw calls to at most seven.
  const batches = new Map();
  const transform = new T.Object3D();
  const addTrainBlock = (material, x, y, z, w, h, d, id = 'livery') => {
    const key = id === 'chassis' ? 'chassis' : material.uuid;
    if (!batches.has(key)) batches.set(key, { material, matrices: [], name: id });
    transform.position.set(x, y, z);
    transform.rotation.set(0, 0, 0);
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    batches.get(key).matrices.push(transform.matrix.clone());
  };
  for (let car = 0; car < 3; car++) {
    const center = (car - 1) * 29.5;
    addTrainBlock(carriageShell, 0, 0, center, 12.5, 5.8, 28.1);
    addTrainBlock(glass, 0, 2.1, center, 11.2, 2.3, 26.3);
    addTrainBlock(railTrim, 0, 3.55, center, 9.4, 0.85, 27.5);
    addTrainBlock(cyan, 0, -2.05, center, 11.5, 0.34, 26.8);
    // A continuous floating undercarriage and roof spine visually separate the
    // levitating train from its elevated guideway without adding any collider.
    addTrainBlock(railBody, 0, -3.35, center, 9.4, 0.9, 24.2, 'chassis');
    addTrainBlock(railTrim, 0, 3.95, center, 6.6, 0.45, 23.5);
    for (const flank of [-1, 1]) {
      addTrainBlock(glass, flank * 6.28, 0.5, center, 0.25, 2.9, 25.7);
      addTrainBlock(cyan, flank * 6.49, 2.15, center, 0.28, 0.3, 25.4);
      addTrainBlock(railTrim, flank * 6.43, -1.65, center, 0.38, 0.8, 23.9);
      addTrainBlock(amber, flank * 6.48, -2.65, center, 0.3, 0.22, 22.6);
      for (let pane = 0; pane < 4; pane++) {
        addTrainBlock(railTrim, flank * 6.56, 0.65, center - 9.8 + pane * 6.5, 0.4, 3.2, 0.54);
      }
    }
    if (car !== 2) addTrainBlock(railTrim, 0, -0.2, center + 14.4, 8, 3.3, 1.6);
  }
  // Sculpted taper, segmented sensor lights and directional marker geometry.
  // Front and rear are both modeled because the trains reverse their visual
  // approach between the two elevated lines during the scrolling stage.
  train.add(createAerodynamicNose(1), createAerodynamicNose(-1));
  // A real in-game advertisement on the three-car vehicle: positioned on the
  // inside face, toward the player, not the far/outward wall of the guideway.
  // Reuse the existing fictional ad generator rather than add network assets.
  const maglevAd = new T.Mesh(
    new T.PlaneGeometry(15, 5.8),
    new T.MeshBasicMaterial({
      map: billboardTexture('AERORAIL', 'EXPRESSO URBANO', '#58e9ff'),
      toneMapped: false,
      side: T.DoubleSide,
    }),
  );
  maglevAd.name = 'city-maglev-campaign-side-panel';
  maglevAd.userData.visualOnly = true;
  maglevAd.position.set(-side * 6.75, 0.5, 0);
  maglevAd.rotation.y = (-side * Math.PI) / 2;
  train.add(maglevAd);
  // Short inboard light strips keep the carriage readable during its early pass.
  for (const dz of [-30, 30]) {
    const marker = addBlock(train, cyan, -side * 6.8, 2.5, dz, 0.14, 0.8, 13);
    marker.name = 'city-maglev-advertising-lamp';
  }
  // Prominent lit front and rear. The right-hand train approaches the camera.
  for (const end of [-1, 1]) {
    addTrainBlock(cyan, -1.15, 0.55, end * 54.1, 1.2, 0.62, 0.3);
    addTrainBlock(cyan, 1.15, 0.55, end * 54.1, 1.2, 0.62, 0.3);
    addTrainBlock(railTrim, 0, -1.25, end * 53.1, 3.7, 0.32, 1.0);
    addTrainBlock(glass, 0, 0.7, end * 44, 9.5, 3.2, 0.8);
    addTrainBlock(end < 0 ? cyan : amber, 0, 2.65, end * 44.6, 9.3, 0.72, 0.35);
    addTrainBlock(cyan, 0, -1.7, end * 44.6, 9, 0.42, 0.4);
  }
  for (const [key, batch] of batches) {
    const mesh = new T.InstancedMesh(unit, batch.material, batch.matrices.length);
    mesh.name =
      key === 'chassis' ? 'city-maglev-levitation-chassis' : 'city-maglev-instanced-livery';
    mesh.userData.visualOnly = true;
    for (let i = 0; i < batch.matrices.length; i++) mesh.setMatrixAt(i, batch.matrices[i]);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    train.add(mesh);
  }
  train.userData.carriages = 3;
  train.userData.instancedBoxCount = Array.from(batches.values()).reduce(
    (sum, batch) => sum + batch.matrices.length,
    0,
  );
  train.position.set(side * 80, 36, side > 0 ? -225 : -700);
  return train;
}

export function createCityMaglevTrains() {
  const east = createMaglevTrain(1);
  east.userData.role = 'maglev-horizontal';
  east.userData.routeDirection = 1;
  east.userData.routePhase = 0;
  east.userData.routeAxis = 'x';
  east.position.set(
    CITY_MAGLEV_ROUTE.startX,
    CITY_MAGLEV_ROUTE.height,
    CITY_MAGLEV_ROUTE.eastTrackZ,
  );
  east.rotation.y = -Math.PI / 2;

  const west = createMaglevTrain(-1);
  west.userData.role = 'maglev-horizontal';
  west.userData.routeDirection = -1;
  west.userData.routePhase = 0;
  west.userData.routeAxis = 'x';
  west.position.set(CITY_MAGLEV_ROUTE.endX, CITY_MAGLEV_ROUTE.height, CITY_MAGLEV_ROUTE.westTrackZ);
  west.rotation.y = Math.PI / 2;
  for (const train of [east, west]) updateMaglevTerminalOcclusion(train);
  return [east, west];
}

function updateMaglevTerminalOcclusion(train) {
  const hidden = cityMaglevFullyInsideTerminal(train.position.x);
  if (train.userData.terminalHidden === hidden) return;
  train.userData.terminalHidden = hidden;
  // Keep train.visible solely owned by the graphics profile. The entire
  // composition is inside an opaque depot here, so skip its draw calls.
  for (const part of train.children) part.visible = !hidden;
}

export function animateCityMaglevTrains(urbanLife, travel) {
  if (!urbanLife || !Number.isFinite(travel)) return;
  const phase = urbanLife.userData.maglevPhase ?? 0;
  for (const train of urbanLife.children) {
    if (train.userData.role !== 'maglev-horizontal') continue;
    train.position.x = cityMaglevRouteX(
      travel,
      train.userData.routeDirection,
      phase + (train.userData.routePhase ?? 0),
    );
    updateMaglevTerminalOcclusion(train);
  }
}

/** The portal is the mouth of a real technical depot, not the end of a rail.
 * Its complete track, opaque cladding and piers are batched across both lanes. */
export function createMaglevTerminalInfrastructure() {
  const root = new T.Group();
  root.name = 'city-maglev-covered-terminals';
  root.userData.visualOnly = true;
  const shell = darkMetal('#45525a', 0.42);
  const materials = [shell, railTrim, amber];
  const batches = materials.map(() => []);
  const transform = new T.Object3D();
  function part(batch, kind, x, y, z, w, h, d) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    batches[batch].push({ kind, matrix: transform.matrix.clone() });
  }
  const inner = CITY_MAGLEV_ROUTE.trackHalfLength;
  const outer = CITY_MAGLEV_ROUTE.terminalOuterX;
  const width = outer - inner;
  const center = (inner + outer) / 2;
  for (const end of [-1, 1]) {
    for (const z of CITY_MAGLEV_ROUTE.lanes) {
      // Deck overlaps the existing segmented guideway by 0.4 units.
      part(1, 'deck', end * center, 59, z, width + 0.8, 1.4, 19.5);
      part(0, 'spine', end * center, 55.4, z, width + 0.8, 5.2, 7.2);
      part(0, 'roof', end * center, 75, z, width, 2, 23.8);
      for (const side of [-1, 1]) {
        part(0, 'wall', end * center, 67.6, z + side * 10.6, width, 14.5, 2.6);
        for (const x of [inner + 33, outer - 13]) {
          part(0, 'pier', end * x, 25.8, z + side * 9.5, 6, 65.6, 6);
        }
        for (const x of [inner + 1.3, inner + 45, inner + 90, outer - 2.5]) {
          part(1, 'rib', end * x, 67.6, z + side * 11.7, 2.5, 15, 1.5);
        }
        part(2, 'portal-light', end * (inner + 1.4), 70, z + side * 9.5, 0.5, 5.8, 0.5);
      }
      // Completely cover the turn-around point without obstructing the open mouth.
      part(0, 'rear', end * outer, 67.6, z, 2, 14.5, 23.8);
      part(1, 'portal-header', end * (inner + 1.3), 74.4, z, 2.6, 1.3, 23.8);
      part(2, 'portal-light', end * (inner + 1.4), 73.7, z, 0.5, 0.4, 18.5);
    }
  }
  for (const [index, batch] of batches.entries()) {
    const mesh = new T.InstancedMesh(unit, materials[index], batch.length);
    mesh.name = 'city-maglev-terminal-batch-' + index;
    mesh.userData.visualOnly = true;
    mesh.userData.parts = batch.map(({ kind }) => kind);
    for (const [i, { matrix }] of batch.entries()) mesh.setMatrixAt(i, matrix);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
  return root;
}

export function createCityPremiumInfrastructure() {
  const g = new T.Group();
  g.name = 'city-premium-infrastructure';
  const high = new T.Group();
  high.name = 'city-premium-high-details';
  high.visible = false;

  const roadPlates = new T.InstancedMesh(unit, darkMetal('#747a77', 0.42), 760);
  roadPlates.name = 'city-premium-road-plates';
  const roadGlow = new T.InstancedMesh(unit, illuminated('#ffffff'), 380);
  roadGlow.name = 'city-premium-road-lights';
  const trackSupports = new T.InstancedMesh(unit, railBody, 240);
  trackSupports.name = 'city-maglev-supports';
  const trackEdge = new T.InstancedMesh(unit, railTrim, 220);
  trackEdge.name = 'city-maglev-guideway-shell';
  const trackGlow = new T.InstancedMesh(unit, cyan, 220);
  trackGlow.name = 'city-maglev-guideway-lights';
  const roadFine = new T.InstancedMesh(unit, railTrim, 420);
  roadFine.name = 'city-premium-road-detail';
  const transform = new T.Object3D();
  const counts = { plates: 0, lights: 0, supports: 0, edges: 0, trackLight: 0, fine: 0 };
  function at(mesh, key, x, y, z, width, height, depth) {
    const n = counts[key]++;
    if (n >= mesh.instanceMatrix.count)
      throw new Error('Premium infrastructure exceeds GPU buffer');
    transform.position.set(x, y, z);
    transform.scale.set(width, height, depth);
    transform.updateMatrix();
    mesh.setMatrixAt(n, transform.matrix);
  }
  for (let segment = 0; segment < 95; segment++) {
    const z = -10 - segment * 20;
    for (let column = 0; column < 8; column++) {
      const x = (column - 3.5) * 9;
      at(roadPlates, 'plates', x, -6.88, z, 8.45, 0.13, 19.25);
      if ((column + segment) % 4 === 0) {
        const color = new T.Color(column % 3 === 0 ? '#757e7e' : '#5b6567');
        roadPlates.setColorAt(counts.plates - 1, color);
      } else roadPlates.setColorAt(counts.plates - 1, new T.Color('#626d6e'));
      if ((column === 1 || column === 6) && segment % 2 === 0) {
        at(roadFine, 'fine', x, -6.76, z + 4, 4.2, 0.1, 0.35);
      }
    }
    for (const x of [-28, -11, 11, 28]) {
      at(roadGlow, 'lights', x, -6.72, z, 0.45, 0.06, 17.4);
      roadGlow.setColorAt(
        counts.lights - 1,
        new T.Color(Math.abs(x) === 28 ? '#6bcabf' : segment % 3 === 0 ? '#f2ba70' : '#d3d9cb'),
      );
    }
  }

  // Two continuous horizontal guideways cross the city from portal to portal.
  // 52 segments per lane reach the relocated ±520 portals without a visible cutoff.
  // The paired tracks support opposing trains and extend beyond the camera view.
  for (const z of CITY_MAGLEV_ROUTE.lanes) {
    for (let segment = 0; segment < CITY_MAGLEV_ROUTE.trackSegments; segment++) {
      const x = -CITY_MAGLEV_ROUTE.trackHalfLength + 10 + segment * 20;
      at(trackEdge, 'edges', x, 59, z, 20.8, 1.4, 19.5);
      at(trackEdge, 'edges', x, 55.4, z, 20.8, 5.2, 7.2);
      at(trackGlow, 'trackLight', x, 60.05, z - 7.2, 20.6, 0.42, 0.7);
      at(trackGlow, 'trackLight', x, 60.05, z + 7.2, 20.6, 0.42, 0.7);
      if (segment % 2 === 0) at(roadFine, 'fine', x, 59.8, z, 12.2, 0.12, 0.55);
      if (segment > 0 && segment < 45 && segment % 3 === 0) {
        at(trackSupports, 'supports', x, 25, z - 12, 5.5, 68, 6.2);
        at(trackSupports, 'supports', x, 25, z + 12, 5.5, 68, 6.2);
        at(trackSupports, 'supports', x, 59, z, 7.2, 3.2, 32);
      }
    }
  }
  // Portal gantries anchor both ends; the route continues outside the camera
  // frustum so trains enter and leave through a real structure, not a cutoff.
  for (const end of [-1, 1]) {
    const x = end * CITY_MAGLEV_ROUTE.trackHalfLength;
    at(trackSupports, 'supports', x, 25, -320, 7, 68, 7);
    at(trackSupports, 'supports', x, 25, -410, 7, 68, 7);
    at(trackSupports, 'supports', x, 59, -365, 7, 3.2, 96);
    at(trackGlow, 'trackLight', x, 62.2, -365, 4.8, 0.55, 88);
  }
  trackEdge.userData.visualOnly = true;
  trackEdge.userData.orientation = 'horizontal';
  trackEdge.userData.lanes = [...CITY_MAGLEV_ROUTE.lanes];
  trackEdge.userData.terminalXs = [
    -CITY_MAGLEV_ROUTE.trackHalfLength,
    CITY_MAGLEV_ROUTE.trackHalfLength,
  ];
  trackGlow.userData.orientation = 'horizontal';
  trackSupports.userData.terminalCount = 2;
  g.add(createMaglevTerminalInfrastructure());
  for (const [mesh, key, parent] of [
    [roadPlates, 'plates', g],
    [roadGlow, 'lights', g],
    [trackSupports, 'supports', g],
    [trackEdge, 'edges', g],
    [trackGlow, 'trackLight', g],
    [roadFine, 'fine', high],
  ]) {
    mesh.count = counts[key];
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    parent.add(mesh);
  }

  // Screen faces the player along +Z. Large advertisements are legible without
  // inventing real-world brands, and remain on both visual quality presets.
  const ads = [
    ['AERORAIL', 'CONECTA CIDADES', '#58e9ff'],
    ['NOVA GRID', 'ENERGIA DO FUTURO', '#61ffca'],
    ['SKYPORT', 'NOVOS HORIZONTES', '#ffc46d'],
    ['ORBITAL', 'ALÉM DA TERRA', '#b58fff'],
    ['NOVA WING', 'CINCO PILOTOS', '#83ffe4'],
    ['HYPERLINK', 'A PRÓXIMA ERA', '#ff75c9'],
  ];
  const signs = new T.Group();
  signs.name = 'city-commercial-billboards';
  const frame = darkMetal('#476476', 0.3);
  const signStructure = { frame: [], trim: [] };
  const staticSignPart = (key, sign, xx, yy, zz, w, h, d) => {
    signStructure[key].push({
      x: sign.position.x + xx,
      y: sign.position.y + yy,
      z: sign.position.z + zz,
      w,
      h,
      d,
    });
  };
  for (let i = 0; i < ads.length; i++) {
    const side = i % 2 ? -1 : 1;
    const z = -140 - i * 295;
    const x = side * (108 + (i % 3) * 13);
    const sign = new T.Group();
    sign.name = 'city-billboard-' + ads[i][0].toLowerCase().replaceAll(' ', '-');
    const map = billboardTexture(...ads[i]);
    const screen = new T.Mesh(
      new T.PlaneGeometry(27, 43),
      new T.MeshBasicMaterial({ map, side: T.DoubleSide, toneMapped: false, color: '#ffffff' }),
    );
    screen.name = 'advertising-panel';
    sign.add(screen);
    // Independent beacon material permits subtle animated commercial lighting
    // without modifying shared city-wide neon materials.
    const beacon = addBlock(sign, illuminated(ads[i][2]), 0, 24, 0.8, 31, 0.95, 1.2);
    beacon.name = 'city-billboard-beacon';
    sign.position.set(x, 48 + (i % 3) * 14, z);
    // Brand textures and the six independently pulsing beacons remain
    // separate. Shared static steel frame and two neon trims join batches.
    staticSignPart('frame', sign, 0, 0, -0.8, 30, 46, 1.6);
    staticSignPart('trim', sign, 0, 24, -0.2, 31, 0.6, 1.2);
    staticSignPart('trim', sign, 0, -24, -0.2, 31, 0.6, 1.2);
    signs.add(sign);
  }
  g.add(signs);
  const frameTransform = new T.Object3D();
  for (const [key, material] of [
    ['frame', frame],
    ['trim', cyan],
  ]) {
    const parts = signStructure[key];
    const batch = new T.InstancedMesh(unit, material, parts.length);
    batch.name = 'city-commercial-billboard-batched-' + key;
    batch.userData.visualOnly = true;
    batch.castShadow = false;
    batch.receiveShadow = false;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      frameTransform.position.set(p.x, p.y, p.z);
      frameTransform.rotation.set(0, 0, 0);
      frameTransform.scale.set(p.w, p.h, p.d);
      frameTransform.updateMatrix();
      batch.setMatrixAt(i, frameTransform.matrix);
    }
    batch.instanceMatrix.needsUpdate = true;
    batch.computeBoundingSphere();
    g.add(batch);
  }
  g.userData.billboardStructure = { draws: 2, metalParts: 6, neonParts: 12 };
  // Camera-facing terminal campaign beside the first playable maglev station.
  // Station canopy starts outside x=80; put advertising at x>90 to keep the
  // train and flight corridor clear and avoid blocking the camera sightline.
  const terminalAd = new T.Mesh(
    new T.PlaneGeometry(28, 13),
    new T.MeshBasicMaterial({
      map: billboardTexture('AERORAIL', 'TREM EXPRESSO', '#5ff4ff'),
      toneMapped: false,
      side: T.DoubleSide,
    }),
  );
  terminalAd.name = 'city-maglev-terminal-advertisement';
  terminalAd.position.set(100, 55, -215);
  terminalAd.userData.visualOnly = true;
  g.add(terminalAd);
  high.add(new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.5), illuminated('#39bfd4'))); // tiny premium marker to keep high-only subgraph nonempty
  g.add(high);
  return g;
}

// Uses accumulated travel rather than wall-clock time so Pause freezes the
// lighting just as it freezes train motion. Both cloned city tiles share the
// same materials, so compute the same phase for each tile.
// Both city road tiles are clones; WeakMap prevents the far tile borrowing
// beacon objects from its near twin and avoids lookups/new colors per frame.
const billboardAnimationCache = new WeakMap();
const billboardColors = ['#58e9ff', '#61ffca', '#ffc46d', '#b58fff', '#83ffe4', '#ff75c9'].map(
  (color) => new T.Color(color),
);
export function animateCityBillboards(cityTile, travel) {
  if (!cityTile || !Number.isFinite(travel)) return;
  let beacons = billboardAnimationCache.get(cityTile);
  if (!beacons) {
    const ads = cityTile.getObjectByName('city-commercial-billboards');
    if (!ads) return;
    beacons = ads.children.map((ad) => ad.getObjectByName('city-billboard-beacon'));
    billboardAnimationCache.set(cityTile, beacons);
  }
  for (let i = 0; i < beacons.length; i++) {
    const beacon = beacons[i];
    if (!beacon) continue;
    const intensity = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(travel * 0.012 + i * 1.9));
    // Same exact color and luminous pulse. No scene traversal, array or
    // THREE.Color allocation in the active animation loop.
    beacon.material.color.copy(billboardColors[i]).multiplyScalar(intensity);
  }
}
