// Clip Plane: setClipPlane([depth, azimuth, elevation]) cuts the volume render open
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag in the render to rotate; the sliders move the clip plane.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(130, 15);

  const plane = { depth: 0.3, azimuth: 0, elevation: 0 };
  const apply = (): void => {
    nv.setClipPlane([plane.depth, plane.azimuth, plane.elevation]);
    stage.say(`setClipPlane([${plane.depth.toFixed(2)}, ${plane.azimuth}, ${plane.elevation}])`);
  };
  stage.slider('Depth', { min: -0.8, max: 1.8, step: 0.05, value: plane.depth, onInput: (v) => { plane.depth = v; apply(); } });
  stage.slider('Azimuth', { min: -180, max: 180, step: 5, value: plane.azimuth, onInput: (v) => { plane.azimuth = v; apply(); } });
  stage.slider('Elevation', { min: -90, max: 90, step: 5, value: plane.elevation, onInput: (v) => { plane.elevation = v; apply(); } });
  apply();

  // Cards sweep the plane through the head.
  stage.every(700, (i) => {
    if (!stage.preview) return;
    plane.depth = 0.5 * Math.sin(i / 5);
    plane.azimuth = 90;
    apply();
  });

  return stage.dispose;
};

export default mount;
