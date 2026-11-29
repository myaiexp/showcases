// manifest.animations → buttons → loadAnimation(id)
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption } from '../../shared/controls.ts';
import { multiFile } from '../../shared/multi-file.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await multiFile(['dragon', 'hourglass', 'celebrate', 'snail']);
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, '');

  let built = false;
  dotLottie.addEventListener('load', () => {
    label.textContent = `activeAnimationId ${dotLottie.activeAnimationId}`;
    if (built) return;
    built = true;
    const animations = dotLottie.manifest?.animations ?? [];
    for (const { id } of animations) button(stage, id, () => dotLottie.loadAnimation(id));
    if (stage.preview) {
      let n = 0;
      stage.repeat(async () => {
        await stage.wait(2200);
        dotLottie.loadAnimation(animations[++n % animations.length]!.id);
      }, 0);
    }
  });
  return stage.dispose;
};

export default mount;
