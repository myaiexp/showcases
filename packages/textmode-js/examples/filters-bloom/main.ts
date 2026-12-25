// Bloom: bright glyphs spread a soft glow, controlled by threshold, intensity and radius
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Only pixels brighter than the threshold glow.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let threshold = 0.4;
  let intensity = 1.5;
  let radius = 6;
  stage.slider('threshold', { min: 0, max: 1, step: 0.05, value: threshold, onInput: (v) => (threshold = v) });
  stage.slider('intensity', { min: 0, max: 3, step: 0.1, value: intensity, onInput: (v) => (intensity = v) });
  stage.slider('radius (px)', { min: 1, max: 14, step: 0.5, value: radius, onInput: (v) => (radius = v) });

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
    if (stage.preview) intensity = 1.5 + 1.2 * Math.sin(t.secs * 2);
    t.filter('bloom', { threshold, intensity, radius });
  });

  return stage.dispose;
};

export default mount;
