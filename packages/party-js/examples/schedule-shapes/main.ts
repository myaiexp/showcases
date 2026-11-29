// The schedule: single burst, double burst, a timed stream, or an endless one
import { cone, createEffect, drag, fade, gravity, measureTarget, pick, range } from 'party-js';
import type { Effect, EmissionSchedule } from 'party-js';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const SCHEDULES: Record<string, EmissionSchedule> = {
  // a single burst of 40 particles, like confetti
  single: { bursts: [{ count: 40 }] },
  // two bursts, half a second apart
  double: { bursts: [{ count: 30 }, { time: 0.5, count: 30 }] },
  // a steady stream of 20 particles per second, for three seconds
  stream: { duration: 3, rate: 20 },
  // a stream that runs until the effect is ended or stopped
  endless: { loops: Infinity, rate: 20 },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a schedule and fire. The endless one runs until you press Fire again.' });
  const fire = stage.button('Fire');
  const k = stage.height / 420;
  const names = Object.keys(SCHEDULES);
  let name = 'single';
  let running: Effect | null = null;
  select(stage, 'schedule', names, (v) => ((name = v), stage.say(JSON.stringify(SCHEDULES[v]))), name);

  const start = (): void => {
    running?.end(); // an endless stream ends gracefully when replaced
    stage.say(JSON.stringify(SCHEDULES[name]));
    running = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(fire, stage.canvas).origin,
        schedule: SCHEDULES[name]!,
        particleInit: {
          velocity: cone(90, 35, range(500 * k, 800 * k)),
          size: range(5, 9),
          color: pick(['#7dd3fc', '#f9a8d4', '#fde68a']),
          shape: { type: 'circle' },
          lifetime: range(1, 1.6),
        },
        behaviors: [gravity(800 * k), drag(1.2), fade(0, 0.4)],
        lighting: null,
      }),
    );
  };
  fire.addEventListener('click', start);

  stage.repeat(async () => {
    for (const next of names) {
      name = next;
      stage.press(fire);
      await stage.wait(2400);
    }
    running?.end();
  }, 300);
  return stage.dispose;
};

export default mount;
