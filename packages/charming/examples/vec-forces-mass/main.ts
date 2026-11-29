// Newton's second law with vectors: acceleration = force / mass
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

interface Mover {
  p: cm.Vec;
  v: cm.Vec;
  mass: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const movers: Mover[] = Array.from({ length: 8 }, (_, i) => ({
    p: cm.vec(((i + 0.5) / 8) * width, 30 + Math.random() * 40),
    v: cm.vec(),
    mass: 1 + (i % 4) * 1.5,
  }));
  const wind = cm.vec(0.12, 0);
  stage.every(2600, () => wind.mult(-1));
  const radius = (m: Mover): number => (stage.preview ? 4 : 5) + m.mass * (stage.preview ? 2 : 3);

  stage.loop(() => {
    root.append(cm.clear, { fill: INK });
    root
      .data(movers)
      .process(cm.each, (m) => {
        const gravity = cm.vec(0, 0.2).mult(m.mass);
        // Both forces go through the same step: a = F / m.
        const acc = gravity.add(wind).div(m.mass);
        m.v.add(acc);
        m.p.add(m.v);
        if (m.p.y > height - radius(m)) {
          m.p.setY(height - radius(m));
          m.v.setY(-m.v.y * 0.7);
        }
        if (m.p.x < 0) m.p.setX(width);
        if (m.p.x > width) m.p.setX(0);
        if (m.p.y >= height - radius(m) - 0.5 && Math.abs(m.v.y) < 0.8) m.v.setY(-7);
      })
      .append(cm.circle, { x: (m) => m.p.x, y: (m) => m.p.y, r: radius, fill: (m) => `hsl(${170 + m.mass * 22}, 80%, 64%)` });
    root.append(cm.link, { x: width / 2, y: 22, x1: width / 2 + wind.x * 600, y1: 22, stroke: '#fcd34d', strokeWidth: 3, strokeCap: 'round' });
    root.append(cm.text, { text: 'wind', x: width / 2, y: 42, fill: '#9aa4b2', fontSize: 11, fontFamily: 'monospace', textAlign: 'center' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
