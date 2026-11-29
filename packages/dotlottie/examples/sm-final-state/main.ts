// Idle → done(final) on a click; the status line shows the machine stopping itself
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, eventLog, readout } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const machine = {
  initial: 'idle',
  inputs: [{ type: 'Event', name: 'finish' }, { type: 'Event', name: 'back' }],
  interactions: [{ type: 'Click', actions: [{ type: 'Fire', inputName: 'finish' }] }, { type: 'PointerDown', actions: [{ type: 'Fire', inputName: 'back' }] }],
  states: [
    { name: 'idle', type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment: 'idle', transitions: [{ type: 'Transition', toState: 'done', guards: [{ type: 'Event', inputName: 'finish' }] }] },
    // `final` ends the machine; the transition back below can never be taken.
    { name: 'done', type: 'PlaybackState', animation: '', autoplay: true, loop: false, segment: 'done', final: true, transitions: [{ type: 'Transition', toState: 'idle', guards: [{ type: 'Event', inputName: 'back' }] }] },
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Click the orb to finish. After that PointerDown tries to go back, and cannot.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'idle');
  const out = readout(stage);
  const log = eventLog(stage, 5);
  const show = (): void => {
    label.textContent = `${dotLottie.stateMachineGetCurrentState()} · ${dotLottie.stateMachineGetStatus()}`;
    if (out) out.textContent = `status ${dotLottie.stateMachineGetStatus()}   isStateMachineRunning ${dotLottie.isStateMachineRunning}   current ${dotLottie.stateMachineGetCurrentState()}`;
  };
  const boot = (): void => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
    show();
  };
  dotLottie.addEventListener('load', boot);
  dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => { log?.(`entered ${state}`); show(); });
  dotLottie.addEventListener('stateMachineStop', () => { log?.('stateMachineStop'); show(); });
  button(stage, 'finish', () => dotLottie.stateMachineFireEvent('finish'));
  button(stage, 'try back', () => { dotLottie.stateMachineFireEvent('back'); show(); });
  button(stage, 'start again', () => { dotLottie.stateMachineStart(); show(); });

  if (stage.preview) {
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      await stage.wait(1500);
      dotLottie.stateMachineFireEvent('finish');
      await stage.wait(700);
      dotLottie.stateMachineFireEvent('back');
      await stage.wait(1800);
      dotLottie.stateMachineStart();
    }, 0));
  }
  return stage.dispose;
};

export default mount;
