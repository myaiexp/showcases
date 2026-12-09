// A Label Atlas: setColormapLabel turns region numbers into colours and names
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { lobeAtlas } from '../../shared/volumes.ts';
import { LOBE_COLORMAP } from './lobe-colors.ts';

// locationChange carries more than its typings say: the status line and one entry per volume.
type Location = { string: string; values: { value: number }[] };

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a region: the status line names it.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.MULTIPLANAR, multiplanarForceRender: true }));
  await nv.attachToCanvas(stage.canvas);

  // The atlas file holds the numbers 0 to 12; it is drawn over the MNI152 scan.
  await nv.loadVolumes([{ url: MNI152 }, { ...(await lobeAtlas()), opacity: 0.6 }]);

  // Replace the continuous colormap of the atlas (volume 1) with a discrete, named one.
  nv.volumes[1]!.setColormapLabel(LOBE_COLORMAP);
  nv.updateGLVolume();

  nv.addEventListener('locationChange', (e) => stage.say((e.detail as Location).string), { signal: stage.signal });
  if (stage.preview) {
    nv.setSliceType(SLICE_TYPE.AXIAL);
    nv.setOpacity(1, 0.6);
  }

  stage.say('Click a slice to read the region name under the crosshair.');
  return stage.dispose;
};

export default mount;
