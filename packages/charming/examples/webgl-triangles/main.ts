// WebGL triangles: three corners and a fill, one shard per datum
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const n = 18;
  const shards = Array.from({ length: n }, (_, i) => i);
  const R = Math.min(width, height) * 0.46;
  const cx = width / 2;
  const cy = height / 2;

  stage.loop((t) => {
    // Corner k of shard i sits on a circle; the middle corner swings in and out.
    const corner = (i: number, k: number): number => (i / n) * Math.PI * 2 + t * 0.4 + k * 0.28;
    root.append(cm.clear, { fill: 'black' });
    root.data(shards).append(cm.triangle, {
      x: cx,
      y: cy,
      x1: (i: number) => cx + Math.cos(corner(i, 0)) * R,
      y1: (i: number) => cy + Math.sin(corner(i, 0)) * R,
      x2: (i: number) => cx + Math.cos(corner(i, 1)) * R * (0.7 + 0.3 * Math.sin(t * 2 + i)),
      y2: (i: number) => cy + Math.sin(corner(i, 1)) * R * (0.7 + 0.3 * Math.sin(t * 2 + i)),
      fill: (i: number) => `hsl(${(i / n) * 360 + t * 30}, 80%, 60%)`,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
