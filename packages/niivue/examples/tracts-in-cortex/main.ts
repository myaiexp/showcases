// Tracts Inside the Cortex: streamlines and translucent surfaces in one scene
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex, tracts } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; slide the cortex opacity.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // One loadMeshes call with all three files: the surfaces first, then the tracts.
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [220, 200, 190, 255], opacity: 0.25 },
    { ...(await cortex('rh')), rgba255: [220, 200, 190, 255], opacity: 0.25 },
    { ...(await tracts()) },
  ]);
  nv.setRenderAzimuthElevation(50, 20);

  const opacity = (v: number): void => {
    nv.setMeshProperty(0, 'opacity', v);
    nv.setMeshProperty(1, 'opacity', v);
  };
  stage.slider('Cortex opacity', { min: 0.05, max: 1, step: 0.05, value: 0.25, onInput: opacity });
  stage.spin(nv, 20);

  stage.say('Hemisphere surfaces at 25% opacity with the three tract bundles running inside.');
  return stage.dispose;
};

export default mount;
