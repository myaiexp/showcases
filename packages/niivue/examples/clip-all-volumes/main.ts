// Clip All Volumes: opts.isClipAllVolumes extends the clip plane to overlays
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Compare clipping the background only with clipping the overlay too.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(250, 15);
  nv.setClipPlane([0.2, 270, 0]);

  const apply = (all: boolean): void => {
    nv.opts.isClipAllVolumes = all;
    nv.drawScene();
    stage.say(`isClipAllVolumes = ${all}`);
  };
  apply(true);
  stage.toggle('Clip all volumes', { checked: true, onChange: apply });
  stage.every(2000, (i) => {
    if (stage.preview) apply(i % 2 === 1);
  });

  return stage.dispose;
};

export default mount;
