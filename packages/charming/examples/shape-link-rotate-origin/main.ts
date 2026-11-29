// cm.link rotate: one angle, three transformOrigin choices
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const origins = ['start', 'center', 'end'];
  const len = Math.min(width / 4.5, 120);
  const cx = (i: number): number => (width / 3) * (i + 0.5);
  const y = height * 0.45;
  // Where the pivot sits for each origin, before any rotation.
  const pivot = (o: string, i: number): number => (o === 'start' ? cx(i) - len / 2 : o === 'center' ? cx(i) : cx(i) + len / 2);

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    const cols = root.data(origins);
    cols.append(cm.link, { x: (_, i) => cx(i) - len / 2, y, x1: (_, i) => cx(i) + len / 2, y1: y, stroke: '#3a4352', strokeWidth: 2 });
    cols.append(cm.link, {
      x: (_, i) => cx(i) - len / 2,
      y,
      x1: (_, i) => cx(i) + len / 2,
      y1: y,
      stroke: ['#5eead4', '#7dd3fc', '#f9a8d4'],
      strokeWidth: 6,
      strokeCap: 'round',
      rotate: t * 1.4,
      transformOrigin: (d) => d,
    });
    cols.append(cm.circle, { x: (d, i) => pivot(d, i), y, r: 4, fill: '#fcd34d' });
    cols.append(cm.text, { text: (d) => `"${d}"`, x: (_, i) => cx(i), y: height * 0.82, fill: '#c9d1d9', fontSize: stage.preview ? 11 : 15, fontFamily: 'monospace', textAlign: 'center' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
