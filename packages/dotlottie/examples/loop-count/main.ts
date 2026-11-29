// setLoop(), setLoopCount(), the loop and complete events
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, checkbox, eventLog, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const data = await lottieJson('hourglass');
  const log = eventLog(stage, 6);
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, loopCount: 3, autoplay: true, speed: 4 }));
  const label = caption(stage, 'loop true · loopCount 3');

  const refresh = (): void => {
    label.textContent = `loop ${dotLottie.loop} · loopCount ${dotLottie.loopCount}`;
  };
  dotLottie.addEventListener('loop', ({ loopCount }) => {
    log?.(`loop  (loopCount ${loopCount})`);
    label.textContent = `loop event ${loopCount}`;
  });
  dotLottie.addEventListener('complete', () => {
    log?.('complete');
    label.textContent = 'complete';
    // A card replays on its own once the loops run out.
    if (stage.preview) stage.after(900, () => (dotLottie.stop(), dotLottie.play()));
  });

  checkbox(stage, 'loop', true, (v) => {
    dotLottie.setLoop(v);
    refresh();
  });
  slider(stage, 'loopCount', 0, 6, 1, 3, (n) => {
    dotLottie.setLoopCount(n);
    refresh();
  }, (n) => (n === 0 ? '0 (forever)' : String(n)));
  button(stage, 'Play again', () => {
    dotLottie.stop();
    dotLottie.play();
  });

  return stage.dispose;
};

export default mount;
