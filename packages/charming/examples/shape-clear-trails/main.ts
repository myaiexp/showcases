// cm.clear: an opaque fill wipes the frame, a translucent one leaves trails
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let alpha = 0.1;
  let manual = false;
  slider(stage, 'alpha', 0.02, 1, 0.01, alpha, (v) => {
    alpha = v;
    manual = true;
  }, (v) => v.toFixed(2));
  const steps = [1, 0.4, 0.12, 0.04];
  let n = 0;
  stage.every(2500, () => {
    if (!manual) alpha = steps[++n % steps.length]!;
  });

  const bodies = [0, 1, 2];
  stage.loop((t) => {
    root.append(cm.clear, { fill: `rgba(13, 15, 20, ${alpha})` });
    root.data(bodies).append(cm.circle, {
      x: (i) => width / 2 + Math.cos(t * (1 + i * 0.5) + i) * width * 0.38,
      y: (i) => height / 2 + Math.sin(t * (1.3 + i * 0.4)) * height * 0.36,
      r: 9,
      fill: (i) => ['#5eead4', '#f9a8d4', '#fcd34d'][i],
    });
    root.render();
    stage.say(`cm.clear fill: rgba(13, 15, 20, ${alpha.toFixed(2)})`);
  });

  return stage.dispose;
};

export default mount;
