// randomHue({ l, c }): every hue at the same lightness and chroma, so none stands out
import { cone, createEffect, drag, fade, randomHue, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Lightness 0.6 to 0.8 and chroma 0.1 to 0.2 give vivid, even mixes. Very high chroma gets clipped by the screen.' });
  const k = stage.height / 340;
  let l = 0.7;
  let c = 0.15;

  const fire = (): void => {
    stage.say(`randomHue({ l: ${l}, c: ${c} })`);
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.55 },
        schedule: { bursts: [{ count: 70 }] },
        particleInit: {
          velocity: cone(0, 180, range(80 * k, 230 * k)),
          size: range(10, 20),
          color: randomHue({ l, c }),
          shape: { type: 'circle' },
          lifetime: 2,
        },
        behaviors: [drag(2), fade(0, 0.9)],
        lighting: null,
      }),
    );
  };
  let n = 0;
  stage.demo(2200, () => {
    if (stage.preview) [l, c] = ([[0.7, 0.15], [0.85, 0.08], [0.5, 0.2], [0.7, 0.3]] as [number, number][])[n++ % 4]!;
    fire();
  });
  slider(stage, 'l', 0.1, 1, 0.05, l, (v) => ((l = v), fire()), (v) => v.toFixed(2));
  slider(stage, 'c', 0, 0.4, 0.01, c, (v) => ((c = v), fire()), (v) => v.toFixed(2));
  button(stage, 'Fire', fire);
  return stage.dispose;
};

export default mount;
