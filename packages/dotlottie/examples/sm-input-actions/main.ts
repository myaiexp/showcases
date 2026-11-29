// Eight input-modifying actions spread over four interactions; values read from change events
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { zonesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const machine = {
  initial: 'rest',
  inputs: [
    { type: 'Numeric', name: 'n', value: 5 }, { type: 'Boolean', name: 'flag', value: false }, { type: 'String', name: 'last', value: 'none' },
    { type: 'Event', name: 'l' }, { type: 'Event', name: 'm' }, { type: 'Event', name: 'r' }, { type: 'Event', name: 'off' },
  ],
  interactions: [
    { type: 'Click', layerName: 'left', actions: [{ type: 'Decrement', inputName: 'n', value: 1 }, { type: 'SetString', inputName: 'last', value: 'left' }, { type: 'Fire', inputName: 'l' }] },
    { type: 'Click', layerName: 'middle', actions: [{ type: 'Toggle', inputName: 'flag' }, { type: 'SetString', inputName: 'last', value: 'middle' }, { type: 'Fire', inputName: 'm' }] },
    { type: 'Click', layerName: 'right', actions: [{ type: 'Increment', inputName: 'n', value: 2 }, { type: 'SetString', inputName: 'last', value: 'right' }, { type: 'Fire', inputName: 'r' }] },
    { type: 'PointerExit', actions: [{ type: 'Reset', inputName: 'n' }, { type: 'SetBoolean', inputName: 'flag', value: false }, { type: 'SetNumeric', inputName: 'n', value: 5 }, { type: 'SetString', inputName: 'last', value: 'none' }, { type: 'Fire', inputName: 'off' }] },
  ],
  states: [
    { type: 'GlobalState', name: 'router', transitions: [
      { type: 'Transition', toState: 'left', guards: [{ type: 'Event', inputName: 'l' }] },
      { type: 'Transition', toState: 'middle', guards: [{ type: 'Event', inputName: 'm' }] },
      { type: 'Transition', toState: 'right', guards: [{ type: 'Event', inputName: 'r' }] },
      { type: 'Transition', toState: 'rest', guards: [{ type: 'Event', inputName: 'off' }] },
    ] },
    ...['rest', 'left', 'middle', 'right'].map((name) => ({ name, type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment: name, transitions: [] })),
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Click the squares in any order; leave the canvas to reset the inputs.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: zonesScene(), autoplay: false }));
  const label = caption(stage, 'n 5');
  const panel = codeBlock(stage, '');
  const show = (): void => {
    const [n, flag, last] = [dotLottie.stateMachineGetNumericInput('n'), dotLottie.stateMachineGetBooleanInput('flag'), dotLottie.stateMachineGetStringInput('last')];
    label.textContent = `n ${n}  flag ${flag}  last '${last}'`;
    if (panel) panel.textContent = `n    = ${n}   (Numeric)\nflag = ${flag}   (Boolean)\nlast = '${last}'   (String)`;
  };
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
    show();
  });
  for (const type of ['stateMachineNumericInputValueChange', 'stateMachineBooleanInputValueChange', 'stateMachineStringInputValueChange'] as const) dotLottie.addEventListener(type, show);

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    const order = [0.82, 0.5, 0.18, 0.82, 0.5];
    let n = 0;
    stage.repeat(async () => {
      await ghost.click([order[n++ % order.length]!, 0.5], 450);
      if (n % order.length === 0) await ghost.leave(350);
    }, 700);
  }
  return stage.dispose;
};

export default mount;
