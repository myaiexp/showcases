// Attraction: direction from vecSub, strength set with vec.mag(value)
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Mover {
  p: cm.Vec;
  v: cm.Vec;
  hue: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Move the pointer: it is the attractor.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  const pointer = stage.pointer(stage.show(renderer.node()));

  const movers: Mover[] = Array.from({ length: stage.preview ? 40 : 70 }, (_, i) => {
    const p = cm.vec(Math.random() * width, Math.random() * height);
    return { p, v: cm.vecRandom().mult(2), hue: 170 + (i / 70) * 150 };
  });

  stage.loop(() => {
    const attractor = cm.vec(pointer.x, pointer.y);
    root.append(cm.clear, { fill: 'rgba(13, 15, 20, 0.22)' });
    root
      .data(movers)
      .process(cm.each, (m) => {
        const force = cm.vecSub(attractor, m.p);
        const d = Math.min(Math.max(force.mag(), 30), 250);
        force.mag(2500 / (d * d));
        m.v.add(force).clamp(6);
        m.p.add(m.v);
        m.p.set((m.p.x + width) % width, (m.p.y + height) % height);
      })
      .append(cm.circle, { x: (m) => m.p.x, y: (m) => m.p.y, r: 2.6, fill: (m) => `hsl(${m.hue}, 85%, 66%)` });
    root.append(cm.circle, { x: attractor.x, y: attractor.y, r: 6, fill: '#fcd34d' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
