// cm.mapPosition domainX/domainY: a fixed window onto a longer series
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const series = Array.from({ length: 4000 }, (_, i) => i / 10);

  stage.loop((t) => {
    const left = (t * 1.5) % 380;
    root.append(cm.clear, { fill: INK });
    root
      .data(series)
      .process(cm.filter, (x) => x > left - 0.5 && x < left + 12.5) // skip what is far outside the window
      .append(cm.circle, { x: (x) => x, y: (x) => Math.sin(x * 1.1) * 0.6 + Math.sin(x * 0.37) * 0.4, r: 3.5, fill: (x) => `hsl(${(x * 12) % 360}, 80%, 65%)` })
      .transform(cm.mapPosition, { padding: 24, domainX: [left, left + 12], domainY: [-1, 1], reverseY: true });
    root.render();
    stage.say(`domainX: [${left.toFixed(1)}, ${(left + 12).toFixed(1)}]  domainY: [-1, 1]`);
  });

  return stage.dispose;
};

export default mount;
