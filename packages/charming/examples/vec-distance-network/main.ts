// vec.dist2 to test, vec.dist to measure: a network of nearby points
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

interface Node {
  p: cm.Vec;
  v: cm.Vec;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const nodes: Node[] = Array.from({ length: stage.preview ? 36 : 70 }, () => ({
    p: cm.vec(Math.random() * width, Math.random() * height),
    v: cm.vecRandom().mult(0.4 + Math.random() * 0.6),
  }));
  const reach = stage.preview ? 60 : 90;

  stage.loop(() => {
    for (const n of nodes) {
      n.p.add(n.v);
      if (n.p.x < 0 || n.p.x > width) n.v.setX(-n.v.x);
      if (n.p.y < 0 || n.p.y > height) n.v.setY(-n.v.y);
    }
    const pairs: { a: Node; b: Node; d: number }[] = [];
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++)
        if (nodes[i]!.p.dist2(nodes[j]!.p) < reach * reach) pairs.push({ a: nodes[i]!, b: nodes[j]!, d: nodes[i]!.p.dist(nodes[j]!.p) });

    root.append(cm.clear, { fill: INK });
    root.data(pairs).append(cm.link, { x: (q) => q.a.p.x, y: (q) => q.a.p.y, x1: (q) => q.b.p.x, y1: (q) => q.b.p.y, stroke: '#5eead4', strokeOpacity: (q) => 1 - q.d / reach, strokeWidth: 1.5 });
    root.data(nodes).append(cm.circle, { x: (n) => n.p.x, y: (n) => n.p.y, r: 3, fill: '#e6edf3' });
    root.render();
    stage.say(`${pairs.length} pairs within ${reach}px`);
  });

  return stage.dispose;
};

export default mount;
