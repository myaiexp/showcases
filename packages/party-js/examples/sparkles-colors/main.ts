// Sparkles colors: a list, or a sampler; sparkles ignore lighting
import { gradient, sparkles } from 'party-js';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Colours show exactly as given, except while a sparkle glints towards white.' });
  const fire = stage.button('Sparkle');
  const modes = ['default: golden gradient', 'a list of colours', 'ice gradient'] as const;
  let mode: (typeof modes)[number] = modes[1];
  select(stage, 'colors', modes, (v) => ((mode = v), stage.say(`colors: ${v}`)), mode);
  stage.say(`colors: ${mode}`);

  fire.addEventListener('click', () => {
    stage.own(
      sparkles(fire, {
        canvas: stage.canvas,
        count: 40,
        colors:
          mode === 'a list of colours'
            ? ['#ff6ec7', '#7df9ff', '#caff70'] // each sparkle picks one
            : mode === 'ice gradient'
              ? gradient(['oklch(0.7 0.14 230)', 'oklch(0.97 0.04 210)'])
              : gradient(['oklch(0.7 0.15 70)', 'oklch(0.95 0.15 70)']),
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
