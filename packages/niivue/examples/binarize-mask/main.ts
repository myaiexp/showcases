// Binarize Into a Mask: cloneVolume copies an image, binarize turns every non-zero voxel into 1
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { lobeAtlas, tissueClasses } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The atlas holds numbers 0 to 12; its binary copy holds only 0 and 1.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  // A 2 mm anatomy-like image keeps this example light: three images are on screen at once.
  await nv.loadVolumes([{ ...(await tissueClasses()), colormap: 'gray' }, { ...(await lobeAtlas()), colormap: 'viridis', opacity: 0.6 }]);

  // Copy volume 1 (the atlas), then flatten the copy to 0 / 1 and show it as a red overlay.
  const mask = nv.cloneVolume(1);
  nv.binarize(mask);
  mask.colormap = 'red';
  mask.opacity = 0.5;
  nv.addVolume(mask);

  // Volume 1 is the atlas, volume 2 the mask: toggle between them.
  let showMask = true;
  const swap = (on: boolean): void => {
    showMask = on;
    nv.setOpacity(1, on ? 0 : 0.6);
    nv.setOpacity(2, on ? 0.5 : 0);
    stage.say(on ? 'Binary mask: every labelled voxel is 1.' : 'Atlas: voxels hold region numbers.');
  };
  stage.toggle('Show binary mask', { checked: true, onChange: swap });
  swap(true);

  if (stage.preview) stage.every(1500, () => swap(!showMask));
  return stage.dispose;
};

export default mount;
