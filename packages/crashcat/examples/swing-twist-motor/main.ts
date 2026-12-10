// Swing-twist motors: drive a limb to target orientations in constraint space
import {
  box,
  capsule,
  compound,
  ConstraintSpace,
  MotionType,
  MotorState,
  rigidBody,
  sphere,
  swingTwistConstraint,
  updateWorld,
} from 'crashcat';
import { quat, type Quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 9], target: [0, 3.5, 0], spin: 0.1 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const shoulder = rigidBody.create(world, {
    shape: sphere.create({ radius: 0.35 }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 6, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
  });
  stage.view(world, shoulder, { color: 0x8a8f9c });
  const limb = rigidBody.create(world, {
    shape: compound.create({
      children: [
        { position: [0, 0, 0], quaternion: quat.create(), shape: capsule.create({ halfHeightOfCylinder: 1, radius: 0.25 }) },
        { position: [0, -1.5, 0], quaternion: quat.create(), shape: box.create({ halfExtents: [0.7, 0.2, 0.06] }) },
      ],
    }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 4.2, 0],
  });
  stage.view(world, limb, { color: 0x4dd0e1 });

  const joint = swingTwistConstraint.create(world, {
    bodyIdA: shoulder.id,
    bodyIdB: limb.id,
    position1: [0, 6, 0],
    position2: [0, 6, 0],
    twistAxis1: [0, -1, 0],
    twistAxis2: [0, -1, 0],
    planeAxis1: [1, 0, 0],
    planeAxis2: [1, 0, 0],
    space: ConstraintSpace.WORLD,
    normalHalfConeAngle: 1,
    planeHalfConeAngle: 1,
    twistMinAngle: -1.2,
    twistMaxAngle: 1.2,
  });
  for (const m of [joint.swingMotorSettings, joint.twistMotorSettings]) {
    m.springSettings.frequencyOrStiffness = 3;
    m.springSettings.damping = 1;
  }
  swingTwistConstraint.setSwingMotorState(joint, MotorState.POSITION);
  swingTwistConstraint.setTwistMotorState(joint, MotorState.POSITION);

  // Target orientations in constraint space: its x axis is the twist axis.
  const targets: { q: Quat; label: string }[] = [
    { q: quat.setAxisAngle(quat.create(), [0, 0, 1], 0.8), label: 'swing about z' },
    { q: quat.setAxisAngle(quat.create(), [0, 1, 0], 0.8), label: 'swing about y' },
    { q: quat.setAxisAngle(quat.create(), [1, 0, 0], 1), label: 'twist about x' },
    { q: quat.create(), label: 'straight' },
  ];
  let n = 0;
  const next = (): void => {
    const t = targets[n++ % targets.length]!;
    swingTwistConstraint.setTargetOrientationCS(joint, t.q);
    stage.say(`target: ${t.label}`);
  };
  next();
  stage.every(2200, next);
  stage.tick((dt) => updateWorld(world, undefined, dt));
  return stage.dispose;
};

export default mount;
