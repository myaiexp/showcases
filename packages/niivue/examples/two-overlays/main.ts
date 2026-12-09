// Two Statistical Overlays: two contrasts, each with its own colormap, threshold and opacity
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap, statMap2 } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Fade each contrast separately.' });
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
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', colormapNegative: 'winter', cal_min: 3, cal_max: 6 },
    { ...(await statMap2()), colormap: 'copper', cal_min: 2.5, cal_max: 5, opacity: 0.7 },
  ]);
  nv.volumes[0]!.colorbarVisible = false;
  nv.scene.crosshairPos = nv.mm2frac([-44, -22, 40]);
  nv.drawScene();

  stage.slider('Contrast 1', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => nv.setOpacity(1, v) });
  stage.slider('Contrast 2', { min: 0, max: 1, step: 0.05, value: 0.7, onInput: (v) => nv.setOpacity(2, v) });
  stage.every(1500, (i) => {
    if (!stage.preview) return;
    nv.setOpacity(1, 0.5 + 0.5 * Math.sin(i * 0.9));
    nv.setOpacity(2, 0.5 - 0.5 * Math.sin(i * 0.9));
  });

  stage.say('Contrast 1 in warm and winter, contrast 2 in copper, stacked on the brain.');
  return stage.dispose;
};

export default mount;
