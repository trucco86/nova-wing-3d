import * as T from 'three';
import { createAsteroidCourse } from './asteroid-course.js';

// Web sector 3: a light-weight, GPU-instanced corridor rather than hundreds of draw calls.
// The central tunnel stays free for aiming, enemies and cockpit/chase cameras.
const CENTER_Y = 10;
const PILOT_RADIUS = 27;
const SHOT_RADIUS = 37;
const RING_COUNT = 8;
const RING_GAP = 110;
const THROAT_DEPTH = 140;
const ENTRANCE_CLEAR_Z = 230;

export function constrainCavernPosition(position, radius = PILOT_RADIUS) {
  const dy = position.y - CENTER_Y;
  const distance = Math.hypot(position.x, dy);
  if (distance <= radius) return { collided: false, x: position.x, y: position.y };
  const scale = radius / distance;
  return { collided: true, x: position.x * scale, y: CENTER_Y + dy * scale };
}

export function crossesCavernWall(from, to, radius = SHOT_RADIUS) {
  if (from.z > 60 && to.z > 60) return false;
  const outside = (p) => Math.hypot(p.x, p.y - CENTER_Y) >= radius;
  if (outside(from) || outside(to)) return true;
  // Swept segment is linear; radial distance has its maximum at an endpoint.
  return false;
}

// Geometry and mineral colour are generated once, then shared by entrance and
// every cavern section. Variation is per-vertex, not another shader pass or mesh.
export function createAsteroidRockGeometry() {
  const rock = new T.IcosahedronGeometry(1, 1);
  const vertices = rock.getAttribute('position');
  const colors = new Float32Array(vertices.count * 3);
  const warm = new T.Color('#f5d9c2');
  const cool = new T.Color('#c5d9ed');
  const tint = new T.Color();
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    // Faceted fracture at existing vertex density; no new triangles.
    const fracture = 1 + 0.065 * Math.sin(x * 12.7 + z * 8.1) * Math.cos(y * 9.3);
    vertices.setXYZ(i, x * fracture, y * fracture, z * fracture);
    const strata = 0.5 + 0.5 * Math.sin(y * 7.3 + x * 3.2 + z * 2.1);
    tint.copy(cool).lerp(warm, strata * 0.57);
    const mineral = 0.88 + 0.12 * Math.sin(x * 17.1 + y * 8.7 + z * 4.3);
    colors[i * 3] = tint.r * mineral;
    colors[i * 3 + 1] = tint.g * mineral;
    colors[i * 3 + 2] = tint.b * mineral;
  }
  vertices.needsUpdate = true;
  rock.setAttribute('color', new T.BufferAttribute(colors, 3));
  rock.computeVertexNormals();
  rock.computeBoundingSphere();
  return rock;
}

// Repeated, deterministic contacts between two background rocks. At impact,
// their centers are exactly two radii apart; they rebound rather than overlap.
export function asteroidImpactPose(seconds) {
  const cycle = Math.floor(Math.max(0, seconds) / 6);
  const local = Math.max(0, seconds) - cycle * 6;
  const after = local - 2.7;
  const side = cycle % 2 === 0 ? -1 : 1;
  const separation = after < 0 ? 34 + 72 * (-after / 2.7) : 34 + Math.min(66, after * 20);
  return { cycle, after, side, separation, fragments: after >= 0 && after < 2.2 ? 12 : 0 };
}

export function createAsteroidInterior(scene, { obstacles = false } = {}) {
  const course = createAsteroidCourse(scene, obstacles);
  const rockGeometry = createAsteroidRockGeometry();
  const rockMaterial = new T.MeshStandardMaterial({
    color: '#b4a499',
    emissive: '#514941',
    emissiveIntensity: 0.22,
    metalness: 0.12,
    roughness: 0.91,
    vertexColors: true,
    flatShading: true,
  });
  const veinMaterial = new T.MeshStandardMaterial({
    color: '#c49d76',
    roughness: 0.39,
    metalness: 0.53,
    emissive: '#8c5d3e',
    emissiveIntensity: 0.17,
  });
  const oreMaterial = new T.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.32,
    metalness: 0.21,
    emissive: '#535663',
    emissiveIntensity: 0.09,
    flatShading: true,
  });
  const braceMaterial = new T.MeshStandardMaterial({
    color: '#77808c',
    metalness: 0.7,
    roughness: 0.43,
  });
  const crystalGeo = new T.OctahedronGeometry(1, 0);
  const braceGeo = new T.BoxGeometry(1, 1, 1);
  const gateMaterial = new T.MeshStandardMaterial({
    color: '#b6a69b',
    emissive: '#5d493b',
    emissiveIntensity: 0.14,
    metalness: 0.23,
    roughness: 0.87,
    vertexColors: true,
    flatShading: true,
    side: T.DoubleSide,
  });
  const mouth = new T.Group();
  mouth.name = 'asteroid-entrance';
  // A real irregular rock aperture, not a bright circular portal/ring.
  // Instancing retains two draw calls and a clear central flight corridor.
  const entranceDummy = new T.Object3D();
  const outerShell = new T.InstancedMesh(rockGeometry, gateMaterial, 56);
  outerShell.name = 'asteroid-entrance-jagged-rock-face';
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    const radius = 76 + Math.sin(i * 2.37) * 7;
    entranceDummy.position.set(
      Math.cos(a) * radius,
      Math.sin(a) * radius * 0.88,
      Math.sin(i * 1.7) * 22,
    );
    entranceDummy.rotation.set(i * 0.37, i * 0.18, a);
    entranceDummy.scale.set(31 + (i % 4) * 4, 30 + (i % 3) * 5, 36 + (i % 5) * 6);
    entranceDummy.updateMatrix();
    outerShell.setMatrixAt(i, entranceDummy.matrix);
    outerShell.setColorAt(i, new T.Color(['#9a847b', '#b3a096', '#8b7a71', '#ada19a'][i % 4]));
  }
  outerShell.instanceMatrix.needsUpdate = true;
  outerShell.instanceColor.needsUpdate = true;
  mouth.add(outerShell);
  // Sparse mineral faults follow separate rock faces, not a concentric hoop.
  const portal = new T.InstancedMesh(braceGeo, veinMaterial, 12);
  portal.name = 'asteroid-entrance-mineral-faults';
  for (let i = 0; i < 12; i++) {
    const a = (i * 2.399963) % (Math.PI * 2);
    const radius = 53 + (i % 3) * 5;
    entranceDummy.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 17 + (i % 4));
    entranceDummy.rotation.set(0, 0, a + 0.24);
    entranceDummy.scale.set(1.1, 7 + (i % 4) * 3, 1.4);
    entranceDummy.updateMatrix();
    portal.setMatrixAt(i, entranceDummy.matrix);
  }
  portal.instanceMatrix.needsUpdate = true;
  mouth.add(portal);
  // Three overlapping, tapered rock shelves connect the exterior to the
  // first cavern section. Their inner faces keep the flight corridor open.
  const throat = new T.InstancedMesh(rockGeometry, rockMaterial, 54);
  throat.name = 'asteroid-entrance-throat';
  for (let layer = 0; layer < 3; layer++) {
    for (let j = 0; j < 18; j++) {
      const angle = (j / 18) * Math.PI * 2 + layer * 0.08;
      const radius = 57 - layer * 4 + Math.sin(j * 2.7) * 2;
      entranceDummy.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        -35 - layer * 40,
      );
      entranceDummy.rotation.set(0, 0, angle);
      entranceDummy.scale.set(9, 17, 30);
      entranceDummy.updateMatrix();
      throat.setMatrixAt(layer * 18 + j, entranceDummy.matrix);
      throat.setColorAt(layer * 18 + j, new T.Color(['#968a81', '#8c8077', '#78868b'][layer]));
    }
  }
  throat.instanceMatrix.needsUpdate = true;
  throat.instanceColor.needsUpdate = true;
  mouth.add(throat);
  mouth.position.set(0, CENTER_Y, -630);
  scene.add(mouth);

  const tunnel = new T.Group();
  tunnel.name = 'asteroid-cavern';
  const dummy = new T.Object3D();
  const rings = [];
  for (let i = 0; i < RING_COUNT; i++) {
    const section = new T.Group();
    section.name = 'asteroid-cavern-section';
    const rocks = new T.InstancedMesh(rockGeometry, rockMaterial, 18);
    for (let j = 0; j < 18; j++) {
      const angle = (j / 18) * Math.PI * 2 + (i % 2) * 0.05;
      const r = 44 + Math.sin(j * 2.71 + i * 3.13) * 3;
      dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, Math.sin(i + j * 1.87) * 14);
      dummy.rotation.set(j * 0.39, i * 0.27, angle);
      dummy.scale.set(12 + (j % 3) * 2, 14 + (j % 4) * 2, 26);
      dummy.updateMatrix();
      rocks.setMatrixAt(j, dummy.matrix);
      rocks.setColorAt(j, new T.Color(['#93867d', '#a59a90', '#78868b', '#978a80'][(j + i) % 4]));
    }
    rocks.instanceMatrix.needsUpdate = true;
    rocks.instanceColor.needsUpdate = true;
    section.add(rocks);
    // Precious mineral veins and heavy engineering braces make the cavern
    // materially readable instead of a repeated torus tunnel. Both use
    // instancing, keep the radius >37 clear and cost two batches per ring.
    const ores = new T.InstancedMesh(crystalGeo, oreMaterial, 12);
    ores.name = 'asteroid-cavern-mineral-crystals';
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + i * 0.15;
      dummy.position.set(Math.cos(a) * 41.8, Math.sin(a) * 41.8, -14 + (k % 4) * 6);
      dummy.rotation.set(k * 0.2, k * 0.5, a);
      dummy.scale.set(2.2 + (k % 3), 4.5 + (k % 4), 2.4);
      dummy.updateMatrix();
      ores.setMatrixAt(k, dummy.matrix);
      ores.setColorAt(k, new T.Color(['#d8b69e', '#a9c0c4', '#d2c5a7', '#9aabb4'][k % 4]));
    }
    ores.instanceMatrix.needsUpdate = true;
    ores.instanceColor.needsUpdate = true;
    section.add(ores);
    const braces = new T.InstancedMesh(braceGeo, braceMaterial, 8);
    braces.name = 'asteroid-cavern-mining-braces';
    for (let k = 0; k < 8; k++) {
      const angle = (k * Math.PI) / 4;
      dummy.position.set(Math.cos(angle) * 42, Math.sin(angle) * 42, -10);
      dummy.rotation.set(0, 0, angle + Math.PI / 2);
      dummy.scale.set(1.3, 14, 1.8);
      dummy.updateMatrix();
      braces.setMatrixAt(k, dummy.matrix);
    }
    braces.instanceMatrix.needsUpdate = true;
    section.add(braces);
    // Fragmented ore seams must FOLLOW the cavern rock, not form a neon
    // hoop at the edge of the pilot's flight path. One instanced batch per
    // section replaces the old contiguous torus without any new draw call.
    const seams = new T.InstancedMesh(braceGeo, veinMaterial, 8);
    seams.name = 'asteroid-cavern-stratified-ore-seams';
    seams.userData.visualOnly = true;
    for (let k = 0; k < 8; k++) {
      const angle = ((k + 0.31) * Math.PI) / 4 + i * 0.09;
      const radius = 44 + Math.sin(i * 0.63 + k * 2.1) * 2;
      dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -14 + (k % 3) * 4);
      dummy.rotation.set(0, 0, angle + Math.PI / 2);
      dummy.scale.set(0.55, 8 + (k % 3) * 2.6, 0.68);
      dummy.updateMatrix();
      seams.setMatrixAt(k, dummy.matrix);
    }
    seams.instanceMatrix.needsUpdate = true;
    section.add(seams);
    section.position.set(0, CENTER_Y, -115 - i * RING_GAP);
    tunnel.add(section);
    rings.push(section);
  }
  scene.add(tunnel);

  // Existing rock geometry/material, one instanced draw for two rocks and
  // their bounded debris. The setpiece is outside the flight lane.
  const impactField = new T.InstancedMesh(rockGeometry, rockMaterial, 14);
  impactField.name = 'asteroid-background-impact';
  impactField.frustumCulled = false;
  impactField.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const impactTransform = new T.Object3D();
  scene.add(impactField);
  let impactCount = 0;
  let lastImpactCycle = -1;
  let impactFragments = 0;

  function updateImpact(seconds) {
    const pose = asteroidImpactPose(seconds);
    const x = pose.side * 118;
    const z = -250 - (pose.cycle % 2) * 45;
    impactFragments = pose.fragments;
    impactField.count = 2 + pose.fragments;
    for (let i = 0; i < 2; i++) {
      impactTransform.position.set(x, CENTER_Y + ((i ? 1 : -1) * pose.separation) / 2, z);
      impactTransform.scale.setScalar(17);
      impactTransform.rotation.set(seconds * 0.22, i + seconds * 0.15, i * 2 + seconds * 0.12);
      impactTransform.updateMatrix();
      impactField.setMatrixAt(i, impactTransform.matrix);
    }
    for (let i = 0; i < pose.fragments; i++) {
      const angle = i * 2.399963;
      const distance = 3 + pose.after * (10 + (i % 4) * 3);
      impactTransform.position.set(
        x + Math.cos(angle) * distance,
        CENTER_Y + Math.sin(angle) * distance,
        z - pose.after * (8 + (i % 3) * 4),
      );
      impactTransform.rotation.set(angle + pose.after, pose.after * 1.6, i);
      impactTransform.scale.setScalar((2.1 + (i % 3) * 0.8) * (1 - pose.after / 2.3));
      impactTransform.updateMatrix();
      impactField.setMatrixAt(i + 2, impactTransform.matrix);
    }
    impactField.instanceMatrix.needsUpdate = true;
    if (pose.after >= 0 && lastImpactCycle !== pose.cycle) {
      lastImpactCycle = pose.cycle;
      impactCount++;
      return true;
    }
    return false;
  }

  const arena = new T.Group();
  arena.name = 'asteroid-core-arena';
  // The arena is the opened cavity of the same megasteroid, with irregular
  // rock faces extending behind the boss rather than three floating hoops.
  // All faces are outside the central combat volume; no physical obstacles.
  const arenaRock = new T.InstancedMesh(rockGeometry, rockMaterial, 36);
  arenaRock.name = 'asteroid-arena-rock-walls';
  arenaRock.userData.visualOnly = true;
  for (let i = 0; i < 36; i++) {
    const layer = Math.floor(i / 12);
    const angle = ((i % 12) / 12) * Math.PI * 2 + layer * 0.19;
    const radius = 108 + Math.sin(i * 2.37) * 5 + layer * 7;
    dummy.position.set(
      Math.cos(angle) * radius,
      CENTER_Y + Math.sin(angle) * radius,
      -177 - layer * 95 + Math.sin(i * 1.77) * 16,
    );
    dummy.rotation.set(0, 0, angle + Math.sin(i) * 0.24);
    dummy.scale.set(28 + (i % 3) * 2, 27 + (i % 4) * 2, 52);
    dummy.updateMatrix();
    arenaRock.setMatrixAt(i, dummy.matrix);
    arenaRock.setColorAt(i, new T.Color(['#9e8e81', '#b3a599', '#879197', '#9b938a'][i % 4]));
  }
  arenaRock.instanceMatrix.needsUpdate = true;
  arenaRock.instanceColor.needsUpdate = true;
  arena.add(arenaRock);
  const arenaMinerals = new T.InstancedMesh(braceGeo, veinMaterial, 12);
  arenaMinerals.name = 'asteroid-arena-mineral-faults';
  arenaMinerals.userData.visualOnly = true;
  for (let i = 0; i < 12; i++) {
    const angle = i * 2.399963;
    const radius = 85 + (i % 3) * 6;
    dummy.position.set(
      Math.cos(angle) * radius,
      CENTER_Y + Math.sin(angle) * radius,
      -166 - (i % 3) * 88,
    );
    dummy.rotation.set(0, 0, angle + Math.PI / 2 + 0.28);
    dummy.scale.set(1.1, 12 + (i % 4) * 2, 2);
    dummy.updateMatrix();
    arenaMinerals.setMatrixAt(i, dummy.matrix);
  }
  arenaMinerals.instanceMatrix.needsUpdate = true;
  arena.add(arenaMinerals);
  // A continuous, low-poly mineral enclosure fills the gaps behind the
  // irregular foreground rocks. Its inward-facing surface closes the view
  // in every direction, including orbital cameras; never part of collision.
  const shellGeometry = new T.IcosahedronGeometry(1, 2);
  const shellPositions = shellGeometry.getAttribute('position');
  const shellColors = new Float32Array(shellPositions.count * 3);
  const low = new T.Color('#827970');
  const high = new T.Color('#b8a99a');
  const tint = new T.Color();
  for (let i = 0; i < shellPositions.count; i++) {
    const x = shellPositions.getX(i);
    const y = shellPositions.getY(i);
    const z = shellPositions.getZ(i);
    const fracture = 1 + 0.06 * Math.sin(x * 11.7 + z * 6.1) * Math.cos(y * 9.3);
    shellPositions.setXYZ(i, x * fracture * 190, y * fracture * 165, z * fracture * 490);
    const band = 0.5 + 0.5 * Math.sin(y * 12 + x * 5 + z * 8);
    tint.copy(low).lerp(high, band);
    shellColors[i * 3] = tint.r;
    shellColors[i * 3 + 1] = tint.g;
    shellColors[i * 3 + 2] = tint.b;
  }
  shellPositions.needsUpdate = true;
  shellGeometry.setAttribute('color', new T.BufferAttribute(shellColors, 3));
  shellGeometry.computeVertexNormals();
  shellGeometry.computeBoundingSphere();
  const shellMaterial = new T.MeshStandardMaterial({
    color: '#9b8d7f',
    emissive: '#51483d',
    emissiveIntensity: 0.38,
    metalness: 0.03,
    roughness: 1,
    vertexColors: true,
    flatShading: true,
    side: T.BackSide,
  });
  const arenaShell = new T.Mesh(shellGeometry, shellMaterial);
  arenaShell.name = 'asteroid-arena-mineral-envelope';
  arenaShell.userData.visualOnly = true;
  arenaShell.position.set(0, CENTER_Y, -180);
  arena.add(arenaShell);
  scene.add(arena);

  let phase = 'inactive';
  let runTime = 0;
  function placeApproach() {
    mouth.position.z = -630 + Math.min(1, runTime / 16) * 370;
    mouth.scale.setScalar(1);
    for (let i = 0; i < rings.length; i++) {
      rings[i].position.z = mouth.position.z - THROAT_DEPTH - i * RING_GAP;
      rings[i].rotation.z = 0;
    }
  }
  function setPhase(next) {
    phase = next;
    course.setPhase(next);
    mouth.visible =
      next === 'approach' ||
      (['transition', 'interior'].includes(next) && mouth.position.z <= ENTRANCE_CLEAR_Z);
    // The cavern is already behind the aperture during approach; changing
    // the journey phase must never spawn a corridor in front of the pilot.
    tunnel.visible = ['approach', 'transition', 'interior', 'escape'].includes(next);
    arena.visible = next === 'boss';
    impactField.visible = next === 'approach';
    if (next === 'approach') {
      placeApproach();
      updateImpact(runTime);
    }
  }
  setPhase('inactive');
  return {
    setPhase,
    reset(active) {
      runTime = 0;
      impactCount = impactFragments = 0;
      lastImpactCycle = -1;
      course.reset();
      placeApproach();
      arena.rotation.z = 0;
      setPhase(active ? 'approach' : 'inactive');
    },
    update(dt, speed, pilot = null) {
      let collision = false;
      let backgroundImpact = false;
      if (!tunnel.visible && !mouth.visible && !arena.visible) return;
      runTime += dt;
      if (phase === 'approach') {
        placeApproach();
        backgroundImpact = updateImpact(runTime);
      } else if (tunnel.visible) {
        const advance = course.advance(
          dt * speed * (phase === 'escape' ? 1.8 : 1),
          pilot?.position,
          pilot?.half,
          pilot?.clearanceHalf,
        );
        const distance = advance.distance;
        collision = advance.collided;
        if (phase === 'transition' || phase === 'interior') {
          mouth.position.z += distance;
          // Keep the thick lip and throat until they are behind the chase
          // camera, including when the timed journey enters its next phase.
          mouth.visible = mouth.position.z <= ENTRANCE_CLEAR_Z;
        }
        for (const section of rings) {
          section.position.z += distance;
          if (section.position.z > ENTRANCE_CLEAR_Z)
            section.position.z -=
              Math.ceil((section.position.z - ENTRANCE_CLEAR_Z) / (RING_COUNT * RING_GAP)) *
              RING_COUNT *
              RING_GAP;
          if (phase === 'escape') section.rotation.z += dt * 0.075;
        }
      }
      if (arena.visible) arena.rotation.z = Math.sin(runTime * 0.3) * 0.04;
      return { collided: collision, backgroundImpact };
    },
    course,
    constrain(position) {
      return phase === 'transition' || phase === 'interior' || phase === 'escape'
        ? constrainCavernPosition(position)
        : { collided: false, x: position.x, y: position.y };
    },
    projectileBlocked(from, to) {
      return (
        (phase === 'transition' || phase === 'interior' || phase === 'escape') &&
        (crossesCavernWall(from, to) || course.projectileBlocked(from, to))
      );
    },
    snapshot() {
      return {
        phase,
        course: course.snapshot(),
        cavernVisible: tunnel.visible,
        entranceVisible: mouth.visible,
        arenaVisible: arena.visible,
        impactVisible: impactField.visible,
        impactCount,
        impactFragments: impactField.visible ? impactFragments : 0,
        rings: rings.length,
        entranceZ: mouth.position.z,
        nearestSectionZ: Math.max(...rings.map((section) => section.position.z)),
      };
    },
    destroy() {
      course.destroy();
      scene.remove(mouth, tunnel, arena, impactField);
      impactField.dispose();
      const geometries = new Set([
        rockGeometry,
        crystalGeo,
        braceGeo,
        ...rings.flatMap((ring) => ring.children.map((mesh) => mesh.geometry)),
        ...arena.children.map((mesh) => mesh.geometry),
      ]);
      for (const geometry of geometries) geometry.dispose();
      for (const mesh of [
        outerShell,
        portal,
        throat,
        arenaRock,
        arenaMinerals,
        ...rings.flatMap((ring) => ring.children),
      ])
        if (mesh.isInstancedMesh) mesh.dispose();
      shellMaterial.dispose();
      rockMaterial.dispose();
      veinMaterial.dispose();
      gateMaterial.dispose();
      oreMaterial.dispose();
      braceMaterial.dispose();
    },
  };
}
