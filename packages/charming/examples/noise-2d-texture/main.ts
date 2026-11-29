// cm.noise in 2D: a texture of cells, zoomed by scaling the sample coordinates
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const cell = stage.preview ? 8 : 9;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const cells = Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols) }));
  const noise = cm.noise(0, 1, { seed: 21, octaves: 5 });

  stage.loop((t) => {
    const zoom = 0.025 + 0.02 * (0.5 + 0.5 * Math.sin(t * 0.4));
    root
      .data(cells)
      .append(cm.rect, {
        x: (d) => d.c * cell,
        y: (d) => d.r * cell,
        width: cell + 0.5,
        height: cell + 0.5,
        fill: (d) => noise(d.c * zoom * 4, d.r * zoom * 4),
      })
      .transform(cm.mapAttrs, {
        fill: { domain: [0.2, 0.8], interpolate: (v: number) => `hsl(${220 + v * 160}, ${40 + v * 40}%, ${12 + v * 58}%)` },
      });
    root.render();
  });

  return stage.dispose;
};

export default mount;
