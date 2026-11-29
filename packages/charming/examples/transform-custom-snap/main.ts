// A custom transform: snap(flow, data, size) rounds appended x and y to a grid
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

// data is one entry per group, each holding the evaluated attribute arrays under `value`.
function snap(_flow: cm.Flow<unknown>, data: { value: Record<string, number[]> }[], size: number) {
  for (const group of data) {
    for (const key of ['x', 'y']) group.value[key] = group.value[key]!.map((v) => Math.round(v / size) * size);
  }
  return data;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let size = stage.preview ? 28 : 40;
  slider(stage, 'grid', 8, 80, 1, size, (v) => (size = v));
  const walkers = Array.from({ length: stage.preview ? 12 : 22 }, (_, i) => ({ i, fx: 0.4 + (i % 5) * 0.17, fy: 0.5 + (i % 7) * 0.13 }));

  stage.loop((t) => {
    const at = (w: (typeof walkers)[number]) => ({
      x: width / 2 + Math.sin(t * w.fx + w.i) * width * 0.42,
      y: height / 2 + Math.cos(t * w.fy + w.i * 2) * height * 0.4,
    });
    root.append(cm.clear, { fill: INK });
    const flow = root.data(walkers);
    flow.append(cm.circle, { x: (w) => at(w).x, y: (w) => at(w).y, r: 3, fill: '#586274' });
    flow
      .append(cm.circle, { x: (w) => at(w).x, y: (w) => at(w).y, r: size * 0.32, fill: (w) => `hsl(${170 + w.i * 8}, 80%, 64%)`, fillOpacity: 0.85 })
      .transform(snap, size);
    root.render();
    stage.say(`transform(snap, ${size})`);
  });

  return stage.dispose;
};

export default mount;
