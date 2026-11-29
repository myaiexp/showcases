// randomSpin(min, max, axis?): degrees per second around a random axis, or one you name
import { createEffect, emitFrom, fade, randomOrientation, randomSpin, type Effect, type Vec3 } from 'party-js';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const AXES = { random: undefined, x: { x: 1, y: 0, z: 0 }, y: { x: 0, y: 1, z: 0 }, z: { x: 0, y: 0, z: 1 } } as const;
type AxisName = keyof typeof AXES;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Strips spin in place. Watch how each axis turns them.' });
  let min = 120;
  let max = 360;
  let axis: AxisName = 'random';
  let current: Effect | undefined;

  function start(): void {
    current?.stop();
    const given: Vec3 | undefined = AXES[axis];
    stage.say(`randomSpin(${min}, ${max}${given ? `, ${JSON.stringify(given)}` : ''})`);
    current = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { rate: 8, loops: Infinity },
        particleInit: {
          position: emitFrom({ type: 'rect', width: stage.width * 0.75, height: stage.height * 0.6 }),
          orientation: randomOrientation({ x: 0, y: 0, z: 1 }), // start in the plane, so spin shows
          angularVelocity: randomSpin(min, max, given), // with an axis the direction is random (+ or -)
          size: stage.preview ? 36 : 54,
          color: '#a78bfa',
          shape: { type: 'square', aspectRatio: 0.35, cornerRadius: 0.1 },
          lifetime: 3,
        },
        behaviors: [fade(0.2, 0.6)],
      }),
    );
  }
  let n = 0;
  stage.demo(3500, () => {
    if (stage.preview) axis = (['random', 'x', 'y', 'z'] as const)[n++ % 4]!;
    start();
  });
  select(stage, 'axis', ['random', 'x', 'y', 'z'] as const, (v) => ((axis = v), start()));
  slider(stage, 'min °/s', 0, 720, 20, min, (v) => ((min = Math.min(v, max)), start()));
  slider(stage, 'max °/s', 0, 720, 20, max, (v) => ((max = Math.max(v, min)), start()));
  return stage.dispose;
};

export default mount;
