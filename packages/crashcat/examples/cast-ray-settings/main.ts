// Cast Ray settings: treatConvexAsSolid and collideWithBackfaces for rays that start inside a shape
import {
  box,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
  createDefaultCastRaySettings,
  filter,
  MotionType,
  rigidBody,
  sphere,
  triangleMesh,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { dot, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6, 9], target: [0, 1, 0], spin: 0, hint: 'Flip the two settings; both rays start inside their shape.' });
  const { world, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  // Left: a convex sphere. Right: the same size of cube as a triangle mesh (a hollow shell, outward-facing triangles).
  const ball = rigidBody.create(world, { shape: sphere.create({ radius: 1.5 }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [-3.2, 1.5, 0] });
  stage.view(world, ball, { color: 0xff8ad8, opacity: 0.45 });
  const h = 1.5;
  const cube = triangleMesh.create({
    positions: [-h, -h, -h, h, -h, -h, h, h, -h, -h, h, -h, -h, -h, h, h, -h, h, h, h, h, -h, h, h],
    indices: [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 7, 6, 3, 6, 2, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5],
  });
  const shell = rigidBody.create(world, { shape: cube, motionType: MotionType.STATIC, objectLayer: STATIC, position: [3.2, 1.5, 0] });
  stage.view(world, shell, { color: 0x4dd0e1, opacity: 0.45 });

  const queryFilter = filter.create(world.settings.layers);
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const toggles = [
    stage.toggle('treatConvexAsSolid', { checked: raySettings.treatConvexAsSolid, onChange: (v) => (raySettings.treatConvexAsSolid = v) }),
    stage.toggle('collideWithBackfaces', { checked: raySettings.collideWithBackfaces, onChange: (v) => (raySettings.collideWithBackfaces = v) }),
  ];
  stage.every(2500, () => {
    if (!stage.preview) return;
    raySettings.treatConvexAsSolid = !raySettings.treatConvexAsSolid;
    if (raySettings.treatConvexAsSolid) raySettings.collideWithBackfaces = !raySettings.collideWithBackfaces;
    toggles[0]?.set(raySettings.treatConvexAsSolid);
    toggles[1]?.set(raySettings.collideWithBackfaces);
  });

  const rays = [
    { origin: [-3.2, 1.5, 0] as Vec3, beam: segment(stage, 0xffe066), hit: dot(stage, 0xffe066, 0.18), start: dot(stage, 0xffffff, 0.1) },
    { origin: [3.2, 1.5, 0] as Vec3, beam: segment(stage, 0xffe066), hit: dot(stage, 0xffe066, 0.18), start: dot(stage, 0xffffff, 0.1) },
  ];
  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    const angle = t * 0.7;
    const direction: Vec3 = [Math.cos(angle), 0.2 * Math.sin(t), Math.sin(angle)];
    const reports: string[] = [];
    for (const ray of rays) {
      collector.reset();
      castRay(world, collector, raySettings, ray.origin, direction, 4, queryFilter);
      const hit = collector.hit.status === CastRayStatus.COLLIDING;
      const d = hit ? collector.hit.fraction * 4 : 4;
      const end: Vec3 = [ray.origin[0] + direction[0] * d, ray.origin[1] + direction[1] * d, ray.origin[2] + direction[2] * d];
      ray.beam.set(ray.origin, end);
      ray.start.position.set(...ray.origin);
      ray.hit.visible = hit;
      ray.hit.position.set(...end);
      reports.push(hit ? `${(collector.hit.fraction * 4).toFixed(1)} m` : 'no hit');
    }
    stage.say(`sphere: ${reports[0]}   mesh cube: ${reports[1]}`);
  });
  return stage.dispose;
};

export default mount;
