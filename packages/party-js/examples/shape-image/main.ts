// Image shapes draw a canvas (or img, ImageBitmap) with its own colours, no URL needed
import { cone, createEffect, drag, fade, gravity, pick, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { coin, logo, photo } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'The longer side fills the box, the aspect ratio is kept, and colour and lighting are ignored.' });
  const k = stage.height / 360;

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.65 },
        schedule: { bursts: [{ count: 18 }] },
        particleInit: {
          velocity: cone(90, 50, range(450 * k, 800 * k)),
          size: range(28, 50),
          color: '#ff0000', // no effect on images
          // Pictures painted in code; anything a canvas can draw works as image.
          shape: pick([
            { type: 'image', image: logo() },
            { type: 'image', image: photo() },
            { type: 'image', image: coin() },
          ]),
          lifetime: range(2, 3),
        },
        behaviors: [gravity(500 * k), drag(1.6), fade(0, 1.2)],
      }),
    );
  };
  stage.demo(3200, fire);
  button(stage, 'Fire pictures', fire);
  return stage.dispose;
};

export default mount;
