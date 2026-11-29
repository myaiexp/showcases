// drag(rate): every second a particle loses the fraction rate of its velocity
import { cone, createEffect, drag, fade } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const RATES = [1.5, 3, 6];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Same speed, no gravity. A particle stops about speed / rate pixels away.' });
  const col = stage.width / 3;
  const speed = (col / 2 - 8) * 1.5; // the slowest column reaches col / 2 - 8 px

  RATES.forEach((rate, i) => stage.label(`drag(${rate})`, col * (i + 0.5)));
  const fire = (): void => {
    RATES.forEach((rate, i) => {
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x: col * (i + 0.5), y: stage.height * 0.55 },
          schedule: { bursts: [{ count: 40 }] },
          particleInit: {
            velocity: cone(0, 180, speed),
            size: 6,
            color: ['#fb7185', '#fbbf24', '#7dd3fc'][i]!,
            shape: { type: 'circle' },
            lifetime: 3,
          },
          behaviors: [drag(rate), fade(0, 1)],
        }),
      );
    });
  };
  stage.demo(3400, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
