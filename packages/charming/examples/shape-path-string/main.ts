// cm.path with a path string: one outline, a different x and y offset per datum
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const HEART = 'M0 14 C-34 -8 -20 -38 0 -18 C20 -38 34 -8 0 14 Z';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const hearts = Array.from({ length: stage.preview ? 14 : 26 }, (_, i) => ({
    x: ((i * 0.6180339) % 1) * width,
    phase: (i * 0.37) % 1,
    speed: 28 + ((i * 17) % 30),
    hue: 330 + ((i * 13) % 50),
  }));

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root.data(hearts).append(cm.path, {
      d: HEART,
      x: (h) => h.x + Math.sin(t + h.phase * 6) * 14,
      y: (h) => height + 40 - (((t * h.speed + h.phase * (height + 80)) % (height + 80)) + 0),
      fill: (h) => `hsl(${h.hue}, 85%, 64%)`,
      fillOpacity: 0.75,
      stroke: '#fff',
      strokeOpacity: 0.5,
      strokeWidth: 1.5,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
