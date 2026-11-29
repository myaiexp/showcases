// Three buttons wired to play(), pause() and stop()
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const data = await lottieJson('dancing-star');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: !stage.preview }));
  const state = readout(stage);
  const label = caption(stage, 'stopped');

  const show = (): void => {
    label.textContent = dotLottie.isPlaying ? 'playing' : dotLottie.isPaused ? 'paused' : 'stopped';
    if (state) state.textContent = `isPlaying ${dotLottie.isPlaying}   isPaused ${dotLottie.isPaused}   isStopped ${dotLottie.isStopped}`;
  };
  for (const type of ['play', 'pause', 'stop', 'load'] as const) dotLottie.addEventListener(type, show);

  button(stage, 'Play', () => dotLottie.play());
  button(stage, 'Pause', () => dotLottie.pause());
  button(stage, 'Stop', () => dotLottie.stop());

  if (stage.preview) {
    // Cards have no pointer: press the buttons in turn.
    const script = [() => dotLottie.play(), () => dotLottie.pause(), () => dotLottie.play(), () => dotLottie.stop()];
    stage.repeat(async () => {
      for (const step of script) {
        if (dotLottie.isLoaded) step();
        await stage.wait(1400);
      }
    }, 0);
  }
  return stage.dispose;
};

export default mount;
