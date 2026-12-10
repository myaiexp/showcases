// KCC stair walking: walkStairsStepUp in the update settings lets the character step up risers
import { box, capsule, filter, kcc, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [3, 6, 11], target: [2, 1.2, 0], spin: 0, hint: 'Both characters walk the same way; only their update settings differ.' });
  const { world, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [3, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const shape = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const lanes = [
    { z: -2.5, color: 0x7bd88f, stepUp: [0, 0.4, 0] as Vec3, label: 'walkStairsStepUp [0, 0.4, 0]' },
    { z: 2.5, color: 0xff6b6b, stepUp: [0, 0, 0] as Vec3, label: 'walkStairsStepUp [0, 0, 0]' },
  ].map((lane) => {
    // Seven steps, each 0.6 m deep and 0.3 m higher than the last.
    for (let i = 0; i < 7; i++) {
      const step = rigidBody.create(world, {
        shape: box.create({ halfExtents: [0.3, 0.15 * (i + 1), 1.2] }),
        motionType: MotionType.STATIC,
        objectLayer: STATIC,
        position: [0.3 + i * 0.6, 0.15 * (i + 1), lane.z],
      });
      stage.view(world, step, { color: i % 2 === 0 ? 0xd9d4c7 : 0xc4beaf });
    }
    const start: Vec3 = [-3, 0, lane.z];
    const updateSettings = kcc.createDefaultUpdateSettings();
    updateSettings.walkStairsStepUp = lane.stepUp;
    const character = kcc.create({ shape, shapeOffset: [0, 0.85, 0] }, start, [0, 0, 0, 1]);
    return { ...lane, character, start, updateSettings, mesh: ghost(stage, shape, lane.color, 1) };
  });

  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  stage.every(7000, () => {
    for (const lane of lanes) {
      kcc.setPosition(world, lane.character, lane.start);
      lane.character.linearVelocity.fill(0);
    }
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const { character, updateSettings, mesh } of lanes) {
      const v = character.linearVelocity;
      v[0] = 3;
      v[2] = 0;
      if (kcc.isSupported(character)) v[1] = 0;
      else v[1] += gravity[1] * dt;
      kcc.update(world, character, dt, gravity, updateSettings, undefined, queryFilter);
      mesh.position.set(character.position[0], character.position[1] + 0.85, character.position[2]);
    }
    stage.say(`green: stepUp 0.4   red: stepUp 0   (height ${lanes.map((l) => l.character.position[1].toFixed(1)).join(' / ')})`);
  });
  return stage.dispose;
};

export default mount;
