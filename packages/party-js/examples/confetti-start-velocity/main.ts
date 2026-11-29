// Confetti startVelocity: how fast pieces leave, in px/s
import { confetti, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag slows pieces quickly, so distance is roughly startVelocity * drag / gravity.' });
  const fire = stage.button('Fire confetti');
  let speed = 1000;
  const show = (): void => stage.say(`startVelocity: range(${speed * 0.8}, ${speed * 1.2}) px/s`);
  slider(stage, 'speed', 100, 2500, 50, speed, (v) => ((speed = v), show()), (v) => `${v} px/s`);
  show();

  fire.addEventListener('click', () => {
    // Sampled for each piece; pieces near the edge of the cone start up to 45% slower.
    stage.own(confetti(fire, { canvas: stage.canvas, startVelocity: range(speed * 0.8, speed * 1.2), count: 40 }));
  });

  const sweep = [200, 500, 1000, 1800];
  let i = 0;
  stage.demo(1400, () => {
    speed = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
