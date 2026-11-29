// Six interaction types on a button-like orb: look from events, tallies from Increment actions
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const play = (name: string, segment: string, guards: string[], to: string) => ({
  name, type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment,
  transitions: guards.map((g) => ({ type: 'Transition', toState: to, guards: [{ type: 'Event', inputName: g }] })),
});
const count = (inputName: string) => ({ type: 'Increment', inputName, value: 1 });
const TALLIES = ['enters', 'exits', 'downs', 'ups', 'moves', 'clicks'];
const machine = {
  initial: 'idle',
  inputs: [...TALLIES.map((name) => ({ type: 'Numeric', name, value: 0 })), ...['enter', 'exit', 'down', 'up'].map((name) => ({ type: 'Event', name }))],
  interactions: [
    { type: 'PointerEnter', actions: [count('enters'), { type: 'Fire', inputName: 'enter' }] },
    { type: 'PointerExit', actions: [count('exits'), { type: 'Fire', inputName: 'exit' }] },
    { type: 'PointerDown', actions: [count('downs'), { type: 'Fire', inputName: 'down' }] },
    { type: 'PointerUp', actions: [count('ups'), { type: 'Fire', inputName: 'up' }] },
    { type: 'PointerMove', actions: [count('moves')] },
    { type: 'Click', actions: [count('clicks')] },
  ],
  states: [
    { type: 'GlobalState', name: 'router', transitions: [
      { type: 'Transition', toState: 'hover', guards: [{ type: 'Event', inputName: 'enter' }] },
      { type: 'Transition', toState: 'idle', guards: [{ type: 'Event', inputName: 'exit' }] },
      { type: 'Transition', toState: 'press', guards: [{ type: 'Event', inputName: 'down' }] },
      { type: 'Transition', toState: 'hover', guards: [{ type: 'Event', inputName: 'up' }] },
    ] },
    play('idle', 'idle', [], 'idle'), play('hover', 'hover', [], 'hover'), play('press', 'press', [], 'press'),
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Move over the orb, press, release, click, leave. Pointer events on the canvas are posted to the machine for you.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'idle');
  const tally = codeBlock(stage, '');
  const show = (): void => {
    if (tally) tally.textContent = TALLIES.map((n) => `${n.padEnd(7)} ${dotLottie.stateMachineGetNumericInput(n) ?? 0}`).join('\n');
  };
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
    show();
  });
  dotLottie.addEventListener('stateMachineNumericInputValueChange', show);
  dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => { label.textContent = state; });

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    stage.repeat(async () => {
      await ghost.move([0.5, 0.5], 600);
      await ghost.press([0.52, 0.5], 700, 200);
      await ghost.click([0.48, 0.52], 300);
      await ghost.leave(500);
    }, 800);
  }
  return stage.dispose;
};

export default mount;
