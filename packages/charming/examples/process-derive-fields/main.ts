// cm.derive: add dist, size and hue to copies of a plain grid
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const step = stage.preview ? 18 : 24;
  const cols = Math.floor(width / step);
  const rows = Math.floor(height / step);
  // The source data never gains the derived fields.
  const grid = Array.from({ length: cols * rows }, (_, i) => ({ x: (i % cols) * step + step / 2, y: Math.floor(i / cols) * step + step / 2 }));

  stage.loop((t) => {
    const fx = width / 2 + Math.cos(t * 0.9) * width * 0.3;
    const fy = height / 2 + Math.sin(t * 1.3) * height * 0.3;
    root.append(cm.clear, { fill: INK });
    root
      .data(grid)
      .process(cm.derive, {
        dist: (d) => Math.hypot(d.x - fx, d.y - fy),
        size: (d) => Math.max(1.5, step * 0.5 - Math.hypot(d.x - fx, d.y - fy) * 0.03),
        hue: (d) => 200 + Math.hypot(d.x - fx, d.y - fy) * 0.4,
        kind: 'cell',
      })
      .append(cm.circle, { x: (d) => d.x, y: (d) => d.y, r: (d) => d.size, fill: (d) => `hsl(${d.hue}, 80%, ${70 - Math.min(35, d.dist * 0.1)}%)` });
    root.render();
  });

  return stage.dispose;
};

export default mount;
