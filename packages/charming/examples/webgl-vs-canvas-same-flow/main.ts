// One draw function, two renderers: Canvas paints over, WebGL adds up
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const half = Math.floor(stage.width / 2) - 4;
  const { height, dpi } = stage;
  stage.say('canvas | webgl');

  const canvas = stage.own(cm.canvas({ width: half, height, dpi }));
  const webgl = stage.own(cm.webgl({ width: half, height, dpi }));
  const left = cm.flow().renderer(canvas);
  const right = cm.flow().renderer(webgl);
  stage.show(canvas.node());
  stage.show(webgl.node());

  const COLORS = ['#ff3b6b', '#2ee6a6', '#3b8bff', '#ffd23b'];

  // Everything the two renderers have in common: clear, circle and rect with plain fills.
  const draw = (root: cm.Flow<unknown>, t: number): void => {
    root.append(cm.clear, { fill: 'black' });
    root.data(COLORS).append(cm.circle, {
      x: (_: string, i: number) => half / 2 + Math.cos(t * 0.8 + i * 1.57) * half * 0.18,
      y: (_: string, i: number) => height / 2 + Math.sin(t * 0.8 + i * 1.57) * half * 0.18,
      r: half * 0.22,
      fill: (c: string) => c,
      fillOpacity: 0.6,
    });
    root.append(cm.rect, {
      x: half / 2 - 30 + Math.sin(t) * 20,
      y: height / 2 - 30,
      width: 60,
      height: 60,
      fill: 'white',
    });
    root.render();
  };

  stage.loop((t) => {
    draw(left, t);
    draw(right, t);
  });

  return stage.dispose;
};

export default mount;
