// Nested data: a group per matrix row, then data(row => row) for the cells
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const cols = stage.preview ? 10 : 16;
  const rows = stage.preview ? 6 : 9;
  const step = Math.min((width - 20) / cols, (height - 20) / rows);

  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const matrix = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (Math.random() < 0.4 ? 1 : 0)));
  stage.every(180, () => {
    for (let n = 0; n < 4; n++) {
      const row = matrix[Math.floor(Math.random() * rows)]!;
      const c = Math.floor(Math.random() * cols);
      row[c] = row[c] ? 0 : 1;
    }
  });
  if (!stage.preview) stage.say('data(row => row): one group per row, one circle per cell');

  stage.loop(() => {
    root.append(cm.clear, { fill: INK });
    root
      .data(matrix)
      .append(cm.group, { x: (width - (cols - 1) * step) / 2, y: (_, i) => (height - (rows - 1) * step) / 2 + i * step })
      .data((row) => row)
      .append(cm.circle, {
        x: (_, i) => i * step,
        y: 0,
        r: (d) => (d ? step * 0.4 : step * 0.18),
        fill: (d) => (d ? '#5eead4' : '#2a3140'),
      });
    root.render();
  });

  return stage.dispose;
};

export default mount;
