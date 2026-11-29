// Quickstart: pass an element to confetti() and it bursts out of it
import { confetti } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the button.' });
  const submit = stage.button('Fire confetti');

  // The only required argument is the element the confetti comes out of.
  // (canvas: stage.canvas keeps the confetti inside this pane instead of the whole page.)
  submit.addEventListener('click', () => stage.own(confetti(submit, { canvas: stage.canvas })));

  stage.demo(1800, () => stage.press(submit));
  return stage.dispose;
};

export default mount;
