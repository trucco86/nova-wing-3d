import * as T from 'three';
import { box, metal, glowMaterial } from './visuals.js';
import { specialistFighterProfile } from './enemy-roles.js';

const templates = new Map();
const skin = metal('#59636c', 0.8, 0.34);
const dark = metal('#18232b', 0.75, 0.4);
const bronze = metal('#8f5034', 0.75, 0.38);
const glass = metal('#326272', 0.58, 0.14);
const warning = glowMaterial('#ff8254', 2.0);
const exhaust = glowMaterial('#5ad5ed', 1.6);
const nozzle = (r, x, z) => {
  const mesh = new T.Mesh(new T.CylinderGeometry(r * 0.8, r, 1.2, 10), dark);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, 0, z);
  return mesh;
};

export function createSpecialistFighter(role) {
  const profile = specialistFighterProfile(role);
  if (!profile) throw new RangeError('Unknown specialist fighter');
  if (!templates.has(role)) {
    const g = new T.Group();
    g.name = 'enemy-airborne-' + role;
    if (role === 'scout') {
      const shell = new T.Mesh(new T.IcosahedronGeometry(2.4, 1), skin);
      shell.scale.set(0.85, 0.45, 1.22);
      shell.position.z = -0.4;
      g.add(shell, box(1.05, 0.5, 0.6, warning, 0, 0.3, -3));
      for (const s of [-1, 1]) {
        const wing = box(2.6, 0.3, 2.9, bronze, s * 1.55, 0, 0.3);
        wing.rotation.y = -s * 0.48;
        g.add(wing, nozzle(0.65, s * 1.4, 2.2));
        g.add(box(0.9, 0.55, 0.3, exhaust, s * 1.4, 0, 2.85));
      }
    } else {
      const hull = box(8.8, 3.5, 9.6, skin, 0, 0, 0.1);
      g.add(hull, box(5.5, 1.3, 4.4, dark, 0, 1.85, -0.5));
      g.add(box(4.5, 0.7, 0.4, glass, 0, 2.2, -2.85));
      for (const s of [-1, 1]) {
        const cheek = box(3.4, 2.25, 7.2, bronze, s * 6.1, 0, 0.3);
        cheek.rotation.y = s * 0.13;
        g.add(cheek, box(3.6, 0.65, 5.0, dark, s * 5.9, 1.1, 0.7));
        g.add(box(2.0, 0.4, 2.7, skin, s * 6.1, 1.55, 0.55));
        g.add(nozzle(1.2, s * 5.9, 3.6));
        g.add(box(1.8, 0.8, 0.3, exhaust, s * 5.9, 0, 4.3));
      }
      g.add(nozzle(1.0, 0, 4.9), box(1.7, 0.9, 0.3, exhaust, 0, 0, 5.6));
    }
    // Matching physical emitter geometry is placed at the exact sockets
    // consumed by the runtime (forward is -Z before turning toward the pilot).
    for (const s of [-1, 1]) {
      g.add(
        box(
          role === 'scout' ? 0.42 : 0.95,
          0.55,
          2.1,
          dark,
          s * profile.muzzleX,
          profile.muzzleY,
          profile.muzzleZ + 1.05,
        ),
      );
      g.add(
        box(0.35, 0.28, 0.2, warning, s * profile.muzzleX, profile.muzzleY, profile.muzzleZ + 0.08),
      );
    }
    templates.set(role, g);
  }
  return templates.get(role).clone(true);
}
