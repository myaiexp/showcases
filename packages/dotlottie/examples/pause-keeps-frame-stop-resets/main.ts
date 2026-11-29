// isPlaying / isPaused / isStopped and the frame each of play, pause and stop leaves behind
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('dragon');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const out = readout(stage);
  const label = caption(stage, 'playing');

  const state = (): string => (dotLottie.isPlaying ? 'playing' : dotLottie.isPaused ? 'paused' : dotLottie.isStopped ? 'stopped' : 'idle');
  const show = (): void => {
    label.textContent = `${state()} · frame ${dotLottie.currentFrame.toFixed(0)}`;
    if (out) out.textContent = `isPlaying ${dotLottie.isPlaying}  isPaused ${dotLottie.isPaused}  isStopped ${dotLottie.isStopped}  currentFrame ${dotLottie.currentFrame.toFixed(1)}`;
  };
  for (const type of ['play', 'pause', 'stop', 'frame'] as const) dotLottie.addEventListener(type, show);
  dotLottie.addEventListener('stop', show);
  button(stage, 'Play', () => dotLottie.play());
  button(stage, 'Pause', () => dotLottie.pause());
  button(stage, 'Stop', () => dotLottie.stop());

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(1800);
      dotLottie.pause();
      await stage.wait(1200);
      dotLottie.play();
      await stage.wait(1800);
      dotLottie.stop();
      await stage.wait(1000);
      dotLottie.play();
    }, 0);
  }
  return stage.dispose;
};

export default mount;
