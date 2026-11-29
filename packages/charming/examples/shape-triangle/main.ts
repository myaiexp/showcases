// cm.triangle: three corners per datum, six numbers computed from the index
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const N = 18;
  const wedges = Array.from({ length: N }, (_, i) => i);
  const cx = width / 2;
  const cy = height / 2;
  const R = Math.min(width, height) * 0.46;

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    const a = (i: number): number => (i / N) * Math.PI * 2 + t * 0.3;
    const reach = (i: number): number => R * (0.55 + 0.45 * Math.sin(t * 1.5 + i * 0.7));
    root.data(wedges).append(cm.triangle, {
      x: cx,
      y: cy,
      x1: (i) => cx + Math.cos(a(i)) * reach(i),
      y1: (i) => cy + Math.sin(a(i)) * reach(i),
      x2: (i) => cx + Math.cos(a(i + 1)) * reach(i + 1),
      y2: (i) => cy + Math.sin(a(i + 1)) * reach(i + 1),
      fill: (i) => `hsl(${170 + i * 9}, 75%, 62%)`,
      stroke: INK,
      strokeWidth: 2,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
