// cm.noise(x, y, z): z moves with time, so the pattern morphs rather than jumps
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const cell = 10;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const cells = Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols) }));
  const noise = cm.noise(0, 1, { seed: 8, octaves: 4 });

  stage.loop((t) => {
    root
      .data(cells)
      .append(cm.rect, {
        x: (d) => d.c * cell,
        y: (d) => d.r * cell,
        width: cell + 0.5,
        height: cell + 0.5,
        fill: (d) => noise(d.c * 0.07 + t * 0.25, d.r * 0.07, t * 0.3),
      })
      .transform(cm.mapAttrs, {
        fill: { domain: [0.25, 0.75], interpolate: (v: number) => `hsl(${215 - v * 15}, ${70 - v * 55}%, ${22 + v * 70}%)` },
      });
    root.render();
  });

  return stage.dispose;
};

export default mount;
