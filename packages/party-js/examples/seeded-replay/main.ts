// Fixed steps and a seed: two effects with one seed replay identically
import { cone, createEffect, drag, fade, gravity, pick, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The simulation steps in 1/120 s, so the same seed and options draw the same particles, whatever the frame rate.' });
  const replay = stage.button('Replay');
  const k = stage.height / 420;
  const y = stage.height * 0.8;
  stage.say('seed: 42 on both sides');

  const fire = (): void => {
    for (const x of [stage.width * 0.25, stage.width * 0.75]) {
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x, y },
          seed: 42, // every random pick comes from ctx.rng, which starts from the seed
          schedule: { bursts: [{ count: 50 }] },
          particleInit: {
            velocity: cone(90, 50, range(400 * k, 900 * k)),
            size: range(5, 10),
            color: pick(['#ff5a5f', '#ffb400', '#00a699', '#7b61ff']),
            shape: { type: 'circle' },
            lifetime: range(1.2, 2),
          },
          behaviors: [gravity(800 * k), drag(1.5), fade(0, 0.5)],
          lighting: null,
        }),
      );
    }
  };
  replay.addEventListener('click', fire);

  stage.demo(2600, () => stage.press(replay));
  return stage.dispose;
};

export default mount;
