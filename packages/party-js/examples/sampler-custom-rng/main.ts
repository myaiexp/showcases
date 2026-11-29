// A custom rng replaces the built-in generator, and wins over seed when both are given
import { cone, createEffect, drag, fade, randomHue, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// Any function returning [0, 1) works. This one can only answer in sixths.
const sixths = (): number => Math.floor(Math.random() * 6) / 6;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Every sampler draws from ctx.rng, so a coarse rng gives coarse angles, sizes and hues.' });
  const k = stage.height / 360;
  stage.label('built-in rng', stage.width / 4);
  stage.label('seed: 1, rng: sixths', (stage.width * 3) / 4);

  function burst(x: number, rng?: () => number): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.55 },
        seed: 1, // ignored when rng is given
        rng,
        schedule: { bursts: [{ count: 36 }] },
        particleInit: {
          velocity: cone(0, 180, range(100 * k, 200 * k)),
          size: range(5, 15),
          color: randomHue({ l: 0.72, c: 0.16 }),
          shape: { type: 'circle' },
          lifetime: 1.8,
        },
        behaviors: [drag(2.2), fade(0, 0.8)],
      }),
    );
  }
  const fire = (): void => {
    burst(stage.width / 4);
    burst((stage.width * 3) / 4, sixths);
  };
  stage.demo(2400, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
