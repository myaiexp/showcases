// From 3D to 2D: squares turning around the vertical axis narrow to a line, then show their back
import { createEffect, type Quat, type SamplerFn } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COUNT = 7;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Each square starts 18° further round than the one before. Depth is ignored: no perspective.' });
  const size = Math.min(stage.width / (COUNT + 1), 70);

  // A rotation of `degrees` around +y, the vertical axis, as a quaternion.
  const aroundY = (degrees: number): Quat => {
    const half = (degrees * Math.PI) / 360;
    return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
  };
  const startAngle: SamplerFn<Quat> = (c) => aroundY(c.index * 18);

  stage.demo(600_000, () =>
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { loops: Infinity, duration: 3600, bursts: [{ count: COUNT }] },
        particleInit: {
          position: (c) => ({ x: (c.index - (COUNT - 1) / 2) * size * 1.25, y: 0, z: 0 }),
          orientation: startAngle,
          angularVelocity: { x: 0, y: 120, z: 0 },
          size,
          color: '#fbbf24',
          shape: { type: 'square', cornerRadius: 0.1 },
          lifetime: 3600,
        },
      }),
    ),
  );
  return stage.dispose;
};

export default mount;
