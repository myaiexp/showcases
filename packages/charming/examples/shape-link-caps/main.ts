// cm.link strokeCap: butt, round and square ends on the same thick line
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const caps = ['butt', 'round', 'square'];
  const lw = stage.preview ? 22 : 40;
  const gap = height / 4;
  const left = width * 0.18;

  stage.loop((t) => {
    const right = width * 0.82 - (0.5 + 0.5 * Math.sin(t * 1.2)) * width * 0.25;
    root.append(cm.clear, { fill: INK });
    const rows = root.data(caps);
    // Thin guides at the exact end points.
    rows.append(cm.link, { x: left, y: (_, i) => gap * (i + 1) - lw, x1: left, y1: (_, i) => gap * (i + 1) + lw, stroke: '#586274' });
    rows.append(cm.link, { x: right, y: (_, i) => gap * (i + 1) - lw, x1: right, y1: (_, i) => gap * (i + 1) + lw, stroke: '#586274' });
    rows.append(cm.link, {
      x: left,
      y: (_, i) => gap * (i + 1),
      x1: right,
      y1: (_, i) => gap * (i + 1),
      stroke: ['#5eead4', '#7dd3fc', '#c4b5fd'],
      strokeWidth: lw,
      strokeCap: (d) => d,
    });
    rows.append(cm.text, { text: (d) => d, x: width / 2, y: (_, i) => gap * (i + 1), fill: INK, fontSize: stage.preview ? 11 : 15, fontFamily: 'monospace', textAlign: 'center', textBaseline: 'middle' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
