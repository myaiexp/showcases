// Collide Point, all: every body that contains a point
// across overlapping solids
import {
  box,
  collidePoint,
  createAllCollidePointCollector,
  createDefaultCollidePointSettings,
  filter,
  MotionType,
  rigidBody,
  type Shape,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { dot } from '../../shared/marks.ts';
import { createStage, type View } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 8, 8], target: [0, 1, 0], spin: 0 });
  const { world, STATIC } = quickWorld();

  const views = new Map<number, { view: View; color: number }>();
  const solid = (shape: Shape, position: Vec3, color: number, show = true): void => {
    const body = rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position });
    const view = stage.view(world, body, { color, opacity: show ? 0.45 : 1 });
    if (show) views.set(body.id, { view, color });
  };
  solid(box.create({ halfExtents: [8, 0.5, 5] }), [0, -0.5, 0], 0xb9bec9, false);
  solid(sphere.create({ radius: 1.8 }), [-1.1, 1.5, 0], 0xff6b6b);
  solid(sphere.create({ radius: 1.8 }), [1.1, 1.5, 0.3], 0x6c8cff);
  solid(box.create({ halfExtents: [1.3, 1.3, 1.3] }), [0, 1.3, -0.9], 0x7bd88f);

  const queryFilter = filter.create(world.settings.layers);
  const collector = createAllCollidePointCollector();
  const pointSettings = createDefaultCollidePointSettings();
  const probe = dot(stage, 0xffffff, 0.15);

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    const point: Vec3 = [3.2 * Math.sin(t * 0.5), 1.4 + 0.6 * Math.sin(t * 0.9), 1.2 * Math.sin(t * 0.8 + 1)];
    probe.position.set(...point);

    collector.reset();
    collidePoint(world, collector, pointSettings, point, queryFilter);

    const inside = new Set(collector.hits.map((h) => h.bodyIdB));
    for (const [id, { view, color }] of views) {
      view.material.color.set(inside.has(id) ? 0xffffff : color);
      view.material.opacity = inside.has(id) ? 0.7 : 0.45;
    }
    probe.scale.setScalar(1 + inside.size * 0.6);
    (probe.material as THREE.MeshBasicMaterial).color.set(inside.size === 0 ? 0xffffff : 0xffe066);
    stage.say(`point is inside ${collector.hits.length} bod${collector.hits.length === 1 ? 'y' : 'ies'}`);
  });
  return stage.dispose;
};

export default mount;
