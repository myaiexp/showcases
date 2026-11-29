// cm.rect anchor: the corner or the centre sits at (x, y); rotate spins around the centre
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const anchors = ['start', 'center'];
  const w = Math.min(width * 0.2, 110);

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    const cols = root.data(anchors);
    cols.append(cm.rect, {
      x: (_, i) => width * (0.28 + i * 0.44),
      y: height * 0.4,
      width: w,
      height: w * 0.6,
      anchor: (d) => d,
      rotate: Math.sin(t) * 0.9,
      fill: ['#5eead4', '#c4b5fd'],
      fillOpacity: 0.85,
      stroke: '#e6edf3',
    });
    cols.append(cm.circle, { x: (_, i) => width * (0.28 + i * 0.44), y: height * 0.4, r: 4, fill: '#fcd34d' });
    cols.append(cm.text, { text: (d) => `anchor: "${d}"`, x: (_, i) => width * (0.28 + i * 0.44) + (stage.preview ? 0 : 0), y: height * 0.85, fill: '#c9d1d9', fontSize: stage.preview ? 10 : 14, fontFamily: 'monospace', textAlign: 'center' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
