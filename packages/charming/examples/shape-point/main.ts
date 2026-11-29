// cm.point: a dot at x and y, sized by strokeWidth and coloured by stroke
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const step = stage.preview ? 20 : 26;
  const cols = Math.floor(width / step);
  const rows = Math.floor(height / step);
  const grid = Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols) }));

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root.data(grid).append(cm.point, {
      x: (d) => (width - (cols - 1) * step) / 2 + d.c * step,
      y: (d) => (height - (rows - 1) * step) / 2 + d.r * step,
      stroke: (d) => `hsl(${180 + d.c * 5 + Math.sin(t) * 40}, 80%, 65%)`,
      strokeWidth: (d) => 2 + (step * 0.7 - 2) * (0.5 + 0.5 * Math.sin(d.c * 0.5 + d.r * 0.4 - t * 2.5)),
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
