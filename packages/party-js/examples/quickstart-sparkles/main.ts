// Quickstart: sparkles() takes the same target and options as confetti()
import { sparkles } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the button.' });
  const sparkle = stage.button('Sparkle');

  // Golden four-pointed stars burst out in all directions, then twinkle.
  sparkle.addEventListener('click', () => stage.own(sparkles(sparkle, { canvas: stage.canvas })));

  stage.demo(1500, () => stage.press(sparkle));
  return stage.dispose;
};

export default mount;
