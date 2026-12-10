// Fixed time step with interpolation: physics at a low fixed rate
// drawn smoothly between steps
import { box, type RigidBody, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import { createShapeHelper } from 'crashcat/three';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 5, 11],
    target: [0, 1.6, 0],
    spin: 0,
    hint: 'Left: drawn at the last step. Right: interpolated between the last two steps. Lower the rate to see it.',
  });

  // Two identical worlds, one per side, stepped together.
  const build = (offset: number): { world: World; ids: number[] } => {
    const { world, MOVING, STATIC } = quickWorld();
    const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [2.2, 0.5, 2.2] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [offset, -0.5, 0] });
    stage.view(world, ground, { color: 0xd9d4c7 });
    const ids: number[] = [];
    for (let i = 0; i < 6; i++) {
      const body = rigidBody.create(world, {
        shape: sphere.create({ radius: 0.3 }),
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [offset + (i - 2.5) * 0.7, 1 + i * 0.6, 0],
        restitution: 0.85,
        allowSleeping: false,
      });
      ids.push(body.id);
    }
    return { world, ids };
  };
  const left = build(-2.6);
  const right = build(2.6);
  for (const id of left.ids) stage.view(left.world, rigidBody.get(left.world, id)!, { color: 0xff6b6b });

  // The right side draws its own meshes: each body's pose is blended from the previous step to the current one.
  const meshes = right.ids.map((id) => {
    const helper = stage.own(createShapeHelper(rigidBody.get(right.world, id)!.shape, { material: new THREE.MeshStandardMaterial({ color: 0x7bd88f }) }));
    return stage.add(helper.object);
  });
  const prev = right.ids.map((id) => rigidBody.get(right.world, id)!.position.slice());
  stage.label('last step', () => [-2.6, 4.6, 0]);
  stage.label('interpolated', () => [2.6, 4.6, 0]);

  let hz = stage.preview ? 6 : 10;
  stage.slider('Physics rate', { min: 3, max: 60, step: 1, value: hz, format: (v) => `${v} Hz`, onInput: (v) => (hz = v) });
  const kick = (): void => {
    for (const side of [left, right]) {
      side.ids.forEach((id, i) => rigidBody.setLinearVelocity(side.world, rigidBody.get(side.world, id)!, [0, 6 + i * 0.4, 0]));
    }
  };
  stage.every(3000, kick);

  // The README's accumulator: step at exactly 1/hz however fast frames come.
  let accumulator = 0;
  stage.tick((dt) => {
    const step = 1 / hz;
    accumulator += dt;
    while (accumulator >= step) {
      right.ids.forEach((id, k) => (prev[k] = rigidBody.get(right.world, id)!.position.slice()));
      updateWorld(left.world, undefined, step);
      updateWorld(right.world, undefined, step);
      accumulator -= step;
    }
    const alpha = accumulator / step;
    right.ids.forEach((id, k) => {
      const body: RigidBody = rigidBody.get(right.world, id)!;
      const a = prev[k]!;
      meshes[k]!.position.set(
        a[0]! + (body.position[0] - a[0]!) * alpha,
        a[1]! + (body.position[1] - a[1]!) * alpha,
        a[2]! + (body.position[2] - a[2]!) * alpha,
      );
    });
    stage.say(`physics at ${hz} Hz, alpha = ${alpha.toFixed(2)} of the way to the next step`);
  });
  return stage.dispose;
};

export default mount;
