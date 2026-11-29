// A custom shape also receives the particle: a ring that thins as particle.age grows
import { cone, createEffect, drag, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Read-only: to change particles over time, write a behavior instead.' });
  const k = stage.height / 360;

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: 14 }] },
        particleInit: {
          velocity: cone(0, 180, range(40 * k, 140 * k)),
          size: range(40, 90),
          color: '#34d399',
          shape: {
            type: 'custom',
            draw: (g, particle) => {
              const life = particle.age / particle.lifetime; // 0 at birth, 1 at death
              g.strokeStyle = g.fillStyle;
              g.lineWidth = 0.22 * (1 - life) + 0.005;
              g.beginPath();
              g.arc(0, 0, 0.4, 0, Math.PI * 2);
              g.stroke();
            },
          },
          lifetime: range(1.6, 2.4),
        },
        behaviors: [drag(1.5)],
      }),
    );
  };
  stage.demo(2600, fire);
  button(stage, 'Fire rings', fire);
  return stage.dispose;
};

export default mount;
