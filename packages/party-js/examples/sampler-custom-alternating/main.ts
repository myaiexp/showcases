// A sampler is just (ctx) => value; ctx.index counts the particles spawned so far
import { cone, createEffect, drag, fade, range, type SamplerFn } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Even particles are small, odd ones large.' });
  const k = stage.height / 360;

  // Sizes that alternate between small and large.
  const alternating: SamplerFn<number> = (c) => (c.index % 2 === 0 ? 6 : 14);

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.55 },
        schedule: { bursts: [{ count: 40 }] },
        particleInit: {
          velocity: cone(0, 180, range(100 * k, 200 * k)),
          size: alternating,
          color: (c) => (c.index % 2 === 0 ? '#7dd3fc' : '#fb7185'),
          shape: { type: 'circle' },
          lifetime: 1.8,
        },
        behaviors: [drag(2.2), fade(0, 0.8)],
      }),
    );
  };
  stage.demo(2200, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
