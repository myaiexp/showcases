// The schedule: a burst count can be a sampler, read each time the burst fires
import { cone, createEffect, drag, fade, gravity, measureTarget, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'For a burst count, ctx.index is the current loop, so each loop grows.' });
  const fire = stage.button('Fire');
  const k = stage.height / 420;

  fire.addEventListener('click', () => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(fire, stage.canvas).origin,
        // five loops of 0.7 s, one burst at the start of each
        schedule: {
          duration: 0.7,
          loops: 5,
          bursts: [
            {
              count: (sample) => {
                const n = 8 * (sample.index + 1);
                stage.say(`loop ${sample.index}: count = ${n}`);
                return n;
              },
            },
          ],
        },
        particleInit: {
          velocity: cone(90, 60, range(450 * k, 800 * k)),
          size: range(5, 9),
          color: (sample) => `oklch(0.78 0.15 ${40 + sample.index * 70})`,
          shape: { type: 'circle' },
          lifetime: range(0.9, 1.4),
        },
        behaviors: [gravity(800 * k), drag(1.2), fade(0, 0.4)],
        lighting: null,
      }),
    );
  });

  stage.demo(4600, () => stage.press(fire));
  return stage.dispose;
};

export default mount;
