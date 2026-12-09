// Corner Orientation Text: setCornerOrientationText puts orientation letters in the tile corners
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Compare centred and corner letters.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.AXIAL);

  const apply = (corner: boolean): void => {
    nv.setCornerOrientationText(corner);
    stage.say(`setCornerOrientationText(${corner})`);
  };
  stage.toggle('Corner text', { checked: false, onChange: apply });
  stage.every(1500, (i) => {
    if (stage.preview) apply(i % 2 === 0);
  });

  return stage.dispose;
};

export default mount;
