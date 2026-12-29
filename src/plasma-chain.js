import * as T from 'three';

export const PLASMA_CHAIN = Object.freeze({
  radius: 32,
  damageFractions: Object.freeze([0.3, 0.22, 0.15]),
  maxDamage: 42,
  duration: 0.28,
});

/** Pick the closest unobstructed distinct common target at each jump. */
export function plasmaChainTargets(origin, candidates, power, visible = () => true) {
  const result = [];
  if (!Number.isFinite(power) || power <= 0) return result;
  const visited = new Set();
  let from = origin;
  for (const fraction of PLASMA_CHAIN.damageFractions) {
    let best = null;
    let distance = PLASMA_CHAIN.radius ** 2;
    for (const target of candidates) {
      if (target.elite || visited.has(target.id)) continue;
      const d = target.position.distanceToSquared(from);
      if (d > distance || (best && d === distance) || !visible(from, target.position)) continue;
      distance = d;
      best = target;
    }
    if (!best) break;
    visited.add(best.id);
    result.push({
      id: best.id,
      from,
      to: best.position,
      damage: Math.min(power, PLASMA_CHAIN.maxDamage / PLASMA_CHAIN.damageFractions[0]) * fraction,
    });
    from = best.position;
  }
  return result;
}

/** Shared, preallocated world-space lightning effects; no collision authority. */
export function createPlasmaChainEffects(scene) {
  const geometry = new T.BufferGeometry().setFromPoints([
    new T.Vector3(0, 0, 0),
    new T.Vector3(0.045, -0.06, 0.18),
    new T.Vector3(-0.07, 0.035, 0.37),
    new T.Vector3(0.055, 0.085, 0.6),
    new T.Vector3(-0.04, -0.035, 0.81),
    new T.Vector3(0, 0, 1),
  ]);
  const material = new T.LineBasicMaterial({
    color: new T.Color('#a5eeff').multiplyScalar(2.2),
    transparent: true,
    opacity: 0.95,
    blending: T.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const axis = new T.Vector3(0, 0, 1);
  const direction = new T.Vector3();
  const slots = PLASMA_CHAIN.damageFractions.map(() => {
    const line = new T.Line(geometry, material);
    line.name = 'plasma-chain-lightning';
    line.visible = false;
    scene.add(line);
    return { line, remaining: 0 };
  });
  return {
    emit(from, to) {
      const slot = slots.find((entry) => entry.remaining <= 0);
      if (!slot) return;
      const length = direction.subVectors(to, from).length();
      if (length < 1e-4) return;
      slot.line.position.copy(from);
      slot.line.quaternion.setFromUnitVectors(axis, direction.multiplyScalar(1 / length));
      slot.line.scale.set(length, length, length);
      slot.remaining = PLASMA_CHAIN.duration;
      slot.line.visible = true;
    },
    update(dt) {
      for (const slot of slots) {
        slot.remaining = Math.max(0, slot.remaining - dt);
        slot.line.visible = slot.remaining > 0;
      }
    },
    clear() {
      for (const slot of slots) {
        slot.remaining = 0;
        slot.line.visible = false;
      }
    },
    snapshot() {
      return slots.filter((slot) => slot.remaining > 0).length;
    },
    destroy() {
      for (const slot of slots) scene.remove(slot.line);
      geometry.dispose();
      material.dispose();
    },
  };
}
