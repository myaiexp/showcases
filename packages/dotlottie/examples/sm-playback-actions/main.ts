// Jump actions: SetProgress (a percentage), SetFrame (a number) and SetFrame from the `$target` input
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, readout, slider } from '../../shared/controls.ts';
import { statesScene } from '../../shared/machine-scenes.ts';
import { createStage } from '../../shared/stage.ts';

const machine = {
  initial: 'hold',
  inputs: [{ type: 'Numeric', name: 'target', value: 60 }],
  interactions: [
    { type: 'Click', actions: [{ type: 'SetFrame', value: 30 }] },
    // SetProgress counts in percent in 0.83.2 (the docs say 0 to 1): 50 is half way.
    { type: 'PointerDown', actions: [{ type: 'SetProgress', value: 50 }] },
    { type: 'PointerUp', actions: [{ type: 'SetFrame', value: '$target' }] },
  ],
  // autoplay is off: only the actions move the playhead.
  states: [{ name: 'hold', type: 'PlaybackState', animation: '', autoplay: false, loop: false, transitions: [] }],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Each button posts one pointer event; the machine answers with a jump. The orb changes look at each marker (every 60 frames).' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: statesScene(), autoplay: false }));
  const label = caption(stage, 'frame 0');
  const out = readout(stage);
  const show = (what: string): void => {
    // The jump lands on the next render, so read the frame a moment later.
    stage.after(60, () => {
      label.textContent = `${what} → frame ${Math.round(dotLottie.currentFrame)} of ${dotLottie.totalFrames}`;
      if (out) out.textContent = label.textContent;
    });
  };
  const post = {
    'Click → SetFrame 30': () => dotLottie.stateMachinePostClickEvent(10, 10),
    'PointerDown → SetProgress 50': () => dotLottie.stateMachinePostPointerDownEvent(10, 10),
    'PointerUp → SetFrame $target': () => dotLottie.stateMachinePostPointerUpEvent(10, 10),
  };
  for (const [name, fn] of Object.entries(post)) button(stage, name, () => { fn(); show(name); });
  slider(stage, '$target', 0, 239, 1, 60, (v) => dotLottie.stateMachineSetNumericInput('target', v));

  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoadData(JSON.stringify(machine));
    dotLottie.stateMachineStart();
  });
  if (stage.preview) {
    let n = 0;
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      dotLottie.stateMachineSetNumericInput('target', [200, 100, 20][n % 3]!);
      const [name, fn] = Object.entries(post)[n++ % 3]!;
      fn();
      show(name);
      await stage.wait(1400);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
