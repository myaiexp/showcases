// variationPlugin amount: 0 is the font as drawn, 2 is twice as loose
import { TegakiEngine, variationPlugin } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Repeated letters differ from each other because each glyph adds its place in the text to the seed.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '38px' : '80px';

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'lllll eeeee',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [variationPlugin({ amount: 1 })],
    }),
  );
  const set = (amount: number): void => engine.update({ plugins: [variationPlugin({ amount })] });

  stage.slider('amount', { min: 0, max: 2, step: 0.05, value: 1, onInput: set });
  // Cards: breathe the amount up and down.
  if (stage.preview) stage.frame((t) => set(Math.round((1 - Math.cos(t / 900)) * 10) / 10));

  stage.say('variationPlugin({ amount })');
  return stage.dispose;
};

export default mount;
