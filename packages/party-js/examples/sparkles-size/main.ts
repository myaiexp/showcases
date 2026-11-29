// Sparkles size: the largest sparkle in pixels; most are far smaller
import { sparkles } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each sparkle is scaled by a random 0.2 to 1, small factors far likelier, so a few big ones stand out.' });
  const fire = stage.button('Sparkle');
  let size = 24;
  const show = (): void => stage.say(`size: ${size} px`);
  slider(stage, 'size', 6, 64, 2, size, (v) => ((size = v), show()), (v) => `${v} px`);
  show();

  fire.addEventListener('click', () => {
    stage.own(sparkles(fire, { canvas: stage.canvas, size, count: 40 }));
  });

  const sweep = [8, 24, 48, 64];
  let i = 0;
  stage.demo(1400, () => {
    size = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
