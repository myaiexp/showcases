// Gradient stops place colours yourself: a wider gap means more particles get colours from it
import { cone, createEffect, drag, fade, gradient, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const EVEN = ['#ff5a5f', '#ff8fa3', '#ffb400'];
const STOPS = [
  { offset: 0, color: '#ff5a5f' },
  { offset: 0.8, color: '#ff8fa3' },
  { offset: 1, color: '#ffb400' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Same three colours. With stops, 80% of the gradient is the pink blend; gold is a short tail.' });
  const k = stage.height / 340;
  stage.label('evenly spaced', stage.width / 4);
  stage.label('stops 0, 0.8, 1', (stage.width * 3) / 4);

  function burst(x: number, colors: Parameters<typeof gradient>[0]): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.55 },
        schedule: { bursts: [{ count: 80 }] },
        particleInit: {
          velocity: cone(0, 180, range(60 * k, 150 * k)),
          size: range(6, 12),
          color: gradient(colors),
          shape: { type: 'circle' },
          lifetime: 2.2,
        },
        behaviors: [drag(1.6), fade(0, 0.9)],
        lighting: null,
      }),
    );
  }
  const fire = (): void => {
    burst(stage.width / 4, EVEN);
    burst((stage.width * 3) / 4, STOPS);
  };
  stage.demo(2600, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
