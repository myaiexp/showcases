// Your First Viewer: new Niivue, attachToCanvas and loadVolumes, the calls every page starts with
import { Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a slice to move the crosshair; drag to change contrast.' });

  // One Niivue instance draws into one canvas.
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);

  // loadVolumes takes a list of image descriptions; the first one is the background.
  await nv.loadVolumes([{ url: MNI152 }]);

  stage.say('The MNI152 brain template in the default multiplanar view: axial, coronal, sagittal and a 3D render.');
  return stage.dispose;
};

export default mount;
