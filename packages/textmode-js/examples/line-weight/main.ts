// Line weight: lineWeight() thickens lines and bezier curves, and reads back when called bare
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Weight applies to line() and bezierCurve() from the point it is set.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let weight = 1;
  const slider = stage.slider('Weight', { min: 1, max: 6, step: 1, value: 1, onInput: (v) => (weight = v) });

  t.draw(() => {
    t.background(10, 8, 20);
    const { cols, rows } = t.grid!;
    // In a card there is no slider, so the weight ramps up and down by itself.
    if (!slider) weight = 1 + Math.floor((Math.sin(t.secs * 1.2) * 0.5 + 0.5) * 5);

    t.lineWeight(weight);
    t.char('#');
    t.charColor(255, 170, 90);
    for (let i = -2; i <= 2; i++) t.line(-cols * 0.4, i * rows * 0.12, cols * 0.4, i * rows * 0.12 + Math.sin(t.secs + i) * 3);

    t.char('~');
    t.charColor(130, 220, 255);
    t.bezierCurve(-cols * 0.4, rows * 0.4, -cols * 0.1, -rows * 0.6, cols * 0.1, rows * 0.6, cols * 0.4, -rows * 0.4);

    // Called with no argument it returns the current weight.
    stage.say(`lineWeight() = ${t.lineWeight()}`);
  });

  return stage.dispose;
};

export default mount;
