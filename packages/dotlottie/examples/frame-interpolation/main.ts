// setUseFrameInterpolation(): draws per second with and without subframes
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, checkbox, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'This animation is authored at 24 frames per second.' });
  const data = await lottieJson('lolo-walk');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true, useFrameInterpolation: true }));
  const out = readout(stage);
  const label = caption(stage, 'interpolation on');

  let draws = 0;
  dotLottie.addEventListener('render', () => draws++);
  stage.every(1000, () => {
    const text = `${draws} draws/s`;
    label.textContent = `interpolation ${dotLottie.useFrameInterpolation ? 'on' : 'off'} · ${text}`;
    if (out) out.textContent = `useFrameInterpolation ${dotLottie.useFrameInterpolation}   ${text}`;
    draws = 0;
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
