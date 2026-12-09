// CT Cutaway: a cutaway clip plane opens a CT skull render
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ctHead } from '../../shared/phantoms.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; slide the cut deeper.' });
  const nv = stage.own(new Niivue({ ...stage.options, isClipPlanesCutaway: true }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...(await ctHead()), colormap: 'ct_bones' }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(40, 20);
  void nv.setVolumeRenderIllumination(0.5);

  const cut = (depth: number): void => {
    nv.setClipPlanes([
      [depth, 0, 0],
      [depth, 90, 0],
    ]);
    stage.say(`setClipPlanes: two planes at depth ${depth.toFixed(2)}`);
  };
  stage.slider('Depth', { min: -0.3, max: 0.8, step: 0.05, value: 0.2, onInput: cut });
  cut(0.2);
  stage.spin(nv);
  stage.every(700, (i) => {
    if (stage.preview) cut(0.25 + 0.2 * Math.sin(i * 0.5));
  });

  return stage.dispose;
};

export default mount;
