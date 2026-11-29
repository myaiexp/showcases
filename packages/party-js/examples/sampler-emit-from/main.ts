// emitFrom(shape): spawn positions inside a disk, a rectangle or along a line
import { createEffect, emitFrom, fade, type EmissionShape } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Positions are in pixels from the effect origin, +y up. The dots hold still where they spawn.' });
  const col = stage.width / 3;
  const r = col / 2 - 10;
  const shapes: [string, EmissionShape, string][] = [
    ['disk', { type: 'disk', radius: r }, '#f472b6'],
    ['rect', { type: 'rect', width: r * 2, height: r * 1.2 }, '#34d399'],
    ['rect, height 0', { type: 'rect', width: r * 2, height: 0 }, '#fbbf24'],
  ];

  shapes.forEach(([name, shape, color], i) => {
    stage.label(name, col * (i + 0.5));
    stage.demo(600_000, () =>
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x: col * (i + 0.5), y: stage.height * 0.55 },
          schedule: { rate: 90, loops: Infinity },
          particleInit: {
            position: emitFrom(shape),
            size: 5,
            color,
            shape: { type: 'circle' },
            lifetime: 1.4,
          },
          behaviors: [fade(0.1, 0.7)],
        }),
      ),
    );
  });
  return stage.dispose;
};

export default mount;
