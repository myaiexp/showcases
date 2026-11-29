// A custom lighting function: dim when tilted away, a white flash when facing the light
import { cone, createEffect, drag, fade, gravity, pick, randomOrientation, randomSpin, range, type LightingFn } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// Returns a new colour; the one it receives belongs to the particle.
const glint: LightingFn = (color, coefficient) => {
  const facing = Math.abs(coefficient);
  const flash = facing ** 16; // 0.9 ** 16 is under 0.2, so the flash stays short
  return {
    l: color.l * (0.5 + 0.5 * facing) + (1 - color.l) * flash,
    a: color.a * (1 - flash),
    b: color.b * (1 - flash),
    alpha: color.alpha,
  };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Gold squares tumbling: watch each flash white as it turns to face you.' });
  const k = stage.height / 360;

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.7 },
        schedule: { bursts: [{ count: 36 }] },
        particleInit: {
          velocity: cone(90, 45, range(500 * k, 900 * k)),
          orientation: randomOrientation(),
          angularVelocity: randomSpin(200, 420),
          size: range(14, 24),
          color: pick(['#f5b301', '#e8a317', '#ffcf40']),
          shape: { type: 'square', cornerRadius: 0.15 },
          lifetime: range(2.4, 3.2),
        },
        behaviors: [gravity(700 * k), drag(1.5, 0.5), fade(0, 0.8)],
        lighting: glint,
      }),
    );
  };
  stage.demo(3200, fire);
  button(stage, 'Fire gold', fire);
  return stage.dispose;
};

export default mount;
