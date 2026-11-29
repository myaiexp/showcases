// An icon drawn on a 24 by 24 grid, moved to the centre and scaled into the unit box
import { cone, createEffect, drag, fade, gravity, pick, randomOrientation, randomSpin, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// Path data on a 24x24 grid, as most icon sets provide it.
const ICONS = {
  bolt: 'M13 2 L4 14 H11 L10 22 L20 9 H13 Z',
  heart: 'M12 21 S3 15.5 3 9.5 A4.5 4.5 0 0 1 12 7.2 A4.5 4.5 0 0 1 21 9.5 C21 15.5 12 21 12 21 Z',
  triangle: 'M12 2 L22 22 L2 22 Z',
};

/** Moves a 24x24 icon to (0, 0) and scales it to a size of 1. */
function toShapeSpace(d: string): Path2D {
  const icon = new Path2D();
  icon.addPath(new Path2D(d), new DOMMatrix().scale(1 / 24).translate(-12, -12));
  return icon;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Three icons from the same grid, converted once, picked per particle.' });
  const k = stage.height / 360;
  const shapes = Object.values(ICONS).map((d) => ({ type: 'path' as const, path: toShapeSpace(d) }));

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.65 },
        schedule: { bursts: [{ count: 24 }] },
        particleInit: {
          velocity: cone(90, 50, range(500 * k, 900 * k)),
          orientation: randomOrientation(),
          angularVelocity: randomSpin(100, 260),
          size: range(18, 32),
          color: pick(['#fbbf24', '#fb7185', '#7dd3fc']),
          shape: pick(shapes),
          lifetime: range(2, 3),
        },
        behaviors: [gravity(700 * k), drag(1.4, 0.4), fade(0, 0.8)],
      }),
    );
  };
  stage.demo(3200, fire);
  button(stage, 'Fire icons', fire);
  return stage.dispose;
};

export default mount;
