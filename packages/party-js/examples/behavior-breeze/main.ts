// A custom behavior with options: breeze(strength) pushes particles sideways each step
import { createEffect, emitFrom, fade, range, type Behavior, type Effect } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// ctx.dt is the step length in seconds: strength is px/s added to the speed every second.
const breeze =
  (strength: number): Behavior =>
  (particle, ctx) => {
    particle.velocity = { ...particle.velocity, x: particle.velocity.x + strength * ctx.dt };
  };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Bubbles rise; the breeze bends their path.' });
  const k = stage.height / 360;
  let strength = 90;
  let current: Effect | undefined;

  const start = (): void => {
    current?.end(); // let the old bubbles finish their flight
    stage.say(`breeze(${strength})`);
    current = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width * 0.3, y: stage.height + 10 },
        schedule: { rate: 7, loops: Infinity },
        particleInit: {
          position: emitFrom({ type: 'rect', width: stage.width * 0.3, height: 0 }),
          velocity: { x: 0, y: 70 * k, z: 0 },
          size: range(10, 26),
          color: '#7dd3fc',
          shape: { type: 'circle' },
          lifetime: 5,
        },
        behaviors: [breeze(strength * k), fade(0.3, 1)],
      }),
    );
  };
  stage.demo(600_000, start);
  slider(stage, 'strength', -200, 300, 10, strength, (v) => ((strength = v), start()), (v) => `${v} px/s²`);
  return stage.dispose;
};

export default mount;
