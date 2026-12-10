// Kinematic character controller: create, set a velocity, kcc.update with collision and sliding
import {
  box,
  capsule,
  cylinder,
  filter,
  kcc,
  MotionType,
  rigidBody,
  type Shape,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { trackKeys } from '../../shared/keys.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 12, 9],
    target: [0, 0, 0],
    spin: 0,
    hint: 'WASD or the arrow keys walk the character, space jumps. It walks a route on its own until you press a key.',
  });
  const { world, STATIC } = quickWorld();

  const solid = (shape: Shape, position: Vec3, color: number): void => {
    stage.view(world, rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position }), { color });
  };
  solid(box.create({ halfExtents: [10, 0.5, 8] }), [0, -0.5, 0], 0xb9bec9);
  solid(cylinder.create({ halfHeight: 1, radius: 0.8 }), [-3, 1, -1], 0xff6b6b);
  solid(cylinder.create({ halfHeight: 1, radius: 0.8 }), [3, 1, 1], 0x6c8cff);
  solid(box.create({ halfExtents: [3, 0.8, 0.3] }), [0, 0.8, -4], 0x8a8f9c);
  solid(box.create({ halfExtents: [0.3, 0.8, 2.5] }), [6, 0.8, -1], 0x8a8f9c);
  solid(box.create({ halfExtents: [0.9, 0.4, 0.9] }), [-6, 0.4, 2], 0xffb347);

  // The character: a capsule whose position is its feet (the shape is offset up by half its height).
  const body = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const character = kcc.create({ shape: body, shapeOffset: [0, 0.85, 0] }, [-6, 0, 5], [0, 0, 0, 1]);
  const mesh = ghost(stage, body, 0xffe066, 1);
  const updateSettings = kcc.createDefaultUpdateSettings();
  const queryFilter = filter.create(world.settings.layers);
  const gravity: Vec3 = [0, -9.81, 0];
  const keys = trackKeys(stage);

  // In a card (and until a key is pressed) it follows a route that brushes the obstacles.
  const route: Vec3[] = [[-6, 0, 5], [-2, 0, -2.4], [2, 0, -5.5], [7.5, 0, -3], [4, 0, 4], [-1, 0, 2], [-4, 0, 6]];
  let target = 1;
  const speed = 4;

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    let dx = keys.x;
    let dz = -keys.z;
    if (!keys.used) {
      const to = route[target]!;
      dx = to[0] - character.position[0];
      dz = to[2] - character.position[2];
      const d = Math.hypot(dx, dz);
      if (d < 0.6) target = (target + 1) % route.length;
      else { dx /= d; dz /= d; }
    }
    const length = Math.hypot(dx, dz) || 1;
    // Horizontal velocity from input; vertical from gravity, or zero when standing on something.
    const v = character.linearVelocity;
    v[0] = (dx / Math.max(1, length)) * speed;
    v[2] = (dz / Math.max(1, length)) * speed;
    if (kcc.isSupported(character)) v[1] = keys.jump ? 6 : 0;
    else v[1] += gravity[1] * dt;

    kcc.update(world, character, dt, gravity, updateSettings, undefined, queryFilter);

    mesh.position.set(character.position[0], character.position[1] + 0.85, character.position[2]);
    stage.say(`ground state: ${kcc.GroundState[character.ground.state]}`);
  });
  return stage.dispose;
};

export default mount;
