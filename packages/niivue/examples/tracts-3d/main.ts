// Streamlines in 3D: loadMeshes reads a tractography file, and colours each streamline by its direction
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tracts } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate, scroll to zoom.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // The file is a .tck: the extension picks the reader, and the result is a mesh of type "fiber".
  await nv.loadMeshes([{ ...(await tracts()) }]);
  nv.setRenderAzimuthElevation(30, 25);
  stage.spin(nv, 24);

  stage.say('About 800 streamlines in three bundles; colour comes from each segment’s direction.');
  return stage.dispose;
};

export default mount;
