// addEventListener() for the playback events, written to a log
import { DotLottie, type EventType } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, eventLog } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const EVENTS: EventType[] = ['ready', 'load', 'play', 'pause', 'stop', 'complete', 'loop', 'freeze', 'unfreeze'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const data = await lottieJson('hourglass');
  const log = eventLog(stage, 10);
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: stage.preview, autoplay: true, speed: 2 }));
  const label = caption(stage, '');

  let n = 0;
  for (const type of EVENTS) {
    dotLottie.addEventListener(type, (event) => {
      // The event object is { type, ...payload }; loop adds loopCount.
      const extra = 'loopCount' in event ? ` loopCount ${event.loopCount}` : '';
      log?.(`#${++n} ${type}${extra}`);
      label.textContent = `${type}${extra}`;
    });
  }
  button(stage, 'play()', () => dotLottie.play());
  button(stage, 'pause()', () => dotLottie.pause());
  button(stage, 'stop()', () => dotLottie.stop());
  button(stage, 'freeze()', () => dotLottie.freeze());
  button(stage, 'unfreeze()', () => dotLottie.unfreeze());
  button(stage, 'loop on', () => dotLottie.setLoop(true));

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(1500);
      dotLottie.pause();
      await stage.wait(900);
      dotLottie.play();
      await stage.wait(1500);
      dotLottie.stop();
      await stage.wait(900);
      dotLottie.play();
    }, 0);
  }
  return stage.dispose;
};

export default mount;
