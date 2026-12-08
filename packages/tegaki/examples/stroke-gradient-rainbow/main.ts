// strokeGradientPlugin with no colors: a rainbow along every stroke, tuned by saturation and lightness
import { strokeGradientPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each glyph starts the run somewhere else, so neighbouring letters are never the same colour.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  const rainbow = { saturation: 80, lightness: 55 };
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Rainbow',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [strokeGradientPlugin(rainbow)],
    }),
  );
  const apply = (): void => engine.update({ plugins: [strokeGradientPlugin(rainbow)] });

  stage.slider('saturation (%)', { min: 0, max: 100, step: 1, value: rainbow.saturation, onInput: (v) => ((rainbow.saturation = v), apply()) });
  stage.slider('lightness (%)', { min: 10, max: 95, step: 1, value: rainbow.lightness, onInput: (v) => ((rainbow.lightness = v), apply()) });

  // Cards: drift through a few looks.
  if (stage.preview) {
    const looks = [[80, 55], [100, 50], [45, 75], [90, 35]] as const;
    stage.every(2200, (i) => {
      [rainbow.saturation, rainbow.lightness] = looks[(i + 1) % 4]!;
      apply();
    });
  }

  stage.say('strokeGradientPlugin({ saturation: 80, lightness: 55 })');
  return stage.dispose;
};

export default mount;
