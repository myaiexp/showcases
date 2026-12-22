// Confetti colors: a list each piece picks from, or a colour sampler
import { confetti, gradient, randomHue } from 'party-js';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = {
  'default: randomHue': () => randomHue({ l: 0.65, c: 0.15 }),
  'a list of colours': () => ['#ff5a5f', '#ffb400', '#00a699', '#7b61ff'], // each piece picks one
  'gradient()': () => gradient(['#ffa68d', '#fd3a84']), // a sampler: each piece takes a point along it
  'randomHue({ l, c })': () => randomHue({ l: 0.8, c: 0.12 }), // pastel: light and soft
};
type Mode = keyof typeof COLORS;
const modes = Object.keys(COLORS) as Mode[];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Only hex, rgb(), hsl(), oklab() and oklch() strings parse; named colours throw.' });
  const fire = stage.button('Fire confetti');
  let mode: Mode = 'a list of colours';
  select(stage, 'colors', modes, (v) => ((mode = v), stage.say(`colors: ${v}`)), mode);
  stage.say(`colors: ${mode}`);

  fire.addEventListener('click', () => {
    stage.own(
      confetti(fire, {
        canvas: stage.canvas,
        count: 40,
        colors: COLORS[mode](),
      }),
    );
  });

  let i = 0;
  stage.demo(1400, () => {
    mode = modes[i++ % modes.length]!;
    stage.say(`colors: ${mode}`);
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
