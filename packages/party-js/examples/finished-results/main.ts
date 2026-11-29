// finished: "completed" when an effect ends itself or after end(), "stopped" after stop()
import { cone, createEffect, drag, fade, gravity, measureTarget, pick, range } from 'party-js';
import type { Effect } from 'party-js';
import type { Mount } from '@/types.ts';
import { log } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each button starts a stream and ends it a different way. The log shows what finished resolved with.' });
  const write = log(stage, 5);
  stage.scene.style.flexDirection = 'row';
  const k = stage.height / 420;
  const labels = stage.preview ? ['natural', 'end()', 'stop()'] : ['Let it finish', 'Call end()', 'Call stop()'];
  const natural = stage.button(labels[0]!);
  const ender = stage.button(labels[1]!);
  const stopper = stage.button(labels[2]!);

  const begin = (from: HTMLElement, how: 'natural' | 'end' | 'stop'): void => {
    const effect: Effect = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(from, stage.canvas).origin,
        schedule: { duration: 1, rate: 25, loops: how === 'natural' ? 1 : Infinity },
        particleInit: {
          velocity: cone(90, 30, range(400 * k, 700 * k)),
          size: range(5, 8),
          color: pick(['#7dd3fc', '#f9a8d4', '#fde68a']),
          shape: { type: 'circle' },
          lifetime: 1.2,
        },
        behaviors: [gravity(800 * k), drag(1.2), fade(0, 0.4)],
        lighting: null,
      }),
    );
    // The promise never rejects, so `await` needs no try/catch.
    void effect.finished.then((result) => {
      write(`${how.padEnd(7)} -> finished: "${result}"`);
      stage.say(`${how}: "${result}"`);
    });
    if (how !== 'natural') stage.after(900, () => (how === 'end' ? effect.end() : effect.stop()));
  };
  natural.addEventListener('click', () => begin(natural, 'natural'));
  ender.addEventListener('click', () => begin(ender, 'end'));
  stopper.addEventListener('click', () => begin(stopper, 'stop'));

  const order = [natural, ender, stopper];
  let i = 0;
  stage.demo(3000, () => stage.press(order[i++ % 3]!));
  return stage.dispose;
};

export default mount;
