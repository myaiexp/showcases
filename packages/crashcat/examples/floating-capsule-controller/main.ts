// Dynamic character: an upright capsule (rotation locked) floating
// on a ray-driven spring
import {
  box,
  capsule,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  cylinder,
  dof,
  filter,
  MotionType,
  rigidBody,
  type Shape,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { trackKeys } from '../../shared/keys.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 6, 15],
    target: [0, 1, 0],
    spin: 0,
    hint: 'WASD or the arrow keys steer, space jumps. Until a key is pressed it patrols the bumps on its own.',
  });
  const { world, MOVING, STATIC } = quickWorld();

  const solid = (shape: Shape, position: Vec3, color: number): void => {
    stage.view(world, rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position }), { color });
  };
  solid(box.create({ halfExtents: [14, 0.5, 6] }), [0, -0.5, 0], 0xb9bec9);
  for (const [x, h] of [[-6, 0.4], [-3, 0.7], [0, 0.4], [3, 0.8], [6, 0.5]] as const) {
    solid(cylinder.create({ halfHeight: h / 2, radius: 1 }), [x, h / 2, 0.8 * Math.sin(x)], 0xffb347);
  }

  // Rotation locked: only the three translation degrees of freedom stay free, so it cannot tip over.
  const radius = 0.4;
  const body = rigidBody.create(world, {
    shape: capsule.create({ halfHeightOfCylinder: 0.5, radius }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [-9, 2, 0],
    allowedDegreesOfFreedom: dof(true, true, true, false, false, false),
    friction: 0,
    linearDamping: 0,
  });
  stage.view(world, body, { color: 0x4dd0e1 });
  const mass = body.massProperties.mass;

  // The downward ray ignores the character itself.
  const queryFilter = filter.create(world.settings.layers);
  queryFilter.bodyFilter = (other) => other.id !== body.id;
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const springLine = segment(stage, 0xffe066, 0.03);
  const rideHeight = 1.5; // centre to ground
  const stiffness = 80;
  const damping = 9;
  const keys = trackKeys(stage);
  let direction = 1;

  stage.tick((dt) => {
    // Hover: a spring force along the ray, with damping on vertical speed (plus gravity's share).
    collector.reset();
    castRay(world, collector, raySettings, body.position, [0, -1, 0], rideHeight + 0.8, queryFilter);
    const grounded = collector.hit.status === CastRayStatus.COLLIDING;
    const distance = grounded ? collector.hit.fraction * (rideHeight + 0.8) : rideHeight + 0.8;
    const vy = body.motionProperties.linearVelocity[1];
    if (grounded && distance < rideHeight + 0.3) {
      const accel = stiffness * (rideHeight - distance) - damping * vy + 9.81;
      rigidBody.addForce(world, body, [0, accel * mass, 0], true);
      if (keys.jump) rigidBody.addLinearVelocity(world, body, [0, 0.8, 0]);
    }
    springLine.set([...body.position], [body.position[0], body.position[1] - distance, body.position[2]]);

    // Steer: a force pushing the horizontal velocity towards the wanted one.
    let wantX = keys.x;
    let wantZ = -keys.z;
    if (!keys.used) {
      if (body.position[0] > 9) direction = -1;
      if (body.position[0] < -9) direction = 1;
      wantX = direction;
      wantZ = 0;
    }
    const v = body.motionProperties.linearVelocity;
    rigidBody.addForce(world, body, [(wantX * 5 - v[0]) * mass * 6, 0, (wantZ * 5 - v[2]) * mass * 6], true);
    updateWorld(world, undefined, dt);
    stage.say(grounded ? `hovering ${distance.toFixed(2)} m above the ground` : 'in the air');
  });
  return stage.dispose;
};

export default mount;
