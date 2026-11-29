// Quadratic drag (resistance grows with speed squared) beside the built-in linear drag()
import { cone, createEffect, drag, fade, gravity, range, type Behavior } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const quadraticDrag =
  (coefficient: number): Behavior =>
  (particle, ctx) => {
    const { x, y, z } = particle.velocity;
    // Dividing instead of subtracting keeps a fast particle from reversing in one step.
    const factor = 1 / (1 + coefficient * Math.hypot(x, y, z) * ctx.dt);
    particle.velocity = { x: x * factor, y: y * factor, z: z * factor };
  };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'Both fall at a terminal velocity of 300 px/s. Fast launches lose speed very differently.' });
  const k = stage.height / 380;
  const g = 800 * k;
  const terminal = 300 * k;
  stage.label('drag(g / v)', stage.width / 4);
  stage.label('quadraticDrag(g / v ** 2)', (stage.width * 3) / 4);

  function burst(x: number, dragBehavior: Behavior, color: string): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.92 },
        schedule: { bursts: [{ count: 26 }] },
        particleInit: {
          velocity: cone(90, 18, range(300 * k, 1500 * k)),
          size: 8,
          color,
          shape: { type: 'circle' },
          lifetime: 4,
        },
        behaviors: [gravity(g), dragBehavior, fade(0, 0.8)],
      }),
    );
  }
  const fire = (): void => {
    burst(stage.width / 4, drag(g / terminal), '#fb7185');
    burst((stage.width * 3) / 4, quadraticDrag(g / terminal ** 2), '#34d399');
  };
  stage.demo(4200, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
