// Threshold and posterize: two colour-reduction filters, one cutoff and one band count
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'threshold snaps each pixel to black or white; posterize keeps a few colour bands per channel.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let useThreshold = true;
  let cutoff = 0.45;
  let levels = 3;
  stage.toggle('threshold (off = posterize)', { checked: true, onChange: (v) => (useThreshold = v) });
  stage.slider('threshold', { min: 0, max: 1, step: 0.01, value: cutoff, onInput: (v) => (cutoff = v) });
  stage.slider('posterize levels', { min: 2, max: 12, step: 1, value: levels, onInput: (v) => (levels = v) });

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
      useThreshold = Math.floor(t.secs / 3) % 2 === 0;
      cutoff = 0.5 + 0.4 * Math.sin(t.secs * 1.5);
      levels = 2 + Math.round(2 + 2 * Math.sin(t.secs * 1.5));
    }
    // Named options make the parameter explicit; a bare number would do the same.
    if (useThreshold) t.filter('threshold', { threshold: cutoff });
    else t.filter('posterize', { levels });
    stage.say(useThreshold ? `threshold ${cutoff.toFixed(2)}` : `posterize ${levels} levels`);
  });

  return stage.dispose;
};

export default mount;
