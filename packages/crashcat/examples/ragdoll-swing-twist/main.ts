// A ragdoll: capsule limbs joined to a box torso by swing-twist constraints
// with joint limits
import {
  box,
  capsule,
  ConstraintSpace,
  MotionType,
  type RigidBody,
  rigidBody,
  type Shape,
  sphere,
  swingTwistConstraint,
  updateWorld,
} from 'crashcat';
import { quat, type Quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [4, 3, 7], target: [-0.5, 2.3, 0], spin: 0.1 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const ramp = rigidBody.create(world, {
    shape: box.create({ halfExtents: [3, 0.25, 2.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 1.2, 0],
    quaternion: quat.setAxisAngle(quat.create(), [0, 0, 1], -0.5),
  });
  stage.view(world, ramp, { color: 0x8a8f9c });

  const home = new Map<number, { position: Vec3; quaternion: Quat }>();
  const part = (shape: Shape, position: Vec3, color: number): RigidBody => {
    const body = rigidBody.create(world, { shape, motionType: MotionType.DYNAMIC, objectLayer: MOVING, position, friction: 0.6 });
    stage.view(world, body, { color });
    home.set(body.id, { position, quaternion: [0, 0, 0, 1] });
    return body;
  };

  // The body hangs at y0 = 5 above the ramp's top end, a little tilted by the spawn offset.
  const x0 = -1.2;
  const y0 = 4.5;
  const torso = part(box.create({ halfExtents: [0.35, 0.5, 0.2] }), [x0, y0 + 1.2, 0], 0x6c8cff);
  const head = part(sphere.create({ radius: 0.25 }), [x0, y0 + 2.0, 0], 0xffe066);
  const limb = capsule.create({ halfHeightOfCylinder: 0.25, radius: 0.13 });
  const leg = capsule.create({ halfHeightOfCylinder: 0.3, radius: 0.15 });
  const armL = part(limb, [x0 - 0.55, y0 + 1.25, 0], 0xff8ad8);
  const armR = part(limb, [x0 + 0.55, y0 + 1.25, 0], 0xff8ad8);
  const legL = part(leg, [x0 - 0.18, y0 + 0.2, 0], 0x4dd0e1);
  const legR = part(leg, [x0 + 0.18, y0 + 0.2, 0], 0x4dd0e1);

  // One joint: pivot in world space, twist axis along the limb, plane axis across it.
  const joint = (
    a: RigidBody, b: RigidBody, pivot: Vec3, twist: Vec3,
    swing: number, plane: number, twistRange: number,
  ): void => {
    swingTwistConstraint.create(world, {
      bodyIdA: a.id,
      bodyIdB: b.id,
      position1: pivot,
      position2: pivot,
      twistAxis1: twist,
      twistAxis2: twist,
      planeAxis1: [1, 0, 0],
      planeAxis2: [1, 0, 0],
      space: ConstraintSpace.WORLD,
      normalHalfConeAngle: swing,
      planeHalfConeAngle: plane,
      twistMinAngle: -twistRange,
      twistMaxAngle: twistRange,
    });
  };
  joint(torso, head, [x0, y0 + 1.72, 0], [0, 1, 0], 0.5, 0.5, 0.5);
  joint(torso, armL, [x0 - 0.5, y0 + 1.5, 0], [0, -1, 0], 1.3, 1.3, 0.6);
  joint(torso, armR, [x0 + 0.5, y0 + 1.5, 0], [0, -1, 0], 1.3, 1.3, 0.6);
  joint(torso, legL, [x0 - 0.18, y0 + 0.7, 0], [0, -1, 0], 0.8, 0.8, 0.3);
  joint(torso, legR, [x0 + 0.18, y0 + 0.7, 0], [0, -1, 0], 0.8, 0.8, 0.3);

  // Pick the ragdoll up and drop it again every few seconds.
  const reset = (): void => {
    for (const [id, pose] of home) {
      const body = rigidBody.get(world, id);
      if (!body) continue;
      rigidBody.setTransform(world, body, pose.position, pose.quaternion, true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, body, [0, 0, 0]);
    }
  };
  stage.every(5000, reset);
  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('5 swing-twist joints: neck, two shoulders, two hips');
  return stage.dispose;
};

export default mount;
