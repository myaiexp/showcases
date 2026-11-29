// Quickstart: keep the returned effect to pause, resume, end or stop it
import { confetti } from 'party-js';
import type { Effect } from 'party-js';
import type { Mount } from '@/types.ts';
import { button, log } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Fire, then pause, resume, end or stop it. finished reports how it ended.' });
  const write = log(stage, 4);
  const fire = stage.button('Fire');
  let effect: Effect | null = null;

  fire.addEventListener('click', () => {
    effect?.stop();
    // Keep the handle that confetti() returns.
    const mine = stage.own(confetti(fire, { canvas: stage.canvas, lifetime: 5, startVelocity: 400, count: 50 }));
    effect = mine;
    write('started');
    // finished resolves once the effect is over, and never rejects.
    void mine.finished.then((result) => write(`finished: "${result}"`));
  });
  button(stage, 'pause()', () => effect?.pause()); // freezes the particles where they are
  button(stage, 'resume()', () => effect?.resume()); // continues where it left off
  button(stage, 'end()', () => effect?.end()); // stops emitting, lets live particles finish
  button(stage, 'stop()', () => effect?.stop()); // removes the particles immediately

  if (stage.preview) {
    stage.repeat(async () => {
      stage.press(fire);
      await stage.wait(700);
      stage.say('effect.pause()');
      effect?.pause();
      await stage.wait(900);
      stage.say('effect.resume()');
      effect?.resume();
      await stage.wait(1200);
      stage.say('effect.stop()');
      effect?.stop();
      await stage.wait(300);
      stage.say('');
    }, 300);
  } else stage.demo(0, () => stage.press(fire));
  return stage.dispose;
};

export default mount;
