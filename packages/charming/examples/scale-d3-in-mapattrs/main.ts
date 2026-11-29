// A d3-scale as `scale` in cm.mapAttrs: scaleQuantize for fill, scaleSymlog for radius
import * as cm from 'charmingjs';
import { scaleQuantize, scaleSymlog } from 'd3';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const N = stage.preview ? 24 : 40;
  const items = Array.from({ length: N }, (_, i) => i);
  const steps = ['#1e3a5f', '#2a7ab0', '#5eead4', '#fcd34d', '#f87171'];

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root
      .data(items)
      .append(cm.circle, {
        x: (i) => i,
        y: (i) => Math.sin(i / 5 - t * 1.5) + Math.cos(i / 9 + t),
        r: (i) => Math.abs(Math.sin(i / 3 + t)) * 400,
        fill: (i) => Math.sin(i / 5 - t * 1.5) + Math.cos(i / 9 + t),
      })
      .transform(cm.mapPosition, { padding: 30, reverseY: true })
      .transform(cm.mapAttrs, {
        r: { scale: scaleSymlog as unknown as cm.ScaleFactory, range: [2, 16] },
        fill: { scale: scaleQuantize as unknown as cm.ScaleFactory, range: steps },
      });
    root.render();
  });

  return stage.dispose;
};

export default mount;
