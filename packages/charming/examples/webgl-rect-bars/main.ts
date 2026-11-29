// WebGL rects: an equaliser, one rect per datum in a single draw call
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const n = stage.preview ? 24 : 48;
  const bars = Array.from({ length: n }, (_, i) => i);
  const slot = width / n;

  stage.loop((t) => {
    const level = (i: number): number =>
      0.15 + 0.8 * Math.abs(Math.sin(i * 0.35 + t * 2.1) * Math.cos(i * 0.12 - t * 1.3));
    root.append(cm.clear, { fill: 'black' });
    root.data(bars).append(cm.rect, {
      x: (i: number) => i * slot + 1,
      y: (i: number) => height * (1 - level(i)),
      width: slot - 2,
      height: (i: number) => height * level(i),
      fill: (i: number) => `hsl(${170 + (i / n) * 150}, 85%, ${45 + level(i) * 25}%)`,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
