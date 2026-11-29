// scale(in, out): dots grow from nothing and shrink away before they die
import { createEffect, emitFrom, scale } from 'party-js';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Every dot lives 3 seconds. If in + out exceed that, the transitions overlap and it never reaches full size.' });
  let inDuration = 0.8;
  let outDuration = 1.2;

  const fire = (): void => {
    stage.say(`scale(${inDuration}, ${outDuration})`);
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: 14 }] },
        particleInit: {
          position: emitFrom({ type: 'rect', width: stage.width * 0.7, height: stage.height * 0.5 }),
          size: stage.preview ? 26 : 38,
          color: '#a78bfa',
          shape: { type: 'circle' },
          lifetime: 3,
        },
        behaviors: [scale(inDuration, outDuration)],
      }),
    );
  };
  let n = 0;
  stage.demo(3400, () => {
    if (stage.preview) [inDuration, outDuration] = ([[0.8, 1.2], [0, 2], [2, 0.5]] as [number, number][])[n++ % 3]!;
    fire();
  });
  slider(stage, 'in', 0, 3, 0.1, inDuration, (v) => ((inDuration = v), fire()), (v) => `${v.toFixed(1)} s`);
  slider(stage, 'out', 0, 3, 0.1, outDuration, (v) => ((outDuration = v), fire()), (v) => `${v.toFixed(1)} s`);
  button(stage, 'Fire', fire);
  return stage.dispose;
};

export default mount;
