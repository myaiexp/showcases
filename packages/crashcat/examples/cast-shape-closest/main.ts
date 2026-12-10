// Cast Shape, closest: sweep a sphere and stop it
// where it first touches something
import {
  box,
  castShape,
  CastShapeStatus,
  createClosestCastShapeCollector,
  createDefaultCastShapeSettings,
  cylinder,
  filter,
  MotionType,
  rigidBody,
  type Shape,
  sphere,
  updateWorld,
} from 'crashcat';
import { vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { arrow, dot, ghost, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-3, 9, 9], target: [0.5, 0, 0], spin: 0, hint: 'The sweep slides sideways on its own.' });
  const { world, STATIC } = quickWorld();

  const solid = (shape: Shape, position: Vec3, color: number): void => {
    const body = rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position });
    stage.view(world, body, { color });
  };
  solid(box.create({ halfExtents: [10, 0.5, 6] }), [0, -0.5, 0], 0xb9bec9);
  solid(box.create({ halfExtents: [0.8, 0.9, 0.8] }), [1.5, 0.9, -1.6], 0xff6b6b);
  solid(cylinder.create({ halfHeight: 0.9, radius: 0.8 }), [3, 0.9, 1.2], 0x7bd88f);
  solid(sphere.create({ radius: 1 }), [4.8, 1, -0.4], 0x6c8cff);

  // The swept shape: a sphere starting on the left and moving 12 m to the right.
  const probe = sphere.create({ radius: 0.6 });
  const quaternion: [number, number, number, number] = [0, 0, 0, 1];
  const scale: Vec3 = [1, 1, 1];
  const displacement: Vec3 = [12, 0, 0];
  const queryFilter = filter.create(world.settings.layers);
  const collector = createClosestCastShapeCollector();
  const castSettings = createDefaultCastShapeSettings();

  const start = ghost(stage, probe, 0xf4f1ea, 0.25);
  const stop = ghost(stage, probe, 0xffe066, 0.75);
  const path = segment(stage, 0xf4f1ea, 0.03);
  const contact = dot(stage, 0xff6b6b, 0.14);
  const normalArrow = arrow(stage, 0xff6b6b);

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    const position: Vec3 = [-6, 0.9, 2 * Math.sin(t * 0.6)];

    collector.reset();
    castShape(world, collector, castSettings, probe, position, quaternion, scale, displacement, queryFilter);

    const hit = collector.hit;
    const end = vec3.add(vec3.create(), position, displacement);
    start.position.set(...position);
    path.set(position, end);
    if (hit.status === CastShapeStatus.COLLIDING) {
      const stopAt = vec3.scaleAndAdd(vec3.create(), position, displacement, hit.fraction);
      stop.position.set(...stopAt);
      contact.position.set(...hit.pointB);
      contact.visible = true;
      // hit.normal points from the hit body back towards the swept shape.
      normalArrow.set(hit.pointB, hit.normal, 1.2);
      stage.say(`first contact at fraction ${hit.fraction.toFixed(2)}`);
    } else {
      stop.position.set(...end);
      contact.visible = false;
      normalArrow.set(end, [0, 1, 0], 0);
      stage.say('nothing in the way: fraction 1');
    }
  });
  return stage.dispose;
};

export default mount;
