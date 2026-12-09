// Sagittal View: setSliceType(SLICE_TYPE.SAGITTAL) shows one slice orientation at full size
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Scroll to change slice; click to move the crosshair.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  // The docs also offer the shorthand nv.sliceTypeSagittal.
  nv.setSliceType(SLICE_TYPE.SAGITTAL);

  // Cards page through the slices on their own.
  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(i % 60 < 30 ? 1 : -1, 0, 0);
  });

  stage.say('Sagittal View: SLICE_TYPE.SAGITTAL.');
  return stage.dispose;
};

export default mount;
