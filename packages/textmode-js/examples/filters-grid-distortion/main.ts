// Grid distortion: per-column and per-row factors stretch the cells of the character grid
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'widthFactors and heightFactors hold one 0..1 value per column and row (0.5 is normal).' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let strength = 1;
  stage.slider('Variation scale', { min: 0, max: 1.5, step: 0.05, value: strength, onInput: (v) => (strength = v) });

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
    const g = t.grid!;
    // The filter wants the grid's size in cells and pixels so it can map factors onto cells.
    const widthFactors = Array.from({ length: g.cols }, (_, i) => 0.5 + 0.5 * Math.sin(i * 0.35 + t.secs * 2));
    const heightFactors = Array.from({ length: g.rows }, (_, i) => 0.5 + 0.5 * Math.cos(i * 0.5 - t.secs * 1.5));
    t.filter('gridDistortion', {
      gridCellDimensions: [g.cols, g.rows],
      gridPixelDimensions: [g.cols * g.cellWidth, g.rows * g.cellHeight],
      gridOffsetDimensions: [g.offsetX, g.offsetY],
      widthFactors,
      heightFactors,
      widthVariationScale: 0.5 * strength,
      heightVariationScale: 0.5 * strength,
    });
  });

  return stage.dispose;
};

export default mount;
