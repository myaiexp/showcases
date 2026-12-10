// KCC stickToFloorStepDown: stay on the ground when running down a slope
import { box, capsule, filter, kcc, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3.5, 20], target: [0, 2.6, 0], spin: 0, hint: 'Green: standing on the ground. Red: in the air.' });
  const { world, STATIC } = quickWorld();

  const angle = (25 * Math.PI) / 180;
  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [14, 0.5, 8] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const shape = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const lanes = [
    { z: -2.5, stepDown: [0, -0.5, 0] as Vec3 },
    { z: 2.5, stepDown: [0, 0, 0] as Vec3 },
  ].map((lane) => {
    // A ramp that falls to the right: its top is at about x = -6, y = 3.
    const ramp = rigidBody.create(world, {
      shape: box.create({ halfExtents: [7, 0.2, 1.6] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [0, 3, lane.z],
      quaternion: quat.setAxisAngle(quat.create(), [0, 0, 1], -angle),
    });
    stage.view(world, ramp, { color: 0x8a8f9c });
    const start: Vec3 = [-6, 3 + 6 * Math.tan(angle) + 0.3, lane.z];
    const updateSettings = kcc.createDefaultUpdateSettings();
    updateSettings.stickToFloorStepDown = lane.stepDown;
    const character = kcc.create({ shape, shapeOffset: [0, 0.85, 0] }, start, [0, 0, 0, 1]);
    return { ...lane, character, start, updateSettings, airborne: 0, frames: 0, mesh: ghost(stage, shape, 0x7bd88f, 1) };
  });

  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  stage.every(5000, () => {
    for (const lane of lanes) {
      kcc.setPosition(world, lane.character, lane.start);
      lane.character.linearVelocity.fill(0);
      lane.airborne = 0;
      lane.frames = 0;
    }
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const lane of lanes) {
      const { character, updateSettings, mesh } = lane;
      const v = character.linearVelocity;
      v[0] = 5;
      v[2] = 0;
      if (kcc.isSupported(character)) v[1] = 0;
      else v[1] += gravity[1] * dt;
      kcc.update(world, character, dt, gravity, updateSettings, undefined, queryFilter);
      mesh.position.set(character.position[0], character.position[1] + 0.85, character.position[2]);
      const grounded = kcc.isSupported(character);
      mesh.material.color.set(grounded ? 0x7bd88f : 0xff6b6b);
      lane.frames++;
      if (!grounded) lane.airborne++;
    }
    stage.say(`stick (0, -0.5, 0): ${lanes[0]!.airborne} airborne frames   no stick: ${lanes[1]!.airborne}`);
  });
  return stage.dispose;
};

export default mount;
