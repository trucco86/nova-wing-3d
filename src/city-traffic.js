import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CITY_TILE_LENGTH } from './city-tile-scroll.js';

// Non-combat traffic for City 2.7. All details are batched on the GPU.
// Positions are reproducible from travelled distance so Pause never drifts.
const cube = new T.BoxGeometry(1, 1, 1);
// Shared faceted hood and cockpit replacing the squared vehicle silhouette.
// Local +Z is the rear; the leading -Z end narrows down toward the road.
function aerodynamicWedge(frontHeight = 0.15, backHeight = 0.45) {
  const v = [
    [-0.34, -0.44, -0.5],
    [0.34, -0.44, -0.5],
    [-0.34, frontHeight, -0.5],
    [0.34, frontHeight, -0.5],
    [-0.5, -0.44, 0.5],
    [0.5, -0.44, 0.5],
    [-0.5, backHeight, 0.5],
    [0.5, backHeight, 0.5],
  ].flat();
  const indices = [
    0,
    1,
    3,
    0,
    3,
    2, // nose
    4,
    6,
    7,
    4,
    7,
    5, // stern
    2,
    3,
    7,
    2,
    7,
    6, // beveled top
    0,
    4,
    5,
    0,
    5,
    1, // underside
    0,
    2,
    6,
    0,
    6,
    4, // port
    1,
    5,
    7,
    1,
    7,
    3, // starboard
  ];
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
const aerodynamicHull = aerodynamicWedge(0.1, 0.46);
const panoramicGlass = aerodynamicWedge(0.08, 0.45);
const materials = {
  hull: new T.MeshStandardMaterial({ color: '#c7c7c1', metalness: 0.68, roughness: 0.32 }),
  prow: new T.MeshPhysicalMaterial({
    color: '#adc6d2',
    metalness: 0.8,
    roughness: 0.23,
    clearcoat: 0.65,
  }),
  taxi: new T.MeshStandardMaterial({ color: '#b9c2d1', metalness: 0.75, roughness: 0.26 }),
  escape: new T.MeshStandardMaterial({ color: '#6d86a4', metalness: 0.8, roughness: 0.28 }),
  glazing: new T.MeshStandardMaterial({ color: '#214c65', metalness: 0.43, roughness: 0.1 }),
  cyan: new T.MeshBasicMaterial({ color: '#77efff', toneMapped: false }),
  underbody: new T.MeshStandardMaterial({ color: '#303738', metalness: 0.42, roughness: 0.7 }),
  headlamp: new T.MeshBasicMaterial({ color: '#ffe1ad', toneMapped: false }),
  orange: new T.MeshBasicMaterial({ color: '#ffae6f', toneMapped: false }),
  red: new T.MeshBasicMaterial({ color: '#ff6481', toneMapped: false }),
};
const PROFILES = Object.freeze([
  {
    role: 'road',
    count: 12,
    medium: 8,
    parts: [
      ['hull', 0, 0, 0, 5.8, 2.1, 11.6],
      ['prow', 0, 0.15, -5.5, 5.2, 2.0, 3.8],
      ['glazing', 0, 1.25, -0.5, 4.4, 1.1, 5.9],
      ['underbody', 0, -1.1, 0, 5.5, 0.3, 9.6],
      ['headlamp', 0, -0.22, -7.35, 3.1, 0.24, 0.16],
      ['red', 0, 0.1, 5.95, 4.2, 0.52, 0.3],
    ],
  },
  {
    // Urban ground buses share the street with compact cars. One merged
    // coloured geometry per vehicle means only one additional GPU batch.
    role: 'bus',
    count: 4,
    medium: 2,
    parts: [],
  },
  {
    role: 'flycar',
    count: 13,
    medium: 7,
    parts: [
      ['taxi', 0, 0, 0, 7, 2.5, 14],
      ['prow', 0, 0.15, -6.5, 6.1, 2.0, 5.4],
      ['glazing', 0, 1.4, -1.7, 5.4, 1.1, 7.3],
      ['taxi', 0, -0.25, 1.2, 15, 0.65, 3.2],
      ['cyan', 0, -1.55, -2, 5.6, 0.4, 8],
    ],
  },
  {
    role: 'escape',
    count: 6,
    medium: 3,
    parts: [
      ['escape', 0, 0, 0, 8.5, 3.9, 24],
      ['prow', 0, 0.35, -11.6, 7.3, 3.2, 8.1],
      ['glazing', 0, 2.3, -5.5, 5.4, 1.6, 7],
      ['escape', 0, -0.6, 2.0, 21, 0.85, 8.5],
      ['cyan', 0, 0.8, -10.7, 4.9, 0.5, 1.7],
      ['orange', -3.1, -0.35, 12.3, 2.1, 1.15, 3.6],
      ['orange', 3.1, -0.35, 12.3, 2.1, 1.15, 3.6],
    ],
  },
]);
// A complete coloured detail shell merges into one indexed mesh per vehicle
// class, instead of adding ~20 draw calls per car. Geometry includes wheels,
// skirting, recessed grilles, beacon lamps, thrusters and tiny service panels.
function vehicleDetailGeometry(role) {
  const parts = [];
  const paint = (color) => new T.Color(color);
  function add(geometry, color, x, y, z, sx = 1, sy = 1, sz = 1, rotX = 0, rotZ = 0) {
    const mesh = new T.Mesh(geometry);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rotX, 0, rotZ);
    mesh.scale.set(sx, sy, sz);
    mesh.updateMatrix();
    const copy = geometry.clone();
    copy.applyMatrix4(mesh.matrix);
    const c = paint(color);
    const v = [];
    for (let i = 0; i < copy.attributes.position.count; i++) v.push(c.r, c.g, c.b);
    copy.setAttribute('color', new T.Float32BufferAttribute(v, 3));
    parts.push(copy);
  }
  const wheel = new T.CylinderGeometry(1, 1, 0.7, 10);
  const pipe = new T.CylinderGeometry(0.38, 0.38, 1, 10);
  const bar = new T.BoxGeometry(1, 1, 1);
  if (role === 'bus') {
    // A full-size 27 m articulated-looking municipal bus: high passenger
    // glazing, wheel housings, roof HVAC, double doors and route lighting.
    // All body details are merged into one indexed, vertex-colour draw batch.
    add(bar, '#aebdc4', 0, 0.9, 0, 8.2, 6.8, 27);
    add(bar, '#263f4d', 0, 3.4, -0.4, 8.26, 2.25, 24.5);
    add(bar, '#7c929c', 0, 4.5, 0, 7.1, 0.24, 22.5);
    add(bar, '#7a919b', 0, 4.9, 5.2, 4.8, 0.62, 5.2);
    add(bar, '#213845', 0, 2.8, -13.55, 7.1, 3.9, 0.15);
    add(bar, '#f6d18e', 0, 5.1, -13.64, 5.8, 0.82, 0.16);
    for (const side of [-1, 1]) {
      add(bar, '#263f4d', side * 4.15, 3.1, -0.4, 0.15, 2.25, 24.3);
      add(bar, '#8bc5d1', side * 4.28, 0.25, 0, 0.17, 0.27, 24.8);
      add(bar, '#e0e7e7', side * 4.28, 1.5, 0, 0.17, 0.16, 24.8);
      for (const z of [-9.5, 0.1, 9.1]) {
        add(wheel, '#182f3d', side * 4.1, -3.0, z, 1.55, 1.55, 1.55, 0, Math.PI / 2);
        add(wheel, '#9fbdc5', side * 4.48, -3.0, z, 0.8, 0.8, 0.8, 0, Math.PI / 2);
      }
      for (const z of [-8, -2, 4, 10]) add(bar, '#bacbd1', side * 4.31, 3.1, z, 0.19, 2.45, 0.2);
      add(bar, '#b1dce0', side * 4.32, 2.75, -5.1, 0.21, 1.8, 0.22);
    }
    for (const x of [-2.65, 2.65]) {
      add(bar, '#fce5bc', x, 0.1, -13.67, 1.1, 0.72, 0.18);
      add(bar, '#ec816a', x, 0.25, 13.67, 1.3, 0.75, 0.2);
    }
  } else if (role === 'road') {
    for (const side of [-1, 1]) {
      for (const z of [-3.55, 3.5]) {
        add(wheel, '#182e42', side * 2.87, -0.64, z, 1, 1, 1, 0, Math.PI / 2);
        add(wheel, '#87908d', side * 3.24, -0.64, z, 0.49, 0.53, 0.49, 0, Math.PI / 2);
      }
      add(bar, '#708a9f', side * 2.67, -0.27, 0, 0.24, 0.34, 7.9);
      add(bar, '#49bbd4', side * 2.88, 0.05, -2.6, 0.09, 0.11, 1.75);
      add(bar, '#b1cbd7', side * 2.53, 0.36, -4.7, 0.32, 0.18, 1.3);
      add(bar, '#1b3449', side * 2.61, 0.82, 0.85, 0.12, 0.72, 0.09);
    }
    for (const side of [-1, 1]) add(bar, '#fce1b4', side * 1.3, -0.04, -7.4, 0.65, 0.34, 0.16);
    add(bar, '#4e7184', 0, 1.86, 1.7, 4.0, 0.1, 0.13);
  } else if (role === 'flycar') {
    for (const side of [-1, 1]) {
      for (const z of [-3.9, 3.7]) {
        add(pipe, '#27475d', side * 6.3, -0.42, z, 1.4, 0.7, 1.4, Math.PI / 2);
        add(pipe, '#91f7ff', side * 6.3, -0.35, z + 0.8, 0.68, 0.23, 0.68, Math.PI / 2);
      }
      add(bar, '#a5bacb', side * 5.1, -0.1, 1.0, 0.4, 0.16, 7.3);
      add(bar, '#2ed4ea', side * 3.23, 0.62, -5.9, 0.15, 0.16, 3.1);
      add(bar, '#182d45', side * 2.58, 1.97, -0.75, 0.17, 0.22, 5.0);
    }
    add(bar, '#9bc3d6', 0, 2.08, 0.65, 3.0, 0.13, 0.23);
    // Reuse the merged surface shell for the rear navigation lamp, freeing
    // one former independent batch to accommodate the new bus fleet.
    add(bar, '#ffae6f', 0, -0.05, 7.25, 4, 0.6, 0.5);
  } else {
    for (const side of [-1, 1]) {
      add(pipe, '#16334b', side * 3.15, -0.6, 11.9, 1.7, 1.4, 1.7, Math.PI / 2);
      add(pipe, '#f4b884', side * 3.15, -0.6, 13.0, 0.86, 0.2, 0.86, Math.PI / 2);
      add(bar, '#a8c7d6', side * 5.83, -0.17, 1.5, 0.42, 0.4, 7.5);
      add(bar, '#65dfe9', side * 4.3, 1.22, -8.2, 0.2, 0.12, 3.5);
      add(bar, '#2a4158', side * 2.4, 3.42, -3.5, 0.25, 0.26, 5.6);
    }
    add(bar, '#7f9ba8', 0, 4.14, 1.5, 1.7, 0.2, 7.0);
  }
  const merged = mergeGeometries(parts, false);
  if (!merged) throw new Error('traffic mesh detail merge failed: ' + role);
  for (const part of parts) part.dispose();
  merged.computeBoundingSphere();
  return merged;
}
const detailMaterial = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.35,
  metalness: 0.52,
  side: T.DoubleSide,
});
const detailGeometry = new Map();
const groundHeight = new Map();
// Neutral paint variations distinguish civic fleets without additional materials
// or draw calls. Matching paint on the hood and body, warm forward lamps.
const roadPaint = ['#b4bab9', '#9e8876', '#647c77', '#8a9295', '#b4a58e', '#747b6e'].map(
  (color) => new T.Color(color),
);
const taxiPaint = ['#d5c3a2', '#a6b7bb', '#c5c9bd', '#b2a686'].map((color) => new T.Color(color));
const roadLanes = [6.5, 29.1];
const busLane = 38.7;
const positiveModulo = (value, period) => ((value % period) + period) % period;

const template = new T.Object3D();
const root = new T.Object3D();
const tempMatrix = new T.Matrix4();

// Scratch values are overwritten per vehicle; no transient object is
// allocated for every instanced car, bus or rescue ship on each render tick.
const trafficPose = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
const trafficGroups = new WeakMap();
function groupsFor(traffic) {
  let groups = trafficGroups.get(traffic);
  if (groups) return groups;
  groups = PROFILES.map((profile) => {
    const group = traffic.getObjectByName('city-traffic-' + profile.role);
    if (!group) return null;
    // Each rigid part uses a fixed local transform. Build it once instead
    // of re-composing that same matrix for every car at every frame.
    const meshes = group.children.map((mesh) => {
      let partMatrix = null;
      const part = mesh.userData.part;
      if (!mesh.userData.composite) {
        template.position.set(part[0], part[1], part[2]);
        template.rotation.set(0, 0, 0);
        template.scale.set(part[3], part[4], part[5]);
        template.updateMatrix();
        partMatrix = template.matrix.clone();
      }
      return { mesh, partMatrix };
    });
    return { group, profile, meshes };
  });
  trafficGroups.set(traffic, groups);
  return groups;
}
function positionFor(role, i, travel, phase, out) {
  const side = i % 2 ? 1 : -1;
  if (role === 'road' || role === 'bus') {
    const bus = role === 'bus';
    const lane = bus ? 0 : Math.floor((i % 4) / 2);
    const slot = bus ? Math.floor(i / 2) : Math.floor(i / 4);
    const perLane = bus ? 2 : 3;
    const speed = bus ? 0.19 : lane ? 0.29 : 0.39;
    const headway = CITY_TILE_LENGTH / perLane;
    // One direction and speed per lane; adjacent copies have the same
    // terrestrial phase so the next tile receives vehicles at its boundary.
    const offset = (bus ? 145 : 60 + lane * 180) + (side > 0 ? 0 : 235);
    const step = positiveModulo(offset + slot * headway + side * travel * speed, CITY_TILE_LENGTH);
    out.x = side * (bus ? busLane : roadLanes[lane]);
    out.y = groundHeight.get(role);
    out.z = -step;
    out.rx = 0;
    out.ry = side > 0 ? 0 : Math.PI;
    out.rz = 0;
  } else if (role === 'flycar') {
    const phaseValue = (i * 251 + phase + travel * (0.34 + i * 0.027)) % 1820;
    const bank = Math.sin(travel * 0.01 + i * 1.9) * 0.09;
    // Aerial taxis remain within their original, clear service corridor.
    out.x = side * (87 + (i % 3) * 9 + 3 * Math.sin(travel * 0.008 + i));
    out.y = 73 + (i % 5) * 15 + Math.sin(travel * 0.018 + i) * 3;
    out.z = -75 - phaseValue;
    out.rx = -0.055;
    out.ry = side * 0.17;
    out.rz = bank;
  } else {
    const climb = ((i * 343 + phase + travel * (0.2 + i * 0.018)) % 1800) / 1800;
    out.x = side * (66 + (i % 3) * 23 + climb * 60);
    out.y = 50 + climb * 380;
    out.z = -170 - i * 223 - climb * 110;
    out.rx = -0.12 - climb * 0.52;
    out.ry = side * 0.08;
    out.rz = side * (-0.05 - climb * 0.11);
  }
}

export function createCityTraffic() {
  const traffic = new T.Group();
  traffic.name = 'city-active-traffic';
  traffic.userData.visualOnly = true;
  traffic.userData.trafficPhase = 0;
  traffic.userData.quality = 'medium';
  traffic.userData.roleCounts = Object.fromEntries(PROFILES.map((p) => [p.role, p.count]));
  for (const p of PROFILES) {
    const group = new T.Group();
    group.name = 'city-traffic-' + p.role;
    group.userData.visualOnly = true;
    group.userData.role = p.role;
    group.userData.mediumCount = p.medium;
    group.userData.totalCount = p.count;
    for (const [materialName, ...parameters] of p.parts) {
      const geometry =
        materialName === 'prow'
          ? aerodynamicHull
          : materialName === 'glazing'
            ? panoramicGlass
            : cube;
      const mesh = new T.InstancedMesh(geometry, materials[materialName], p.count);
      mesh.name = 'city-traffic-' + p.role + '-' + materialName;
      mesh.frustumCulled = false; // Vehicles move independently within each tile.
      mesh.userData.visualOnly = true;
      mesh.userData.part = parameters;
      if (
        (p.role === 'road' && ['hull', 'prow'].includes(materialName)) ||
        (p.role === 'flycar' && ['taxi', 'prow'].includes(materialName))
      ) {
        const colors = p.role === 'road' ? roadPaint : taxiPaint;
        for (let i = 0; i < p.count; i++) mesh.setColorAt(i, colors[i % colors.length]);
        mesh.instanceColor.needsUpdate = true;
      }
      mesh.count = p.medium;
      group.add(mesh);
    }
    if (!detailGeometry.has(p.role)) {
      const geometry = vehicleDetailGeometry(p.role);
      detailGeometry.set(p.role, geometry);
      if (p.role === 'road' || p.role === 'bus') {
        geometry.computeBoundingBox();
        // Tires are the lowest part of each vehicle; use its actual mesh
        // extent to align them against the same road surface as the world.
        groundHeight.set(p.role, -7 - geometry.boundingBox.min.y);
      }
    }
    const detailed = new T.InstancedMesh(detailGeometry.get(p.role), detailMaterial, p.count);
    detailed.name = 'city-traffic-' + p.role + '-merged-detail';
    detailed.userData.visualOnly = true;
    detailed.userData.composite = true;
    detailed.frustumCulled = false;
    detailed.count = p.medium;
    group.add(detailed);
    traffic.add(group);
  }
  animateCityTraffic(traffic, 0);
  return traffic;
}

export function setCityTrafficQuality(traffic, quality) {
  if (!traffic) return;
  const high = quality === 'high';
  const before = traffic.userData.quality;
  traffic.userData.quality = high ? 'high' : 'medium';
  for (const item of groupsFor(traffic)) {
    if (!item) continue;
    const count = high ? item.group.userData.totalCount : item.group.userData.mediumCount;
    for (const { mesh } of item.meshes) mesh.count = count;
  }
  // When enabling High, initialize the previously hidden transforms before
  // a frame is drawn. Medium never uploads invisible High-only instances.
  if (high && before !== 'high') animateCityTraffic(traffic, traffic.userData.lastTravel ?? 0);
}

export function animateCityTraffic(traffic, travel) {
  if (!traffic || !Number.isFinite(travel)) return;
  const phase = traffic.userData.trafficPhase || 0;
  traffic.userData.lastTravel = travel;
  for (const item of groupsFor(traffic)) {
    if (!item) continue;
    const { profile, meshes } = item;
    // Only visible instances cost transform work. All parts in a vehicle
    // group are quality-gated together by setCityTrafficQuality.
    const count = meshes[0]?.mesh.count ?? 0;
    for (let i = 0; i < count; i++) {
      positionFor(profile.role, i, travel, phase, trafficPose);
      root.position.set(trafficPose.x, trafficPose.y, trafficPose.z);
      root.rotation.set(trafficPose.rx, trafficPose.ry, trafficPose.rz);
      root.scale.setScalar(1);
      root.updateMatrix();
      for (const { mesh, partMatrix } of meshes) {
        if (partMatrix) {
          tempMatrix.multiplyMatrices(root.matrix, partMatrix);
          mesh.setMatrixAt(i, tempMatrix);
        } else {
          mesh.setMatrixAt(i, root.matrix);
        }
      }
    }
    if (count) for (const { mesh } of meshes) mesh.instanceMatrix.needsUpdate = true;
  }
}
