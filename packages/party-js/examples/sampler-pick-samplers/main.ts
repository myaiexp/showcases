// pick() returns what it picks as is, so picking samplers needs evaluateSampler() afterwards
import { cone, createEffect, drag, evaluateSampler, fade, pick, range, type SamplerFn } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Three of four particles are small (6 to 10), one is large (22 to 34).' });
  const k = stage.height / 360;

  // pick() hands back the chosen sampler itself, so evaluate it too, with the same ctx.
  const sizes = pick([range(6, 10), range(22, 34)], [3, 1]);
  const size: SamplerFn<number> = (c) => evaluateSampler(sizes(c), c);

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.55 },
        schedule: { bursts: [{ count: 44 }] },
        particleInit: {
          velocity: cone(0, 180, range(90 * k, 220 * k)),
          size,
          color: '#fbbf24',
          shape: { type: 'circle' },
          lifetime: 1.9,
        },
        behaviors: [drag(2), fade(0, 0.8)],
      }),
    );
  };
  stage.demo(2300, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
