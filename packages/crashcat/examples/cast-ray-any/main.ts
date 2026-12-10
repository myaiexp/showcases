// Cast Ray, any: a line-of-sight check that stops at the first thing in the way
import {
  box,
  castRay,
  CastRayStatus,
  createAnyCastRayCollector,
  createDefaultCastRaySettings,
  cylinder,
  filter,
  MotionType,
  rigidBody,
  type Shape,
  sphere,
  updateWorld,
} from 'crashcat';
import { vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { dot, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-2, 11, 9], target: [0, 0, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const still = (shape: Shape, position: Vec3, color: number): void => {
    stage.view(world, rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position }), { color });
  };
  still(box.create({ halfExtents: [10, 0.5, 7] }), [0, -0.5, 0], 0xb9bec9);
  still(box.create({ halfExtents: [0.5, 1.5, 1.4] }), [0, 1.5, -2.2], 0x8a8f9c);
  still(box.create({ halfExtents: [0.5, 1.5, 1.4] }), [0, 1.5, 2.2], 0x8a8f9c);
  still(cylinder.create({ halfHeight: 0.8, radius: 0.35 }), [-6.5, 0.8, 0], 0xff6b6b);
  still(sphere.create({ radius: 0.5 }), [-6.5, 1.9, 0], 0xff6b6b);

  // The target is a kinematic sphere that slides up and down the far side.
  const targetRadius = 0.6;
  const target = rigidBody.create(world, {
    shape: sphere.create({ radius: targetRadius }),
    motionType: MotionType.KINEMATIC,
    objectLayer: MOVING,
    position: [6, 0.6, 0],
  });
  const targetView = stage.view(world, target, { color: 0xffe066 });

  const eye: Vec3 = [-6.5, 1.9, 0];
  const queryFilter = filter.create(world.settings.layers);
  const collector = createAnyCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const beam = segment(stage, 0x7bd88f);
  const eyeDot = dot(stage, 0xffffff, 0.12);
  eyeDot.position.set(...eye);

  stage.tick((dt, t) => {
    const z = 5 * Math.sin(t * 0.5);
    const centre: Vec3 = [6, 0.6, z];
    rigidBody.setPosition(world, target, centre, false);
    updateWorld(world, undefined, dt);

    // Cast to the target's centre, stopping just short so the target itself is not a hit.
    const toTarget = vec3.subtract(vec3.create(), centre, eye);
    const distance = vec3.length(toTarget);
    const direction = vec3.scale(vec3.create(), toTarget, 1 / distance);
    collector.reset();
    castRay(world, collector, raySettings, eye, direction, distance - targetRadius, queryFilter);

    const blocked = collector.hit.status === CastRayStatus.COLLIDING;
    beam.set(eye, centre);
    beam.color(blocked ? 0xff6b6b : 0x7bd88f);
    targetView.material.color.set(blocked ? 0x6b6f7a : 0xffe066);
    stage.say(blocked ? 'blocked: the any collector found a hit' : 'clear line of sight');
  });
  return stage.dispose;
};

export default mount;
