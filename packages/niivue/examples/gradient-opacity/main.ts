// Gradient Opacity: setGradientOpacity ties render opacity to the local gradient magnitude
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; slide the gradient influence.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(60, 20);
  void nv.setVolumeRenderIllumination(0.4);

  const apply = (amount: number): void => {
    void nv.setGradientOpacity(amount);
    stage.say(`setGradientOpacity(${amount.toFixed(2)})`);
  };
  stage.slider('Gradient opacity', { min: 0, max: 1, step: 0.05, value: 0.6, onInput: apply });
  apply(0.6);
  stage.spin(nv);
  stage.every(1500, (i) => {
    if (stage.preview) apply([0, 0.3, 0.6, 1][i % 4]!);
  });

  return stage.dispose;
};

export default mount;
