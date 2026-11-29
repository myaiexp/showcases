// Text shapes draw a character or word in a CSS font family, tinted and lit like any shape
import { cone, createEffect, drag, fade, gravity, pick, randomOrientation, randomSpin, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: "Characters, words and a font each: the text is scaled so its longer side fills the box." });
  const k = stage.height / 360;

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.65 },
        schedule: { bursts: [{ count: 22 }] },
        particleInit: {
          velocity: cone(90, 50, range(500 * k, 900 * k)),
          orientation: randomOrientation({ x: 0, y: 0, z: 1 }),
          angularVelocity: randomSpin(60, 160, { x: 0, y: 0, z: 1 }),
          size: range(22, 40),
          color: pick(['#fbbf24', '#34d399', '#f472b6', '#7dd3fc']),
          shape: pick([
            { type: 'text', text: '*' },
            { type: 'text', text: '$', font: 'serif' },
            { type: 'text', text: 'WOW', font: 'monospace' },
            { type: 'text', text: 'party', font: 'Georgia, serif' },
          ]),
          lifetime: range(2, 3),
        },
        behaviors: [gravity(600 * k), drag(1.5), fade(0, 0.8)],
      }),
    );
  };
  stage.demo(3200, fire);
  button(stage, 'Fire text', fire);
  return stage.dispose;
};

export default mount;
