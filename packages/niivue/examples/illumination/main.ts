// Volume Render Illumination: setVolumeRenderIllumination sets how strongly the matcap lights the render
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; slide the amount of lighting.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(110, 15);

  const apply = (amount: number): void => {
    void nv.setVolumeRenderIllumination(amount);
    stage.say(`setVolumeRenderIllumination(${amount.toFixed(2)})`);
  };
  stage.slider('Illumination', { min: 0, max: 1, step: 0.05, value: 0.6, onInput: apply });
  apply(0.6);
  stage.spin(nv);
  stage.every(1500, (i) => {
    if (stage.preview) apply([0, 0.4, 0.8, 1][i % 4]!);
  });

  return stage.dispose;
};

export default mount;
