// One listener per state-machine event type, all writing to a timestamped log
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, eventLog } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Click the stars and watch the order things happen in.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('star-rating') }));
  const label = caption(stage, 'trace');
  const log = eventLog(stage, 14);
  const t0 = performance.now();
  const note = (line: string): void => {
    log?.(`${String(Math.round(performance.now() - t0)).padStart(6)} ms  ${line}`);
    label.textContent = line;
  };

  dotLottie.addEventListener('load', () => {
    dotLottie.stateMachineLoad(dotLottie.manifest?.stateMachines?.[0]?.id ?? 'star-rating');
    dotLottie.stateMachineStart();
  });
  dotLottie.addEventListener('stateMachineStart', () => note('start'));
  dotLottie.addEventListener('stateMachineStop', () => note('stop'));
  dotLottie.addEventListener('stateMachineTransition', (e) => note(`transition ${e.fromState || '(none)'} → ${e.toState}`));
  dotLottie.addEventListener('stateMachineStateExit', (e) => note(`exit ${e.state || '(none)'}`));
  dotLottie.addEventListener('stateMachineStateEntered', (e) => note(`entered ${e.state}`));
  dotLottie.addEventListener('stateMachineNumericInputValueChange', (e) => note(`${e.inputName}: ${e.oldValue} → ${e.newValue}`));
  dotLottie.addEventListener('stateMachineInputFired', (e) => note(`fired ${e.inputName}`));
  dotLottie.addEventListener('stateMachineCustomEvent', (e) => note(`custom ${e.eventName}`));
  dotLottie.addEventListener('stateMachineError', (e) => note(`error ${String(e.error)}`));

  if (stage.preview) {
    const ghost = stage.ghost(dotLottie);
    const stars = [0.2, 0.35, 0.5, 0.65, 0.8];
    let n = 3;
    stage.repeat(async () => {
      await ghost.click([stars[n++ % 5]!, 0.5], 500);
    }, 1300);
  }
  return stage.dispose;
};

export default mount;
