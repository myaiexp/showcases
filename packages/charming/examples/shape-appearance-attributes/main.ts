// Standard attributes: fill, fillOpacity, stroke, strokeWidth, strokeOpacity
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const names = ['fill', 'fillOpacity', 'stroke', 'strokeWidth', 'strokeOpacity'];
  const r = Math.min(width / 12, 48);
  const cx = (i: number): number => (width / 5) * (i + 0.5);

  stage.loop((t) => {
    const s = 0.5 + 0.5 * Math.sin(t * 2);
    root.append(cm.clear, { fill: INK });
    const cols = root.data(names);
    cols.append(cm.circle, {
      x: (_, i) => cx(i),
      y: height * 0.42,
      r,
      fill: (d) => (d === 'fill' ? `hsl(${s * 300}, 80%, 60%)` : d === 'strokeWidth' || d === 'strokeOpacity' || d === 'stroke' ? 'transparent' : '#7dd3fc'),
      fillOpacity: (d) => (d === 'fillOpacity' ? s : 1),
      stroke: (d) => (d === 'stroke' ? `hsl(${s * 300}, 90%, 65%)` : '#fcd34d'),
      strokeWidth: (d) => (d === 'strokeWidth' ? 1 + s * 14 : 4),
      strokeOpacity: (d) => (d === 'strokeOpacity' ? s : 1),
    });
    cols.append(cm.text, { text: (d) => d, x: (_, i) => cx(i), y: height * 0.8, fill: '#c9d1d9', fontSize: stage.preview ? 8 : 13, fontFamily: 'monospace', textAlign: 'center' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
