// Scanlines and vignette: two stylisation filters stacked on the global queue
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Filters run in the order they are requested: scanlines first, then the vignette.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let count = 120;
  let intensity = 0.6;
  let amount = 0.7;
  let softness = 0.5;
  stage.slider('scanlines count', { min: 20, max: 300, step: 5, value: count, onInput: (v) => (count = v) });
  stage.slider('scanlines intensity', { min: 0, max: 1, step: 0.05, value: intensity, onInput: (v) => (intensity = v) });
  stage.slider('vignette amount', { min: 0, max: 1, step: 0.05, value: amount, onInput: (v) => (amount = v) });
  stage.slider('vignette softness', { min: 0, max: 1, step: 0.05, value: softness, onInput: (v) => (softness = v) });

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
    t.filter('scanlines', { count, intensity, speed: 1, time: t.secs });
    t.filter('vignette', { amount, softness, roundness: 0.5 });
  });

  return stage.dispose;
};

export default mount;
