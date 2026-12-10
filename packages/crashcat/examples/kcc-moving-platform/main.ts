// KCC on moving platforms: add character.ground.velocity to the character's own velocity
import { box, capsule, filter, kcc, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6, 12], target: [0, 0.5, 0], spin: 0 });
  const { world, MOVING } = quickWorld();

  const shape = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const rides = [
    { z: -2.2, follow: true, color: 0x7bd88f },
    { z: 2.2, follow: false, color: 0xff6b6b },
  ].map((ride) => {
    const platform = rigidBody.create(world, {
      shape: box.create({ halfExtents: [1.6, 0.2, 1.4] }),
      motionType: MotionType.KINEMATIC,
      objectLayer: MOVING,
      position: [0, 0, ride.z],
    });
    stage.view(world, platform, { color: 0xd9d4c7 });
    const start: Vec3 = [0, 0.2, ride.z];
    const character = kcc.create({ shape, shapeOffset: [0, 0.85, 0] }, start, [0, 0, 0, 1]);
    return { ...ride, platform, character, start, mesh: ghost(stage, shape, ride.color, 1) };
  });

  const updateSettings = kcc.createDefaultUpdateSettings();
  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  stage.every(6000, () => {
    for (const ride of rides) {
      kcc.setPosition(world, ride.character, ride.start);
      ride.character.linearVelocity.fill(0);
    }
  });

  stage.tick((dt, t) => {
    // The platforms glide with moveKinematic, which gives them a velocity the character can read.
    for (const ride of rides) rigidBody.moveKinematic(ride.platform, [4 * Math.sin(t * 0.8), 0, ride.z], [0, 0, 0, 1], dt);
    updateWorld(world, undefined, dt);
    for (const { character, mesh, follow } of rides) {
      const v = character.linearVelocity;
      v[0] = 0;
      v[2] = 0;
      if (kcc.isSupported(character)) {
        v[1] = 0;
        if (follow) {
          // Carry the character with whatever it is standing on.
          v[0] += character.ground.velocity[0];
          v[1] += character.ground.velocity[1];
          v[2] += character.ground.velocity[2];
        }
      } else v[1] += gravity[1] * dt;
      kcc.update(world, character, dt, gravity, updateSettings, undefined, queryFilter);
      mesh.position.set(character.position[0], character.position[1] + 0.85, character.position[2]);
    }
    stage.say('green: ground velocity added   red: ignored, so the platform slides away');
  });
  return stage.dispose;
};

export default mount;
