// flow.call: one named pipeline step reused on two different drawings
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

// Takes the flow it is called on, plus the params given to call.
function fit(flow: cm.Flow<any>, padding: number, hue: number): void {
  flow
    .transform(cm.mapPosition, { padding, reverseY: true })
    .transform(cm.mapAttrs, {
      r: { range: [2, 9] },
      fill: { interpolate: (v: number) => `hsl(${hue + v * 70}, 80%, 66%)` },
    });
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const w = Math.floor(stage.width / 2) - 4;
  const h = stage.height;
  const left = stage.own(cm.canvas({ width: w, height: h, dpi: stage.dpi }));
  const right = stage.own(cm.canvas({ width: w, height: h, dpi: stage.dpi }));
  const a = cm.flow().renderer(left);
  const b = cm.flow().renderer(right);
  stage.frame.style.gap = '8px';
  stage.show(left.node());
  stage.show(right.node());

  const N = stage.preview ? 40 : 70;
  const idx = Array.from({ length: N }, (_, i) => i);

  stage.loop((t) => {
    a.append(cm.clear, { fill: INK });
    b.append(cm.clear, { fill: INK });
    a.data(idx)
      .append(cm.circle, { x: (i) => i * Math.cos(i / 6 + t), y: (i) => i * Math.sin(i / 6 + t), r: (i) => i, fill: (i) => i })
      .call(fit, 22, 160);
    b.data(idx)
      .append(cm.circle, { x: (i) => i, y: (i) => Math.sin(i / 5 - t * 2) * (N - i), r: (i) => N - i, fill: (i) => i })
      .call(fit, 22, 290);
    a.render();
    b.render();
  });

  return stage.dispose;
};

export default mount;
