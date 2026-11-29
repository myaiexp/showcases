// frame vs render: how often each fires, with interpolation on and off
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, checkbox, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const data = await lottieJson('walker');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const out = readout(stage);
  const label = caption(stage, '…');
  let frames = 0;
  let renders = 0;
  let lastFrame = 0;

  dotLottie.addEventListener('frame', ({ currentFrame }) => {
    frames++;
    lastFrame = currentFrame;
  });
  dotLottie.addEventListener('render', () => renders++);
  stage.every(1000, () => {
    const text = `frame ${frames}/s · render ${renders}/s`;
    label.textContent = `${text}${dotLottie.useFrameInterpolation ? '' : ' (off)'}`;
    if (out) out.textContent = `${text}   last frame ${lastFrame.toFixed(2)}`;
    frames = renders = 0;
  });
  checkbox(stage, 'useFrameInterpolation', true, (v) => dotLottie.setUseFrameInterpolation(v));

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(3000);
      dotLottie.setUseFrameInterpolation(!dotLottie.useFrameInterpolation);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
