// setCanvas(): the same player, a different canvas
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, canvases: 2, hint: 'Two canvases, one player.' });
  const [left, right] = stage.canvases as [HTMLCanvasElement, HTMLCanvasElement];
  for (const c of stage.canvases) c.style.outline = '1px dashed #2f3745';
  const data = await lottieJson('open-envelope');
  const dotLottie = stage.own(new DotLottie({ canvas: left, data, loop: true, autoplay: true }));
  const label = caption(stage, 'left canvas');

  const moveTo = (target: HTMLCanvasElement): void => {
    if (dotLottie.canvas === target) return;
    // Clear what the old canvas still shows, then hand the player the new one.
    const old = dotLottie.canvas as HTMLCanvasElement;
    old.getContext('2d')?.clearRect(0, 0, old.width, old.height);
    dotLottie.setCanvas(target);
    dotLottie.resize();
    label.textContent = target === left ? 'left canvas' : 'right canvas';
  };
  button(stage, 'Left', () => moveTo(left));
  button(stage, 'Right', () => moveTo(right));

  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(2200);
      if (dotLottie.isLoaded) moveTo(dotLottie.canvas === left ? right : left);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
