// cm.scaleLog: equal steps per power of ten, beside the linear axis
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const x0 = 28;
  const x1 = width - 28;
  const lin = cm.scaleLinear([1, 1000], [x0, x1]);
  const log = cm.scaleLog([1, 1000], [x0, x1]);
  const ticks = [1, 10, 100, 1000];
  const rows = [
    { name: 'scaleLinear', y: height * 0.3, scale: lin, color: '#7dd3fc' },
    { name: 'scaleLog', y: height * 0.7, scale: log, color: '#5eead4' },
  ];
  const fs = stage.preview ? 10 : 12;

  stage.loop((t) => {
    const value = 10 ** (1.5 + 1.5 * Math.sin(t * 0.9 - Math.PI / 2));
    root.append(cm.clear, { fill: INK });
    const axes = root.data(rows);
    axes.append(cm.link, { x: x0, y: (r) => r.y, x1: x1, y1: (r) => r.y, stroke: '#2a3140', strokeWidth: 2 });
    axes.append(cm.text, { text: (r) => r.name, x: x0, y: (r) => r.y - 40, fill: (r) => r.color, fontSize: fs, fontFamily: 'monospace' });
    axes.append(cm.circle, { x: (r) => r.scale(value), y: (r) => r.y, r: 9, fill: (r) => r.color });
    for (const row of rows) {
      root.data(ticks).append(cm.link, { x: (v) => row.scale(v), y: row.y - 6, x1: (v) => row.scale(v), y1: row.y + 6, stroke: '#586274' });
      root.data(ticks).append(cm.text, { text: (v) => String(v), x: (v) => row.scale(v), y: row.y + 22, fill: '#6b7686', fontSize: fs, fontFamily: 'monospace', textAlign: 'center' });
    }
    root.append(cm.text, { text: `value ${value.toFixed(1)}`, x: width / 2, y: height - 8, fill: '#c9d1d9', fontSize: fs, fontFamily: 'monospace', textAlign: 'center' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
