import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, metal, glowMaterial } from './visuals.js';
const templates = new Map();
export const evolutionVisualStage = (stage) => Math.min(18, Math.max(0, Math.floor(stage)));
export function createEvolution(stage) {
  stage = evolutionVisualStage(stage);
  if (!templates.has(stage)) {
    const g = new T.Group(),
      armor = metal('#b8d9e7', 0.8),
      dark = metal('#142d48'),
      light = glowMaterial(stage > 5 ? '#bd72ff' : '#52e8fa', 2);
    g.name = 'fighter-evolution-mk-' + (stage + 1);
    g.userData.visualOnlyHull = true;
    for (let n = 1; n <= stage; n++) {
      const tier = Math.ceil(n / 2);
      for (const side of [-1, 1]) {
        const x = side * (2.05 + tier * 0.49),
          z = 1.1 - (n % 2) * 1.6;
        if (n % 3 === 1) {
          const plate = box(1.05 + tier * 0.12, 0.45, 3.1, armor, x, 0.52 + tier * 0.09, z);
          plate.name = 'upgrade-armored-hardpoint-' + n + '-' + side;
          plate.rotation.z = side * 0.15;
          g.add(plate, box(0.23, 0.17, 2.65, light, x, 0.83 + tier * 0.09, z));
        } else if (n % 3 === 2) {
          const barrel = new T.Mesh(new T.CylinderGeometry(0.23, 0.36, 4.25, 8), dark);
          barrel.rotation.x = Math.PI / 2;
          barrel.name = 'upgrade-cannon-' + n + '-' + side;
          barrel.position.set(x, 0.58, -1.6);
          g.add(barrel, box(0.32, 0.23, 0.85, light, x, 0.91, -2.95));
        } else {
          const engine = new T.Mesh(new T.CylinderGeometry(0.32, 0.48, 2.6, 10), dark);
          engine.rotation.x = Math.PI / 2;
          engine.position.set(x, 0.2, 1.8);
          const jet = new T.Mesh(new T.ConeGeometry(0.28, 2.8, 8), light);
          jet.rotation.x = Math.PI / 2;
          jet.position.set(x, 0.2, 4.1);
          g.add(engine, jet);
        }
      }
    }
    templates.set(stage, g);
  }
  return templates.get(stage).clone(true);
}

// The flight loadout is static relative to the fighter. Bake its transforms
// once per visual stage, keeping the exact indexed triangles, normals, UVs
// and original material per batch. The hangar retains individually named parts.
export function createFlightEvolution(stage) {
  const source = createEvolution(stage);
  const flight = new T.Group();
  flight.name = source.name;
  flight.userData.visualOnlyHull = true;
  flight.userData.visualStage = evolutionVisualStage(stage);
  const buckets = new Map();
  for (const mesh of source.children) {
    mesh.updateMatrix();
    const parts = buckets.get(mesh.material) ?? [];
    parts.push(mesh.geometry.clone().applyMatrix4(mesh.matrix));
    buckets.set(mesh.material, parts);
  }
  for (const [material, parts] of buckets) {
    const geometry = mergeGeometries(parts, false);
    parts.forEach((part) => part.dispose());
    const mesh = new T.Mesh(geometry, material);
    mesh.name = 'flight-evolution-batch-' + flight.children.length;
    flight.add(mesh);
  }
  return flight;
}

// Each live batch owns its merged vertices; materials belong to the shared
// source templates and must survive restarts and hangar previews.
export function disposeFlightEvolution(flight) {
  flight?.traverse((mesh) => mesh.geometry?.dispose());
}
