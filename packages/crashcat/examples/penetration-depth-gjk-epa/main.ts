// Penetration depth, the two stages: GJK for shallow contacts and separation
// EPA once shapes overlap
import {
  box,
  createPenetrationDepth,
  createSimplex,
  createSupport,
  penetrationDepthStepEPA,
  penetrationDepthStepGJK,
  PenetrationDepthStatus,
  registerAll,
  setShapeSupport,
  sphere,
  SupportFunctionMode,
} from 'crashcat';
import { mat4, quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { arrow, dot, ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 8], target: [0, 0, 0], spin: 0 });

  const slab = box.create({ halfExtents: [1.5, 0.8, 1] });
  const ball = sphere.create({ radius: 0.7 });
  ghost(stage, slab, 0x6c8cff, 0.8);
  const ballMesh = ghost(stage, ball, 0xffb347, 0.7);
  const a = dot(stage, 0xffffff, 0.12);
  const b = dot(stage, 0xff6b6b, 0.12);
  const axis = arrow(stage, 0xffe066);

  const supportA = createSupport();
  const supportB = createSupport();
  const depth = createPenetrationDepth();
  const simplex = createSimplex();

  stage.tick((dt, t) => {
    // The ball oscillates in x from clear of the box to deep inside it.
    const x = -2.6 + 2.6 * (1 + Math.sin(t * 0.7));
    const posB: Vec3 = [x, 0.35, 0.1];
    ballMesh.position.set(...posB);
    const transformBInA = mat4.fromRotationTranslation(mat4.create(), quat.create(), posB);

    // Stage 1: GJK on the shrunk cores, with the convex radii passed separately.
    setShapeSupport(supportA, slab, SupportFunctionMode.EXCLUDE_CONVEX_RADIUS, [1, 1, 1]);
    setShapeSupport(supportB, ball, SupportFunctionMode.EXCLUDE_CONVEX_RADIUS, [1, 1, 1]);
    supportB.hasTransform = true;
    mat4.copy(supportB.transform, transformBInA);
    penetrationDepthStepGJK(depth, simplex, supportA, supportB, supportA.convexRadius, supportB.convexRadius, [posB[0], posB[1], posB[2]], 1e-4);

    let stage2 = 'GJK only';
    if (depth.status === PenetrationDepthStatus.INDETERMINATE) {
      // Stage 2: the cores overlap, so refill the supports with their radii included and run EPA.
      setShapeSupport(supportA, slab, SupportFunctionMode.INCLUDE_CONVEX_RADIUS, [1, 1, 1]);
      setShapeSupport(supportB, ball, SupportFunctionMode.INCLUDE_CONVEX_RADIUS, [1, 1, 1]);
      supportB.hasTransform = true;
      mat4.copy(supportB.transform, transformBInA);
      penetrationDepthStepEPA(depth, supportA, supportB, 1e-4, simplex);
      stage2 = 'GJK then EPA';
    }

    const colliding = depth.status === PenetrationDepthStatus.COLLIDING;
    a.visible = colliding;
    b.visible = colliding;
    axis.object.visible = colliding;
    if (colliding) {
      a.position.set(...depth.pointA);
      b.position.set(...depth.pointB);
      const d = vec3.distance(depth.pointA, depth.pointB);
      axis.set(depth.pointB, vec3.normalize(vec3.create(), depth.penetrationAxis), 1);
      stage.say(`${stage2}: overlap ${d.toFixed(2)} m`);
    } else stage.say('NOT_COLLIDING');
  });
  return stage.dispose;
};

export default mount;
