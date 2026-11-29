// ctx.batch lets a sampler coordinate the particles of a burst: here, a perfect ring
import { createEffect, fade, range, type SamplerFn, type Vec3 } from 'party-js';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Each particle takes its place on the ring from batch.index / batch.size.' });
  const radius = stage.height * 0.28;
  let count = 16;

  // Outside a batch there is no ctx.batch, so fall back to a batch of one.
  const ringAngle: SamplerFn<number> = (c) => {
    const { index, size } = c.batch ?? { index: 0, size: 1 };
    return (index / size) * Math.PI * 2;
  };
  const position: SamplerFn<Vec3> = (c) => ({ x: Math.cos(ringAngle(c)) * radius, y: Math.sin(ringAngle(c)) * radius, z: 0 });
  const velocity: SamplerFn<Vec3> = (c) => ({ x: Math.cos(ringAngle(c)) * 30, y: Math.sin(ringAngle(c)) * 30, z: 0 });

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count }] },
        particleInit: { position, velocity, size: range(8, 12), color: '#34d399', shape: { type: 'circle' }, lifetime: 2.2 },
        behaviors: [fade(0.1, 0.8)],
      }),
    );
  };
  stage.demo(2000, fire);
  button(stage, 'Fire again', fire);
  slider(stage, 'Particles', 3, 48, 1, count, (v) => ((count = v), fire()));
  return stage.dispose;
};

export default mount;
