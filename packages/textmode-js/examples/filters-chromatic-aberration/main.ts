// Chromatic aberration: red and blue channels pulled apart along a chosen direction
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'direction is normalised, so only its angle matters; amount is in pixels.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let amount = 6;
  let angle = 0;
  stage.slider('amount (px)', { min: 0, max: 24, step: 0.5, value: amount, onInput: (v) => (amount = v) });
  stage.slider('direction (degrees)', { min: 0, max: 360, step: 5, value: angle, onInput: (v) => (angle = v) });

  // A colourful moving scene for the filter to work on.
  const scene = (): void => {
    t.background(12, 16, 40);
    const { cols, rows } = t.grid!;
    t.char("#");
    t.charColor(255, 210, 120);
    t.cellColor(90, 30, 60);
    t.rect(cols * 0.5, rows * 0.4);
    for (let i = 0; i < 3; i++) {
      const a = t.secs * (0.8 + i * 0.3) + i * 2.1;
      t.push();
      t.translate(Math.cos(a) * cols * 0.28, Math.sin(a) * rows * 0.3);
      t.char("@*o"[i]!);
      t.charColor([90, 255, 160][(i + 1) % 3]!, [255, 120, 200][i]!, [255, 90, 120][(i + 2) % 3]!);
      t.cellColor(10, 40 + i * 30, 90);
      t.ellipse(rows * 0.22, rows * 0.22);
      t.pop();
    }
  };

  t.draw(() => {
    scene();
    if (stage.preview) {
      amount = 6 + 5 * Math.sin(t.secs * 2);
      angle = t.secs * 40;
    }
    const a = (angle * Math.PI) / 180;
    t.filter('chromaticAberration', { amount, direction: [Math.cos(a), Math.sin(a)] });
  });

  return stage.dispose;
};

export default mount;
