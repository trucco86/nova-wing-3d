import * as T from 'three';

// Grounded original civic silhouettes; one shared batch per repeated material.
// Collision is authored with the actual body geometry, not a bounding wall.
export const CITY_ROAD_OBSTACLE_KINDS = Object.freeze([
  'city-transit-wreck',
  'city-road-checkpoint',
]);
const unit = new T.BoxGeometry(1, 1, 1);
const tire = new T.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2);
const material = (color, metalness, roughness) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });
const coach = material('#b8b8a1', 0.45, 0.56);
const chassis = material('#252e31', 0.55, 0.76);
const glazing = material('#263d47', 0.65, 0.25);
const trim = material('#485f58', 0.6, 0.4);
const concrete = material('#9b9b88', 0.1, 0.89);
const warning = material('#bf8138', 0.28, 0.58);
const warm = new T.MeshBasicMaterial({ color: '#ffce83', toneMapped: false });
const tail = new T.MeshBasicMaterial({ color: '#d75940', toneMapped: false });

export function cityRoadObstacleAt(elapsed, variation) {
  // One obstruction on one side of the avenue, never a wall across traffic.
  const wave = Math.floor(elapsed / 8);
  return { kind: CITY_ROAD_OBSTACLE_KINDS[variation < 0.5 ? 0 : 1], x: wave % 2 ? -18 : 18 };
}

export function addCityRoadObstacle(group, solids, kind) {
  const dummy = new T.Object3D();
  const batches = new Map();
  function part(name, mat, x, y, z, w, h, d, geometry = unit, solid = false) {
    if (solid) {
      solids.push({ center: new T.Vector3(x, y, z), half: new T.Vector3(w / 2, h / 2, d / 2) });
    }
    if (!batches.has(name)) batches.set(name, { mat, geometry, matrices: [] });
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    batches.get(name).matrices.push(dummy.matrix.clone());
  }
  if (kind === 'city-transit-wreck') {
    group.name = 'city-disabled-municipal-coach';
    // Coach is tall enough to be an actual low-altitude hazard; wheels and
    // chassis touch the road and the silhouette remains recognizable head-on.
    part('coach-body', coach, 0, 0.5, 0, 10, 10, 28, unit, true);
    part('coach-chassis', chassis, 0, -5, 0, 8, 1, 24, unit, true);
    part('coach-roof-vent', trim, 0, 6.25, -3, 6, 1.5, 10, unit, true);
    for (const side of [-1, 1]) {
      for (const z of [-8.75, 8.75]) {
        part('coach-tires', chassis, side * 4.4, -5, z, 1.5, 2, 2, tire);
        part('coach-wheel-hubs', trim, side * 5.17, -5, z, 0.12, 0.95, 0.95, tire);
      }
      for (let i = 0; i < 5; i++)
        part('coach-side-windows', glazing, side * 5.04, 2.8, -10 + i * 4.8, 0.1, 3.5, 4.1);
      part('coach-transit-livery', trim, side * 5.05, -1.5, 0, 0.1, 1, 27);
      part('coach-headlamps', warm, side * 3.2, -2.75, 14.04, 1.5, 0.85, 0.1);
      part('coach-tail-lamps', tail, side * 3.8, -2.3, -14.04, 0.8, 1.7, 0.1);
    }
    part('coach-windshield', glazing, 0, 2.4, 14.05, 8.6, 4.3, 0.16);
    part('coach-rear-window', glazing, 0, 2.65, -14.05, 7.8, 3.7, 0.16);
    part('coach-front-destination-panel', trim, 0, 4.9, 14.06, 6.4, 0.65, 0.15);
    part('coach-front-bumper', chassis, 0, -3.75, 14, 9.6, 0.8, 0.35);
    // Amber route panel: small illuminated markers, not a large bloom source.
    for (const x of [-2, -1, 0, 1, 2])
      part('coach-route-markers', warm, x, 4.9, 14.15, 0.46, 0.28, 0.08);
  } else {
    group.name = 'city-emergency-roadworks';
    // Road maintenance barrier plus grounded service cabinet and signal post.
    // Only one lane is closed; the rest of the street remains clear.
    for (const side of [-1, 1]) {
      part('roadworks-footings', concrete, side * 5.5, -6.35, 0, 4, 1.3, 5, unit, true);
      part('roadworks-uprights', chassis, side * 5.5, -2.75, 0, 1.25, 5.9, 1.6, unit, true);
      part('roadworks-warning-beacons', warm, side * 5.5, 1.15, 0, 0.9, 0.9, 0.9);
    }
    part('roadworks-barrier', concrete, 0, -2.25, 0, 14, 3.8, 1.9, unit, true);
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++)
        part('roadworks-reflectors', warning, -5.6 + i * 2.8, -2.25, side * 0.97, 1.6, 2.5, 0.08);
    part('roadworks-service-cabinet', trim, -5.1, -2.25, -4.8, 4, 9.5, 5, unit, true);
    part('roadworks-control-panel', glazing, -5.1, 0.3, -2.28, 2.8, 3, 0.12);
    part('roadworks-service-beacon', warm, -5.1, 2.9, -4.8, 0.8, 0.8, 0.8);
  }
  for (const [name, { mat, geometry, matrices }] of batches) {
    const mesh = new T.InstancedMesh(geometry, mat, matrices.length);
    mesh.name = name;
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  }
}
