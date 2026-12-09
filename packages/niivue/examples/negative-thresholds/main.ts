// Negative Thresholds: cal_minNeg and cal_maxNeg bound the negative values, colormapNegative colours them
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the |t| threshold; positive and negative sides move together.' });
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

  // The negative range runs from cal_minNeg (strongest) up to cal_maxNeg (the threshold, closest to zero).
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', colormapNegative: 'winter', cal_min: 3, cal_max: 7, cal_minNeg: -7, cal_maxNeg: -3 },
  ]);
  nv.volumes[0]!.colorbarVisible = false;
  nv.scene.crosshairPos = nv.mm2frac([0, -56, 30]);
  nv.drawScene();

  const overlay = nv.volumes[1]!;
  const apply = (t: number): void => {
    overlay.cal_min = t;
    overlay.cal_maxNeg = -t;
    nv.updateGLVolume();
    stage.say(`cal_min = ${t.toFixed(1)}, cal_maxNeg = ${(-t).toFixed(1)}`);
  };
  stage.slider('|t| threshold', { min: 1, max: 6, step: 0.1, value: 3, onInput: apply });
  stage.every(1500, (i) => {
    if (stage.preview) apply(3.5 + 2.5 * Math.sin(i * 0.9));
  });

  return stage.dispose;
};

export default mount;
