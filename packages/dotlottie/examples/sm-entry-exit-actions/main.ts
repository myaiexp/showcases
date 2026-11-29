// Click flips between two states; each one counts how often it was entered and left
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, codeBlock } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const inc = (inputName: string) => ({ type: 'Increment', inputName, value: 1 });
const state = (name: string, segment: string, to: string) => ({
  name, type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment,
  entryActions: [inc(`${name}In`)], exitActions: [inc(`${name}Out`)],
  transitions: [{ type: 'Transition', toState: to, guards: [{ type: 'Event', inputName: 'next' }] }],
});
const COUNTERS = ['idleIn', 'idleOut', 'hoverIn', 'hoverOut', 'globalIn'];
const machine = {
  initial: 'idle',
  inputs: [...COUNTERS.map((name) => ({ type: 'Numeric', name, value: 0 })), { type: 'Event', name: 'next' }],
  interactions: [{ type: 'Click', actions: [{ type: 'Fire', inputName: 'next' }] }],
  states: [
    // Its entryActions never ran in 0.83.2: `globalIn` stays 0.
    { name: 'always', type: 'GlobalState', entryActions: [inc('globalIn')], transitions: [] },
    state('idle', 'idle', 'hover'),
    state('hover', 'hover', 'idle'),
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Click the orb, or use the button. Counters come from the machine’s own inputs.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'idle');
  const panel = codeBlock(stage, '');
  const show = (): void => {
    const tally = COUNTERS.map((n) => `${n.padEnd(8)} ${dotLottie.stateMachineGetNumericInput(n) ?? 0}`);
    if (panel) panel.textContent = tally.join('\n');
    label.textContent = `${dotLottie.stateMachineGetCurrentState()} · in ${dotLottie.stateMachineGetNumericInput('idleIn')}/${dotLottie.stateMachineGetNumericInput('hoverIn')} out ${dotLottie.stateMachineGetNumericInput('idleOut')}/${dotLottie.stateMachineGetNumericInput('hoverOut')}`;
  };
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineNumericInputValueChange', show);
  dotLottie.addEventListener('stateMachineStateEntered', show);
  button(stage, 'fire next', () => dotLottie.stateMachineFireEvent('next'));

  if (stage.preview) {
    dotLottie.addEventListener('load', () => stage.every(1300, () => dotLottie.stateMachineFireEvent('next')));
  }
  return stage.dispose;
};

export default mount;
