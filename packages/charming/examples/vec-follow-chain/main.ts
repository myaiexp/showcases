// A chain: vecSub(prev, seg).mag(len), then seg.set(prev.clone().sub(dir))
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Move the pointer: the head follows it.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  const pointer = stage.pointer(stage.show(renderer.node()));

  const N = 28;
  const len = stage.preview ? 7 : 11;
  const chain = Array.from({ length: N }, (_, i) => cm.vec(width / 2 - i * len, height / 2));

  stage.loop(() => {
    // The head eases toward the pointer; every other segment is pulled to length from the one ahead.
    const head = chain[0]!;
    head.add(cm.vecSub(cm.vec(pointer.x, pointer.y), head).mult(0.12));
    for (let i = 1; i < N; i++) {
      const prev = chain[i - 1]!;
      const dir = cm.vecSub(prev, chain[i]!).mag(len);
      chain[i]!.set(prev.clone().sub(dir));
    }
    root.append(cm.clear, { fill: INK });
    root.data(chain.slice(1)).append(cm.link, {
      x: (_, i) => chain[i]!.x,
      y: (_, i) => chain[i]!.y,
      x1: (v) => v.x,
      y1: (v) => v.y,
      stroke: (_, i) => `hsl(${170 + i * 5}, 80%, 62%)`,
      strokeWidth: (_, i) => 14 - (i / N) * 11,
      strokeCap: 'round',
    });
    root.append(cm.circle, { x: head.x, y: head.y, r: 9, fill: '#fcd34d' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
