// Slow motion from the wrong scale: the same scene built in metres
// and in "pixels", drawn the same size
import * as THREE from 'three';
import { box, MotionType, rigidBody, updateWorld, type World } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 11], target: [0, 1.8, 0], spin: 0 });

  // One tower of boxes, built at `unit` world units per metre. Gravity stays 9.81 in both.
  const build = (unit: number, offset: number, color: number): { world: World; ids: number[]; group: THREE.Group } => {
    const { world, MOVING, STATIC } = quickWorld();
    const group = stage.add(new THREE.Group());
    group.position.x = offset;
    group.scale.setScalar(1 / unit); // drawn back at metre size
    const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [2.5 * unit, 0.5 * unit, 2 * unit] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5 * unit, 0] });
    group.add(stage.view(world, ground, { color: 0xd9d4c7 }).object);
    const ids: number[] = [];
    for (let i = 0; i < 6; i++) {
      const body = rigidBody.create(world, {
        shape: box.create({ halfExtents: [0.3 * unit, 0.3 * unit, 0.3 * unit] }),
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [0, 0, 0],
      });
      group.add(stage.view(world, body, { color }).object);
      ids.push(body.id);
    }
    return { world, ids, group };
  };
  const metres = build(1, -2.8, 0x7bd88f);
  const pixels = build(50, 2.8, 0xff6b6b);
  stage.label('1 unit = 1 m', () => [-2.8, 4.6, 0]);
  stage.label('1 unit = 1 px (50 px/m)', () => [2.8, 4.6, 0]);

  const drop = (): void => {
    for (const [side, unit] of [[metres, 1], [pixels, 50]] as const) {
      side.ids.forEach((id, i) => {
        const b = rigidBody.get(side.world, id)!;
        rigidBody.setTransform(side.world, b, [(i % 2 ? 0.12 : -0.12) * unit, (1 + i * 0.62) * unit, 0], [0, 0, 0, 1], true);
        rigidBody.setLinearVelocity(side.world, b, [0, 0, 0]);
        rigidBody.setAngularVelocity(side.world, b, [0, 0, 0]);
      });
    }
  };
  drop();
  stage.every(stage.preview ? 5000 : 8000, drop);

  stage.tick((dt) => {
    updateWorld(metres.world, undefined, dt);
    updateWorld(pixels.world, undefined, dt);
  });
  stage.say('same gravity, same picture: 50 px boxes are 50 m boxes to crashcat, so they fall in slow motion');
  return stage.dispose;
};

export default mount;
