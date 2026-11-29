// Emoji shapes keep their own colours: opacity works, but colour and lighting do not
import { cone, createEffect, drag, fade, gravity, pick, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'All particles are told to be hot pink. The text star obeys; the emoji ignore it but still fade.' });
  const k = stage.height / 360;

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height * 0.65 },
        schedule: { bursts: [{ count: 22 }] },
        particleInit: {
          velocity: cone(90, 50, range(450 * k, 800 * k)),
          size: range(26, 40),
          color: '#ff2d95',
          shape: pick([
            { type: 'text', text: '\u{1F389}' },
            { type: 'text', text: '\u{1F388}' },
            { type: 'text', text: '\u{1F973}' },
            { type: 'text', text: '★' }, // a plain glyph, for contrast
          ]),
          lifetime: range(2, 3),
        },
        behaviors: [gravity(500 * k), drag(1.6), fade(0, 1.2)],
      }),
    );
  };
  stage.demo(3200, fire);
  button(stage, 'Fire emoji', fire);
  return stage.dispose;
};

export default mount;
