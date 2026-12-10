// Avalanche: a stream of mixed shapes tumbles down a slope, through posts, into a heap
import {
  box,
  capsule,
  convexHull,
  cylinder,
  MotionType,
  rigidBody,
  type Shape,
  sphere,
  updateWorld,
} from 'crashcat';
import { quat, randomQuat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [15, 9, 13],
    target: [0, 2, 0],
    hint: 'Click to fire a heavy ball into the slope; drag to orbit.',
  });
  const { world, MOVING, STATIC } = quickWorld();

  // A tilted slab for the slope, a floor below, and a row of posts to break the flow.
  const tilt = quat.setAxisAngle(quat.create(), [0, 0, 1], -0.42);
  const slope = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.3, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [-4, 5, 0],
    quaternion: tilt,
    friction: 0.4,
  });
  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [16, 0.5, 9] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [4, -0.5, 0],
  });
  stage.view(world, slope, { color: 0xd9d4c7 });
  stage.view(world, floor, { color: 0x8a8f9c });
  for (let i = 0; i < 4; i++) {
    const post = rigidBody.create(world, {
      shape: cylinder.create({ halfHeight: 1, radius: 0.35 }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [5, 1, -3 + i * 2],
    });
    stage.view(world, post, { color: 0x5b6270 });
  }

  // Shapes are created once and shared by every body that uses them.
  const gem = convexHull.create({
    positions: [0, 0.6, 0, 0.5, 0, 0, -0.5, 0, 0, 0, 0, 0.5, 0, 0, -0.5, 0, -0.6, 0, 0.3, 0.3, 0.3],
  });
  const shapes: Shape[] = [
    box.create({ halfExtents: [0.35, 0.35, 0.35] }),
    sphere.create({ radius: 0.4 }),
    capsule.create({ halfHeightOfCylinder: 0.3, radius: 0.25 }),
    cylinder.create({ halfHeight: 0.3, radius: 0.35 }),
    gem,
  ];

  const top = (): [number, number, number] => [-9 + Math.random(), 10 + Math.random() * 2, (Math.random() - 0.5) * 6];
  const count = stage.preview ? 45 : 140;
  const ids: number[] = [];
  let spawned = 0;
  stage.every(stage.preview ? 90 : 60, () => {
    if (spawned >= count) return;
    const body = rigidBody.create(world, {
      shape: shapes[spawned % shapes.length]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: top(),
      quaternion: randomQuat(quat.create()),
      friction: 0.5,
      restitution: 0.2,
    });
    stage.view(world, body);
    ids.push(body.id);
    spawned++;
  });

  // Bodies that slide off the floor go back to the top of the slope.
  stage.every(500, () => {
    for (const id of ids) {
      const body = rigidBody.get(world, id);
      if (!body || body.position[1] > -6) continue;
      rigidBody.setTransform(world, body, top(), randomQuat(quat.create()), true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, body, [0, 0, 0]);
    }
  });

  // Every few seconds in a card, and on click in the full view, a heavy ball ploughs in.
  const ball = sphere.create({ radius: 0.7, density: 6000 });
  const fire = (origin: [number, number, number], direction: [number, number, number]): void => {
    const shot = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: origin,
    });
    rigidBody.setLinearVelocity(world, shot, vec3.scale(vec3.create(), direction, 28));
    stage.view(world, shot, { color: 0xf4f1ea });
    stage.after(6000, () => rigidBody.remove(world, shot));
  };
  stage.click((e) => {
    const { origin, direction } = stage.ray(e);
    fire(origin as [number, number, number], direction as [number, number, number]);
  });
  if (stage.preview) stage.every(5000, () => fire([16, 4, 2], [-0.96, -0.12, -0.2]));

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`${count} dynamic bodies: boxes, spheres, capsules, cylinders and convex hulls`);
  return stage.dispose;
};

export default mount;
