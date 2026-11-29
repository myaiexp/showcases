// Four input types, four guard types, driven from page controls with the typed setters
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, checkbox, codeBlock, select, slider } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

// A plain Lottie JSON has no manifest: `animation` is "" and `segment` names a marker.
const play = (name: string, segment: string, transitions: unknown[]) => ({ name, type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment, transitions });
const machine = {
  initial: 'idle',
  inputs: [
    { type: 'String', name: 'mode', value: 'calm' },
    { type: 'Boolean', name: 'armed', value: false },
    { type: 'Numeric', name: 'power', value: 0 },
    { type: 'Event', name: 'go' },
  ],
  states: [
    play('idle', 'idle', [{ type: 'Transition', toState: 'hover', guards: [{ type: 'String', inputName: 'mode', conditionType: 'Equal', compareTo: 'alert' }] }]),
    play('hover', 'hover', [
      { type: 'Transition', toState: 'idle', guards: [{ type: 'String', inputName: 'mode', conditionType: 'NotEqual', compareTo: 'alert' }] },
      // Both guards must pass (AND).
      { type: 'Transition', toState: 'press', guards: [{ type: 'Boolean', inputName: 'armed', conditionType: 'Equal', compareTo: true }, { type: 'Numeric', inputName: 'power', conditionType: 'GreaterThanOrEqual', compareTo: 3 }] },
    ]),
    play('press', 'press', [{ type: 'Transition', toState: 'done', guards: [{ type: 'Event', inputName: 'go' }] }]),
    { ...play('done', 'done', []), loop: false, final: true },
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'idle → hover needs mode = "alert"; hover → press needs armed and power ≥ 3; press → done waits for the go event.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'idle');
  const start = (): void => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
  };
  dotLottie.addEventListener('load', start);
  dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => { label.textContent = state; });

  select(stage, 'mode (String)', ['calm', 'alert'], (v) => dotLottie.stateMachineSetStringInput('mode', v));
  checkbox(stage, 'armed (Boolean)', false, (v) => dotLottie.stateMachineSetBooleanInput('armed', v));
  slider(stage, 'power (Numeric)', 0, 5, 1, 0, (v) => dotLottie.stateMachineSetNumericInput('power', v));
  button(stage, 'fire go (Event)', () => dotLottie.stateMachineFireEvent('go'));
  button(stage, 'restart', () => { dotLottie.stateMachineStop(); start(); });
  codeBlock(stage, JSON.stringify(machine, null, 1));

  if (stage.preview) {
    const steps: [string, () => void][] = [
      ["mode = 'alert'", () => dotLottie.stateMachineSetStringInput('mode', 'alert')],
      ['armed = true, power = 4', () => { dotLottie.stateMachineSetBooleanInput('armed', true); dotLottie.stateMachineSetNumericInput('power', 4); }],
      ["fire 'go'", () => dotLottie.stateMachineFireEvent('go')],
    ];
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      await stage.wait(1400);
      for (const [text, run] of steps) {
        if (stage.disposed) return;
        run();
        label.textContent = text;
        await stage.wait(1400);
      }
      dotLottie.stateMachineStop();
      dotLottie.stateMachineSetStringInput('mode', 'calm');
      dotLottie.stateMachineSetBooleanInput('armed', false);
      start();
    }, 0));
  }
  return stage.dispose;
};

export default mount;
