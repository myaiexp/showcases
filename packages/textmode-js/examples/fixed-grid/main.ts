// Fixed and responsive grid: set grid.cols and grid.rows by hand, then responsive() or reset()
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A fixed grid keeps its cell count; the cells stretch to fill the canvas.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 16) }));

  t.draw(() => {
    const { cols, rows } = t.grid!;
    t.background(10, 8, 18);
    // One rect over the whole grid, whatever its size: the glyph tiles in a diagonal wave.
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const v = Math.sin((x + y) * 0.5 - t.secs * 3) * 0.5 + 0.5;
        t.char(v > 0.5 ? '#' : '.');
        t.charColor(120 + v * 135, 90, 255 - v * 120);
        t.push();
        t.translate(x - cols / 2, y - rows / 2);
        t.point();
        t.pop();
      }
    }
    t.printAlign('center', 'middle');
    t.charColor(255);
    t.cellColor(0);
    t.print(` ${cols} x ${rows} `, 0, 0);
  });

  const apply = (mode: string): void => {
    const grid = t.grid!;
    if (mode === 'coarse') {
      grid.cols = 16;
      grid.rows = 9;
    } else if (mode === 'wide') {
      grid.cols = 60;
      grid.rows = 8;
    } else if (mode === 'responsive') {
      grid.responsive();
    } else {
      // reset() recomputes from the current canvas and font metrics, dropping manual values.
      grid.reset();
    }
    stage.say(`mode: ${mode}`);
  };
  stage.select('Grid', {
    options: ['coarse', 'wide', 'responsive', 'reset'].map((m) => ({ value: m, label: m === 'coarse' ? 'fixed 16 x 9' : m === 'wide' ? 'fixed 60 x 8' : `grid.${m}()` })),
    value: 'responsive',
    onChange: apply,
  });
  if (stage.preview) {
    const modes = ['coarse', 'wide', 'responsive'];
    let i = 0;
    stage.every(1500, () => apply(modes[++i % modes.length]!));
  }

  return stage.dispose;
};

export default mount;
