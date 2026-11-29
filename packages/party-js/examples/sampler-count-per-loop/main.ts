// A burst's count is sampled each time it fires, with ctx.index set to the current loop
import { cone, createEffect, drag, fade, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Five loops, each with a bigger burst: count = 4 + 8 × loop.' });
  const k = stage.height / 360;

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.55 },
        schedule: {
          duration: 0.7,
          loops: 5,
          // A count sampler gets no ctx.batch, only index (here: the loop number).
          bursts: [{ count: (c) => 4 + c.index * 8 }],
        },
        particleInit: {
          velocity: cone(0, 180, range(100 * k, 220 * k)),
          size: range(5, 11),
          color: '#34d399',
          shape: { type: 'circle' },
          lifetime: 1.5,
        },
        behaviors: [drag(2.2), fade(0, 0.7)],
      }),
    );
  };
  stage.demo(5200, fire);
  button(stage, 'Run again', fire);
  return stage.dispose;
};

export default mount;
