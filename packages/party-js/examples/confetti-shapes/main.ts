// Confetti shapes: a list of shape objects each piece picks from
import { confetti } from 'party-js';
import type { ParticleShape } from 'party-js';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const SETS: Record<string, ParticleShape[]> = {
  'circle + squares (default)': [
    { type: 'circle' },
    { type: 'square', cornerRadius: 0.2 },
    { type: 'square', aspectRatio: 0.2, cornerRadius: 0.05 },
  ],
  stars: [{ type: 'star' }, { type: 'star', points: 4, innerRadius: 0.3 }],
  polygons: [{ type: 'polygon', sides: 3 }, { type: 'polygon', sides: 5 }, { type: 'polygon', sides: 6 }],
  'text shapes': [{ type: 'text', text: '*' }, { type: 'text', text: '$' }, { type: 'text', text: '%' }],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pieces tumble in 3D, so flat shapes foreshorten as they turn.' });
  const fire = stage.button('Fire confetti');
  const names = Object.keys(SETS);
  let name = names[1]!;
  select(stage, 'shapes', names, (v) => ((name = v), stage.say(`shapes: ${v}`)), name);
  stage.say(`shapes: ${name}`);

  fire.addEventListener('click', () => {
    // Each piece picks one of the shapes; a sampler would be evaluated per piece instead.
    stage.own(confetti(fire, { canvas: stage.canvas, count: 35, size: 14, shapes: SETS[name]! }));
  });

  let i = 0;
  stage.demo(1400, () => {
    name = names[i++ % names.length]!;
    stage.say(`shapes: ${name}`);
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
