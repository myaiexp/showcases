// Overlay Blend in the Render: opts.renderOverlayBlend controls how much overlay shows in 3D
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; slide the overlay blend.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(120, 15);

  const apply = (blend: number): void => {
    nv.opts.renderOverlayBlend = blend;
    nv.updateGLVolume();
    stage.say(`renderOverlayBlend = ${blend.toFixed(2)}`);
  };
  stage.slider('Overlay blend', { min: 0, max: 1, step: 0.05, value: 1, onInput: apply });
  stage.spin(nv);
  stage.every(1500, (i) => {
    if (stage.preview) apply([1, 0.5, 0][i % 3]!);
  });

  return stage.dispose;
};

export default mount;
