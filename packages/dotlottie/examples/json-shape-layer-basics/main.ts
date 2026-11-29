// A Lottie file, field by field: the animation is the plain Lottie JSON in animation.ts
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { inspect } from '../../shared/json-ui.ts';
import { createStage } from '../../shared/stage.ts';
import { animation } from './animation.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { width: 380, height: 380, hint: 'Drag the frame slider: the ball is at x=80 on frame 0, x=300 on frame 60 and back on frame 120.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: animation, autoplay: true, loop: true }));
  inspect(stage, dotLottie, animation);
  return stage.dispose;
};

export default mount;
