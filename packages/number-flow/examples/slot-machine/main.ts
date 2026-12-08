// A three-reel slot machine: each reel is a one-digit flow spun several times round by a plugin
import 'number-flow';
// The root's types miss Plugin in 0.6.2; the package's plugins entry has it.
import type { Plugin } from 'number-flow/plugins';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

/**
 * A plugin's getDelta(value, prev, digit) returns how many steps a digit travels. Going
 * forward to the new value and then `loops` whole turns more makes a reel spin like a slot.
 */
const spinLoops = (loops: number): Plugin => ({
  getDelta: (value, prev, digit) => ((value - prev + digit.length) % digit.length) + digit.length * loops,
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each reel lands later than the one before it.' });
  const machine = document.createElement('div');
  machine.className = 'machine';
  machine.style.fontSize = stage.preview ? '48px' : '96px';
  const result = document.createElement('div');
  result.className = 'result';
  stage.root.append(machine, result);

  const reels = [0, 1, 2].map((i) => {
    const reel = document.createElement('number-flow');
    reel.className = 'reel';
    reel.trend = 1;
    reel.plugins = [spinLoops(2 + i)];
    // Later reels spin for longer and land later, with an overshooting stop.
    reel.spinTiming = { duration: 1400 + i * 600, easing: 'cubic-bezier(.2, .7, .3, 1.08)' };
    machine.append(reel);
    reel.update(7);
    return reel;
  });

  let spinning = false;
  const spin = () => {
    if (spinning) return;
    spinning = true;
    result.textContent = '';
    machine.classList.remove('win');
    // One time in four, all three land on the same number.
    const win = Math.random() < 0.25;
    const first = Math.floor(Math.random() * 10);
    const values = reels.map(() => (win ? first : Math.floor(Math.random() * 10)));
    reels.forEach((reel, i) => reel.update(values[i]!));
    stage.say('Spinning…');
    // No animation runs (hidden tab, reduced motion, an old browser), so no finish event comes.
    if (!reels[2]!.computedAnimated) settle();
  };

  const settle = () => {
    spinning = false;
    const [a, b, c] = reels.map((r) => r.value);
    const jackpot = a === b && b === c;
    machine.classList.toggle('win', jackpot);
    result.textContent = jackpot ? 'JACKPOT' : a === b || b === c || a === c ? 'two of a kind' : 'no luck';
    stage.say(jackpot ? `Three ${a}s!` : 'Pull again');
  };
  // The last reel's animationsfinish is the moment the whole machine has stopped.
  reels[2]!.addEventListener('animationsfinish', settle, { signal: stage.signal });

  stage.after(600, spin);
  stage.every(4200, spin);
  stage.button('Spin', { onClick: spin });

  return stage.dispose;
};

export default mount;
