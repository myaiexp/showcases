// Load Images: loadImages takes volumes and meshes in one list and sorts them by file extension
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { cortex } from '../../shared/meshes.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate, scroll to zoom.' });
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);

  // The extension of `name` (.nii, .mz3 …) decides how each file is parsed.
  const volume = { url: MNI152, name: 'mni152.nii.gz' };
  const mesh = { ...(await cortex('lh')), rgba255: [255, 170, 80, 255] };
  await nv.loadImages([volume, mesh]);

  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(250, 15);
  stage.spin(nv);

  stage.say('One loadImages call: a .nii.gz volume and a .mz3 mesh, shown together in the 3D render.');
  return stage.dispose;
};

export default mount;
