// Custom effects: the smallest effect is an origin, a schedule and four particle fields
import { cone, createEffect, measureTarget } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click anywhere. No behaviors: each dot flies straight out at one speed, then vanishes.' });
  stage.scene.style.cursor = 'pointer';
  const k = stage.height / 420;

  stage.scene.addEventListener('click', (event) => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        // where it happens: the click, converted from page to canvas coordinates
        origin: measureTarget({ x: event.pageX, y: event.pageY }, stage.canvas).origin,
        // when to emit: a single burst of 20 particles, right at the start
        schedule: { bursts: [{ count: 20 }] },
        // size, color, shape and lifetime are required; velocity is optional
        particleInit: {
          velocity: cone(90, 180, 220 * k), // up, deviating 180 degrees to either side: every direction
          size: 10,
          color: '#7dd3fc',
          shape: { type: 'circle' },
          lifetime: 1,
        },
      }),
    );
  });

  const spots: [number, number][] = [[0.3, 0.4], [0.7, 0.6], [0.5, 0.3]];
  let i = 0;
  stage.demo(1100, () => {
    const [fx, fy] = spots[i++ % spots.length]!;
    stage.ghost.click(stage.width * fx, stage.height * fy);
  });
  return stage.dispose;
};

export default mount;
