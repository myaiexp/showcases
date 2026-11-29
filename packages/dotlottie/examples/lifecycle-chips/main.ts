// Chips that flash when their event fires
import { DotLottie, type EventType } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const TYPES: EventType[] = ['ready', 'load', 'play', 'pause', 'stop', 'complete'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Press the buttons and watch which events follow.' });
  const data = await lottieJson('ripple-loading');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: false, autoplay: true, speed: 2 }));

  // A row of chips over the canvas.
  const row = document.createElement('div');
  row.style.cssText = `position:absolute;top:6px;left:6px;right:6px;display:flex;flex-wrap:wrap;gap:4px;z-index:1;pointer-events:none`;
  stage.frame.append(row);
  for (const type of TYPES) {
    const chip = document.createElement('span');
    chip.textContent = type;
    chip.style.cssText = 'font:11px ui-monospace,monospace;padding:2px 7px;border-radius:10px;background:#252b36;color:#8b93a3;transition:background .15s,color .15s';
    row.append(chip);
    dotLottie.addEventListener(type, () => {
      chip.style.background = '#5eead4';
      chip.style.color = '#0b1014';
      stage.after(450, () => {
        chip.style.background = '#252b36';
        chip.style.color = '#8b93a3';
      });
    });
  }
  button(stage, 'play()', () => dotLottie.play());
  button(stage, 'pause()', () => dotLottie.pause());
  button(stage, 'stop()', () => dotLottie.stop());

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(1000);
      dotLottie.pause();
      await stage.wait(900);
      dotLottie.play();
      await stage.wait(3200);
      dotLottie.stop();
      await stage.wait(900);
      dotLottie.play();
    }, 0);
  }
  return stage.dispose;
};

export default mount;
