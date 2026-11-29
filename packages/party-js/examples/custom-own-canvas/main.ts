// Custom effects: draw on a canvas of your own, with measureTarget(el, canvas)
import { cone, createEffect, drag, emitFrom, fade, gravity, measureTarget, pick, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'This canvas is a framed box of its own: particles are clipped at its edge, unlike the stage canvas.' });
  // A box of our own, with its own canvas; its coordinates start at the box's top-left corner.
  const box = document.createElement('div');
  const w = Math.round(stage.width * 0.7);
  const h = Math.round(stage.height * 0.62);
  box.style.cssText = `position:relative;width:${w}px;height:${h}px;border:1px dashed #5b6785;border-radius:8px;
    display:flex;align-items:center;justify-content:center`;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  const fire = stage.button('Burst', box);
  box.append(canvas);
  stage.scene.append(box);
  const k = h / 260;

  fire.addEventListener('click', () => {
    // Passing the canvas converts the button's page position into this canvas' coordinates.
    const { origin, area } = measureTarget(fire, canvas);
    stage.own(
      createEffect({
        canvas,
        origin,
        schedule: { bursts: [{ count: 60 }] },
        particleInit: {
          position: emitFrom(area),
          velocity: cone(90, 180, range(250 * k, 550 * k)),
          size: range(5, 9),
          color: pick(['#ff5a5f', '#ffb400', '#00a699', '#7b61ff']),
          shape: { type: 'circle' },
          lifetime: range(1.2, 2),
        },
        behaviors: [gravity(400 * k), drag(1.2), fade(0, 0.5)],
        lighting: null,
      }),
    );
  });

  stage.demo(1500, () => stage.press(fire));
  return stage.dispose;
};

export default mount;
