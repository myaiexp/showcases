// Time Course at the Crosshair: nv.graph plots the crosshair voxel across the frames of a 4D image
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { fmriRun } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click in the visual cortex (back of the brain) and elsewhere: the curve follows.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.MULTIPLANAR, multiplanarForceRender: false }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...(await fmriRun()), colormap: 'gray' }]);

  // The graph takes the free tile of the multiplanar layout and is drawn on top of the scene.
  nv.graph.opacity = 1;
  nv.graph.autoSizeMultiplanar = true;
  nv.graph.normalizeValues = false;
  nv.scene.crosshairPos = nv.mm2frac([13, -90, 3]);
  nv.drawScene();

  const vol = nv.volumes[0]!;
  if (stage.preview) {
    stage.every(120, (i) => nv.setFrame4D(vol.id, i % (vol.nFrame4D ?? 1)));
  }
  stage.toggle('Normalise', { checked: false, onChange: (on) => ((nv.graph.normalizeValues = on), nv.drawScene()) });

  stage.say('The signal rises and falls with the stimulus blocks at this voxel.');
  return stage.dispose;
};

export default mount;
