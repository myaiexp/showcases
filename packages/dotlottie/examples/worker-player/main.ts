// DotLottieWorker: same API, promise-returning
import { DotLottieWorker } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('hamster');
  const animation = stage.own(new DotLottieWorker({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const out = readout(stage);
  const label = caption(stage, 'worker');

  // Every property read is a promise.
  stage.every(250, async () => {
    const [playing, frame] = await Promise.all([animation.isPlaying, animation.currentFrame]);
    if (stage.disposed) return;
    label.textContent = `worker · ${playing ? 'playing' : 'not playing'} · frame ${frame.toFixed(0)}`;
    if (out) out.textContent = `await isPlaying → ${playing}   await currentFrame → ${frame.toFixed(1)}`;
  });
  button(stage, 'await play()', async () => void (await animation.play()));
  button(stage, 'await pause()', async () => void (await animation.pause()));

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(2000);
      await animation.pause();
      await stage.wait(1000);
      await animation.play();
    }, 0);
  }
  return stage.dispose;
};

export default mount;
