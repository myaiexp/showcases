// setFrame(): a slider that scrubs the animation
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Drag the slider: every position is one setFrame() call.' });
  const data = await lottieJson('day-to-night');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data })); // not playing
  const label = caption(stage, 'frame 0');

  const goTo = (frame: number): void => {
    dotLottie.setFrame(frame);
    label.textContent = `setFrame(${frame.toFixed(1)}) / ${dotLottie.totalFrames.toFixed(0)}`;
  };
  slider(stage, 'frame', 0, 110, 0.5, 0, goTo, (v) => v.toFixed(1));

  if (stage.preview) {
    let t = 0;
    stage.every(40, () => {
      if (!dotLottie.isLoaded) return;
      t += 0.025;
      goTo((Math.sin(t) * 0.5 + 0.5) * (dotLottie.totalFrames - 1));
    });
  }
  return stage.dispose;
};

export default mount;
