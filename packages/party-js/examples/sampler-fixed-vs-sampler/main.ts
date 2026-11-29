// A fixed size for every particle beside a sampler that gives each its own
import { cone, createEffect, drag, fade, range, type Sampler } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Two identical bursts. Only the size option differs.' });
  const k = stage.height / 360;
  stage.label('size: 10', stage.width / 4);
  stage.label('size: range(4, 16)', (stage.width * 3) / 4);

  function burst(x: number, size: Sampler<number>): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.55 },
        schedule: { bursts: [{ count: 36 }] },
        particleInit: {
          velocity: cone(0, 180, range(110 * k, 190 * k)),
          size, // a number is shared by every particle; a sampler is called once per particle
          color: '#7dd3fc',
          shape: { type: 'circle' },
          lifetime: 1.8,
        },
        behaviors: [drag(2.5), fade(0, 0.8)],
      }),
    );
  }

  const fire = (): void => {
    burst(stage.width / 4, 10);
    burst((stage.width * 3) / 4, range(4, 16));
  };
  stage.demo(2200, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
