// WebGL clear: the first shape of every frame sets the background
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  stage.loop((t) => {
    const seeThrough = t % 8 > 6;
    stage.say(seeThrough ? "fill: 'transparent'" : `fill: hsl(${Math.round((t * 40) % 360)}, 60%, 30%)`);
    root.append(cm.clear, { fill: seeThrough ? 'transparent' : `hsl(${(t * 40) % 360}, 60%, 30%)` });
    root.data([0, 1, 2, 3, 4]).append(cm.circle, {
      x: (i: number) => width / 2 + Math.cos(t + i * 1.25) * width * 0.25,
      y: (i: number) => height / 2 + Math.sin(t * 1.3 + i * 1.25) * height * 0.28,
      r: 28,
      fill: 'white',
      fillOpacity: 0.5,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
