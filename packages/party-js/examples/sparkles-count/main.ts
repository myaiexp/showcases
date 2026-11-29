// Sparkles count: the total, split into four quick bursts over 0.3 s
import { sparkles } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The default is range(20, 40). The burst time offsets (0, 0.1, 0.2, 0.3 s) keep them from appearing at once.' });
  const fire = stage.button('Sparkle');
  let count = 30;
  const show = (): void => stage.say(`count: ${count}`);
  slider(stage, 'count', 4, 120, 2, count, (v) => ((count = v), show()));
  show();

  fire.addEventListener('click', () => {
    stage.own(sparkles(fire, { canvas: stage.canvas, count }));
  });

  const sweep = [6, 30, 70, 120];
  let i = 0;
  stage.demo(1400, () => {
    count = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
