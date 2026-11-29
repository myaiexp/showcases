// smiley-slider.lottie: Tweened transitions chosen by one Numeric input
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const MOODS = ['', 'angry', 'sad', 'mourn', 'wink', 'laughing'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Click a face, or drive the same input with the slider. The global state sees rating change and tweens to that mood.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('smiley-slider') }));
  const label = caption(stage, 'rating 0');
  const range = slider(stage, 'rating', 1, 5, 1, 5, (v) => dotLottie.stateMachineSetNumericInput('rating', v), (v) => `${v} ${MOODS[v]}`);

  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoad('interactive_slider');
    dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineNumericInputValueChange', ({ newValue }) => {
    label.textContent = `rating ${newValue} ${MOODS[newValue] ?? ''}`;
    if (range) range.value = String(newValue);
  });
  dotLottie.addEventListener('stateMachineTransition', ({ fromState, toState }) => {
    label.textContent += ` · ${fromState} → ${toState}`;
  });

  if (stage.preview) {
    let n = 0;
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      dotLottie.stateMachineSetNumericInput('rating', [1, 3, 5, 2, 4][n++ % 5]!);
      await stage.wait(1700);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
