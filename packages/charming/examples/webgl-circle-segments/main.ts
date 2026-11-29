// WebGL circle count: fewer segments turn a circle into a regular polygon
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COUNTS = [3, 4, 5, 6, 8, 12, 100];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  stage.say(`count: ${COUNTS.join(', ')}`);

  const cell = width / COUNTS.length;
  const R = Math.min(cell * 0.45, height * 0.3);

  stage.loop((t) => {
    root.append(cm.clear, { fill: 'black' });
    COUNTS.forEach((n, k) => {
      const hue = 190 + k * 25;
      // count is one number for the whole append: cm.constant hands it over unchanged.
      root.append(cm.circle, {
        x: cell * (k + 0.5),
        y: height * 0.5,
        r: R * (0.85 + 0.15 * Math.sin(t * 2 + k)),
        count: cm.constant(n),
        fill: `hsl(${hue}, 80%, 55%)`,
        fillOpacity: 0.4,
        stroke: `hsl(${hue}, 90%, 75%)`,
      });
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
