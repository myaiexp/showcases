// intro → spin ×3 → done, with every step triggered by the animation's own lifecycle
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, eventLog } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const state = (name: string, segment: string, extra: object, transitions: unknown[]) =>
  ({ name, type: 'PlaybackState', animation: '', autoplay: true, speed: 2, segment, transitions, ...extra });
const machine = {
  initial: 'intro',
  inputs: [{ type: 'Numeric', name: 'passes', value: 0 }, { type: 'Event', name: 'introDone' }],
  interactions: [
    // Not fired for infinite loops, so `intro` must not loop.
    { type: 'OnComplete', stateName: 'intro', actions: [{ type: 'Fire', inputName: 'introDone' }] },
    { type: 'OnLoopComplete', stateName: 'spin', actions: [{ type: 'Increment', inputName: 'passes', value: 1 }] },
  ],
  states: [
    state('intro', 'press', { loop: false }, [{ type: 'Transition', toState: 'spin', guards: [{ type: 'Event', inputName: 'introDone' }] }]),
    state('spin', 'hover', { loop: true }, [{ type: 'Transition', toState: 'done', guards: [{ type: 'Numeric', inputName: 'passes', conditionType: 'GreaterThanOrEqual', compareTo: 3 }] }]),
    state('done', 'done', { loop: false, final: true }, []),
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Nothing here is triggered by the page: the machine reacts to the animation finishing.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'intro');
  const log = eventLog(stage, 7);
  const boot = (): void => {
    // Reloading the data gives fresh input values (a restarted machine keeps its old ones).
    dotLottie.stateMachineStop();
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
  };
  dotLottie.addEventListener('load', boot);
  dotLottie.addEventListener('stateMachineStateEntered', ({ state: name }) => {
    label.textContent = name;
    log?.(`entered ${name}`);
    if (name === 'done' && stage.preview) stage.after(1500, boot);
  });
  dotLottie.addEventListener('stateMachineNumericInputValueChange', ({ inputName, newValue }) => {
    label.textContent = `${inputName} ${newValue}`;
    log?.(`${inputName} → ${newValue}`);
  });
  dotLottie.addEventListener('stateMachineInputFired', ({ inputName }) => log?.(`fired ${inputName}`));
  button(stage, 'run again', boot);
  return stage.dispose;
};

export default mount;
