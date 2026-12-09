// Nearest-Neighbour Interpolation: setInterpolation(true) draws each voxel as a block
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Zoom in with the scroll wheel while holding ctrl to see the voxels.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);
  nv.setSliceType(SLICE_TYPE.AXIAL);
  nv.scene.crosshairPos = nv.mm2frac([-38, -22, 58]);
  nv.setScale(3);

  const apply = (nearest: boolean): void => {
    nv.setInterpolation(nearest);
    stage.say(`setInterpolation(${nearest})`);
  };
  stage.toggle('Nearest neighbour', { checked: false, onChange: apply });
  stage.every(1600, (i) => {
    if (stage.preview) apply(i % 2 === 1);
  });

  return stage.dispose;
};

export default mount;
