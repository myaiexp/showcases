// GJK closest points: the nearest pair of points on two convex shapes, from their support functions
import {
  capsule,
  convexHull,
  createGjkClosestPoints,
  createSupport,
  gjkClosestPoints,
  registerAll,
  setShapeSupport,
  SupportFunctionMode,
} from 'crashcat';
import { mat4, quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { dot, ghost, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 8], target: [0, 0, 0], spin: 0 });

  const gem = convexHull.create({
    positions: [0, 1.4, 0, 1, 0.3, 0, -1, 0.3, 0, 0, 0.3, 1, 0, 0.3, -1, 0.7, 0.3, 0.7, -0.7, 0.3, 0.7, 0.7, 0.3, -0.7, -0.7, 0.3, -0.7, 0, -1.3, 0],
  });
  const pill = capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.35 });
  const gemMesh = ghost(stage, gem, 0x6c8cff, 1);
  const pillMesh = ghost(stage, pill, 0xffb347, 1);
  const link = segment(stage, 0xffffff, 0.03);
  const a = dot(stage, 0xffffff, 0.12);
  const b = dot(stage, 0xffffff, 0.12);

  // One Support per shape: filled once with the shape, then given a world transform each frame.
  const supportA = createSupport();
  const supportB = createSupport();
  const result = createGjkClosestPoints();
  const direction: Vec3 = [1, 0, 0];

  stage.tick((dt, t) => {
    const qA = quat.setAxisAngle(quat.create(), [0.3, 0.9, 0.3], 0.5 * t);
    const posB: Vec3 = [3.2 * Math.sin(t * 0.6), 1.2 * Math.sin(t * 0.9), 0.6 * Math.cos(t * 0.5)];
    const qB = quat.setAxisAngle(quat.create(), [0, 0, 1], 0.7 * t);
    gemMesh.quaternion.set(...qA);
    pillMesh.position.set(...posB);
    pillMesh.quaternion.set(...qB);

    setShapeSupport(supportA, gem, SupportFunctionMode.INCLUDE_CONVEX_RADIUS, [1, 1, 1]);
    setShapeSupport(supportB, pill, SupportFunctionMode.INCLUDE_CONVEX_RADIUS, [1, 1, 1]);
    // The fill resets the transform, so set it after: both shapes are expressed in world space.
    supportA.hasTransform = true;
    mat4.fromRotationTranslation(supportA.transform, qA, [0, 0, 0]);
    supportB.hasTransform = true;
    mat4.fromRotationTranslation(supportB.transform, qB, posB);

    gjkClosestPoints(result, supportA, supportB, 1e-4, direction, 1e6);

    // squaredDistance 0: overlapping. Otherwise pointA and pointB are the nearest points.
    const overlapping = result.squaredDistance === 0;
    link.mesh.visible = !overlapping;
    a.visible = !overlapping;
    b.visible = !overlapping;
    if (!overlapping) {
      link.set(result.pointA, result.pointB);
      a.position.set(...result.pointA);
      b.position.set(...result.pointB);
    }
    stage.say(overlapping ? 'squaredDistance = 0: the shapes overlap' : `distance ${Math.sqrt(result.squaredDistance).toFixed(2)} m`);
  });
  return stage.dispose;
};

export default mount;
