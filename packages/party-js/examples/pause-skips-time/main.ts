// pause() freezes particles and resume() skips the time spent paused
import { cone, createEffect, drag, fade, gravity, measureTarget, pick, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { log } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A 2 s stream is paused for 2 s after 1 s. Wall time shows the pause; no particle jumps ahead.' });
  const write = log(stage, 4);
  const run = stage.button('Run');
  const k = stage.height / 420;
  let busy = false;

  run.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const t0 = performance.now();
    const effect = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: measureTarget(run, stage.canvas).origin,
        schedule: { duration: 2, rate: 30 },
        particleInit: {
          velocity: cone(90, 30, range(400 * k, 700 * k)),
          size: range(5, 8),
          color: pick(['#7dd3fc', '#f9a8d4', '#fde68a']),
          shape: { type: 'circle' },
          lifetime: 1.4,
        },
        behaviors: [gravity(800 * k), drag(1.2), fade(0, 0.4)],
        lighting: null,
      }),
    );
    void effect.finished.then((result) => {
      const wall = ((performance.now() - t0) / 1000).toFixed(1);
      write(`finished "${result}" after ${wall} s of wall time (about 3.4 s of effect time)`);
      busy = false;
    });
    await stage.wait(1000);
    effect.pause(); // frozen where it is, but still drawn
    stage.say('paused: no simulation steps run');
    await stage.wait(2000);
    effect.resume(); // the 2 s spent paused are skipped
    stage.say('resumed');
  });

  if (stage.preview) {
    stage.repeat(async () => {
      run.click();
      await stage.wait(5600);
    }, 200);
  } else stage.demo(0, () => run.click());
  return stage.dispose;
};

export default mount;
