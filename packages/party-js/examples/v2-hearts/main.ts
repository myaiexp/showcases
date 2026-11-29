// Migrating from v2: the docs' hearts effect rebuilt with createEffect
import { cone, createEffect, emitFrom, fade, gradient, measureTarget, range } from 'party-js';
import type { Particle } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const HEART =
  'M316.722,29.761c66.852,0,121.053,54.202,121.053,121.041c0,110.478-218.893,257.212-218.893,257.212S0,266.569,0,150.801 C0,67.584,54.202,29.761,121.041,29.761c40.262,0,75.827,19.745,97.841,49.976C240.899,49.506,276.47,29.761,316.722,29.761z';

let heart: Path2D | undefined;

// The v2 SVG path, moved to (0, 0) and scaled into the 1x1 box that shapes are drawn in.
function heartPath(): Path2D {
  const path = new Path2D();
  path.addPath(new Path2D(HEART), new DOMMatrix().scale(1 / 438).translate(-219, -219));
  return path;
}

// Replaces v2's size module: pulses between 10 and 22 pixels.
const pulse = (particle: Particle): void => {
  particle.size = 20 * (0.5 + 0.3 * (Math.cos(particle.age * 10) + 1));
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'v2 built this from an SVG path, modules and an emitter; v3 is one createEffect call.' });
  const button = stage.button('Hearts');
  const k = stage.height / 420;

  button.addEventListener('click', () => {
    heart ??= heartPath(); // Path2D does not exist while rendering on a server, so build it on first use
    const { origin, area } = measureTarget(button, stage.canvas);
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin,
        schedule: { bursts: [{ count: range(10, 30) }] },
        particleInit: {
          position: emitFrom(area),
          velocity: cone(0, 180, 400 * k), // every direction, like v2's range(0, 360)
          angularVelocity: { x: 0, y: 0, z: 100 }, // spin around the viewing axis, in degrees per second
          size: 20,
          color: gradient(['#ffa68d', '#fd3a84']),
          shape: { type: 'path', path: heart },
          lifetime: 2,
        },
        behaviors: [pulse, fade(0, 0.5)],
        lighting: null,
      }),
    );
  });

  stage.demo(1700, () => stage.press(button));
  return stage.dispose;
};

export default mount;
