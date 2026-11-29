// Sparkles lifetime: seconds each sparkle lives, shrinking away at the end
import { sparkles } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'They pop in almost instantly and shrink over their last quarter second.' });
  const fire = stage.button('Sparkle');
  let life = 1;
  const show = (): void => stage.say(`lifetime: ${life} s`);
  slider(stage, 'lifetime', 0.3, 5, 0.1, life, (v) => ((life = v), show()), (v) => `${v.toFixed(1)} s`);
  show();

  fire.addEventListener('click', () => {
    stage.own(sparkles(fire, { canvas: stage.canvas, lifetime: life, count: 40 }));
  });

  const sweep = [0.4, 1, 2.5, 4.5];
  let i = 0;
  stage.demo(1600, () => {
    life = sweep[i++ % sweep.length]!;
    show();
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
