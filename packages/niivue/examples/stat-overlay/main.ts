// Statistical Overlay Thresholds: cal_min and cal_max of an overlay decide which voxels show
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise the threshold to keep only the strongest activations.' });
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
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);
  nv.volumes[0]!.colorbarVisible = false;
  nv.scene.crosshairPos = nv.mm2frac([-38, -22, 58]);
  nv.drawScene();

  const overlay = nv.volumes[1]!;
  const apply = (min: number, max: number): void => {
    overlay.cal_min = min;
    overlay.cal_max = max;
    // Per-volume properties are not watched: ask for the redraw.
    nv.updateGLVolume();
    stage.say(`cal_min = ${min.toFixed(1)}, cal_max = ${max.toFixed(1)}`);
  };
  let min = 3;
  let max = 7;
  stage.slider('cal_min', { min: 0.5, max: 6.5, step: 0.1, value: min, onInput: (v) => apply((min = v), Math.max(max, v + 0.5)) });
  stage.slider('cal_max', { min: 1, max: 9, step: 0.1, value: max, onInput: (v) => apply(Math.min(min, v - 0.5), (max = v)) });
  apply(min, max);

  stage.every(1500, (i) => {
    if (stage.preview) apply(2 + 3 * (0.5 + 0.5 * Math.sin(i * 0.9)), 8);
  });

  return stage.dispose;
};

export default mount;
