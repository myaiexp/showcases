// Five moods on one face: a numeric input picks the state, tweened transitions morph between
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { dotLottieFile } from '../../shared/assets.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, width: 680, hint: 'Press a face, or drag the slider: both set the machine’s numeric input `rating`.' });
  const data = await dotLottieFile('smiley-slider');

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data }));
  const label = caption(stage);

  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoad('interactive_slider');
    dotLottie.stateMachineStart();
    codeBlock(stage, dotLottie.stateMachineGet('interactive_slider') ?? '');
  });
  // The machine's own PointerDown interactions (one per face layer) and the page's slider write
  // the same input; a GlobalState then makes a 0.5 s eased "Tweened" transition to that mood.
  const input = slider(stage, 'rating', 1, 5, 1, 5, (v) => dotLottie.stateMachineSetNumericInput('rating', v));
  dotLottie.addEventListener('stateMachineNumericInputValueChange', ({ newValue }) => {
    if (input) input.value = String(newValue);
  });
  dotLottie.addEventListener('stateMachineTransition', ({ fromState, toState }) => {
    label.textContent = `${fromState || '·'} → ${toState}`;
  });

  if (stage.preview) {
    // Press the faces left to right and back, the way a finger would slide over them.
    const ghost = stage.ghost(dotLottie);
    const faces = [0.17, 0.33, 0.5, 0.67, 0.83];
    const order = [0, 1, 2, 3, 4, 3, 2, 1];
    let n = 0;
    dotLottie.addEventListener('load', () => {
      stage.repeat(() => ghost.press([faces[order[n++ % order.length]!]!, 0.42], 150, 450), 900);
    });
  }
  return stage.dispose;
};

export default mount;
