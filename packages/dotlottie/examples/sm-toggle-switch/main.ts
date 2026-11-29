// toggle.lottie: a Toggle action on PointerDown flips the Boolean input that picks the state
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { button, caption, codeBlock, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Click the switch, or set the input from code with the buttons.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('toggle') }));
  const label = caption(stage, 'OnOffSwitch false');
  const out = readout(stage);

  const show = (): void => {
    const on = dotLottie.stateMachineGetBooleanInput('OnOffSwitch');
    label.textContent = `OnOffSwitch ${on} · ${dotLottie.stateMachineGetCurrentState()}`;
    if (out) out.textContent = label.textContent;
  };
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoad('toggle');
    dotLottie.stateMachineStart();
    codeBlock(stage, JSON.stringify(JSON.parse(dotLottie.stateMachineGet('toggle')), null, 1));
  });
  dotLottie.addEventListener('stateMachineBooleanInputValueChange', show);
  dotLottie.addEventListener('stateMachineStateEntered', show);
  button(stage, 'set true', () => dotLottie.stateMachineSetBooleanInput('OnOffSwitch', true));
  button(stage, 'set false', () => dotLottie.stateMachineSetBooleanInput('OnOffSwitch', false));

  if (stage.preview) {
    // No pointer in a card: the ghost presses the middle of the switch.
    const ghost = stage.ghost(dotLottie);
    stage.repeat(async () => {
      await stage.wait(500);
      await ghost.click([0.5, 0.5], 500);
    }, 1400);
  }
  return stage.dispose;
};

export default mount;
