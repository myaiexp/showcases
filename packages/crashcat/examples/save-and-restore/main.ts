// Save and restore a world: JSON.stringify the whole world
// JSON.parse it back later
import { box, capsule, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [7, 6, 9], target: [0, 1.5, 0], hint: 'Save, let it play, then restore; drag to orbit.' });
  const q = quickWorld();
  let world: World = q.world;
  const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [5, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: q.STATIC, position: [0, -0.5, 0] });
  const shapes = [box.create({ halfExtents: [0.3, 0.3, 0.3] }), sphere.create({ radius: 0.3 }), capsule.create({ halfHeightOfCylinder: 0.25, radius: 0.2 })];
  const colors = new Map<number, number>();
  colors.set(ground.id, 0xd9d4c7);
  for (let i = 0; i < (stage.preview ? 30 : 50); i++) {
    const body = rigidBody.create(world, {
      shape: shapes[i % 3]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: q.MOVING,
      position: [(Math.random() - 0.5) * 3, 2 + i * 0.4, (Math.random() - 0.5) * 3],
      quaternion: randomQuat(quat.create()),
    });
    colors.set(body.id, [0xff6b6b, 0xffb347, 0x4dd0e1, 0xb48cff][i % 4]!);
  }

  // A world is plain data, so a mesh per body is rebuilt from the pool after a restore.
  const showAll = (): void => {
    stage.clearViews();
    for (const body of world.bodies.pool) {
      if (!body._pooled) stage.view(world, body, { color: colors.get(body.id) });
    }
  };
  showAll();

  let saved: string | null = null;
  const save = (): void => {
    saved = JSON.stringify(world);
    stage.say(`saved: ${(saved.length / 1024).toFixed(0)} KB of JSON`);
  };
  const restore = (): void => {
    if (!saved) return;
    world = JSON.parse(saved) as World;
    showAll();
    stage.say('restored the saved world: every body, contact and solver cache');
  };
  stage.button('Save', save);
  stage.button('Restore', restore);
  if (stage.preview) {
    stage.after(1200, save);
    stage.every(5000, restore);
  } else {
    stage.after(1200, save);
  }

  stage.tick((dt) => updateWorld(world, undefined, dt));
  return stage.dispose;
};

export default mount;
