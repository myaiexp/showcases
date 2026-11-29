// The schedule: a live rate is re-read every step, and 0 pauses the stream
import { cone, createEffect, drag, fade, gravity, measureTarget, pick, range } from 'party-js';
import type { Effect } from 'party-js';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the rate. At 0 the stream pauses and picks up again without making up the gap.' });
  const k = stage.height / 420;
  const emitter = stage.button('Stream');
  let rate = 30;
  let running: Effect | null = null;
  const show = (): void => stage.say(`rate: () => ${rate.toFixed(0)} per second`);
  slider(stage, 'rate', 0, 120, 1, rate, (v) => ((rate = v), show()));
  button(stage, 'End', () => running?.end());

  const start = (): void => {
    if (running) return;
    const mine = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(emitter, stage.canvas).origin,
        // A function is a live value: it is called again on every simulation step.
        schedule: { loops: Infinity, rate: () => rate },
        particleInit: {
          velocity: cone(90, 25, range(500 * k, 800 * k)),
          size: range(4, 8),
          color: pick(['#7dd3fc', '#f9a8d4', '#fde68a']),
          shape: { type: 'circle' },
          lifetime: range(1, 1.5),
        },
        behaviors: [gravity(800 * k), drag(1.2), fade(0, 0.4)],
        lighting: null,
      }),
    );
    running = mine;
    void mine.finished.then(() => (running = null));
  };
  emitter.addEventListener('click', start);
  show();

  // The card sweeps the rate with a sine that dips to 0 and stays there for a moment.
  let t = 0;
  stage.demo(100, () => {
    start();
    if (!stage.preview) return;
    t += 0.1;
    rate = Math.max(0, 70 * Math.sin(t * 1.3) + 10);
    show();
  });
  return stage.dispose;
};

export default mount;
