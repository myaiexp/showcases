// How effects work: origin, schedule, particleInit and behaviors in one effect
import { cone, createEffect, fade, gravity, measureTarget, pick, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every effect, built-in or yours, is a createEffect call with these four options.' });
  const fire = stage.button('Fire');
  const k = stage.height / 420;

  fire.addEventListener('click', () => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        // origin: the centre of the effect's coordinate system (canvas px, +y down)
        origin: measureTarget(fire, stage.canvas).origin,
        // schedule: when particles are emitted, and how many
        schedule: { bursts: [{ count: 40 }] },
        // particleInit: how each new particle starts (+y is up in particle space)
        particleInit: {
          velocity: cone(90, 50, range(300 * k, 600 * k)),
          size: range(6, 12),
          color: pick(['#ff5a5f', '#ffb400', '#00a699', '#7b61ff']),
          shape: { type: 'circle' },
          lifetime: range(1, 1.8),
        },
        // behaviors: what changes particles while they live
        behaviors: [gravity(700 * k), fade(0, 0.5)],
        lighting: null,
      }),
    );
  });

  stage.demo(1600, () => stage.press(fire));
  return stage.dispose;
};

export default mount;
