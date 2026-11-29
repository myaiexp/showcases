// cm.polygon, array form: each datum carries its own x[] and y[]
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const R = stage.preview ? 16 : 24;
  const dx = R * Math.sqrt(3);
  const dy = R * 1.5;
  const cells: { cx: number; cy: number }[] = [];
  for (let row = 0; row * dy < height + R; row++)
    for (let col = 0; col * dx < width + dx; col++) cells.push({ cx: col * dx + (row % 2) * (dx / 2), cy: row * dy });

  stage.loop((t) => {
    const polygons = cells.map(({ cx, cy }) => {
      const w = Math.sin(cx * 0.02 + cy * 0.015 - t * 2);
      const r = R * (0.65 + 0.3 * w);
      const corners = Array.from({ length: 6 }, (_, k) => (k * Math.PI) / 3 + Math.PI / 6);
      return { x: corners.map((a) => cx + Math.cos(a) * r), y: corners.map((a) => cy + Math.sin(a) * r), w };
    });
    root.append(cm.clear, { fill: INK });
    root.data(polygons).append(cm.polygon, {
      x: (d) => d.x,
      y: (d) => d.y,
      fill: (d) => `hsl(${190 + d.w * 60}, 75%, ${50 + d.w * 12}%)`,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
