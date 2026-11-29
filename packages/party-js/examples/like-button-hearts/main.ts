// Like button: hearts that turn in 3D float up, with sparkles round the button
import { createEffect, createLighting, drag, emitFrom, fade, gradient, gravity, measureTarget, randomOrientation, randomSpin, range, scale, sparkles, cone } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Click the heart.' });

  // A heart outline on a 24×24 grid, moved to (0, 0) and scaled into the 1×1 shape box.
  const heart = new Path2D();
  heart.addPath(
    new Path2D('M12 21 C5 15 2 12 2 8 C2 5 4.5 3 7 3 C9 3 11 4.5 12 6 C13 4.5 15 3 17 3 C19.5 3 22 5 22 8 C22 12 19 15 12 21 Z'),
    new DOMMatrix().scale(1 / 20).translate(-12, -12),
  );

  const like = stage.button('♥ 0');
  like.style.cssText = 'font-size:20px;padding:10px 22px;border-radius:999px';
  let count = 0;

  like.addEventListener('click', () => {
    like.textContent = `♥ ${++count}`;
    like.style.color = '#ff4f7b';
    const { origin, area } = measureTarget(like, stage.canvas);

    // Hearts rise slowly and only turn around their vertical axis, so they flip like cards;
    // the lighting darkens them edge-on and brightens them face-on (peak above 1 flashes).
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin,
        schedule: { bursts: [{ count: range(10, 16) }] },
        particleInit: {
          position: emitFrom(area),
          velocity: cone(90, 40, range(120, 260)),
          orientation: randomOrientation({ x: 0, y: 1, z: 0 }),
          angularVelocity: randomSpin(90, 240, { x: 0, y: 1, z: 0 }),
          size: range(14, 30),
          color: gradient(['#ff8fa3', '#ff2d6f', '#c0175a']),
          shape: { type: 'path', path: heart },
          lifetime: range(1.6, 2.4),
        },
        behaviors: [gravity(-60), drag(1.5), scale(0.25, 0.3), fade(0, 0.6)],
        lighting: createLighting({ ambient: 0.35, peak: 1.4 }),
      }),
    );
    // And a ring of small sparkles in the same pink.
    stage.own(sparkles(like, { canvas: stage.canvas, count: 16, size: 12, colors: ['#ffd1dc', '#ff8fa3'] }));
  });

  stage.demo(1500, () => stage.press(like));
  return stage.dispose;
};

export default mount;
