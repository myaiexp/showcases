// Confetti lifetime: seconds each piece lives before it fades out
import { confetti } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pieces fade out over their last second, so a short lifetime cuts the flight short.' });
  const fire = stage.button('Fire confetti');
  let life = 3;
  const show = (): void => stage.say(`lifetime: ${life} s`);
  slider(stage, 'lifetime', 0.5, 8, 0.5, life, (v) => ((life = v), show()), (v) => `${v} s`);
  show();

  fire.addEventListener('click', () => {
    // Sampled for each piece; a fixed number makes them all vanish together.
    stage.own(confetti(fire, { canvas: stage.canvas, lifetime: life, count: 35 }));
  });

  const sweep = [0.6, 1.5, 3, 6];
  let i = 0;
  stage.demo(1500, () => {
    life = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
