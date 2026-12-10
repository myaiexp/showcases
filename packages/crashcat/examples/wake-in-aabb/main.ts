// The floor under sleeping boxes is removed; wakeInAABB drops only those
// in a box
import * as THREE from 'three';
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage, type View } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [4, 5, 13], target: [0, 1.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const ground = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, ground, { color: 0xc7cbd4 });

  // The region that will be woken: x in [-5, 0].
  const region: [number, number, number, number, number, number] = [-5, 0, -3, 0, 6, 3];
  const outline = stage.add(
    new THREE.Box3Helper(new THREE.Box3(new THREE.Vector3(...region.slice(0, 3)), new THREE.Vector3(...region.slice(3))), 0xffe066),
  );

  const AWAKE = new THREE.Color(0xffb347);
  const ASLEEP = new THREE.Color(0x4f5a73);
  let ids: number[] = [];
  let views: View[] = [];
  let shelf = 0;

  const build = (): void => {
    for (const id of ids) {
      const b = rigidBody.get(world, id);
      if (b) rigidBody.remove(world, b);
    }
    ids = [];
    views = [];
    const platform = rigidBody.create(world, {
      shape: box.create({ halfExtents: [5, 0.2, 2] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [0, 3, 0],
    });
    stage.view(world, platform, { color: 0x8a8f9c });
    shelf = platform.id;
    ids.push(shelf);
    for (let i = 0; i < 8; i++) {
      for (const z of [-1, 1]) {
        const body = rigidBody.create(world, {
          shape: box.create({ halfExtents: [0.45, 0.45, 0.45] }),
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: [-4 + i * 1.1, 3.65, z],
        });
        views.push(stage.view(world, body));
        ids.push(body.id);
      }
    }
  };
  build();

  // Timeline: the boxes fall asleep on the shelf, the shelf is removed (they stay asleep, hanging
  // in the air), then wakeInAABB wakes the ones inside the region and only those fall.
  let phase = 0;
  let timer = 0;
  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    let asleep = 0;
    for (const v of views) {
      const b = rigidBody.get(world, v.id);
      if (b?.sleeping) asleep++;
      v.material.color.copy(b?.sleeping ? ASLEEP : AWAKE);
    }
    timer += dt;
    if (phase === 0 && asleep === views.length && timer > 1) [phase, timer] = [1, 0];
    else if (phase === 1 && timer > 1.2) {
      const platform = rigidBody.get(world, shelf);
      if (platform) rigidBody.remove(world, platform);
      [phase, timer] = [2, 0];
    } else if (phase === 2 && timer > 1.2) {
      rigidBody.wakeInAABB(world, region);
      [phase, timer] = [3, 0];
    } else if (phase === 3 && timer > 3.5) {
      build();
      [phase, timer] = [0, 0];
    }
    outline.visible = phase >= 2;
    stage.say(`${asleep} of ${views.length} boxes asleep`);
  });
  return stage.dispose;
};

export default mount;
