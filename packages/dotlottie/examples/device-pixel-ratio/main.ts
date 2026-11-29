// renderConfig.devicePixelRatio: canvas pixels per CSS pixel
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, readout, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('dragon');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true, renderConfig: { devicePixelRatio: 1 } }));
  const out = readout(stage);
  const label = caption(stage, '');

  const apply = (ratio: number): void => {
    dotLottie.setRenderConfig({ ...dotLottie.renderConfig, devicePixelRatio: ratio });
    dotLottie.resize(); // re-reads the canvas size with the new ratio
    const { width, height } = stage.canvas;
    label.textContent = `devicePixelRatio ${ratio} → ${width}×${height}px`;
    if (out) out.textContent = `canvas.width × height = ${width} × ${height}   (CSS box ${stage.canvas.clientWidth} × ${stage.canvas.clientHeight})`;
  };
  slider(stage, 'devicePixelRatio', 0.1, 3, 0.1, 1, apply, (v) => v.toFixed(1));
  dotLottie.addEventListener('load', () => apply(dotLottie.renderConfig.devicePixelRatio ?? 1));

  if (stage.preview) {
    const ratios = [0.15, 0.4, 1, 2];
    let n = 0;
    stage.repeat(async () => {
      apply(ratios[n++ % ratios.length]!);
      await stage.wait(1800);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
