// cone(angle, deviation, speed): a direction, a fan width and a speed that is itself a sampler
import { cone, createEffect, drag, fade, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Angle 0 points right, 90 up (counter-clockwise, in degrees).' });
  const k = stage.height / 360;
  let angle = 90;
  let deviation = 30;
  let speed = 300;

  const fire = (): void => {
    stage.say(`cone(${angle}, ${deviation}, range(${speed * 0.6}, ${speed}))`);
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.6 },
        schedule: { bursts: [{ count: 48 }] },
        particleInit: {
          velocity: cone(angle, deviation, range(speed * 0.6 * k, speed * k)),
          size: range(5, 9),
          color: '#f472b6',
          shape: { type: 'circle' },
          lifetime: 1.6,
        },
        behaviors: [drag(2), fade(0, 0.7)],
      }),
    );
  };
  let n = 0;
  stage.demo(1500, () => {
    if (stage.preview) {
      angle = [90, 20, 200, -90][n % 4]!;
      deviation = [30, 15, 60, 90][n++ % 4]!;
    }
    fire();
  });
  slider(stage, 'angle', -180, 180, 5, angle, (v) => ((angle = v), fire()), (v) => `${v}°`);
  slider(stage, 'deviation', 0, 180, 5, deviation, (v) => ((deviation = v), fire()), (v) => `${v}°`);
  slider(stage, 'speed', 100, 600, 20, speed, (v) => ((speed = v), fire()));
  button(stage, 'Fire', fire);
  return stage.dispose;
};

export default mount;
