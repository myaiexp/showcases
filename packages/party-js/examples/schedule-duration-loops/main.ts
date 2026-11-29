// The schedule: duration is one loop's length, loops repeats it
import { cone, createEffect, drag, fade, gravity, measureTarget, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One burst per loop: loops of duration seconds, so the bursts are duration apart.' });
  const fire = stage.button('Fire');
  const k = stage.height / 420;
  let duration = 0.6;
  let loops = 4;
  const show = (): void => stage.say(`duration: ${duration}, loops: ${loops}  (emits for ${(duration * loops).toFixed(1)} s)`);
  slider(stage, 'duration', 0.2, 1.5, 0.1, duration, (v) => ((duration = v), show()), (v) => `${v.toFixed(1)} s`);
  slider(stage, 'loops', 1, 8, 1, loops, (v) => ((loops = v), show()));
  show();

  fire.addEventListener('click', () => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(fire, stage.canvas).origin,
        schedule: { duration, loops, bursts: [{ count: 25 }] },
        particleInit: {
          velocity: cone(90, 45, range(450 * k, 800 * k)),
          size: range(5, 9),
          color: (s) => `oklch(0.78 0.15 ${(s.index * 9) % 360})`,
          shape: { type: 'circle' },
          lifetime: range(0.8, 1.3),
        },
        behaviors: [gravity(800 * k), drag(1.2), fade(0, 0.4)],
        lighting: null,
      }),
    );
  });

  stage.demo(3200, () => stage.press(fire));
  return stage.dispose;
};

export default mount;
