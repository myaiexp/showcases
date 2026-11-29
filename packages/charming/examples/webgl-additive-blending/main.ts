// Additive blending: overlapping WebGL circles add their colours together
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = ['#ff0000', '#00ff00', '#0000ff'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  stage.say('red + green + blue = white');

  const R = Math.min(width, height) * 0.27;

  stage.loop((t) => {
    // The circles orbit a common centre; the orbit breathes so the overlaps keep changing.
    const orbit = R * (0.55 + 0.25 * Math.sin(t * 0.9));
    root.append(cm.clear, { fill: 'black' });
    root.data(COLORS).append(cm.circle, {
      x: (_: string, i: number) => width / 2 + Math.cos(t * 0.6 + (i * Math.PI * 2) / 3 - Math.PI / 2) * orbit,
      y: (_: string, i: number) => height / 2 + Math.sin(t * 0.6 + (i * Math.PI * 2) / 3 - Math.PI / 2) * orbit,
      r: R,
      fill: (c: string) => c,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
