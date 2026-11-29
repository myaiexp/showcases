// Custom effects: a fountain is a rate with loops: Infinity, ended with end()
import { cone, createEffect, drag, fade, gravity, measureTarget, pick, range } from 'party-js';
import type { Effect } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'end() stops emitting and lets the water finish its flight; stop() removes it at once.' });
  const toggle = stage.button('Start fountain');
  const k = stage.height / 420;
  let fountain: Effect | null = null;

  const start = (): void => {
    fountain = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(toggle, stage.canvas).origin,
        // a rate emits continuously; loops: Infinity never ends the schedule
        schedule: { rate: 60, loops: Infinity },
        particleInit: {
          velocity: cone(90, 14, range(700 * k, 950 * k)),
          size: range(4, 8),
          color: pick(['#7dd3fc', '#38bdf8', '#0ea5e9']),
          shape: { type: 'circle' },
          lifetime: 2,
        },
        behaviors: [gravity(1300 * k), drag(0.3), fade(0, 0.3)],
        lighting: null,
      }),
    );
    toggle.textContent = 'End fountain';
    stage.say('running');
  };
  const end = (): void => {
    fountain?.end();
    fountain = null;
    toggle.textContent = 'Start fountain';
    stage.say('end(): particles in the air finish');
  };
  toggle.addEventListener('click', () => (fountain ? end() : start()));
  button(stage, 'stop() now', () => {
    fountain?.stop();
    fountain = null;
    toggle.textContent = 'Start fountain';
    stage.say('stop(): removed at once');
  });

  if (stage.preview) {
    stage.repeat(async () => {
      stage.press(toggle);
      await stage.wait(2400);
      stage.press(toggle);
      await stage.wait(1800);
    }, 100);
  } else stage.demo(0, () => stage.press(toggle));
  return stage.dispose;
};

export default mount;
