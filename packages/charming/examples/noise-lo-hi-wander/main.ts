// cm.noise(lo, hi): ranges in pixels, radius and hue, one function per attribute
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const nx = cm.noise(40, width - 40, { seed: 1 });
  const ny = cm.noise(40, height - 40, { seed: 2 });
  const nr = cm.noise(8, 42, { seed: 3 });
  const nh = cm.noise(150, 330, { seed: 4 });

  stage.loop((t) => {
    const s = t * 0.35;
    root.append(cm.clear, { fill: 'rgba(13, 15, 20, 0.25)' });
    root.datum(s).append(cm.circle, {
      x: (v) => nx(v),
      y: (v) => ny(v),
      r: (v) => nr(v),
      fill: (v) => `hsl(${nh(v)}, 85%, 62%)`,
      fillOpacity: 0.8,
    });
    root.render();
    if (!stage.preview) stage.say('x: noise(40, w-40)  y: noise(40, h-40)  r: noise(8, 42)  hue: noise(150, 330)');
  });

  return stage.dispose;
};

export default mount;
