// A square shape with aspectRatio (long side stays 1) and cornerRadius
import { createEffect, type Effect } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'aspectRatio is width / height; the longer side always fills the box. cornerRadius is clamped to half the short side.' });
  let aspectRatio = 0.5;
  let cornerRadius = 0.1;
  let current: Effect | undefined;

  const start = (): void => {
    current?.stop();
    stage.say(`{ type: 'square', aspectRatio: ${aspectRatio}, cornerRadius: ${cornerRadius} }`);
    current = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: 3 }] },
        particleInit: {
          position: (c) => ({ x: (c.index - 1) * stage.width * 0.3, y: 0, z: 0 }),
          angularVelocity: (c) => ({ x: 0, y: 0, z: 30 + c.index * 25 }),
          size: stage.preview ? 70 : 120,
          color: '#a78bfa',
          shape: { type: 'square', aspectRatio, cornerRadius },
          lifetime: 3600,
        },
      }),
    );
  };
  let n = 0;
  stage.demo(1800, () => {
    if (stage.preview) [aspectRatio, cornerRadius] = ([[0.5, 0.1], [1, 0.3], [2.5, 0.05], [0.2, 0.1]] as [number, number][])[n++ % 4]!;
    start();
  });
  slider(stage, 'aspectRatio', 0.1, 3, 0.05, aspectRatio, (v) => ((aspectRatio = v), start()), (v) => v.toFixed(2));
  slider(stage, 'cornerRadius', 0, 0.5, 0.01, cornerRadius, (v) => ((cornerRadius = v), start()), (v) => v.toFixed(2));
  return stage.dispose;
};

export default mount;
