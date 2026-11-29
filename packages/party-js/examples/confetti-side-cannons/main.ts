// Confetti side cannons: two bursts at 60 and 120 degrees from the bottom corners
import { confetti, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each cannon is a small element passed as the target.' });
  const k = stage.height / 420; // a smaller pane needs slower pieces to stay in it
  const cannon = (side: 'left' | 'right'): HTMLElement => {
    const c = document.createElement('div');
    c.style.cssText = `position:absolute;bottom:8px;${side}:8px;width:18px;height:18px;border-radius:50%;background:#7dd3fc`;
    stage.scene.append(c);
    return c;
  };
  const left = cannon('left');
  const right = cannon('right');
  const fire = stage.button('Fire both');

  fire.addEventListener('click', () => {
    // 60 degrees leans right, 120 leans left (counter-clockwise from +x).
    const common = { spread: 25, count: 30, startVelocity: range(900 * k + 300, 1500 * k + 300) };
    stage.own(confetti(left, { canvas: stage.canvas, ...common, angle: 60 }));
    stage.own(confetti(right, { canvas: stage.canvas, ...common, angle: 120 }));
  });

  stage.demo(1800, () => stage.press(fire));
  return stage.dispose;
};

export default mount;
