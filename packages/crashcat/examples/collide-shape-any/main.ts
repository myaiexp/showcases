// Collide Shape, any: placement validation for a crate
// that glides over the floor
import {
  box,
  collideShape,
  createAnyCollideShapeCollector,
  createDefaultCollideShapeSettings,
  cylinder,
  filter,
  MotionType,
  rigidBody,
  type Shape,
  sphere,
  updateWorld,
} from 'crashcat';
import { quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 10, 7], target: [0, 0, 0], spin: 0 });
  const { world, STATIC } = quickWorld();

  const solid = (shape: Shape, position: Vec3, color: number): void => {
    const body = rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position });
    stage.view(world, body, { color });
  };
  solid(box.create({ halfExtents: [8, 0.5, 5] }), [0, -0.5, 0], 0xb9bec9);
  solid(cylinder.create({ halfHeight: 0.8, radius: 0.9 }), [-3.5, 0.8, -1], 0x7bd88f);
  solid(sphere.create({ radius: 1 }), [-0.5, 1, 1.2], 0xffb347);
  solid(box.create({ halfExtents: [0.4, 0.8, 1.6] }), [3, 0.8, -0.5], 0xb48cff);

  const crate = box.create({ halfExtents: [0.7, 0.7, 0.7] });
  const scale: Vec3 = [1, 1, 1];
  const queryFilter = filter.create(world.settings.layers);
  const collector = createAnyCollideShapeCollector();
  const overlapSettings = createDefaultCollideShapeSettings();
  const preview = ghost(stage, crate, 0x7bd88f, 0.6);

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    const position: Vec3 = [5.5 * Math.sin(t * 0.4), 0.7, 3 * Math.sin(t * 0.63)];
    const rotation = quat.setAxisAngle(quat.create(), [0, 1, 0], t * 0.5);
    preview.position.set(...position);
    preview.quaternion.set(...rotation);

    collector.reset();
    collideShape(world, collector, overlapSettings, crate, position, rotation, scale, queryFilter);

    const overlaps = collector.hit !== null;
    preview.material.color.set(overlaps ? 0xff6b6b : 0x7bd88f);
    stage.say(overlaps ? 'overlaps: cannot place here' : 'free: can place here');
  });
  return stage.dispose;
};

export default mount;
