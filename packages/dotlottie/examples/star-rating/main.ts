// A five-star rating whose hit areas, input and states all live inside the .lottie file
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click a star. Each star is a layer named star1 … star5 that the machine listens to.' });
  const data = await dotLottieFile('star-rating');

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data }));
  const label = caption(stage, 'rating 0');

  dotLottie.addEventListener('load', () => {
    // The machine's id comes from the manifest; it must be loaded after `load`.
    const id = dotLottie.manifest?.stateMachines?.[0]?.id ?? 'star-rating';
    dotLottie.stateMachineLoad(id);
    dotLottie.stateMachineStart();
    codeBlock(stage, JSON.stringify(JSON.parse(dotLottie.stateMachineGet(id) ?? '{}'), null, 1));
  });
  dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => {
    label.textContent = `rating ${dotLottie.stateMachineGetNumericInput('rating') ?? 0} · ${state}`;
  });

  if (stage.preview) {
    // Cards have no pointer: click the stars (layer centres, in animation fractions) in turn.
    const ghost = stage.ghost(dotLottie);
    const stars = [0.2, 0.35, 0.5, 0.65, 0.8];
    let n = 2;
    dotLottie.addEventListener('load', () => {
      stage.repeat(async () => {
        await ghost.click([stars[n % 5]!, 0.5], 600);
        n += 2;
      }, 1400);
    });
  }
  return stage.dispose;
};

export default mount;
