// First animation: a canvas, a player, and a bouncing ball written as Lottie JSON in code
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption } from '../../shared/controls.ts';
import { animation, ellipse, fill, group, keys, rect, rgb, shapeLayer } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  // Step 1: the stage gives us a <canvas> that is in the page and sized.
  const stage = createStage(el, ctx, { height: 380, hint: 'Step 1 a canvas, step 2 a DotLottie player, step 3 an animation.' });

  // Step 3: the animation, as a plain Lottie object (60 frames at 60 fps).
  const ball = shapeLayer('ball', [group('ball', [ellipse([120, 120]), fill(rgb('#ff7a59'))])], {
    p: keys([[0, [250, 90]], [30, [250, 410]], [60, [250, 90]]]),
    s: keys([[0, [100, 100]], [26, [100, 100]], [30, [135, 70]], [34, [100, 100]], [60, [100, 100]]]),
  });
  const floor = shapeLayer('floor', [group('floor', [rect([380, 8], [0, 0], 4), fill(rgb('#3a4252'))])], { p: [250, 480] });
  const data = animation({ w: 500, h: 500, op: 60, layers: [ball, floor] });

  // Step 2: the player. `data` takes the object directly.
  stage.own(new DotLottie({ canvas: stage.canvas, data, autoplay: true, loop: true }));
  caption(stage, 'canvas + data + autoplay + loop');
  return stage.dispose;
};

export default mount;
