// setViewport(): zoom and pan by drawing into a bigger, shifted rectangle
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, width: 420 });
  const data = await lottieJson('hamster');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, '');
  const view = { zoom: 1, px: 0.5, py: 0.5 };

  const apply = (): void => {
    const { width: cw, height: ch } = stage.canvas; // the viewport is in canvas pixels
    const w = cw * view.zoom;
    const h = ch * view.zoom;
    // px/py pick which part of the zoomed picture sits under the canvas
    const x = -(w - cw) * view.px;
    const y = -(h - ch) * view.py;
    const ok = dotLottie.setViewport(x, y, w, h);
    label.textContent = `setViewport(${x.toFixed(0)}, ${y.toFixed(0)}, ${w.toFixed(0)}, ${h.toFixed(0)}) ${ok}`;
  };
  slider(stage, 'zoom', 1, 4, 0.1, 1, (v) => ((view.zoom = v), apply()), (v) => `${v.toFixed(1)}×`);
  slider(stage, 'pan x', 0, 1, 0.05, 0.5, (v) => ((view.px = v), apply()), (v) => v.toFixed(2));
  slider(stage, 'pan y', 0, 1, 0.05, 0.5, (v) => ((view.py = v), apply()), (v) => v.toFixed(2));
  dotLottie.addEventListener('load', apply);

  if (stage.preview) {
    let t = 0;
    stage.every(50, () => {
      if (!dotLottie.isLoaded) return;
      t += 0.04;
      view.zoom = 2.2 + Math.sin(t) * 1.2;
      view.px = 0.5 + Math.cos(t * 0.7) * 0.4;
      view.py = 0.5 + Math.sin(t * 0.9) * 0.4;
      apply();
    });
  }
  return stage.dispose;
};

export default mount;
