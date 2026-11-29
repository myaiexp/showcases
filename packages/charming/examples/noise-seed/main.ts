// cm.noise seed: equal seeds agree exactly, fractional seeds truncate
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const seeds = [
    { seed: 1, color: '#5eead4', noise: cm.noise(0, 1, { seed: 1 }) },
    { seed: 1.2, color: '#7dd3fc', noise: cm.noise(0, 1, { seed: 1.2 }) },
    { seed: 1.9, color: '#c4b5fd', noise: cm.noise(0, 1, { seed: 1.9 }) },
    { seed: 2, color: '#f9a8d4', noise: cm.noise(0, 1, { seed: 2 }) },
  ];
  const N = stage.preview ? 100 : 200;
  const xs = Array.from({ length: N }, (_, i) => i);
  const band = height / seeds.length;
  const fs = stage.preview ? 10 : 13;

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    seeds.forEach((s, k) => {
      const mid = band * (k + 0.5);
      root.data(xs).append(cm.line, { x: (i) => (i / (N - 1)) * width, y: (i) => mid + (s.noise(i * 0.05 + t * 0.6) - 0.5) * band * 0.75, stroke: s.color, strokeWidth: 2 });
      root.append(cm.text, { text: `seed: ${s.seed}`, x: 6, y: band * k + 14, fill: s.color, fontSize: fs, fontFamily: 'monospace' });
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
