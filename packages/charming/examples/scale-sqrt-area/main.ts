// cm.scaleSqrt: radius from sqrt keeps area proportional to the value
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const N = 6;
  const items = Array.from({ length: N }, (_, i) => i);
  const maxR = Math.min(width / N / 2 - 3, height / 4);
  const linear = cm.scaleLinear([0, 100], [0, maxR]);
  const sqrt = cm.scaleSqrt([0, 100], [0, maxR]);
  const cx = (i: number): number => width * ((i + 0.5) / N);

  stage.loop((t) => {
    const value = (i: number): number => 50 + 50 * Math.sin(t * 0.8 + i * 1.1);
    root.append(cm.clear, { fill: INK });
    const row = root.data(items);
    row.append(cm.circle, { x: cx, y: height * 0.27, r: (i) => linear(value(i)), fill: '#7dd3fc', fillOpacity: 0.85 });
    row.append(cm.circle, { x: cx, y: height * 0.73, r: (i) => sqrt(value(i)), fill: '#5eead4', fillOpacity: 0.85 });
    row.append(cm.text, { text: (i) => value(i).toFixed(0), x: cx, y: height * 0.5, fill: '#9aa4b2', fontSize: stage.preview ? 10 : 13, fontFamily: 'monospace', textAlign: 'center', textBaseline: 'middle' });
    root.append(cm.text, { text: 'scaleLinear', x: 6, y: 14, fill: '#7dd3fc', fontSize: stage.preview ? 10 : 13, fontFamily: 'monospace' });
    root.append(cm.text, { text: 'scaleSqrt', x: 6, y: height - 8, fill: '#5eead4', fontSize: stage.preview ? 10 : 13, fontFamily: 'monospace' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
