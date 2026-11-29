// Confetti spread: how far a piece may stray from the angle, in degrees
import { confetti } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Most pieces fly near the angle; the edges of the cone are rarer and slower.' });
  const fire = stage.button('Fire confetti');
  let spread = 50;
  const show = (): void => stage.say(`spread: ${spread}`);
  slider(stage, 'spread', 0, 180, 5, spread, (v) => ((spread = v), show()));
  show();

  fire.addEventListener('click', () => {
    // Deviation to either side of angle: 0 is a thin jet, 180 sprays in every direction.
    stage.own(confetti(fire, { canvas: stage.canvas, spread, count: 40 }));
  });

  const sweep = [5, 30, 60, 100, 180];
  let i = 0;
  stage.demo(1400, () => {
    spread = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
