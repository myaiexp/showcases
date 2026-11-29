// Animating: each frame is append + render; leave out cm.clear and frames pile up
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { checkbox } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let clearing = true;
  const apply = (v: boolean): void => {
    clearing = v;
    stage.say(v ? 'append(cm.clear) then the ball, then render' : 'no clear: every frame draws over the last');
    root.append(cm.clear, { fill: INK });
  };
  const box = checkbox(stage, 'clear every frame', true, apply);
  stage.every(3500, () => {
    apply(!clearing);
    if (box) box.checked = clearing;
  });
  apply(true);

  const ball = { x: width / 2, y: height / 3, vx: 3.2, vy: 0 };
  stage.loop(() => {
    ball.vy += 0.35;
    ball.x += ball.vx;
    ball.y += ball.vy;
    if (ball.y > height - 22) {
      ball.y = height - 22;
      ball.vy *= -0.92;
      if (Math.abs(ball.vy) < 2) ball.vy = -14;
    }
    if (ball.x < 22 || ball.x > width - 22) ball.vx *= -1;

    if (clearing) root.append(cm.clear, { fill: INK });
    root.datum(ball).append(cm.circle, { x: (d) => d.x, y: (d) => d.y, r: 18, fill: clearing ? '#f9a8d4' : 'rgba(125,211,252,0.35)' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
