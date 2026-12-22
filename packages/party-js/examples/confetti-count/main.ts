// Confetti count: how many pieces a burst emits, fixed or sampled
import { confetti, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const modes = ['5', '60', 'range(15, 30)', 'range(80, 120)'] as const;
type Mode = (typeof modes)[number];
// A number, or a sampler that picks a new total for each burst (rounded to an integer).
const COUNTS = { '5': 5, '60': 60, 'range(15, 30)': range(15, 30), 'range(80, 120)': range(80, 120) } satisfies Record<Mode, unknown>;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The default is range(15, 30), sampled once per burst.' });
  const fire = stage.button('Fire confetti');
  let mode: Mode = 'range(15, 30)';
  select(stage, 'count', modes, (v) => ((mode = v), stage.say(`count: ${v}`)), mode);
  stage.say(`count: ${mode}`);

  fire.addEventListener('click', () => {
    stage.own(
      confetti(fire, {
        canvas: stage.canvas,
        count: COUNTS[mode],
      }),
    );
  });

  let i = 0;
  stage.demo(1400, () => {
    mode = modes[i++ % modes.length]!;
    stage.say(`count: ${mode}`);
    stage.press(fire);
  });
  return stage.dispose;
};

export default mount;
