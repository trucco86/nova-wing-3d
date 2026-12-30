import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chooseBossIntent,
  bossMeleeHit,
  bossExclusiveFootprint,
  bossMeleeHardwareAvailable,
} from '../src/boss-combat-ai.js';
import { bossRadarPlan } from '../src/boss-radar.js';
import { createBossModel, animateBossSignature, disposeBoss } from '../src/bosses.js';
import { SECTORS } from '../src/campaign.js';

const families = [
  [0, 'rok-wing-sweep', 'rok-pincer', 'rok-ram'],
  [1, 'stingray-quarry-slam', 'stingray-scissor', 'stingray-sting'],
];

test('each boss uses all three physical attacks across phases without repeated physical kind', () => {
  for (const [sector, third, first, second] of families) {
    for (const phase of [1, 2, 3]) {
      for (const orbit of [0, 1.5, -1.5]) {
        let previousKind = null;
        let previousPhysicalKind = null;
        const seen = new Set();
        for (let cycle = 0; cycle < 20; cycle++) {
          const intent = chooseBossIntent({
            sector,
            phase,
            cycle,
            orbit,
            playerY: 48,
            flightCeiling: 184,
            boosting: true,
            pilotPattern: { observed: true, axis: 'horizontal', boostHeavy: true },
            previousKind,
            previousPhysicalKind,
          });
          if (intent.kind !== 'barrage') {
            assert.notEqual(intent.kind, previousPhysicalKind);
            seen.add(intent.kind);
            previousPhysicalKind = intent.kind;
          }
          previousKind = intent.kind;
        }
        assert.deepEqual([...seen].sort(), [third, first, second].sort());
      }
    }
  }
});

test('third attacks have distinct radar geometry, locked aim and only operational limbs', () => {
  for (const [sector, kind, first, second] of families) {
    const intent = chooseBossIntent({
      sector,
      cycle: 2,
      phase: 1,
      playerX: 12,
      playerY: 172,
      orbit: -1.4,
      flightCeiling: 184,
    });
    assert.equal(intent.kind, kind);
    assert.ok(Object.isFrozen(intent));
    assert.deepEqual([intent.targetX, intent.targetY], [12, 172]);
    assert.notDeepEqual(bossExclusiveFootprint(kind), bossExclusiveFootprint(first));
    assert.notDeepEqual(bossExclusiveFootprint(kind), bossExclusiveFootprint(second));
    assert.equal(bossMeleeHit(intent, { x: 12, y: 172 }), true);
    const plan = bossRadarPlan(intent, { x: 12, y: 172, flightCeiling: 184 });
    assert.equal(plan.shape.type, 'rect');
    assert.ok(plan.exit);
    assert.equal(bossMeleeHardwareAvailable(intent, [true, false]), true);
    assert.equal(bossMeleeHardwareAvailable(intent, [false, true]), false);
    assert.equal(
      chooseBossIntent({ sector, cycle: 2, phase: 1, generators: [false, false] }).kind,
      'barrage',
    );
    const surviving = chooseBossIntent({ sector, cycle: 2, phase: 1, generators: [false, true] });
    assert.equal(surviving.attackSide, 1);
    assert.equal(bossMeleeHardwareAvailable(surviving, [false, true]), true);
  }
});

test('third strike articulates the selected real model without moving weakpoint hitboxes', () => {
  for (const [sector, kind] of families) {
    const boss = createBossModel(SECTORS[sector], sector, true);
    try {
      const intent = chooseBossIntent({ sector, cycle: 2, phase: 1, orbit: -1.4 });
      assert.equal(intent.kind, kind);
      const part = boss.getObjectByName(intent.origin);
      assert.ok(part);
      const generators = boss.userData.parts.map((p) => p.mesh.position.clone());
      animateBossSignature(boss, sector, 5, 1, 'windup', kind, null, intent);
      const ready = part.rotation.clone();
      animateBossSignature(boss, sector, 5.3, 1, 'attack', kind, null, intent);
      const hit = part.rotation.clone();
      assert.ok(Math.abs(ready.x - hit.x) + Math.abs(ready.z - hit.z) > 0.8);
      boss.userData.parts.forEach((p, i) => assert.ok(p.mesh.position.equals(generators[i])));
    } finally {
      disposeBoss(boss);
    }
  }
});
