// shapes-sm.lottie: layer-scoped hover and click, a String input and a guarded tweened transition
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { button, caption, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// Where the three shapes sit, as fractions of the animation (the ghost's coordinates).
const SPOTS = { triangle: [0.21, 0.5], star: [0.5, 0.5], rect: [0.78, 0.5] } as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, width: 380, hint: 'Select the star shape. Hover and click the shapes; the machine tells right from wrong.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('shapes-sm') }));
  const label = caption(stage, 'waiting');
  const out = readout(stage);

  const show = (): void => {
    const state = dotLottie.stateMachineGetCurrentState();
    label.textContent = `${state} · answer '${dotLottie.stateMachineGetStringInput('answer') ?? ''}'`;
    if (out) out.textContent = `inputs: ${dotLottie.stateMachineGetInputs().filter((_, i) => i % 2 === 0).join(', ')}`;
  };
  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoad('StateMachine1');
    dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineStateEntered', show);
  dotLottie.addEventListener('stateMachineStringInputValueChange', show);
  button(stage, 'restart machine', () => {
    dotLottie.stateMachineStop();
    dotLottie.stateMachineStart();
    show();
  });

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    const picks = ['triangle', 'star', 'rect', 'star'] as const;
    let n = 0;
    stage.repeat(async () => {
      const pick = picks[n++ % picks.length]!;
      await ghost.move(SPOTS[pick], 500);
      await stage.wait(300);
      await ghost.click(SPOTS[pick], 100);
      await stage.wait(1500);
      dotLottie.stateMachineStop();
      dotLottie.stateMachineStart();
      await ghost.leave(300);
    }, 300);
  }
  return stage.dispose;
};

export default mount;
