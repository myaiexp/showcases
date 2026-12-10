// Rewinding with snapshots: a JSON copy of the world every 0.2 s, played back
// in reverse
import { box, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [8, 6, 10], target: [0, 1.5, 0], hint: 'Hold Rewind to run time backwards through the snapshots; drag to orbit.' });
  const q = quickWorld();
  let world: World = q.world;
  rigidBody.create(world, { shape: box.create({ halfExtents: [5, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: q.STATIC, position: [0, -0.5, 0] });
  // A pyramid and a ball fired at it.
  for (let row = 0; row < 6; row++) {
    for (let k = 0; k <= 5 - row; k++) {
      rigidBody.create(world, {
        shape: box.create({ halfExtents: [0.3, 0.3, 0.3] }),
        motionType: MotionType.DYNAMIC,
        objectLayer: q.MOVING,
        position: [(k - (5 - row) / 2) * 0.62, 0.3 + row * 0.6, 0],
      });
    }
  }
  const ball = rigidBody.create(world, { shape: sphere.create({ radius: 0.45, density: 3000 }), motionType: MotionType.DYNAMIC, objectLayer: q.MOVING, position: [0, 1, 7] });
  rigidBody.setLinearVelocity(world, ball, [0, 3, -14]);

  const showAll = (): void => {
    stage.clearViews();
    for (const body of world.bodies.pool) {
      if (body._pooled) continue;
      const color = body.motionType === MotionType.STATIC ? 0xd9d4c7 : body.shape.type === ball.shape.type ? 0x3a3f4a : 0xffb347;
      stage.view(world, body, { color });
    }
  };
  showAll();

  // Snapshots are plain JSON strings; restoring one replaces the world object.
  const snapshots: string[] = [JSON.stringify(world)];
  let sinceSnap = 0;
  let rewinding = false;
  const btn = stage.button('Rewind (hold)', () => {});
  btn?.addEventListener('pointerdown', () => (rewinding = true), { signal: stage.signal });
  for (const ev of ['pointerup', 'pointerleave'] as const) btn?.addEventListener(ev, () => (rewinding = false), { signal: stage.signal });
  if (stage.preview) stage.every(9000, () => stage.after(5000, () => (rewinding = true)));

  let backTimer = 0;
  stage.tick((dt) => {
    if (rewinding) {
      backTimer += dt;
      if (backTimer < 0.05) return;
      backTimer = 0;
      if (snapshots.length > 1) snapshots.pop();
      else rewinding = false;
      world = JSON.parse(snapshots[snapshots.length - 1]!) as World;
      showAll();
      stage.say(`rewinding: ${snapshots.length} snapshots left`);
      return;
    }
    updateWorld(world, undefined, dt);
    sinceSnap += dt;
    if (sinceSnap >= 0.2 && snapshots.length < 150) {
      sinceSnap = 0;
      snapshots.push(JSON.stringify(world));
    }
    stage.say(`${snapshots.length} snapshots taken (one every 0.2 s)`);
  });
  return stage.dispose;
};

export default mount;
