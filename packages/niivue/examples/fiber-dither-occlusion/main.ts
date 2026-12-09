// Fiber Shading: fiberDither and fiberOcclusion change how tubes are coloured and shaded
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tracts } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both properties apply to the tubes, so the radius starts above 0.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([{ ...(await tracts()) }]);
  nv.setMeshProperty(0, 'fiberSides', 4);
  nv.setMeshProperty(0, 'fiberRadius', 0.8);
  nv.setRenderAzimuthElevation(30, 25);

  stage.slider('Dither', { min: 0, max: 1, step: 0.05, value: 0.1, onInput: (v) => nv.setMeshProperty(0, 'fiberDither', v) });
  stage.slider('Occlusion', { min: 0, max: 1, step: 0.05, value: 0, onInput: (v) => nv.setMeshProperty(0, 'fiberOcclusion', v) });

  if (stage.preview) {
    stage.spin(nv, 20);
    stage.every(4000, (i) => {
      nv.setMeshProperty(0, 'fiberOcclusion', i % 2 === 0 ? 0 : 0.8);
      nv.setMeshProperty(0, 'fiberDither', i % 2 === 0 ? 0.1 : 0.5);
    });
  }

  stage.say('Occlusion darkens crevices between tubes; dither speckles the colour between streamlines.');
  return stage.dispose;
};

export default mount;
