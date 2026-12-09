// Clip Dark Voxels: isAlphaClipDark makes below-range voxels fully transparent
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ctHead } from '../../shared/phantoms.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The page background shows through clipped voxels.' });
  const nv = stage.own(new Niivue({ ...stage.options, backColor: [0.1, 0.2, 0.45, 1] }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...(await ctHead()), colormap: 'ct_bones' }]);
  nv.setSliceType(SLICE_TYPE.AXIAL);
  nv.moveCrosshairInVox(0, 0, 10);

  const apply = (clip: boolean): void => {
    nv.isAlphaClipDark = clip;
    nv.updateGLVolume();
    stage.say(`isAlphaClipDark = ${clip}`);
  };
  stage.toggle('Clip dark', { checked: false, onChange: apply });
  stage.every(1500, (i) => {
    if (stage.preview) apply(i % 2 === 1);
  });

  return stage.dispose;
};

export default mount;
