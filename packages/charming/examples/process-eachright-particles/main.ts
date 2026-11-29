// cm.eachRight: iterate backwards so dead particles can be spliced out in the same pass
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

interface Spark {
  p: cm.Vec;
  v: cm.Vec;
  life: number;
  hue: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Click or tap the canvas to burst sparks.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const sparks: Spark[] = [];
  const burst = (x: number, y: number): void => {
    const hue = Math.random() * 360;
    for (let i = 0; i < 40; i++) {
      sparks.push({ p: cm.vec(x, y), v: cm.vecRandom().mult(1 + Math.random() * 4), life: 1, hue: hue + Math.random() * 40 });
    }
  };
  stage.press(renderer.node(), burst, 700);
  burst(width / 2, height / 2);
  const gravity = cm.vec(0, 0.05);

  stage.loop(() => {
    root.append(cm.clear, { fill: 'rgba(13, 15, 20, 0.35)' });
    root
      .data(sparks)
      .process(cm.eachRight, (s, i, data) => {
        s.life -= 0.012;
        s.v.add(gravity);
        s.p.add(s.v);
        if (s.life <= 0) data.splice(i, 1);
      })
      .append(cm.circle, { x: (s) => s.p.x, y: (s) => s.p.y, r: (s) => 1 + s.life * 3.5, fill: (s) => `hsl(${s.hue}, 90%, 62%)`, fillOpacity: (s) => s.life });
    root.render();
    stage.say(`${sparks.length} sparks alive`);
  });

  return stage.dispose;
};

export default mount;
