// cm.noise octaves: one layer is smooth, eight layers are rugged
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let octaves = 4;
  let manual = false;
  slider(stage, 'octaves', 1, 8, 1, octaves, (v) => {
    octaves = v;
    manual = true;
  });
  stage.every(1800, () => {
    if (!manual) octaves = (octaves % 8) + 1;
  });

  const rows = stage.preview ? 12 : 18;
  const cols = stage.preview ? 70 : 120;
  const xs = Array.from({ length: cols }, (_, i) => i);
  const ridges = Array.from({ length: rows }, (_, r) => r);
  let noise = cm.noise(0, 1, { octaves, seed: 5 });
  let built = octaves;

  stage.loop((t) => {
    if (built !== octaves) {
      noise = cm.noise(0, 1, { octaves, seed: 5 });
      built = octaves;
    }
    root.append(cm.clear, { fill: INK });
    for (const r of ridges) {
      const base = 50 + (r / (rows - 1)) * (height - 70);
      const h = height * 0.28;
      const points = xs.map((i) => ({ x: (i / (cols - 1)) * width, y: base - noise(i * 0.06 + t * 0.2, r * 0.25) * h }));
      // Close the polygon down to the pane's bottom, so each ridge covers the ones behind it.
      const outline = [{ x: 0, y: height }, ...points, { x: width, y: height }];
      root.data(outline).append(cm.polygon, { x: (p) => p.x, y: (p) => p.y, fill: INK });
      root.data(points).append(cm.line, { x: (p) => p.x, y: (p) => p.y, stroke: `hsl(${170 + r * 8}, 80%, ${50 + r * 1.5}%)`, strokeWidth: 1.5 });
    }
    root.render();
    stage.say(`cm.noise(0, 1, { octaves: ${octaves} })`);
  });

  return stage.dispose;
};

export default mount;
