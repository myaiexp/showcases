// cm.canvas options: the same scene at three dpi, same CSS size
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Each canvas has the same width and height; only dpi differs.' });
  const w = Math.floor(stage.width / 3) - 6;
  const h = Math.min(stage.height, Math.round(w * 1.3));
  stage.frame.style.gap = '6px';

  const dpis = stage.preview ? [0.2, 0.5, 1] : [0.2, 0.6, 2];
  const flows = dpis.map((dpi) => {
    const renderer = stage.own(cm.canvas({ width: w, height: h, dpi }));
    renderer.node().style.imageRendering = 'pixelated';
    stage.show(renderer.node());
    return { dpi, root: cm.flow().renderer(renderer), px: renderer.node().width };
  });

  stage.loop((t) => {
    for (const { dpi, root, px } of flows) {
      root.append(cm.clear, { fill: INK });
      root.append(cm.circle, { x: w / 2 + Math.cos(t * 1.5) * w * 0.2, y: h * 0.45 + Math.sin(t * 1.5) * h * 0.12, r: w * 0.22, fill: '#5eead4', stroke: '#e6edf3', strokeWidth: 2 });
      root.append(cm.text, { text: `dpi ${dpi}`, x: w / 2, y: h - 30, fill: '#e6edf3', fontSize: 13, fontFamily: 'monospace', textAlign: 'center' });
      root.append(cm.text, { text: `${px}px wide`, x: w / 2, y: h - 12, fill: '#9aa4b2', fontSize: 11, fontFamily: 'monospace', textAlign: 'center' });
      root.render();
    }
  });

  return stage.dispose;
};

export default mount;
