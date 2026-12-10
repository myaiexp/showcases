// KCC slopes: maxSlopeAngle decides which ramps a character can climb
import { box, capsule, filter, kcc, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [3, 8, 14], target: [2.5, 2.2, 0], spin: 0, hint: 'The three characters run at the ramps again and again; change the steepest slope they may climb.' });
  const { world, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [12, 0.5, 8] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [3, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const shape = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const lanes = [
    { z: -3.5, degrees: 30, color: 0x7bd88f },
    { z: 0, degrees: 45, color: 0xffe066 },
    { z: 3.5, degrees: 60, color: 0xff6b6b },
  ].map((lane) => {
    // A ramp that starts on the floor at x = -1 and rises at the lane's angle.
    const a = (lane.degrees * Math.PI) / 180;
    const ramp = rigidBody.create(world, {
      shape: box.create({ halfExtents: [4, 0.2, 1.4] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [-1 + 4 * Math.cos(a), 4 * Math.sin(a) - 0.1, lane.z],
      quaternion: quat.setAxisAngle(quat.create(), [0, 0, 1], a),
      friction: 0.5,
    });
    stage.view(world, ramp, { color: 0x8a8f9c });
    const start: Vec3 = [-4.5, 0, lane.z];
    const character = kcc.create({ shape, shapeOffset: [0, 0.85, 0], maxSlopeAngle: (50 * Math.PI) / 180 }, start, [0, 0, 0, 1]);
    return { ...lane, character, start, mesh: ghost(stage, shape, lane.color, 1) };
  });

  const updateSettings = kcc.createDefaultUpdateSettings();
  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  const setLimit = (degrees: number): void => {
    for (const { character } of lanes) {
      // The limit and its cosine are stored side by side; keep them in step.
      character.maxSlopeAngle = (degrees * Math.PI) / 180;
      character.cosMaxSlopeAngle = Math.cos(character.maxSlopeAngle);
    }
  };
  stage.slider('max slope (degrees)', { min: 10, max: 80, step: 1, value: 50, format: (v) => `${v}`, onInput: setLimit });

  const restart = (): void => {
    for (const lane of lanes) {
      kcc.setPosition(world, lane.character, lane.start);
      lane.character.linearVelocity.fill(0);
    }
  };
  stage.every(8000, restart);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const lane of lanes) {
      const { character, mesh } = lane;
      const v = character.linearVelocity;
      v[0] = 4;
      v[2] = 0;
      if (kcc.isSupported(character)) v[1] = 0;
      else v[1] += gravity[1] * dt;
      kcc.update(world, character, dt, gravity, updateSettings, undefined, queryFilter);
      mesh.position.set(character.position[0], character.position[1] + 0.85, character.position[2]);
    }
    stage.say(lanes.map((l) => `${l.degrees}: ${kcc.GroundState[l.character.ground.state]}`).join('   '));
  });
  return stage.dispose;
};

export default mount;
