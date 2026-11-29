// cm.scaleLinear: values outside the domain extrapolate; null and NaN give `unknown`
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const x0 = width * 0.3;
  const x1 = width * 0.6;
  const slot = width * 0.92;
  const scale = cm.scaleLinear([0, 1], [x0, x1], { unknown: slot });
  const probes: (number | null)[] = [-0.6, -0.4, -0.2, 0, 0.25, 0.5, 0.75, 1, 1.2, 1.4, 1.6, null, NaN];
  const y = height * 0.5;
  const fs = stage.preview ? 10 : 13;

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root.append(cm.rect, { x: x0, y: y - 46, width: x1 - x0, height: 92, fill: '#5eead4', fillOpacity: 0.08 });
    root.append(cm.link, { x: 0, y, x1: width, y1: y, stroke: '#2a3140' });
    root.data([0, 1]).append(cm.link, { x: (d) => scale(d), y: y - 56, x1: (d) => scale(d), y1: y + 56, stroke: '#5eead4' });
    root.data([0, 1]).append(cm.text, { text: (d) => `domain ${d}`, x: (d) => scale(d), y: y + 74, fill: '#5eead4', fontSize: fs, fontFamily: 'monospace', textAlign: 'center' });
    root.append(cm.text, { text: 'unknown', x: slot, y: y + 74, fill: '#f9a8d4', fontSize: fs, fontFamily: 'monospace', textAlign: 'center' });
    root.data(probes).append(cm.circle, {
      x: (v) => scale(v),
      y: (_, i) => y + Math.sin(t * 2 + i) * 18,
      r: 6,
      fill: (v) => (v === null || Number.isNaN(v) ? '#f9a8d4' : v >= 0 && v <= 1 ? '#5eead4' : '#fcd34d'),
    });
    root.append(cm.text, { text: 'inside', x: (x0 + x1) / 2, y: y - 62, fill: '#5eead4', fontSize: fs, fontFamily: 'monospace', textAlign: 'center' });
    root.append(cm.text, { text: 'extrapolated', x: 6, y: y - 62, fill: '#fcd34d', fontSize: fs, fontFamily: 'monospace' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
