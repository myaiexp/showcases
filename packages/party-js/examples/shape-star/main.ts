// A star shape: how many points, and how far in the inner corners sit
import { createEffect, type Effect } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'innerRadius runs from just above 0 (spiky) to 1 (no points). The default is 0.382.' });
  let points = 5;
  let innerRadius = 0.382;
  let current: Effect | undefined;

  const start = (): void => {
    current?.stop();
    stage.say(`{ type: 'star', points: ${points}, innerRadius: ${innerRadius} }`);
    current = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: 3 }] },
        particleInit: {
          position: (c) => ({ x: (c.index - 1) * stage.width * 0.3, y: 0, z: 0 }),
          angularVelocity: (c) => ({ x: 0, y: 0, z: 25 + c.index * 25 }),
          size: stage.preview ? 70 : 120,
          color: '#fbbf24',
          shape: { type: 'star', points, innerRadius },
          lifetime: 3600,
        },
      }),
    );
  };
  let n = 0;
  stage.demo(1800, () => {
    if (stage.preview) [points, innerRadius] = ([[5, 0.382], [8, 0.2], [4, 0.5], [12, 0.7]] as [number, number][])[n++ % 4]!;
    start();
  });
  slider(stage, 'points', 3, 16, 1, points, (v) => ((points = v), start()));
  slider(stage, 'innerRadius', 0.05, 1, 0.01, innerRadius, (v) => ((innerRadius = v), start()), (v) => v.toFixed(2));
  return stage.dispose;
};

export default mount;
