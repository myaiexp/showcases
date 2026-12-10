// GJK cast ray: a ray against a convex shape's support function, no collision world
import { convexHull, createGjkCastRayResult, createSupport, gjkCastRay, registerAll, setHullSupport, SupportFunctionMode } from 'crashcat';
import { mat4, quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { dot, ghost, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-1.5, 3, 7.5], target: [-1.5, 0, 0], spin: 0 });

  const gem = convexHull.create({
    positions: [0, 1.4, 0, 1, 0.3, 0, -1, 0.3, 0, 0, 0.3, 1, 0, 0.3, -1, 0.7, 0.3, 0.7, -0.7, 0.3, 0.7, 0.7, 0.3, -0.7, -0.7, 0.3, -0.7, 0, -1.3, 0],
  });
  const mesh = ghost(stage, gem, 0x6c8cff, 1);
  const support = createSupport();
  const result = createGjkCastRayResult();
  const rays = Array.from({ length: 13 }, () => ({ beam: segment(stage, 0xf4f1ea, 0.03), hit: dot(stage, 0xffe066, 0.1) }));
  const origin: Vec3 = [-4.5, 0, 0];

  stage.tick((dt, t) => {
    const rotation = quat.setAxisAngle(quat.create(), [0.3, 0.9, 0.3], 0.8 * t);
    mesh.quaternion.set(...rotation);
    setHullSupport(support, gem, SupportFunctionMode.INCLUDE_CONVEX_RADIUS, [1, 1, 1]);
    support.hasTransform = true;
    mat4.fromRotationTranslation(support.transform, rotation, [0, 0, 0]);

    let hits = 0;
    rays.forEach((ray, i) => {
      // The direction's length is the ray's reach: lambda 1 is the end of the vector.
      const direction: Vec3 = [9, (i / 12 - 0.5) * 3.4, 0];
      gjkCastRay(result, origin, direction, 1e-4, support, 1);
      const end: Vec3 = result.isHitFound
        ? [origin[0] + direction[0] * result.lambda, origin[1] + direction[1] * result.lambda, 0]
        : [origin[0] + direction[0] * 0.6, origin[1] + direction[1] * 0.6, 0];
      ray.beam.set(origin, end);
      ray.hit.visible = result.isHitFound;
      ray.hit.position.set(...end);
      if (result.isHitFound) hits++;
    });
    stage.say(`${hits} of ${rays.length} rays hit`);
  });
  return stage.dispose;
};

export default mount;
