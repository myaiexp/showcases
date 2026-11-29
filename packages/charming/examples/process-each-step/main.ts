// cm.each: advance every datum's state, then draw the same data
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

interface Ball {
  p: cm.Vec;
  v: cm.Vec;
  r: number;
  hue: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const gravity = cm.vec(0, 0.22);
  const balls: Ball[] = Array.from({ length: stage.preview ? 9 : 16 }, (_, i) => ({
    p: cm.vec(Math.random() * width, Math.random() * height * 0.4),
    v: cm.vec((Math.random() - 0.5) * 6, 0),
    r: 8 + Math.random() * 12,
    hue: 170 + i * 12,
  }));

  stage.loop(() => {
    root.append(cm.clear, { fill: INK });
    root
      .data(balls)
      .process(cm.each, (b) => {
        b.v.add(gravity);
        b.p.add(b.v);
        if (b.p.y > height - b.r) {
          b.p.setY(height - b.r);
          b.v.setY(-b.v.y * 0.9);
        }
        if (b.p.x < b.r || b.p.x > width - b.r) {
          b.p.setX(Math.min(width - b.r, Math.max(b.r, b.p.x)));
          b.v.setX(-b.v.x);
        }
        if (b.p.y >= height - b.r - 1 && Math.abs(b.v.y) < 1) b.v.setY(-9 - Math.random() * 6);
      })
      .append(cm.circle, { x: (b) => b.p.x, y: (b) => b.p.y, r: (b) => b.r, fill: (b) => `hsl(${b.hue}, 80%, 64%)` });
    root.render();
  });

  return stage.dispose;
};

export default mount;
