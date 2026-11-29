// A regular polygon with any number of sides, from 3 up
import { createEffect, type Effect } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'sides must be an integer of at least 3. Many sides approach a circle.' });
  let sides = 6;
  let current: Effect | undefined;

  const start = (): void => {
    current?.stop();
    stage.say(`{ type: 'polygon', sides: ${sides} }`);
    current = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: 3 }] },
        particleInit: {
          position: (c) => ({ x: (c.index - 1) * stage.width * 0.3, y: 0, z: 0 }),
          angularVelocity: (c) => ({ x: 0, y: 0, z: 25 + c.index * 25 }),
          size: stage.preview ? 70 : 120,
          color: '#34d399',
          shape: { type: 'polygon', sides },
          lifetime: 3600,
        },
      }),
    );
  };
  let n = 0;
  stage.demo(1500, () => {
    if (stage.preview) sides = [3, 4, 5, 6, 8, 12, 24][n++ % 7]!;
    start();
  });
  slider(stage, 'sides', 3, 24, 1, sides, (v) => ((sides = v), start()));
  return stage.dispose;
};

export default mount;
