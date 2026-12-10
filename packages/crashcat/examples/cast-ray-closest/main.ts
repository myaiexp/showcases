// Cast Ray, closest: a sweeping ray reports its nearest hit point
// and the surface normal there
import {
  box,
  capsule,
  castRay,
  CastRayStatus,
  createClosestCastRayCollector,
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
import type { Mount } from '@/types.ts';
import { arrow, dot, segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [-5, 8, 9],
    target: [0.5, 0, 0],
    spin: 0,
    hint: 'The ray sweeps on its own; use the slider to aim it yourself.',
  });
  const { world, STATIC } = quickWorld();

  const names = new Map<number, string>();
  const solid = (name: string, shape: Shape, position: Vec3, color: number): void => {
    const body = rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position });
    stage.view(world, body, { color });
    names.set(body.id, name);
  };
  solid('floor', box.create({ halfExtents: [11, 0.5, 8] }), [0, -0.5, 0], 0xb9bec9);
  solid('red box', box.create({ halfExtents: [0.8, 0.8, 0.8] }), [1, 0.8, -2.6], 0xff6b6b);
  solid('orange sphere', sphere.create({ radius: 1 }), [2.5, 1, 0.5], 0xffb347);
  solid('green cylinder', cylinder.create({ halfHeight: 0.9, radius: 0.7 }), [0.5, 0.9, 2.8], 0x7bd88f);
  solid('blue capsule', capsule.create({ halfHeightOfCylinder: 0.6, radius: 0.5 }), [4.4, 1.1, -1.8], 0x6c8cff);
  solid('purple box', box.create({ halfExtents: [0.5, 0.7, 1.1] }), [5, 0.7, 2.4], 0xb48cff);

  // The ray is cast from the left; the filter has every layer enabled.
  const origin: Vec3 = [-8, 1, 0];
  const length = 24;
  const queryFilter = filter.create(world.settings.layers);
  const collector = createClosestCastRayCollector();
  const raySettings = createDefaultCastRaySettings();

  const beam = segment(stage, 0xff6b6b);
  const hitDot = dot(stage, 0xffe066, 0.16);
  const normalArrow = arrow(stage, 0xffe066);
  let angle = 0;
  let sweeping = true;
  const slider = stage.slider('aim', {
    min: -0.6, max: 0.6, step: 0.01, value: 0,
    onInput: (v) => { angle = v; sweeping = false; },
  });

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    if (sweeping) angle = 0.5 * Math.sin(t * 0.7);
    slider?.set(angle);
    const direction: Vec3 = vec3.normalize(vec3.create(), [Math.cos(angle), -0.04, Math.sin(angle)]);

    collector.reset();
    castRay(world, collector, raySettings, origin, direction, length, queryFilter);

    const hit = collector.hit;
    if (hit.status === CastRayStatus.COLLIDING) {
      const hitPoint = vec3.scaleAndAdd(vec3.create(), origin, direction, hit.fraction * length);
      const hitBody = rigidBody.get(world, hit.bodyIdB)!;
      const normal = rigidBody.getSurfaceNormal(vec3.create(), hitBody, hitPoint, hit.subShapeId);
      beam.set(origin, hitPoint);
      hitDot.position.set(...hitPoint);
      hitDot.visible = true;
      normalArrow.set(hitPoint, normal, 1.3);
      stage.say(`${names.get(hit.bodyIdB)} at ${(hit.fraction * length).toFixed(1)} m, normal (${normal.map((n) => n.toFixed(1)).join(', ')})`);
    } else {
      beam.set(origin, vec3.scaleAndAdd(vec3.create(), origin, direction, length));
      hitDot.visible = false;
      normalArrow.set(origin, direction, 0);
      stage.say('no hit');
    }
  });
  return stage.dispose;
};

export default mount;
