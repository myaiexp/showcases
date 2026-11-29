// Composite shape: a function that appends link + circle + text, transformed like a built-in
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

// Every value is an array with one entry per datum.
const lollipop: cm.Composite = (flow, { x, y, y1, label, color }) => {
  flow.append(cm.link, { x, y, x1: x, y1, stroke: color, strokeWidth: 3, strokeCap: 'round' });
  flow.append(cm.circle, { x, y, r: 9, fill: color });
  flow.append(cm.text, { text: label, x, y: y.map((v: number) => v - 18), fill: '#c9d1d9', fontSize: 11, fontFamily: 'monospace', textAlign: 'center' });
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const items = Array.from({ length: stage.preview ? 8 : 14 }, (_, i) => i);

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root
      .data(items)
      .append(lollipop, {
        x: (i) => i,
        y: (i) => 0.55 + 0.4 * Math.sin(i * 0.7 + t * 1.6),
        y1: 0,
        label: (i) => (0.55 + 0.4 * Math.sin(i * 0.7 + t * 1.6)).toFixed(1),
        color: (i) => `hsl(${170 + i * 12}, 80%, 64%)`,
      })
      .transform(cm.mapPosition, { padding: 34, domainY: [0, 1], reverseY: true });
    root.render();
  });

  return stage.dispose;
};

export default mount;
