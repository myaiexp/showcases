// Confetti size: the pieces' initial size in pixels
import { confetti, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Sizes are in pixels (v2 sizes were multiples of 10). The default is range(6, 16).' });
  const fire = stage.button('Fire confetti');
  let size = 12;
  const show = (): void => stage.say(`size: range(${size * 0.75}, ${size * 1.25}) px`);
  slider(stage, 'size', 3, 48, 1, size, (v) => ((size = v), show()), (v) => `${v} px`);
  show();

  fire.addEventListener('click', () => {
    // Sampled for each piece, so a range gives a mix of big and small ones.
    stage.own(confetti(fire, { canvas: stage.canvas, size: range(size * 0.75, size * 1.25), count: 30 }));
  });

  const sweep = [4, 10, 24, 40];
  let i = 0;
  stage.demo(1400, () => {
    size = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
