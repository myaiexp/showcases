// The same machine twice, differing only in the transition `type`, timed from exit to entry
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, codeBlock } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const machine = (type: string) => {
  const to = (toState: string) => [{ type, toState, duration: 0.8, easing: [0.4, 0, 0.2, 1], guards: [{ type: 'Event', inputName: 'flip' }] }];
  const play = (name: string, segment: string, toState: string) => ({ name, type: 'PlaybackState', animation: '', autoplay: true, loop: true, segment, transitions: to(toState) });
  return { initial: 'idle', inputs: [{ type: 'Event', name: 'flip' }], states: [play('idle', 'idle', 'hover'), play('hover', 'hover', 'idle')] };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { canvases: 2, height: 280, hint: 'Both fire "flip" together with duration 0.8 s. The orb eases across on the left; on the right it snaps.' });
  const label = caption(stage, 'Tweened  |  Transition + duration');
  const types = ['Tweened', 'Transition'];
  const timings = ['', ''];
  const players = types.map((type, i) => {
    const dotLottie = stage.own(new DotLottie({ canvas: stage.canvases[i]!, data: statesScene(), autoplay: false }));
    let exitAt = 0;
    let asked = false; // only time changes the page asked for, not the machine's first entry
    dotLottie.addEventListener('load', () => {
      dotLottie.stateMachineLoadData(JSON.stringify(machine(type)));
      dotLottie.stateMachineStart();
    });
    dotLottie.addEventListener('stateMachineStateExit', () => { if (asked) exitAt = performance.now(); });
    dotLottie.addEventListener('stateMachineInputFired', () => { asked = true; });
    dotLottie.addEventListener('stateMachineStateEntered', ({ state }) => {
      if (exitAt) {
        const ms = Math.round(performance.now() - exitAt);
        timings[i] = `${type}: ${state} after ${ms} ms`;
        label.textContent = timings.join('   |   ');
      }
    });
    return dotLottie;
  });
  const flip = (): void => players.forEach((p) => p.stateMachineFireEvent('flip'));
  button(stage, 'fire flip', flip);
  codeBlock(stage, JSON.stringify(machine('Tweened').states[0]!.transitions, null, 1));
  if (stage.preview) players[1]!.addEventListener('load', () => stage.every(1800, flip));
  return stage.dispose;
};

export default mount;
