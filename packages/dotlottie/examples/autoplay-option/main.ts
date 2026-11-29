// autoplay: true starts on load, false waits for play()
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, canvases: 2, hint: 'Left: autoplay true. Right: autoplay false.' });
  const data = await lottieJson('snail');
  const [left, right] = stage.canvases as [HTMLCanvasElement, HTMLCanvasElement];

  const auto = stage.own(new DotLottie({ canvas: left, data, loop: true, autoplay: true }));
  const manual = stage.own(new DotLottie({ canvas: right, data, loop: true, autoplay: false }));
  const label = caption(stage, 'autoplay true | false');
  const update = (): void => {
    label.textContent = `true: ${auto.isPlaying ? 'playing' : 'idle'} | false: ${manual.isPlaying ? 'playing' : 'idle'}`;
  };
  manual.addEventListener('play', update);
  manual.addEventListener('load', update);
  manual.addEventListener('stop', update);
  button(stage, 'play() the right one', () => manual.play());
  button(stage, 'stop() it', () => manual.stop());

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(2000);
      manual.play();
      await stage.wait(2500);
      manual.stop();
    }, 0);
  }
  return stage.dispose;
};

export default mount;
