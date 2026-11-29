// complete → loadAnimation(next id)
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption } from '../../shared/controls.ts';
import { multiFile } from '../../shared/multi-file.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await multiFile(['celebrate', 'hourglass', 'dancing-star', 'growup']);
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: false, autoplay: true, speed: 1.5 }));
  const label = caption(stage, '');
  let index = 0;

  dotLottie.addEventListener('load', () => {
    label.textContent = `${index + 1}/${dotLottie.manifest?.animations.length}: ${dotLottie.activeAnimationId}`;
  });
  dotLottie.addEventListener('complete', () => {
    const animations = dotLottie.manifest?.animations ?? [];
    index = (index + 1) % animations.length;
    dotLottie.loadAnimation(animations[index]!.id);
    dotLottie.play();
  });
  return stage.dispose;
};

export default mount;
