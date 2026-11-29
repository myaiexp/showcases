// Confetti seed: the same seed and options draw the same burst every time
import { confetti } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Left: seed 7, the same burst each click. Right: no seed, a new one each time.',
  });
  stage.scene.style.flexDirection = 'row';
  stage.scene.style.gap = '60px';
  const seeded = stage.button('seed: 7');
  const random = stage.button('no seed');

  seeded.addEventListener('click', () => {
    stage.own(confetti(seeded, { canvas: stage.canvas, seed: 7 }));
  });
  random.addEventListener('click', () => {
    stage.own(confetti(random, { canvas: stage.canvas }));
  });

  stage.demo(2200, () => {
    stage.press(seeded);
    stage.press(random);
  });
  return stage.dispose;
};

export default mount;
