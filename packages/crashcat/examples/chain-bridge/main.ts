// A rope bridge: planks chained with hinge constraints, loaded with rolling balls
import {
  box,
  ConstraintSpace,
  hingeConstraint,
  MotionType,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import { quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 15], target: [0, 1.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const bank = (x: number): ReturnType<typeof rigidBody.create> => {
    const body = rigidBody.create(world, {
      shape: box.create({ halfExtents: [3, 1.5, 3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 0.5, 0],
    });
    stage.view(world, body, { color: 0x8a8f9c });
    return body;
  };
  const left = bank(-7.5);
  const right = bank(7.5);

  // Joints lie on a shallow arc between the banks' top edges; each plank spans two joints.
  const n = 10;
  const joints: Vec3[] = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    return [-4.5 + 9 * u, 2 - 1.2 * Math.sin(Math.PI * u), 0];
  });
  let previous = left;
  for (let i = 0; i < n; i++) {
    const a = joints[i]!;
    const b = joints[i + 1]!;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const plank = rigidBody.create(world, {
      shape: box.create({ halfExtents: [length / 2, 0.08, 1.2] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0],
      quaternion: quat.setAxisAngle(quat.create(), [0, 0, 1], Math.atan2(b[1] - a[1], b[0] - a[0])),
      friction: 0.8,
    });
    stage.view(world, plank, { color: i % 2 === 0 ? 0xffb347 : 0xe89a3a });
    hingeConstraint.create(world, {
      bodyIdA: previous.id,
      bodyIdB: plank.id,
      pointA: a,
      pointB: a,
      hingeAxisA: [0, 0, 1],
      hingeAxisB: [0, 0, 1],
      normalAxisA: [1, 0, 0],
      normalAxisB: [1, 0, 0],
      space: ConstraintSpace.WORLD,
    });
    previous = plank;
  }
  // The last hinge joins the final plank to the right bank.
  hingeConstraint.create(world, {
    bodyIdA: right.id,
    bodyIdB: previous.id,
    pointA: joints[n]!,
    pointB: joints[n]!,
    hingeAxisA: [0, 0, 1],
    hingeAxisB: [0, 0, 1],
    normalAxisA: [1, 0, 0],
    normalAxisB: [1, 0, 0],
    space: ConstraintSpace.WORLD,
  });

  const ball = sphere.create({ radius: 0.4 });
  const crate = box.create({ halfExtents: [0.35, 0.35, 0.35] });
  let count = 0;
  stage.every(1800, () => {
    const isBall = count++ % 2 === 0;
    const body = rigidBody.create(world, {
      shape: isBall ? ball : crate,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-6, 3.1, (Math.random() - 0.5) * 1.2],
      friction: 0.6,
    });
    rigidBody.setLinearVelocity(world, body, [4.5, 0, 0]);
    stage.view(world, body);
    stage.after(10000, () => rigidBody.remove(world, body));
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  return stage.dispose;
};

export default mount;
