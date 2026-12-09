// Shepp-Logan Phantom Render: nested ellipsoids in a volume render, opened by a clip plane
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sheppLogan } from '../../shared/phantoms.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; scroll moves the clip plane.' });
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...(await sheppLogan()), colormap: 'inferno' }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(40, 15);
  void nv.setVolumeRenderIllumination(0.4);

  const clip = (depth: number): void => {
    nv.setClipPlane([depth, 90, 0]);
    stage.say(`setClipPlane([${depth.toFixed(2)}, 90, 0])`);
  };
  stage.slider('Clip depth', { min: -0.8, max: 1.8, step: 0.05, value: 0.1, onInput: clip });
  clip(0.1);
  stage.spin(nv);
  stage.every(700, (i) => {
    if (stage.preview) clip(0.5 * Math.sin(i * 0.5));
  });

  return stage.dispose;
};

export default mount;
