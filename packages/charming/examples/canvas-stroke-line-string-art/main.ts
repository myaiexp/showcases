// strokeLine: hundreds of straight lines whose envelope draws a curve
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height } = stage;
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);
  const n = stage.preview ? 40 : 90;

  stage.loop((t) => {
    context.fillStyle = '#0d0f14';
    context.fillRect(0, 0, width, height);
    context.lineWidth = 1;
    const shift = (Math.sin(t * 0.5) * 0.5 + 0.5) * 0.6 + 0.2; // where the lines land, 0.2..0.8
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      context.strokeStyle = `hsla(${180 + u * 160 + t * 20}, 90%, 65%, 0.7)`;
      // From a point on the left edge to a point on the bottom/right edges.
      cm.strokeLine(context, 0, u * height, shift * width + u * (1 - shift) * width, height);
      cm.strokeLine(context, width, height - u * height, width - (shift * width + u * (1 - shift) * width), 0);
    }
  });

  return stage.dispose;
};

export default mount;
