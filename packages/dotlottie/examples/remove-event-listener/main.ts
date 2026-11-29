// removeEventListener(): one handler, or every handler of a type
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const data = await lottieJson('hourglass');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true, speed: 4 }));
  const label = caption(stage, 'A: 0  B: 0');
  let a = 0;
  let b = 0;
  const show = (): void => {
    label.textContent = `A: ${a}  B: ${b}`;
  };
  const onA = (): void => {
    a++;
    show();
  };
  const onB = (): void => {
    b++;
    show();
  };

  dotLottie.addEventListener('loop', onA);
  dotLottie.addEventListener('loop', onB);
  button(stage, 'Remove A', () => dotLottie.removeEventListener('loop', onA));
  button(stage, 'Remove all loop listeners', () => dotLottie.removeEventListener('loop'));
  button(stage, 'Add both again', () => {
    dotLottie.removeEventListener('loop');
    dotLottie.addEventListener('loop', onA);
    dotLottie.addEventListener('loop', onB);
  });

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(2600);
      dotLottie.removeEventListener('loop', onA); // A stops counting, B goes on
      await stage.wait(2600);
      dotLottie.removeEventListener('loop');
      await stage.wait(2000);
      a = b = 0;
      show();
      dotLottie.addEventListener('loop', onA);
      dotLottie.addEventListener('loop', onB);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
