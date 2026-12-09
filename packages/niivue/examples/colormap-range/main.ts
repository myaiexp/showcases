// Colormap Range: min and max inside a colormap fix the intensity window it displays
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the window the colormap is clamped to.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const clamp = (min: number, max: number): void => {
    nv.addColormap('nvg-clamped', { min, max, R: [0, 255, 0], G: [0, 0, 255], B: [0, 0, 0], A: [0, 64, 64], I: [0, 85, 255] });
    nv.setColormap(nv.volumes[0]!.id, 'nvg-clamped');
    stage.say(`min: ${Math.round(min)}, max: ${Math.round(max)}`);
  };
  let low = 40;
  let high = 160;
  stage.slider('Min', { min: 0, max: 200, step: 5, value: low, onInput: (v) => clamp((low = v), Math.max(high, v + 5)) });
  stage.slider('Max', { min: 20, max: 255, step: 5, value: high, onInput: (v) => clamp(Math.min(low, v - 5), (high = v)) });
  clamp(low, high);

  stage.every(1500, (i) => {
    if (stage.preview) clamp(20 + 40 * Math.sin(i * 0.9) + 40, 140 + 60 * Math.cos(i * 0.9));
  });

  return stage.dispose;
};

export default mount;
