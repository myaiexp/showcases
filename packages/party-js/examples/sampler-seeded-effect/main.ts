// A seed makes an effect repeat exactly: two columns share seed 7, the third has none
import { cone, createEffect, drag, fade, gravity, randomHue, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Same options, same seed, same particles. No seed, a new look every time.' });
  const k = stage.height / 360;
  const col = stage.width / 3;

  function burst(x: number, seed?: number): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.6 },
        seed, // undefined: a random seed is drawn for every run
        schedule: { bursts: [{ count: 20 }] },
        particleInit: {
          velocity: cone(90, 50, range(180 * k, 380 * k)),
          size: range(6, 14),
          color: randomHue({ l: 0.72, c: 0.16 }),
          shape: { type: 'circle' },
          lifetime: range(1.6, 2.4),
        },
        behaviors: [gravity(300 * k), drag(1.2), fade(0, 0.7)],
      }),
    );
  }
  stage.label('seed: 7', col * 0.5);
  stage.label('seed: 7', col * 1.5);
  stage.label('no seed', col * 2.5);
  const fire = (): void => {
    burst(col * 0.5, 7);
    burst(col * 1.5, 7);
    burst(col * 2.5);
  };
  stage.demo(2600, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
