// Data to shapes: one circle per datum, positions and sizes computed from it
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const size = Math.min(stage.width, stage.height);
  const renderer = stage.own(cm.canvas({ width: size, height: size, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const angles = Array.from({ length: stage.preview ? 90 : 150 }, (_, i) => (i * Math.PI) / (stage.preview ? 90 : 150));

  stage.loop((t) => {
    const petals = 3 + 2 * Math.sin(t * 0.5);
    root.append(cm.clear, { fill: INK });
    root
      .data(angles)
      .append(cm.circle, {
        x: (a) => Math.cos(a) * Math.cos(a * petals),
        y: (a) => Math.sin(a) * Math.cos(a * petals),
        r: (a) => a,
        fill: (a) => a,
        fillOpacity: 0.85,
      })
      .transform(cm.mapPosition, { padding: 28, domainX: [-1, 1], domainY: [-1, 1] })
      .transform(cm.mapAttrs, {
        r: { range: [3, 11] },
        fill: { interpolate: (v: number) => `hsl(${170 + v * 160}, 80%, 66%)` },
      });
    root.render();
  });

  return stage.dispose;
};

export default mount;
