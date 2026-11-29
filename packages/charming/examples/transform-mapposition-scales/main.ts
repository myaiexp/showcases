// cm.mapPosition scaleX/scaleY: linear, log and sqrt axes for the same data
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const MODES = ['linear', 'log x', 'sqrt y', 'log x + sqrt y'] as const;
type Mode = (typeof MODES)[number];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  // y falls off roughly as 1 / x: most of the points crowd the corner on linear axes.
  const pts = Array.from({ length: 60 }, (_, i) => ({ x: 1 + i * i * 0.1, y: 1000 / (1 + i * 1.3) }));
  let mode: Mode = 'linear';
  select(stage, 'axes', MODES, (v) => (mode = v), mode);
  let n = 0;
  stage.every(2200, () => {
    if (stage.preview) mode = MODES[++n % MODES.length]!;
  });

  stage.loop((t) => {
    const logX = mode.includes('log');
    const sqrtY = mode.includes('sqrt');
    root.append(cm.clear, { fill: INK });
    root
      .data(pts)
      .append(cm.circle, { x: (d) => d.x, y: (d) => d.y, r: 5 + Math.sin(t * 3) * 0.8, fill: (d) => `hsl(${170 + d.x * 0.3}, 80%, 65%)` })
      .transform(cm.mapPosition, {
        padding: 28,
        reverseY: true,
        ...(logX ? { scaleX: cm.scaleLog } : {}),
        ...(sqrtY ? { scaleY: cm.scaleSqrt } : {}),
      });
    root.render();
    stage.say(`scaleX: ${logX ? 'cm.scaleLog' : 'linear'}   scaleY: ${sqrtY ? 'cm.scaleSqrt' : 'linear'}`);
  });

  return stage.dispose;
};

export default mount;
