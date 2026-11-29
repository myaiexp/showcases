// Migrating from v2: Rect.fromScreen() becomes emitFrom with a rect area
import { createEffect, emitFrom, fade, gravity, pick, randomOrientation, randomSpin, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Particles start anywhere in the pane, the way v2 did with party.Rect.fromScreen().' });
  const rain = stage.button('Confetti everywhere');
  const k = stage.height / 420;

  rain.addEventListener('click', () => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        // origin in the middle of the pane; positions are relative to it
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: 90 }] },
        particleInit: {
          // a rect area as wide and tall as the pane, instead of a measured element
          position: emitFrom({ type: 'rect', width: stage.width, height: stage.height }),
          velocity: { x: 0, y: -60 * k, z: 0 },
          orientation: randomOrientation(),
          angularVelocity: randomSpin(180, 360),
          size: range(8, 14),
          color: pick(['#ff5a5f', '#ffb400', '#00a699', '#7b61ff']),
          shape: { type: 'square', cornerRadius: 0.2 },
          lifetime: range(1.5, 2.5),
        },
        behaviors: [gravity(300 * k), fade(0.2, 0.6)],
      }),
    );
  });

  stage.demo(2400, () => stage.press(rain));
  return stage.dispose;
};

export default mount;
