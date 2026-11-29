// cm.line: one polyline for a whole group; close joins the ends
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { checkbox } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let close = false;
  const set = (v: boolean): void => {
    close = v;
    stage.say(`close: ${v}`);
  };
  const box = checkbox(stage, 'close', close, set);
  set(false);
  stage.every(1600, () => {
    set(!close);
    if (box) box.checked = close;
  });

  // Five-pointed star in drawing order: every second vertex of a pentagon, which needs 5 points + 1 back.
  const order = [0, 2, 4, 1, 3];
  const R = Math.min(width, height) * 0.38;

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root
      .data(order)
      .append(cm.line, {
        x: (k) => width / 2 + Math.cos((k * 2 * Math.PI) / 5 + t * 0.6 - Math.PI / 2) * R,
        y: (k) => height / 2 + Math.sin((k * 2 * Math.PI) / 5 + t * 0.6 - Math.PI / 2) * R,
        stroke: '#5eead4',
        strokeWidth: 4,
        close,
      });
    root
      .data(order)
      .append(cm.circle, {
        x: (k) => width / 2 + Math.cos((k * 2 * Math.PI) / 5 + t * 0.6 - Math.PI / 2) * R,
        y: (k) => height / 2 + Math.sin((k * 2 * Math.PI) / 5 + t * 0.6 - Math.PI / 2) * R,
        r: (_, i) => (i === 0 ? 8 : 5),
        fill: (_, i) => (i === 0 ? '#fcd34d' : '#e6edf3'),
      });
    root.render();
  });

  return stage.dispose;
};

export default mount;
