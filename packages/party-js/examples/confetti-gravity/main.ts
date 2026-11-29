// Confetti gravity: the pull on every piece, in px/s squared
import { confetti } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Gravity is sampled once per burst. Negative values would float pieces up.' });
  const fire = stage.button('Fire confetti');
  let g = 800;
  const show = (): void => stage.say(`gravity: ${g}`);
  slider(stage, 'gravity', 0, 3000, 100, g, (v) => ((g = v), show()));
  show();

  fire.addEventListener('click', () => {
    stage.own(confetti(fire, { canvas: stage.canvas, count: 35, gravity: g }));
  });

  const sweep = [100, 800, 2500];
  let i = 0;
  stage.demo(1600, () => {
    g = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
