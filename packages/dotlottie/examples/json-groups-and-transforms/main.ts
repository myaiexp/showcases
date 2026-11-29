// Groups, group transforms and nesting: the animation is the plain Lottie JSON in animation.ts
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { inspect } from '../../shared/json-ui.ts';
import { createStage } from '../../shared/stage.ts';
import { animation } from './animation.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { width: 380, height: 380, hint: 'The outer group turns clockwise; the inner one counter-rotates inside it.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: animation, autoplay: true, loop: true }));
  inspect(stage, dotLottie, animation);
  return stage.dispose;
};

export default mount;
