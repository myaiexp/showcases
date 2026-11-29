// Every read-only state-machine getter, refreshed on each machine event
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Click the switch; the panel is rebuilt from the getters after every machine event.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('toggle') }));
  const label = caption(stage, 'toggle');
  const panel = codeBlock(stage, '');

  const refresh = (): void => {
    const flat = dotLottie.stateMachineGetInputs();
    // The list alternates name, type, name, type …
    const pairs = Array.from({ length: flat.length / 2 }, (_, i) => `${flat[2 * i]}: ${flat[2 * i + 1]}`);
    label.textContent = `${dotLottie.stateMachineGetCurrentState()} · ${dotLottie.stateMachineGetStatus()}`;
    if (panel) {
      panel.textContent = [
        `stateMachineGetStatus()       ${JSON.stringify(dotLottie.stateMachineGetStatus())}`,
        `stateMachineGetCurrentState() ${JSON.stringify(dotLottie.stateMachineGetCurrentState())}`,
        `stateMachineGetActiveId()     ${JSON.stringify(dotLottie.stateMachineGetActiveId())}`,
        `stateMachineGetListeners()    ${JSON.stringify(dotLottie.stateMachineGetListeners())}`,
        `stateMachineGetInputs()       ${JSON.stringify(flat)}`,
        `  as pairs                    ${pairs.join(', ')}`,
        `stateMachineGetBooleanInput('OnOffSwitch') ${dotLottie.stateMachineGetBooleanInput('OnOffSwitch')}`,
        `stateMachineGet('toggle').length ${dotLottie.stateMachineGet('toggle').length} characters`,
      ].join('\n');
    }
  };
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoad('toggle');
    dotLottie.stateMachineStart();
    refresh();
  });
  for (const type of ['stateMachineStart', 'stateMachineStateEntered', 'stateMachineBooleanInputValueChange'] as const) dotLottie.addEventListener(type, refresh);

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    stage.repeat(async () => {
      await ghost.click([0.5, 0.5], 500);
    }, 1500);
  }
  return stage.dispose;
};

export default mount;
