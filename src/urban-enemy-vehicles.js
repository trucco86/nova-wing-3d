import * as T from 'three';
import { box, metal, glowMaterial } from './visuals.js';

const profiles = {
  motorcycle: {
    life: 8,
    hitY: 2.1,
    half: [2, 2.1, 4.5],
    muzzleX: 0.48,
    muzzleZ: 3.4,
    speed: 0.72,
    firstShot: 0.9,
    cooldown: 1.6,
    offsets: [0],
    sway: 1.8,
  },
  'armored-car': {
    life: 18,
    hitY: 2.7,
    half: [4.5, 2.7, 6.5],
    muzzleX: 1.25,
    muzzleZ: 5.2,
    speed: 0.85,
    firstShot: 1.25,
    cooldown: 2.4,
    offsets: [-3, 3],
    sway: 0.6,
  },
};

export function urbanVehicleProfile(kind) {
  return profiles[kind] ?? null;
}

export function urbanVehiclePose(kind, lane, age) {
  const p = urbanVehicleProfile(kind);
  const wave = Math.sin(age * (kind === 'motorcycle' ? 2.5 : 1.3));
  return { x: lane + p.sway * wave, bank: kind === 'motorcycle' ? -wave * 0.12 : 0 };
}

const templates = new Map();
const armor = metal('#5b6870', 0.8, 0.36);
const dark = metal('#17212a', 0.55, 0.48);
const glass = metal('#26535c', 0.65, 0.17);
const gun = metal('#9ca5a9', 0.85, 0.3);
const warning = glowMaterial('#ff6445', 1.8);
const wheelMesh = (radius, thickness, x, z) => {
  const wheel = new T.Mesh(new T.CylinderGeometry(radius, radius, thickness, 12), dark);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(x, radius, z);
  return wheel;
};

export function createUrbanEnemyVehicle(kind) {
  const p = urbanVehicleProfile(kind);
  if (!p) throw new RangeError('Unknown urban enemy vehicle');
  if (!templates.has(kind)) {
    const g = new T.Group();
    g.name = 'urban-enemy-' + kind;
    const turret = new T.Group();
    turret.name = 'turret';
    if (kind === 'motorcycle') {
      g.add(box(1.8, 1.4, 6.4, armor, 0, 1.7));
      for (const z of [-3.1, 3.1]) g.add(wheelMesh(1.15, 0.9, 0, z));
      g.add(box(1.5, 0.5, 2.4, dark, 0, 2.6, -1.1));
      g.add(box(1.65, 1.0, 1.5, glass, 0, 3.1, 0.8));
      g.add(box(2.5, 0.45, 1.1, armor, 0, 2.0, 2.2));
      turret.position.y = 2.65;
    } else {
      g.add(box(6.5, 2.2, 10.8, armor, 0, 2.05));
      for (const x of [-3.4, 3.4]) for (const z of [-3.5, 3.5]) g.add(wheelMesh(1.45, 1.4, x, z));
      const hood = box(6.0, 1.2, 3.5, armor, 0, 3.1, 3.1);
      hood.rotation.x = -0.14;
      g.add(hood, box(4.7, 1.75, 4.3, dark, 0, 3.6, -0.8));
      g.add(box(4.5, 1.05, 0.35, glass, 0, 3.8, 1.5));
      for (const side of [-1, 1]) {
        g.add(box(0.35, 1.9, 5.7, armor, side * 3.3, 2.35, 0));
        g.add(box(0.75, 0.55, 0.45, warning, side * 2.4, 2.7, 5.4));
      }
      turret.position.y = 4.6;
    }
    for (const side of [-1, 1]) {
      turret.add(box(0.7, 0.6, p.muzzleZ, gun, side * p.muzzleX, 0.2, p.muzzleZ / 2));
      turret.add(box(0.5, 0.3, 0.3, warning, side * p.muzzleX, 0.2, p.muzzleZ));
    }
    g.add(turret);
    templates.set(kind, g);
  }
  const model = templates.get(kind).clone(true);
  model.userData = { kind, turret: model.getObjectByName('turret') };
  return model;
}

// Existing role geometry and tactics remain intact; only size and collision
// dimensions vary coherently for the stage-one fighter formations.
export function urbanFighterSize(role) {
  return role === 'interceptor' ? 0.82 : role === 'bomber' ? 1.2 : 1;
}
