// cm.push: grow the data from inside the pipeline, then each and eachRight to age it out
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

interface Ember {
  p: cm.Vec;
  v: cm.Vec;
  life: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const embers: Ember[] = [];
  const rise = cm.vec(0, -0.04);

  stage.loop((t) => {
    const emitter = cm.vec(width / 2 + Math.cos(t * 1.2) * width * 0.3, height / 2 + Math.sin(t * 2.4) * height * 0.25);
    root.append(cm.clear, { fill: 'rgba(13, 15, 20, 0.4)' });
    root
      .data(embers)
      .process(cm.push, () => ({ p: emitter.clone(), v: cm.vecRandom().mult(0.3 + Math.random() * 0.9), life: 1 }))
      .process(cm.push, () => ({ p: emitter.clone(), v: cm.vecRandom().mult(0.3 + Math.random() * 0.9), life: 1 }))
      .process(cm.each, (e) => {
        e.v.add(rise);
        e.p.add(e.v);
        e.life -= 0.01;
      })
      .process(cm.eachRight, (e, i, data) => {
        if (e.life <= 0) data.splice(i, 1);
      })
      .append(cm.circle, {
        x: (e) => e.p.x,
        y: (e) => e.p.y,
        r: (e) => 1.5 + e.life * 3,
        fill: (e) => `hsl(${20 + (1 - e.life) * 40}, 95%, ${55 + e.life * 15}%)`,
        fillOpacity: (e) => e.life,
      });
    root.append(cm.circle, { x: emitter.x, y: emitter.y, r: 5, fill: '#e6edf3' });
    root.render();
    stage.say(`push x2 per frame, ${embers.length} alive`);
  });

  return stage.dispose;
};

export default mount;
