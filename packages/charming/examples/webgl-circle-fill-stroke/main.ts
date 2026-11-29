// WebGL circles: filled, outlined, or both, depending on which colours are given
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  stage.say('fill  |  stroke  |  fill + stroke');

  const rings = Array.from({ length: 10 }, (_, i) => i);
  const cell = width / 3;
  const R = Math.min(cell * 0.42, height * 0.36);

  stage.loop((t) => {
    root.append(cm.clear, { fill: 'black' });
    const pulse = 0.8 + 0.2 * Math.sin(t * 2);

    // A fill and no stroke: a solid disc.
    root.append(cm.circle, { x: cell * 0.5, y: height / 2, r: R * pulse, fill: '#4fc3f7' });

    // A stroke and no fill: only the outline. Ten radii make the thin line readable.
    root.data(rings).append(cm.circle, {
      x: cell * 1.5,
      y: height / 2,
      r: (i: number) => R * (0.25 + 0.075 * i) * pulse,
      stroke: '#ffd166',
    });

    // Both: a translucent disc under a bright outline.
    root.append(cm.circle, {
      x: cell * 2.5,
      y: height / 2,
      r: R * pulse,
      fill: '#ef476f',
      fillOpacity: 0.35,
      stroke: '#ffffff',
      strokeOpacity: 1,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
