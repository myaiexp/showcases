// cm.mapPosition keysX/keysY: the default keys leave a triangle's third corner unmapped
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { checkbox } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const cells = Array.from({ length: 12 }, (_, i) => i);
  let all = false;
  const box = checkbox(stage, 'keysX / keysY include x2 / y2', all, (v) => (all = v));
  stage.every(2400, () => {
    all = !all;
    if (box) box.checked = all;
  });

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root
      .data(cells)
      // Data units 0..3 on a 4-wide grid: the third corner is 0..3 pixels unless it is mapped.
      .append(cm.triangle, {
        x: (i) => i % 4,
        y: (i) => Math.floor(i / 4),
        x1: (i) => (i % 4) + 0.9,
        y1: (i) => Math.floor(i / 4),
        x2: (i) => (i % 4) + 0.45 + Math.sin(t * 2 + i) * 0.2,
        y2: (i) => Math.floor(i / 4) + 0.8,
        fill: (i) => `hsl(${170 + i * 15}, 80%, 62%)`,
      })
      .transform(cm.mapPosition, {
        padding: 30,
        domainX: [0, 4],
        domainY: [0, 3.2],
        ...(all ? { keysX: ['x', 'x1', 'x2'], keysY: ['y', 'y1', 'y2'] } : {}),
      });
    root.render();
    stage.say(all ? 'keysX: [x, x1, x2]  keysY: [y, y1, y2]' : 'default keys: x2 and y2 are not mapped');
  });

  return stage.dispose;
};

export default mount;
