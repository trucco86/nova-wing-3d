export const FIGHTER_ROLES = ['pursuer', 'interceptor', 'bomber'];

// Keep the original role contract for lead aircraft, native play and older
// fixtures. Specialists are separate tactical and visual profiles.
const SPECIALIST_PROFILES = {
  scout: {
    half: [3.5, 1.6, 4.1],
    life: 1,
    firstShot: 1.15,
    cooldown: 1.65,
    approachSpeed: 185,
    combatSeconds: 2.8,
    muzzleX: 0.75,
    muzzleY: -0.35,
    muzzleZ: -3.65,
    color: '#ff7a44',
  },
  gunship: {
    half: [8.7, 3, 6.5],
    life: 8,
    firstShot: 1.6,
    cooldown: 2.15,
    approachSpeed: 145,
    combatSeconds: 4.2,
    muzzleX: 6.1,
    muzzleY: 0,
    muzzleZ: -5.65,
    color: '#ffc466',
  },
};

export function specialistFighterProfile(role) {
  return Object.hasOwn(SPECIALIST_PROFILES, role) ? SPECIALIST_PROFILES[role] : null;
}

// Coordinates remain in the same local collision frame as the rest of the mission.
export function fighterMotion(role, age, originX, originY, playerX, phase = 0, playerY = originY) {
  const specialist = specialistFighterProfile(role);
  if (specialist) {
    const scout = role === 'scout';
    const wave = Math.sin(age * (scout ? 3.6 : 0.9) + phase);
    return {
      x:
        originX +
        wave * (scout ? 11 : 3.2) +
        Math.max(-5, Math.min(5, playerX - originX)) * Math.min(1, age / 1.9),
      y:
        originY +
        (Number.isFinite(playerY) ? playerY - originY : 0) *
          Math.max(0, Math.min(1, (age - 0.3) / 2.2)) *
          (scout ? 0.7 : 0.5) +
        Math.sin(age * (scout ? 2.9 : 1.1) + phase) * (scout ? 3 : 1),
      bank: wave * (scout ? 0.4 : 0.08),
    };
  }
  const wave = Math.sin(age * (role === 'interceptor' ? 2.8 : 1.2) + phase);
  const x =
    role === 'pursuer'
      ? originX + Math.max(-12, Math.min(12, playerX - originX)) * Math.min(1, age / 2)
      : originX + wave * (role === 'interceptor' ? 16 : 4);
  return {
    x,
    // Pursuers/interceptors rise to meet the ship instead of lingering on a
    // fixed low flight plane when the player climbs during atmospheric transit.
    y:
      originY +
      (Number.isFinite(playerY) ? playerY - originY : 0) *
        Math.max(0, Math.min(1, (age - 0.3) / 2.2)) *
        (role === 'pursuer' ? 0.93 : role === 'interceptor' ? 0.78 : 0.52) +
      Math.sin(age * 1.5 + phase) * (role === 'bomber' ? 1 : 3),
    bank: role === 'interceptor' ? wave * 0.3 : 0,
  };
}

export function fighterAdvance(z, age, dt, routeSpeed, role = '') {
  const specialist = specialistFighterProfile(role);
  return age < (specialist?.combatSeconds ?? 3.2)
    ? Math.min(-90, z + (specialist?.approachSpeed ?? 150) * dt)
    : z + routeSpeed * dt;
}

// Reusable three-volley cycles: the first volley retains the familiar role
// signature, the next two change coverage without increasing projectile count.
const FIGHTER_VOLLEYS = {
  pursuer: [[0], [-4], [4]],
  interceptor: [
    [-5, 5],
    [-8, 8],
    [-2, 2],
  ],
  bomber: [
    [-12, 0, 12],
    [-7, 0, 7],
    [-16, 0, 16],
  ],
  scout: [[0], [3], [-3]],
  gunship: [
    [-4, 4],
    [-10, 10],
    [-6, 6],
  ],
};

export function fighterAimOffsets(role, volley = 0) {
  const patterns = FIGHTER_VOLLEYS[role] ?? FIGHTER_VOLLEYS.pursuer;
  return patterns[Math.max(0, Math.floor(volley)) % patterns.length] ?? patterns[0];
}
