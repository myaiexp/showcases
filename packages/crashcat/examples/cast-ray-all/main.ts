// Cast Ray, all: every body along a ray is reported, not just the nearest
import {
  box,
  capsule,
  castRay,
  CastRayStatus,
  createAllCastRayCollector,
  createDefaultCastRaySettings,
  cylinder,
  filter,
  MotionType,
  rigidBody,
  type Shape,
  sphere,
  updateWorld,
} from 'crashcat';
import { vec3, type Vec3 } from 'mathcat';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { dot, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-3, 9, 9], target: [1, 0, 0], spin: 0 });
  const { world, STATIC } = quickWorld();

  const solid = (shape: Shape, position: Vec3, color: number): void => {
    const body = rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position });
    stage.view(world, body, { color, opacity: color === 0xb9bec9 ? 1 : 0.8 });
  };
  solid(box.create({ halfExtents: [10, 0.5, 6] }), [0, -0.5, 0], 0xb9bec9);
  solid(sphere.create({ radius: 0.9 }), [-3.5, 1, -0.3], 0xff6b6b);
  solid(box.create({ halfExtents: [0.7, 0.8, 0.9] }), [-1.3, 0.8, 0.5], 0xffb347);
  solid(cylinder.create({ halfHeight: 0.8, radius: 0.8 }), [1, 0.8, -0.4], 0x7bd88f);
  solid(capsule.create({ halfHeightOfCylinder: 0.5, radius: 0.7 }), [3.2, 1.2, 0.4], 0x4dd0e1);
  solid(sphere.create({ radius: 0.8 }), [5.3, 0.8, -0.2], 0xb48cff);

  const direction: Vec3 = [1, 0, 0];
  const length = 18;
  const queryFilter = filter.create(world.settings.layers);
  const collector = createAllCastRayCollector();
  const raySettings = createDefaultCastRaySettings();
  const beam = segment(stage, 0xf4f1ea, 0.03);
  const dots = Array.from({ length: 6 }, () => dot(stage, 0xffffff, 0.18));

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    // The ray slides sideways, so the set of bodies it crosses keeps changing.
    const origin: Vec3 = [-8, 1, 1.6 * Math.sin(t * 0.8)];

    collector.reset();
    castRay(world, collector, raySettings, origin, direction, length, queryFilter);

    // The hits are in no particular order: sort by fraction to number them along the ray.
    const hits = collector.hits.filter((h) => h.status === CastRayStatus.COLLIDING).sort((a, b) => a.fraction - b.fraction);
    beam.set(origin, vec3.scaleAndAdd(vec3.create(), origin, direction, length));
    dots.forEach((d, i) => {
      const hit = hits[i];
      d.visible = hit !== undefined;
      if (!hit) return;
      d.position.set(...vec3.scaleAndAdd(vec3.create(), origin, direction, hit.fraction * length));
      (d.material as THREE.MeshBasicMaterial).color.setHSL(0.14 - i * 0.04, 1, 0.6);
    });
    stage.say(`${hits.length} hit${hits.length === 1 ? '' : 's'} along the ray`);
  });
  return stage.dispose;
};

export default mount;
