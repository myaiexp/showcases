// Three stages: process drops data, append makes shapes, transform maps to pixels
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

interface P {
  v: number;
  w: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Drag the threshold: filter runs before append.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const points: P[] = Array.from({ length: stage.preview ? 40 : 90 }, () => ({ v: Math.random(), w: Math.random() }));
  let threshold = 0.3;
  let manual = false;
  slider(stage, 'threshold', 0, 1, 0.01, threshold, (v) => {
    threshold = v;
    manual = true;
  });

  stage.loop((t) => {
    if (!manual) threshold = 0.5 - 0.5 * Math.cos(t * 0.6);
    root.append(cm.clear, { fill: INK });
    root
      .data(points)
      .process(cm.filter, (d) => d.v >= threshold) // 1. process
      .append(cm.circle, { x: (d) => d.v, y: (d) => d.w, r: (d) => d.w, fill: (d) => d.v }) // 2. append
      .transform(cm.mapPosition, { padding: 24, domainX: [0, 1], domainY: [0, 1], reverseY: true }) // 3. transform
      .transform(cm.mapAttrs, {
        r: { domain: [0, 1], range: [3, 11] },
        fill: { domain: [0, 1], interpolate: (v: number) => `hsl(${200 + v * 140}, 80%, 65%)` },
      });
    root.render();
    stage.say(`filter(d.v >= ${threshold.toFixed(2)}) keeps ${points.filter((p) => p.v >= threshold).length} of ${points.length}`);
  });

  return stage.dispose;
};

export default mount;
