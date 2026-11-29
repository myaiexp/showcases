// Terminal clear: with it each frame is fresh, without it old cells stay on the canvas
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const renderer = stage.own(cm.terminal({ width: stage.width, height: stage.height, fontSize: stage.preview ? 9 : 14 }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  const { width: cols, height: rows } = renderer._props;

  let clearing = true;
  const flip = (): void => {
    clearing = !clearing;
    root.append(cm.clear, { fill: '#10131c' }); // start each mode from a clean grid
  };
  button(stage, 'toggle cm.clear', flip);
  stage.every(3500, flip);

  stage.loop((t) => {
    stage.say(clearing ? 'cm.clear every frame' : 'no clear: trails');
    if (clearing) root.append(cm.clear, { fill: '#10131c' });
    // A short snake: each datum is how far back in time that segment was.
    const path = (back: number): [number, number] => [
      cols / 2 + Math.cos((t - back) * 1.7) * (cols / 2 - 2),
      rows / 2 + Math.sin((t - back) * 2.3) * (rows / 2 - 2),
    ];
    root.data([0, 1, 2, 3, 4, 5, 6, 7]).append(cm.point, {
      x: (k: number) => path(k * 0.06)[0],
      y: (k: number) => path(k * 0.06)[1],
      stroke: (k: number) => ({ ch: k === 0 ? '@' : 'o', fg: `hsl(${(t * 90) % 360}, 90%, ${70 - k * 6}%)` }),
    });
    root.render();
  }, 20);

  return stage.dispose;
};

export default mount;
