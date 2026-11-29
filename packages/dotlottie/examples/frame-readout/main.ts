// The frame event plus the read-only playback properties, as a transport display
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('dodecahedron');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const out = readout(stage);
  const label = caption(stage, 'frame 0');

  dotLottie.addEventListener('frame', ({ currentFrame }) => {
    label.textContent = `frame ${currentFrame.toFixed(1).padStart(6)} / ${dotLottie.totalFrames}`;
    if (out) {
      const sec = (currentFrame / dotLottie.totalFrames) * dotLottie.duration;
      out.textContent = `currentFrame ${currentFrame.toFixed(2)}   totalFrames ${dotLottie.totalFrames}   ${sec.toFixed(2)}s of ${dotLottie.duration.toFixed(2)}s (duration)\nspeed ${dotLottie.speed}   mode ${dotLottie.mode}   loop ${dotLottie.loop}   loopCount ${dotLottie.loopCount}`;
    }
  });
  return stage.dispose;
};

export default mount;
