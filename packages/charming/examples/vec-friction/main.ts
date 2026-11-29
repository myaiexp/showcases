// Friction = -mu * unit(velocity): vecNorm and vecMult return new vectors
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const MU = [0.03, 0.06, 0.1, 0.16, 0.25];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const lane = height / MU.length;
  const start = 24;
  const blocks = MU.map((mu, i) => ({ mu, y: lane * (i + 0.5), p: cm.vec(start, lane * (i + 0.5)), v: cm.vec(5, 0) }));
  let pause = 0;

  stage.loop(() => {
    root.append(cm.clear, { fill: INK });
    root
      .data(blocks)
      .process(cm.each, (b) => {
        if (b.v.mag() > b.mu) b.v.add(cm.vecMult(cm.vecNorm(b.v), -b.mu));
        else b.v.set(0, 0);
        b.p.add(b.v);
        if (b.p.x > width - 70) {
          b.p.setX(width - 70);
          b.v.set(0, 0);
        }
      })
      .append(cm.rect, { x: (b) => b.p.x, y: (b) => b.y, width: lane * 0.6, height: lane * 0.6, anchor: 'center', fill: (b) => `hsl(${200 - b.mu * 600}, 80%, 62%)` });
    root.data(blocks).append(cm.text, { text: (b) => `mu ${b.mu}`, x: width - 8, y: (b) => b.y, fill: '#6b7686', fontSize: stage.preview ? 9 : 12, fontFamily: 'monospace', textAlign: 'end', textBaseline: 'middle' });
    root.data(blocks).append(cm.link, { x: start, y: (b) => b.y + lane * 0.4, x1: width - 70, y1: (b) => b.y + lane * 0.4, stroke: '#2a3140' });
    root.render();
    if (blocks.every((b) => b.v.mag() === 0) && ++pause > 80) {
      pause = 0;
      for (const b of blocks) {
        b.p.set(start, b.y);
        b.v.set(5, 0);
      }
    }
  });

  return stage.dispose;
};

export default mount;
