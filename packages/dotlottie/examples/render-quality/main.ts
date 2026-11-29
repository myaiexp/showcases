// renderConfig.quality: a percentage of the full render resolution
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('celebrate');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true, renderConfig: { quality: 100 } }));
  const label = caption(stage, 'quality 100');

  const apply = (quality: number): void => {
    dotLottie.setRenderConfig({ ...dotLottie.renderConfig, quality });
    label.textContent = `quality ${quality} · canvas ${stage.canvas.width}×${stage.canvas.height}px`;
  };
  slider(stage, 'quality', 5, 100, 5, 100, apply);

  if (stage.preview) {
    const qs = [100, 40, 15, 70];
    let n = 0;
    stage.repeat(async () => {
      apply(qs[n++ % qs.length]!);
      await stage.wait(1800);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
