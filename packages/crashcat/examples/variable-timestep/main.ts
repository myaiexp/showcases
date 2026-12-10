// Variable time step: one step per frame with the frame's own delta
// at a chosen frame rate
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [7, 5, 9],
    target: [0, 1.5, 0],
    hint: 'Lower the frame rate: without the clamp, big steps send balls through the thin shelf.',
  });
  const { world, MOVING, STATIC } = quickWorld();
  const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [5, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
  // A 4 cm shelf: thin enough that one long step can carry a ball straight through it.
  const shelf = rigidBody.create(world, { shape: box.create({ halfExtents: [2.5, 0.02, 2.5], convexRadius: 0.01 }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, 2, 0] });
  stage.view(world, ground, { color: 0x8a8f9c });
  stage.view(world, shelf, { color: 0xffe066 });

  const ball = sphere.create({ radius: 0.18 });
  const ids: number[] = [];
  for (let i = 0; i < 24; i++) {
    const body = rigidBody.create(world, { shape: ball, motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [0, 0, 0], restitution: 0.4 });
    stage.view(world, body, { color: `hsl(${i * 15}, 80%, 62%)` });
    ids.push(body.id);
  }
  const drop = (): void => {
    ids.forEach((id, i) => {
      const body = rigidBody.get(world, id)!;
      rigidBody.setPosition(world, body, [((i % 6) - 2.5) * 0.7, 5 + Math.floor(i / 6) * 0.9, (Math.floor(i / 6) - 1.5) * 0.7], true);
      rigidBody.setLinearVelocity(world, body, [0, -6, 0]);
    });
  };
  drop();
  stage.every(stage.preview ? 3500 : 4000, drop);

  // The frame rate is simulated: the world steps once per simulated frame with that frame's delta.
  let fps = stage.preview ? 8 : 60;
  let clamp = false;
  const maxDelta = 1 / 30;
  stage.slider('Frame rate', { min: 4, max: 60, step: 1, value: fps, format: (v) => `${v} fps`, onInput: (v) => (fps = v) });
  stage.toggle('Clamp to maxDelta (1/30 s)', { checked: false, onChange: (v) => (clamp = v) });
  if (stage.preview) stage.every(7000, (i) => (clamp = i % 2 === 0));

  let pending = 0;
  stage.tick((dt) => {
    pending += dt;
    if (pending < 1 / fps) return;
    const delta = clamp ? Math.min(pending, maxDelta) : pending;
    pending = 0;
    updateWorld(world, undefined, delta);
    let below = 0;
    for (const id of ids) if (rigidBody.get(world, id)!.position[1] < 1.9) below++;
    stage.say(`step ${(delta * 1000).toFixed(0)} ms${clamp ? ' (clamped: slow motion, no tunnelling)' : ''}; ${below} of 24 balls below the shelf`);
  });
  return stage.dispose;
};

export default mount;
