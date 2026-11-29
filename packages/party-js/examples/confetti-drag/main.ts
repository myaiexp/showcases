// Confetti drag: the terminal falling speed, in px/s (lower drifts slower)
import { confetti, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Unlike the drag() behavior this is a speed, not a rate. Low values also keep pieces from flying far.' });
  const fire = stage.button('Fire confetti');
  let speed = 175;
  const show = (): void => stage.say(`drag: range(${speed - 40}, ${speed + 40}) px/s`);
  slider(stage, 'drag', 50, 800, 25, speed, (v) => ((speed = v), show()), (v) => `${v} px/s`);
  show();

  fire.addEventListener('click', () => {
    // Sampled for each piece, so a wider range spreads the cloud out as it falls.
    stage.own(confetti(fire, { canvas: stage.canvas, count: 35, drag: range(Math.max(speed - 40, 20), speed + 40) }));
  });

  const sweep = [60, 175, 400, 800];
  let i = 0;
  stage.demo(1600, () => {
    speed = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
