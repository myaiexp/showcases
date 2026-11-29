// A Path2D shape drawn inside the 1 by 1 shape-space box: a plus sign
import { createEffect, drag, fade, gravity, cone, range, randomOrientation, randomSpin } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'The path is built once and reused for every particle. It is tinted and lit like any shape.' });
  const k = stage.height / 360;

  // Shape space: centred on (0, 0), reaching from -0.5 to 0.5, +y pointing down.
  const plus = new Path2D();
  plus.rect(-0.5, -0.17, 1, 0.34);
  plus.rect(-0.17, -0.5, 0.34, 1);

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.65 },
        schedule: { bursts: [{ count: 26 }] },
        particleInit: {
          velocity: cone(90, 50, range(500 * k, 900 * k)),
          orientation: randomOrientation(),
          angularVelocity: randomSpin(120, 300),
          size: range(14, 26),
          color: '#f472b6',
          shape: { type: 'path', path: plus },
          lifetime: range(2, 3),
        },
        behaviors: [gravity(700 * k), drag(1.4, 0.4), fade(0, 0.8)],
      }),
    );
  };
  stage.demo(3200, fire);
  button(stage, 'Fire plus signs', fire);
  return stage.dispose;
};

export default mount;
