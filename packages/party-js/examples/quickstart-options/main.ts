// Quickstart: the second argument of confetti() customizes the burst
import { confetti, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Options you leave out keep their default. Try the sliders.' });
  const fire = stage.button('Fire more confetti');
  let spread = 120;
  let size = 14;
  const caption = (): void => stage.say(`spread: ${spread}   size: range(${size - 4}, ${size + 4})`);
  slider(stage, 'spread', 10, 180, 5, spread, (v) => ((spread = v), caption()));
  slider(stage, 'size', 6, 40, 1, size, (v) => ((size = v), caption()));
  caption();

  fire.addEventListener('click', () => {
    stage.own(
      confetti(fire, {
        canvas: stage.canvas,
        count: range(40, 60), // a sampler: a new random value for every burst
        spread, // a fixed value
        size: range(size - 4, size + 4), // a sampler: a new value for every piece
        colors: ['#ff5a5f', '#ffb400', '#00a699', '#7b61ff'], // each piece picks one
      }),
    );
  });

  stage.demo(1800, () => stage.press(fire));
  return stage.dispose;
};

export default mount;
