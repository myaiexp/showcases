// Confetti angle: the direction of the burst, counter-clockwise from +x
import { confetti } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: '0 points right, 90 up (the default), 180 left, 270 down.' });
  const fire = stage.button('Fire confetti');
  let angle = 90;
  const show = (): void => stage.say(`angle: ${angle}`);
  slider(stage, 'angle', 0, 360, 5, angle, (v) => ((angle = v), show()));
  show();

  fire.addEventListener('click', () => {
    // One angle per burst: every piece shares it (spread widens the cone around it).
    stage.own(confetti(fire, { canvas: stage.canvas, angle, spread: 30 }));
  });

  const sweep = [0, 45, 90, 135, 180, 270];
  let i = 0;
  stage.demo(1300, () => {
    angle = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
