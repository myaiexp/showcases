// cm.mapPosition: padding insets the range, reverseX/reverseY flip it
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { checkbox, slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const state = { padding: 30, reverseX: false, reverseY: true };
  let manual = false;
  slider(stage, 'padding', 0, 100, 1, state.padding, (v) => {
    state.padding = v;
    manual = true;
  });
  checkbox(stage, 'reverseX', state.reverseX, (v) => {
    state.reverseX = v;
    manual = true;
  });
  checkbox(stage, 'reverseY', state.reverseY, (v) => {
    state.reverseY = v;
    manual = true;
  });
  let n = 0;
  stage.every(1400, () => {
    if (manual) return;
    n++;
    state.padding = [10, 40, 24, 60][n % 4]!;
    state.reverseX = n % 3 === 1;
    state.reverseY = n % 2 === 0;
  });

  const xs = Array.from({ length: stage.preview ? 40 : 70 }, (_, i) => i);

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root
      .data(xs)
      .append(cm.circle, { x: (i) => i, y: (i) => Math.sin(i / 7 - t * 2) * 10 + i * 0.3, r: 5, fill: (i) => `hsl(${170 + i * 2.2}, 80%, 65%)` })
      .transform(cm.mapPosition, { padding: state.padding, reverseX: state.reverseX, reverseY: state.reverseY });
    // The padded box the shapes are mapped into.
    root.append(cm.rect, { x: state.padding, y: state.padding, width: width - state.padding * 2, height: height - state.padding * 2, fill: 'transparent', stroke: '#3a4352' });
    root.render();
    stage.say(`padding: ${state.padding}  reverseX: ${state.reverseX}  reverseY: ${state.reverseY}`);
  });

  return stage.dispose;
};

export default mount;
