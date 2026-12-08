// globalGradientPlugin angle: one gradient across the whole text, turned from 0 (left to right) to 90 (top to bottom)
import { globalGradientPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Unlike the stroke gradient, the colour depends on where the ink is on the page, not on where it is along a stroke.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '48px' : '100px';

  const gradient = { colors: ['#ff4d8d', '#ffd24d', '#4dd2ff'], angle: 0 };
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'One gradient\nacross it all',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [globalGradientPlugin(gradient)],
    }),
  );
  const apply = (): void => engine.update({ plugins: [globalGradientPlugin({ ...gradient })] });

  stage.slider('angle (°)', { min: -180, max: 180, step: 5, value: 0, onInput: (v) => ((gradient.angle = v), apply()) });
  // Cards: sweep the angle round.
  if (stage.preview) {
    stage.frame((t) => {
      gradient.angle = Math.round((t / 40) % 360);
      engine.update({ plugins: [globalGradientPlugin({ ...gradient })] });
    });
  }

  stage.say('globalGradientPlugin({ colors, angle: 0 })');
  return stage.dispose;
};

export default mount;
