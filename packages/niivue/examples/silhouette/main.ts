// Silhouette and Gradient Edges: setGradientOpacity gives the render shader gradient-driven opacity
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the silhouette strength to make only the rims visible.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(60, 15);
  void nv.setVolumeRenderIllumination(0.6);

  const apply = (gradient: number, silhouette: number): void => {
    void nv.setGradientOpacity(gradient, silhouette);
    stage.say(`setGradientOpacity(${gradient.toFixed(2)}, ${silhouette.toFixed(2)})`);
  };
  let gradient = 0.5;
  let silhouette = 0.5;
  stage.slider('Gradient opacity', { min: 0, max: 1, step: 0.05, value: gradient, onInput: (v) => apply((gradient = v), silhouette) });
  stage.slider('Silhouette', { min: 0, max: 1, step: 0.05, value: silhouette, onInput: (v) => apply(gradient, (silhouette = v)) });
  apply(gradient, silhouette);

  stage.spin(nv);
  stage.every(1500, (i) => {
    if (stage.preview) apply(0.15, [0, 0.5, 0.9][i % 3]!);
  });

  return stage.dispose;
};

export default mount;
