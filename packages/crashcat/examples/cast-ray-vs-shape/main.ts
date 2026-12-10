// Cast Ray vs Shape: rays against a single shape's transform, no world needed
import {
  castRayVsShape,
  CastRayStatus,
  convexHull,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  EMPTY_SUB_SHAPE_ID,
  registerAll,
} from 'crashcat';
import { quat, vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { dot, ghost, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-1.5, 3, 7.5], target: [-1.5, 0, 0], spin: 0 });

  // One convex hull "gem", drawn by a ghost mesh; it is not a body, just a shape and a transform.
  const gem = convexHull.create({
    positions: [0, 1.4, 0, 1, 0.3, 0, -1, 0.3, 0, 0, 0.3, 1, 0, 0.3, -1, 0.7, 0.3, 0.7, -0.7, 0.3, 0.7, 0.7, 0.3, -0.7, -0.7, 0.3, -0.7, 0, -1.3, 0],
  });
  const mesh = ghost(stage, gem, 0x6c8cff, 1);

  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const rays = Array.from({ length: 13 }, () => ({ beam: segment(stage, 0xf4f1ea, 0.03), hit: dot(stage, 0xffe066, 0.1) }));
  const origin: Vec3 = [-4.5, 0, 0];

  stage.tick((dt, t) => {
    const rotation = quat.setAxisAngle(quat.create(), [0.3, 0.9, 0.3], 0.8 * t);
    mesh.quaternion.set(...rotation);
    rays.forEach((ray, i) => {
      const direction = vec3.normalize(vec3.create(), [4.5, (i / 12 - 0.5) * 3.2, 0]);
      collector.reset();
      castRayVsShape(
        collector, raySettings,
        origin[0], origin[1], origin[2],
        direction[0], direction[1], direction[2], 12,
        gem, EMPTY_SUB_SHAPE_ID, 0,
        0, 0, 0, rotation[0], rotation[1], rotation[2], rotation[3],
        1, 1, 1,
      );
      const hitting = collector.hit.status === CastRayStatus.COLLIDING;
      const end = vec3.scaleAndAdd(vec3.create(), origin, direction, hitting ? collector.hit.fraction * 12 : 6);
      ray.beam.set(origin, end);
      ray.hit.visible = hitting;
      ray.hit.position.set(...end);
    });
  });
  return stage.dispose;
};

export default mount;
