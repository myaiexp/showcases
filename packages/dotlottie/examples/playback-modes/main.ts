// setMode(): all four playback modes, with a frame bar to show the direction
import { DotLottie, type Mode } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const MODES: readonly Mode[] = ['forward', 'reverse', 'bounce', 'reverse-bounce'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('growup');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, 'forward');

  // A bar under the canvas that follows currentFrame.
  const bar = document.createElement('div');
  bar.style.cssText = 'position:absolute;left:0;bottom:0;height:5px;background:#5eead4;width:0';
  stage.frame.append(bar);
  dotLottie.addEventListener('frame', ({ currentFrame }) => {
    bar.style.width = `${(currentFrame / Math.max(1, dotLottie.totalFrames - 1)) * 100}%`;
  });

  const pick = (mode: Mode): void => {
    dotLottie.setMode(mode);
    label.textContent = `setMode('${mode}')`;
  };
  const sel = select(stage, 'mode', MODES, pick);

  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      pick(MODES[n++ % MODES.length]!);
      await stage.wait(3600);
    }, 0);
  }
  void sel;
  return stage.dispose;
};

export default mount;
