// Conform to a New Grid: conform resamples an image to a chosen shape and voxel size
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch between the original and its resampled copy.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // Arguments: volume, toRAS, isLinear (false = nearest neighbour), asFloat32, robust min/max,
  // output shape and output voxel size in mm. 6 mm voxels make the resampling easy to see.
  const coarse = await nv.conform(nv.volumes[0]!, true, false, false, false, [32, 38, 32], 6);
  coarse.opacity = 1;
  nv.addVolume(coarse);

  const show = (conformed: boolean): void => {
    nv.setOpacity(1, conformed ? 1 : 0);
    stage.say(conformed ? 'Conformed: 32 x 38 x 32 voxels of 6 mm, nearest neighbour.' : 'Original: 1 mm voxels.');
  };
  let conformed = true;
  stage.toggle('Show conformed copy', { checked: true, onChange: show });
  show(true);

  if (stage.preview) stage.every(1500, () => show((conformed = !conformed)));
  return stage.dispose;
};

export default mount;
