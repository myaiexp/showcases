// Grid metadata: cols, rows, cellWidth and cellHeight follow the canvas size and font size
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the font size: the grid gets more or fewer cells in the same pixels.' });
  const start = stage.preview ? 8 : 16;
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(start) }));

  t.draw(() => {
    const grid = t.grid!;
    t.background(8, 12, 20);

    // A checker over every cell makes the cell size visible.
    for (let y = 0; y < grid.rows; y++) {
      for (let x = 0; x < grid.cols; x++) {
        if ((x + y) % 2) continue;
        t.char('∙');
        t.charColor(40, 70, 110);
        t.push();
        t.translate(x - grid.cols / 2, y - grid.rows / 2);
        t.point();
        t.pop();
      }
    }

    t.printAlign('center', 'middle');
    t.charColor(255, 225, 150);
    t.cellColor(8, 12, 20);
    t.print(`${grid.cols} x ${grid.rows} cells\ncell ${grid.cellWidth.toFixed(0)} x ${grid.cellHeight.toFixed(0)} px\ncanvas ${t.width} x ${t.height}`, 0, 0, { leading: 1 });
  });

  // fontSize(n) rebuilds the glyph atlas, and the grid is recomputed from the new cell size.
  stage.slider('Font size', {
    min: 6,
    max: 40,
    step: 1,
    value: start,
    onInput: (v) => t.fontSize(stage.fontSize(v)),
  });
  if (stage.preview) {
    const sizes = [8, 6, 10, 7];
    let i = 0;
    stage.every(1400, () => t.fontSize(stage.fontSize(sizes[++i % sizes.length]!)));
  }

  return stage.dispose;
};

export default mount;
