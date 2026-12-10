// The same ball hits a static, a kinematic and a dynamic wall
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 9, 12], target: [0, 0.5, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 6.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // Three identical walls, one lane each. Only the motion type differs.
  const wallShape = box.create({ halfExtents: [0.3, 1, 1.2], density: 300 });
  const lanes = [-4, 0, 4];
  const types = [MotionType.STATIC, MotionType.KINEMATIC, MotionType.DYNAMIC];
  const colors = [0x8a8f9c, 0xffb347, 0x4dd0e1];
  const names = ['static', 'kinematic', 'dynamic'];
  const walls = lanes.map((z, i) => {
    const wall = rigidBody.create(world, {
      shape: wallShape,
      motionType: types[i]!,
      objectLayer: types[i] === MotionType.STATIC ? STATIC : MOVING,
      position: [2, 1, z],
    });
    stage.view(world, wall, { color: colors[i] });
    return wall.id;
  });

  const balls = lanes.map((z) => {
    const ball = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.6, density: 2000 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-7, 0.6, z],
      restitution: 0.3,
    });
    stage.view(world, ball, { color: 0xf4f1ea });
    return ball.id;
  });

  const shoot = (): void => {
    walls.forEach((id, i) => {
      const wall = rigidBody.get(world, id)!;
      if (wall.motionType !== MotionType.DYNAMIC) return;
      rigidBody.setTransform(world, wall, [2, 1, lanes[i]!], quat.create(), true);
      rigidBody.setLinearVelocity(world, wall, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, wall, [0, 0, 0]);
    });
    balls.forEach((id, i) => {
      const ball = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, ball, [-7, 0.6, lanes[i]!], quat.create(), true);
      rigidBody.setLinearVelocity(world, ball, [9, 0, 0]);
      rigidBody.setAngularVelocity(world, ball, [0, 0, 0]);
    });
  };
  shoot();
  stage.every(4500, shoot);

  // The kinematic wall follows a script: moveKinematic computes the velocity that reaches the target.
  const target = vec3.create();
  stage.tick((dt, t) => {
    const kin = rigidBody.get(world, walls[1]!)!;
    vec3.set(target, 2, 1, lanes[1]! + Math.sin(t * 2) * 0.8);
    rigidBody.moveKinematic(kin, target, kin.quaternion, dt);
    updateWorld(world, undefined, dt);
  });
  stage.say(names.join('  |  '));
  return stage.dispose;
};

export default mount;
