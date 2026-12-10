// One ragdoll: eleven bodies joined by swing-twist joints and hinges
import {
  box,
  capsule,
  hingeConstraint,
  MotionType,
  type RigidBody,
  rigidBody,
  type Shape,
  sphere,
  swingTwistConstraint,
  type World,
} from 'crashcat';
import type { Vec3 } from 'mathcat';

export interface Ragdoll {
  bodies: number[];
  hinges: hingeConstraint.HingeConstraint[];
  joints: swingTwistConstraint.SwingTwistConstraint[];
}

/**
 * A 1.7 m figure standing at `at` (its feet), arms hanging. Every part has `userData` = `tag`, so a
 * listener can stop one ragdoll's overlapping parts colliding with each other.
 */
export function buildRagdoll(world: World, layer: number, at: Vec3, tag: number): Ragdoll {
  const p = (x: number, y: number, z = 0): Vec3 => [at[0] + x, at[1] + y, at[2] + z];
  const out: Ragdoll = { bodies: [], hinges: [], joints: [] };
  const part = (shape: Shape, position: Vec3): RigidBody => {
    const body = rigidBody.create(world, {
      shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: layer,
      position,
      userData: tag,
      friction: 0.7,
    });
    out.bodies.push(body.id);
    return body;
  };

  const pelvis = part(box.create({ halfExtents: [0.16, 0.1, 0.1] }), p(0, 1.0));
  const chest = part(box.create({ halfExtents: [0.18, 0.2, 0.11] }), p(0, 1.32));
  const head = part(sphere.create({ radius: 0.12 }), p(0, 1.67));
  const arm = capsule.create({ halfHeightOfCylinder: 0.13, radius: 0.05 });
  const thigh = capsule.create({ halfHeightOfCylinder: 0.15, radius: 0.07 });
  const shin = capsule.create({ halfHeightOfCylinder: 0.16, radius: 0.06 });

  // A swing-twist joint twists about `twist` and swings inside a cone round it.
  const joint = (a: RigidBody, b: RigidBody, at: Vec3, twist: Vec3, cone: number, twistLimit: number): void => {
    out.joints.push(
      swingTwistConstraint.create(world, {
        bodyIdA: a.id,
        bodyIdB: b.id,
        position1: at,
        position2: at,
        twistAxis1: twist,
        twistAxis2: twist,
        planeAxis1: [0, 0, 1],
        planeAxis2: [0, 0, 1],
        normalHalfConeAngle: cone,
        planeHalfConeAngle: cone,
        twistMinAngle: -twistLimit,
        twistMaxAngle: twistLimit,
      }),
    );
  };
  // Elbows and knees bend about the x axis, one way only.
  const hinge = (a: RigidBody, b: RigidBody, at: Vec3, min: number, max: number): void => {
    out.hinges.push(
      hingeConstraint.create(world, {
        bodyIdA: a.id,
        bodyIdB: b.id,
        pointA: at,
        pointB: at,
        hingeAxisA: [1, 0, 0],
        hingeAxisB: [1, 0, 0],
        normalAxisA: [0, -1, 0],
        normalAxisB: [0, -1, 0],
        limitsMin: min,
        limitsMax: max,
      }),
    );
  };

  joint(pelvis, chest, p(0, 1.1), [0, 1, 0], 0.4, 0.3);
  joint(chest, head, p(0, 1.53), [0, 1, 0], 0.6, 0.7);
  for (const side of [-1, 1]) {
    const upper = part(arm, p(side * 0.25, 1.32));
    const lower = part(arm, p(side * 0.25, 0.96));
    joint(chest, upper, p(side * 0.25, 1.5), [0, -1, 0], 1.3, 0.6);
    hinge(upper, lower, p(side * 0.25, 1.14), 0, 2.4);
    const upperLeg = part(thigh, p(side * 0.09, 0.68));
    const lowerLeg = part(shin, p(side * 0.09, 0.24));
    joint(pelvis, upperLeg, p(side * 0.09, 0.9), [0, -1, 0], 0.9, 0.3);
    hinge(upperLeg, lowerLeg, p(side * 0.09, 0.46), -2.4, 0);
  }
  return out;
}

/** Removes a ragdoll's joints, then its bodies. */
export function removeRagdoll(world: World, r: Ragdoll): void {
  for (const c of r.hinges) hingeConstraint.remove(world, c);
  for (const c of r.joints) swingTwistConstraint.remove(world, c);
  for (const id of r.bodies) {
    const body = rigidBody.get(world, id);
    if (body) rigidBody.remove(world, body);
  }
}
