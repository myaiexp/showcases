// Cast Shape, any: does a growing cube still fit through the gap? A yes/no sweep
import {
  box,
  castShape,
  CastShapeStatus,
  createAnyCastShapeCollector,
  createDefaultCastShapeSettings,
  filter,
  MotionType,
  rigidBody,
  type Shape,
  updateWorld,
} from 'crashcat';
import { vec3, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { ghost } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-4, 9, 8], target: [0, 0, 0], spin: 0, hint: 'The cube size oscillates on its own; the slider takes over.' });
  const { world, STATIC } = quickWorld();

  const solid = (shape: Shape, position: Vec3, color: number): void => {
    const body = rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, position });
    stage.view(world, body, { color });
  };
  solid(box.create({ halfExtents: [8, 0.5, 5] }), [0, -0.5, 0], 0xb9bec9);
  // Two pillars leave a gap 2 m wide.
  solid(box.create({ halfExtents: [0.6, 1.6, 1.8] }), [0, 1.6, -2.8], 0x8a8f9c);
  solid(box.create({ halfExtents: [0.6, 1.6, 1.8] }), [0, 1.6, 2.8], 0x8a8f9c);

  // A unit cube (half extent 0.5); the scale argument resizes it for each cast.
  const cube = box.create({ halfExtents: [0.5, 0.5, 0.5] });
  const quaternion: [number, number, number, number] = [0, 0, 0, 1];
  const displacement: Vec3 = [8, 0, 0];
  const queryFilter = filter.create(world.settings.layers);
  const collector = createAnyCastShapeCollector();
  const castSettings = createDefaultCastShapeSettings();

  const from = ghost(stage, cube, 0x7bd88f, 0.5);
  const to = ghost(stage, cube, 0x7bd88f, 0.25);
  let size = 1.5;
  let manual = false;
  const slider = stage.slider('cube size', {
    min: 0.5, max: 2.5, step: 0.05, value: size,
    onInput: (v) => { size = v; manual = true; },
  });

  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    if (!manual) size = 1.5 + 0.9 * Math.sin(t * 0.8);
    slider?.set(size);
    const position: Vec3 = [-4, size / 2 + 0.01, 0];
    const scale: Vec3 = [size, size, size];

    collector.reset();
    castShape(world, collector, castSettings, cube, position, quaternion, scale, displacement, queryFilter);
    const blocked = collector.hit.status === CastShapeStatus.COLLIDING;

    from.position.set(...position);
    to.position.set(...vec3.add(vec3.create(), position, displacement));
    from.scale.setScalar(size);
    to.scale.setScalar(size);
    from.material.color.set(blocked ? 0xff6b6b : 0x7bd88f);
    to.material.color.set(blocked ? 0xff6b6b : 0x7bd88f);
    stage.say(`${size.toFixed(2)} m cube: ${blocked ? 'blocked' : 'fits through'}`);
  });
  return stage.dispose;
};

export default mount;
