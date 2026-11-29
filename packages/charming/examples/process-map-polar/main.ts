// cm.map: from a list of angles to {x, y, size, hue} objects, then to circles
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const N = stage.preview ? 160 : 300;
  const angles = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 8);
  const R = Math.min(width, height) * 0.4;

  stage.loop((t) => {
    const k = 2.5 + Math.sin(t * 0.3) * 1.5;
    root.append(cm.clear, { fill: INK });
    root
      .data(angles)
      .process(cm.map, (a, i) => {
        const r = Math.cos(a * k) * R * (0.6 + 0.4 * Math.sin(a / 4 + t));
        return { x: width / 2 + Math.cos(a) * r, y: height / 2 + Math.sin(a) * r, size: 1.5 + 4 * (i / N), hue: 170 + (i / N) * 150 };
      })
      .append(cm.circle, { x: (d) => d.x, y: (d) => d.y, r: (d) => d.size, fill: (d) => `hsl(${d.hue}, 85%, 65%)`, fillOpacity: 0.8 });
    root.render();
  });

  return stage.dispose;
};

export default mount;
