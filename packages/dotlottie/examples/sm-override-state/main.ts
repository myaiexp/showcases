// A machine with four states and no transitions at all: only the page can move it
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, checkbox, readout } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES = ['idle', 'hover', 'press', 'done'];
const machine = {
  initial: 'idle',
  states: NAMES.map((name) => ({ name, type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment: name, transitions: [] })),
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'No guard or interaction leads anywhere. The buttons call stateMachineOverrideState.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'idle');
  const out = readout(stage);
  let immediate = true;
  const go = (name: string): void => {
    const ok = dotLottie.stateMachineOverrideState(name, immediate);
    if (out) out.textContent = `stateMachineOverrideState('${name}', ${immediate}) → ${ok}   current: ${dotLottie.stateMachineGetCurrentState()}`;
  };
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => { label.textContent = `state ${state}`; });
  for (const name of NAMES) button(stage, name, () => go(name));
  button(stage, 'unknown name', () => go('nowhere'));
  checkbox(stage, 'immediate', immediate, (v) => { immediate = v; });

  if (stage.preview) {
    let n = 1;
    dotLottie.addEventListener('load', () => stage.every(1300, () => dotLottie.stateMachineOverrideState(NAMES[n++ % 4]!, true)));
  }
  return stage.dispose;
};

export default mount;
