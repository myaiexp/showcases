// Azimuth and Elevation: setRenderAzimuthElevation aims the 3D camera
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Use the sliders, or drag the render: nv.scene keeps the current angles.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  void nv.setVolumeRenderIllumination(0.5);

  const aim = (azimuth: number, elevation: number): void => {
    nv.setRenderAzimuthElevation(azimuth, elevation);
    stage.say(`setRenderAzimuthElevation(${azimuth.toFixed(0)}, ${elevation.toFixed(0)})`);
  };
  aim(110, 15);
  stage.slider('Azimuth', { min: 0, max: 360, step: 5, value: 110, onInput: (v) => aim(v, nv.scene.renderElevation) });
  stage.slider('Elevation', { min: -90, max: 90, step: 5, value: 15, onInput: (v) => aim(nv.scene.renderAzimuth, v) });

  // Cards sweep the elevation while turning.
  stage.every(500, (i) => {
    if (stage.preview) aim(110 + i * 18, 15 + 40 * Math.sin(i * 0.3));
  });

  return stage.dispose;
};

export default mount;
