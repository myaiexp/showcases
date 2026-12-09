// Mesh X-Ray: the meshXRay option makes a surface see-through 
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; slide X-ray from solid to see-through.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER, meshXRay: 0.5 }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [255, 190, 150, 255] },
    { ...(await cortex('rh')), rgba255: [150, 190, 255, 255] },
  ]);
  nv.setRenderAzimuthElevation(110, 20);

  const xray = (v: number): void => {
    nv.opts.meshXRay = v;
    nv.drawScene();
  };
  stage.slider('X-ray', { min: 0, max: 1, step: 0.05, value: 0.5, onInput: xray });

  if (stage.preview) {
    stage.spin(nv, 15);
    stage.every(200, (i) => xray(0.5 + 0.45 * Math.sin(i / 8)));
  }

  stage.say('With meshXRay above 0 the hemispheres turn glassy: the folds on the far side show through the near side.');
  return stage.dispose;
};

export default mount;
