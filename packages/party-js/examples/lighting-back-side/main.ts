// The coefficient's sign tells front from back, so a material can look different on its back
import { createEffect, type LightingFn, type Quat } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COUNT = 7;
const aroundY = (degrees: number): Quat => {
  const half = (degrees * Math.PI) / 360;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
};

// Positive: the front faces the light. Negative: its back does, so darken it and flip a and b.
const twoSided: LightingFn = (color, coefficient) =>
  coefficient >= 0
    ? { ...color, l: color.l * (0.6 + 0.4 * coefficient) }
    : { ...color, l: color.l * (0.45 - 0.2 * coefficient), a: -color.a, b: -color.b };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240, hint: 'Pink front, a darker complementary back. The default lighting treats both sides alike.' });
  const size = Math.min(stage.width / (COUNT + 1), 70);

  stage.demo(600_000, () =>
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: COUNT }] },
        particleInit: {
          position: (c) => ({ x: (c.index - (COUNT - 1) / 2) * size * 1.25, y: 0, z: 0 }),
          orientation: (c) => aroundY(c.index * 25),
          angularVelocity: { x: 0, y: 100, z: 0 },
          size,
          color: '#ff5a95',
          shape: { type: 'square', cornerRadius: 0.1 },
          lifetime: 3600,
        },
        lighting: twoSided,
      }),
    ),
  );
  return stage.dispose;
};

export default mount;
