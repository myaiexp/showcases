// One datum: flow.datum(date) feeds three hands, flow.data(range) draws the ticks
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const size = Math.min(stage.width, stage.height);
  const cx = size / 2;
  const R = size / 2 - 16;
  const renderer = stage.own(cm.canvas({ width: size, height: size, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const speed = stage.preview ? 30 : 1;
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  const start = Date.now();
  // Clock angle for a fraction of a revolution, 0 at 12 o'clock.
  const tip = (turns: number, len: number) => ({ x: cx + Math.sin(turns * Math.PI * 2) * len, y: cx - Math.cos(turns * Math.PI * 2) * len });

  stage.loop(() => {
    const now = new Date(start + (performance.now() % 1e7) * speed);
    const s = now.getSeconds() + now.getMilliseconds() / 1000;
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    root.append(cm.clear, { fill: INK });
    root.data(ticks).append(cm.circle, {
      x: (i) => tip(i / 60, R).x,
      y: (i) => tip(i / 60, R).y,
      r: (i) => (i % 5 === 0 ? 4 : 1.6),
      fill: (i) => (i % 5 === 0 ? '#e6edf3' : '#586274'),
    });
    // One datum, three appends: each link reads the end point from the same Date.
    const clock = root.datum(now);
    clock.append(cm.link, { x: cx, y: cx, x1: () => tip(h / 12, R * 0.5).x, y1: () => tip(h / 12, R * 0.5).y, stroke: '#e6edf3', strokeWidth: 6, strokeCap: 'round' });
    clock.append(cm.link, { x: cx, y: cx, x1: () => tip(m / 60, R * 0.78).x, y1: () => tip(m / 60, R * 0.78).y, stroke: '#7dd3fc', strokeWidth: 4, strokeCap: 'round' });
    clock.append(cm.link, { x: cx, y: cx, x1: () => tip(s / 60, R * 0.88).x, y1: () => tip(s / 60, R * 0.88).y, stroke: '#fb923c', strokeWidth: 2, strokeCap: 'round' });
    root.datum(0).append(cm.circle, { x: cx, y: cx, r: 5, fill: '#fb923c' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
