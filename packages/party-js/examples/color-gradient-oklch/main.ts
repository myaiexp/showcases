// gradient() blends in Oklch, so it passes through the hues between two colours
import { createEffect, fade, gradient } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const ROWS = [
  ['oklch(0.72 0.19 25)', 'oklch(0.72 0.19 265)'],
  ['#ff5a5f', '#7dd3fc'],
  ['#fde047', '#7c3aed', '#34d399'],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Each dot takes a random position along its row\'s gradient. Red to blue goes round through the hues, not through grey.' });
  const rowH = stage.height / (ROWS.length + 0.6);

  const fire = (): void => {
    ROWS.forEach((colors, r) => {
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x: stage.width / 2, y: rowH * (r + 0.9) },
          schedule: { bursts: [{ count: stage.preview ? 40 : 70 }] },
          particleInit: {
            position: (c) => ({ x: ((c.index + 0.5) / (c.batch?.size ?? 1) - 0.5) * stage.width * 0.86, y: 0, z: 0 }),
            size: stage.preview ? 10 : 14,
            color: gradient(colors),
            shape: { type: 'circle' },
            lifetime: 3,
          },
          behaviors: [fade(0.2, 0.8)],
          lighting: null,
        }),
      );
    });
  };
  stage.demo(3400, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
