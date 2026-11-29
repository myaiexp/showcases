// Rounded corners, pucker/bloat, zig-zag, twist and offset: the animation is the plain Lottie JSON in animation.ts
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { inspect } from '../../shared/json-ui.ts';
import { createStage } from '../../shared/stage.ts';
import { animation } from './animation.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { width: 380, height: 380, hint: 'Left to right and top to bottom: rounded corners, pucker/bloat, zig-zag, offset path.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: animation, autoplay: true, loop: true }));
  inspect(stage, dotLottie, animation);
  return stage.dispose;
};

export default mount;
