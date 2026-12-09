// Multiplanar View: setSliceType(SLICE_TYPE.MULTIPLANAR) shows three slice orientations at once
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click in a tile; the other tiles follow the crosshair.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  nv.setSliceType(SLICE_TYPE.MULTIPLANAR);

  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(i % 40 < 20 ? 1 : -1, i % 60 < 30 ? 1 : -1, i % 50 < 25 ? 1 : -1);
  });

  stage.say('Multiplanar view: SLICE_TYPE.MULTIPLANAR.');
  return stage.dispose;
};

export default mount;
