// Custom effects: burst out of a whole element with measureTarget and emitFrom
import { cone, createEffect, emitFrom, fade, gravity, measureTarget, pick, randomOrientation, randomSpin, range, scale } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the panel: particles start spread over its whole area.' });
  const panel = document.createElement('button');
  panel.className = 'btn';
  panel.textContent = 'Burst';
  panel.style.cssText = `width:${stage.preview ? 160 : 260}px;height:${stage.preview ? 56 : 90}px`;
  stage.scene.append(panel);
  const k = stage.height / 420;

  panel.addEventListener('click', () => {
    // measureTarget gives the element's centre as the origin and its size as an area.
    const { origin, area } = measureTarget(panel, stage.canvas);
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin,
        schedule: { bursts: [{ count: 60 }] },
        particleInit: {
          position: emitFrom(area), // a random spot inside the element's rectangle
          velocity: cone(90, 70, range(300 * k, 600 * k)),
          orientation: randomOrientation(), // turn each piece in a random 3D direction...
          angularVelocity: randomSpin(180, 360), // ...and spin it around a random axis
          size: range(8, 14),
          color: pick(['#ff5a5f', '#ffb400', '#00a699', '#7b61ff']),
          shape: { type: 'square', cornerRadius: 0.2 },
          lifetime: range(1.5, 2.5),
        },
        behaviors: [gravity(900 * k), scale(0.05, 0), fade(0, 0.5)],
      }),
    );
  });

  stage.demo(1700, () => stage.press(panel));
  return stage.dispose;
};

export default mount;
