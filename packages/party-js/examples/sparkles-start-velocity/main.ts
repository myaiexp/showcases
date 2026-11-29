// Sparkles startVelocity: how fast they burst outwards, in px/s
import { range, sparkles } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag slows them quickly, after which they hover and settle.' });
  const fire = stage.button('Sparkle');
  let speed = 360;
  const show = (): void => stage.say(`startVelocity: range(${speed * 0.7}, ${speed * 1.3}) px/s`);
  slider(stage, 'speed', 50, 1000, 25, speed, (v) => ((speed = v), show()), (v) => `${v} px/s`);
  show();

  fire.addEventListener('click', () => {
    // Sampled for each sparkle, so the cloud has a soft edge.
    stage.own(sparkles(fire, { canvas: stage.canvas, startVelocity: range(speed * 0.7, speed * 1.3), count: 40 }));
  });

  const sweep = [60, 200, 400, 800];
  let i = 0;
  stage.demo(1400, () => {
    speed = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
