// Render View: setSliceType(SLICE_TYPE.RENDER) shows only the 3D volume rendering
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate, scroll to zoom.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(45, 20);
  stage.spin(nv);

  stage.say('Render view: SLICE_TYPE.RENDER.');
  return stage.dispose;
};

export default mount;
