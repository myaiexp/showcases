// text2.json: ten digit layers, one visible per second; the caption reads the number from the frame
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { width: 420, height: 420, hint: 'Each digit is its own text layer with an in and out point 60 frames apart.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await lottieJson('text2'), autoplay: true, loop: true }));
  const label = caption(stage, 'frame 0');
  dotLottie.addEventListener('frame', ({ currentFrame }) => {
    // 600 frames at 60 fps; the layer with ip 0 shows 10, ip 60 shows 9 …
    label.textContent = `frame ${Math.round(currentFrame)} · ${Math.max(1, 10 - Math.floor(currentFrame / 60))} s left`;
  });
  button(stage, 'restart', () => {
    dotLottie.stop();
    dotLottie.play();
  });
  return stage.dispose;
};

export default mount;
