// Sparkles seed: the same seed draws the same sparkle burst each time
import { sparkles } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Left: seed 3, identical every click. Right: no seed, different every click.',
  });
  stage.scene.style.flexDirection = 'row';
  stage.scene.style.gap = '60px';
  const seeded = stage.button('seed: 3');
  const random = stage.button('no seed');

  seeded.addEventListener('click', () => {
    stage.own(sparkles(seeded, { canvas: stage.canvas, seed: 3 }));
  });
  random.addEventListener('click', () => {
    stage.own(sparkles(random, { canvas: stage.canvas }));
  });

  stage.demo(1800, () => {
    stage.press(seeded);
    stage.press(random);
  });
  return stage.dispose;
};

export default mount;
