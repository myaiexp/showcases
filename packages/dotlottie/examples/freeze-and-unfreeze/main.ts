// freeze() / unfreeze(): stop drawing without pausing
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('waves');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const out = readout(stage);
  const label = caption(stage, 'running');

  const show = (): void => {
    label.textContent = dotLottie.isFrozen ? 'frozen' : 'running';
    if (out) out.textContent = `isFrozen ${dotLottie.isFrozen}   isPlaying ${dotLottie.isPlaying}   currentFrame ${dotLottie.currentFrame.toFixed(1)}`;
  };
  dotLottie.addEventListener('freeze', show);
  dotLottie.addEventListener('unfreeze', show);
  dotLottie.addEventListener('frame', show);
  button(stage, 'freeze()', () => dotLottie.freeze());
  button(stage, 'unfreeze()', () => dotLottie.unfreeze());

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(1600);
      dotLottie.freeze();
      await stage.wait(1400);
      dotLottie.unfreeze();
    }, 0);
  }
  return stage.dispose;
};

export default mount;
