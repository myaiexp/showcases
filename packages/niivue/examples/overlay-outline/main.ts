// Overlay Outline: overlayOutlineWidth outlines thresholded clusters
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Widen the outline of each cluster.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);
  nv.scene.crosshairPos = nv.mm2frac([-38, -22, 58]);
  nv.drawScene();

  const apply = (width: number): void => {
    nv.overlayOutlineWidth = width;
    nv.updateGLVolume();
    stage.say(`overlayOutlineWidth = ${width.toFixed(2)}`);
  };
  stage.slider('Outline width', { min: 0, max: 1, step: 0.05, value: 0.25, onInput: apply });
  apply(0.25);
  stage.every(1500, (i) => {
    if (stage.preview) apply(i % 8 < 4 ? 0 : 0.5);
  });

  return stage.dispose;
};

export default mount;
