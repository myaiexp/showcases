// Collide Point, any: is this point inside a body? A pickup-zone style yes/no test
import {
  box,
  capsule,
  collidePoint,
  createAnyCollidePointCollector,
  createDefaultCollidePointSettings,
  cylinder,
  filter,
  MotionType,
  rigidBody,
  type Shape,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { dot } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 9, 8], target: [0, 0.8, 0], spin: 0 });
  const { world, STATIC } = quickWorld();

  const solid = (shape: Shape, position: Vec3, color: number): void => {
    const body = rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position });
    stage.view(world, body, { color, opacity: color === 0xb9bec9 ? 1 : 0.6 });
  };
  solid(box.create({ halfExtents: [8, 0.5, 5] }), [0, -0.5, 0], 0xb9bec9);
  solid(sphere.create({ radius: 1.3 }), [-3.4, 1.2, 0.4], 0xffb347);
  solid(box.create({ halfExtents: [1, 1, 1] }), [0, 1, -0.8], 0x6c8cff);
  solid(cylinder.create({ halfHeight: 1, radius: 1.1 }), [3.2, 1, 0.6], 0x7bd88f);
  solid(capsule.create({ halfHeightOfCylinder: 0.7, radius: 0.6 }), [0.6, 1.3, 2.4], 0xb48cff);

  const queryFilter = filter.create(world.settings.layers);
  const collector = createAnyCollidePointCollector();
  const pointSettings = createDefaultCollidePointSettings();
  const probe = dot(stage, 0xff6b6b, 0.2);

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    const point: Vec3 = [5.5 * Math.sin(t * 0.45), 0.9 + 0.5 * Math.sin(t * 1.3), 3 * Math.sin(t * 0.7)];
    probe.position.set(...point);

    collector.reset();
    collidePoint(world, collector, pointSettings, point, queryFilter);

    const inside = collector.hit !== null;
    (probe.material as THREE.MeshBasicMaterial).color.set(inside ? 0x7bd88f : 0xff6b6b);
    stage.say(inside ? 'inside a body' : 'in open space');
  });
  return stage.dispose;
};

export default mount;
