// A custom process: lastN(flow, groups, n) keeps a fixed-length tail of a growing history
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

// A process gets the flow, its groups, and every extra argument given to flow.process.
function lastN<T>(_flow: cm.Flow<T>, groups: T[][], n: number): T[][] {
  return groups.map((group) => group.slice(-n));
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Move over the canvas; the slider sets the tail length n.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  const pointer = stage.pointer(stage.show(renderer.node()));

  let n = 40;
  slider(stage, 'n', 2, 120, 1, n, (v) => (n = v));
  const history: { x: number; y: number }[] = [];

  stage.loop(() => {
    history.push({ x: pointer.x, y: pointer.y });
    if (history.length > 400) history.shift();
    root.append(cm.clear, { fill: INK });
    root
      .data(history)
      .process(lastN, n)
      .append(cm.circle, {
        x: (d) => d.x,
        y: (d) => d.y,
        r: (_, i, data) => 1 + (i / data.length) * 9,
        fill: (_, i, data) => `hsl(${170 + (i / data.length) * 150}, 85%, 65%)`,
        fillOpacity: (_, i, data) => 0.15 + (i / data.length) * 0.85,
      });
    root.render();
    stage.say(`process(lastN, ${n})`);
  });

  return stage.dispose;
};

export default mount;
