// hover.lottie: PointerEnter and PointerExit fire events; a global state plays forward or backward
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, eventLog } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'Move the pointer over the heart and out again.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('hover') }));
  const label = caption(stage, 'idle');
  const log = eventLog(stage, 6);

  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoad('hover');
    dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineInputFired', ({ inputName }) => log?.(`fired ${inputName}`));
  dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => {
    label.textContent = state;
    log?.(`entered ${state}`);
  });

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    stage.repeat(async () => {
      await ghost.move([0.5, 0.5], 600);
      await stage.wait(1300);
      await ghost.leave(500);
    }, 900);
  }
  return stage.dispose;
};

export default mount;
