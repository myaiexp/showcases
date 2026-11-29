// The minimum: a canvas, Lottie JSON as `data`, autoplay and loop
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'The canvas is sized by CSS; the player reads that size when it loads.' });
  const data = await lottieJson('hamster'); // a Lottie JSON string held in memory

  stage.own(
    new DotLottie({
      canvas: stage.canvas,
      data,
      autoplay: true,
      loop: true,
    }),
  );

  caption(stage, 'canvas + data + autoplay + loop');
  codeBlock(
    stage,
    `const dotLottie = createPlayer({
  canvas: document.querySelector('#canvas'),
  data: lottieJsonString,
  autoplay: true,
  loop: true,
});`,
  );
  return stage.dispose;
};

export default mount;
