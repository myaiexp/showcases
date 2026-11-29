// pick() chooses among values, optionally with weights, and the tally shows the odds
import { cone, createEffect, drag, fade, gravity, pick, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = ['#34d399', '#60a5fa', '#fbbf24'];
const WEIGHTS = [6, 3, 1]; // relative chances, they need not add up to 1

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'weights [6, 3, 1]: green six times as likely as gold.' });
  const k = stage.height / 360;
  const tally = [0, 0, 0];
  const colorPick = pick(COLORS, WEIGHTS);

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.7 },
        schedule: { bursts: [{ count: 60 }] },
        particleInit: {
          velocity: cone(90, 55, range(260 * k, 520 * k)),
          size: range(7, 12),
          // Wrapping the sampler lets us count what it picked; pick() itself returns the plain value.
          color: (c) => {
            const color = colorPick(c);
            tally[COLORS.indexOf(color)]!++;
            return color;
          },
          shape: { type: 'circle' },
          lifetime: range(1.8, 2.6),
        },
        behaviors: [gravity(500 * k), drag(1.5), fade(0, 0.7)],
      }),
    );
    const total = tally.reduce((a, b) => a + b, 0);
    stage.say(`green ${tally[0]} · blue ${tally[1]} · gold ${tally[2]}  (of ${total} picked)`);
  };
  stage.demo(2400, fire);
  button(stage, 'Fire 60 more', fire);
  return stage.dispose;
};

export default mount;
